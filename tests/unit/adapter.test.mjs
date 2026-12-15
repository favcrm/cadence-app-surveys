import { describe, expect, test } from "bun:test";
import {
  computeQuestionDistribution,
  createFavcrmMcpAdapter,
  FAVCRM_PUBLIC_MCP_ENDPOINT,
  filterSurveys,
  hasSurveysReadScope,
  hasSurveysWriteScope,
  isModuleDisabledError,
  resolveFavCrmConnection,
  summarizeCondition,
} from "../../src/domain/favcrm-mcp-adapter.ts";
import {
  createSyntheticSurveysAdapter,
  SYNTHETIC_CONNECTION_FULL,
  SYNTHETIC_CONNECTION_READ_ONLY,
} from "../../src/domain/fixtures.ts";

function fakeHostCall(runner) {
  const calls = [];
  const fn = async (verb, args) => {
    calls.push({ verb, args });
    if (verb === "mcp.connections.list") {
      return { connections: [SYNTHETIC_CONNECTION_FULL] };
    }
    if (verb === "mcp.call" || verb === "mcp.write") {
      const toolName = args.arguments?.toolName ?? args.tool_name;
      const toolArgs = args.arguments?.arguments ?? args.arguments ?? {};
      const result = runner.callTool(toolName, toolArgs);
      return { ok: !result.is_error, result };
    }
    if (verb === "mcp.connect") {
      return { started: false, connected: true };
    }
    throw new Error(`Unexpected verb: ${verb}`);
  };
  fn.calls = calls;
  return fn;
}

describe("Surveys & Forms MCP adapter & domain helpers", () => {
  test("scope helpers and connection resolution respect read vs write boundaries", () => {
    expect(hasSurveysReadScope(SYNTHETIC_CONNECTION_READ_ONLY)).toBe(true);
    expect(hasSurveysWriteScope(SYNTHETIC_CONNECTION_READ_ONLY)).toBe(false);
    expect(hasSurveysReadScope(SYNTHETIC_CONNECTION_FULL)).toBe(true);
    expect(hasSurveysWriteScope(SYNTHETIC_CONNECTION_FULL)).toBe(true);

    expect(resolveFavCrmConnection([]).state).toBe("unconnected");
    expect(
      resolveFavCrmConnection([
        {
          id: "c1",
          endpoint_url: FAVCRM_PUBLIC_MCP_ENDPOINT,
          status: "active",
          oauth_scopes: ["bookings:read"],
        },
      ]).state,
    ).toBe("scope_missing");
    expect(resolveFavCrmConnection([SYNTHETIC_CONNECTION_READ_ONLY]).state).toBe("active");
  });

  test("startConnect omits connection_id when requesting required_scopes for step-up OAuth", async () => {
    const hostCall = fakeHostCall(createSyntheticSurveysAdapter());
    const adapter = createFavcrmMcpAdapter(hostCall);
    await adapter.startConnect("surveys", true, "conn_mcp_existing");

    const connectCall = hostCall.calls.find((c) => c.verb === "mcp.connect");
    expect(connectCall).toBeDefined();
    expect(connectCall.args.endpoint_url).toBe(FAVCRM_PUBLIC_MCP_ENDPOINT);
    expect(connectCall.args.name).toBe("FavCRM");
    expect(connectCall.args.section).toBe("surveys");
    expect(connectCall.args.required_scopes).toEqual(["surveys:read", "surveys:write"]);
    expect(connectCall.args.connection_id).toBeUndefined();
  });

  test("survey lifecycle, invitations, workflows, and distribution helpers work cleanly", async () => {
    const adapter = createFavcrmMcpAdapter(fakeHostCall(createSyntheticSurveysAdapter()));
    const conn = { id: SYNTHETIC_CONNECTION_FULL.id, revision: 4 };

    const surveys = await adapter.listSurveys(conn);
    expect(surveys.length).toBeGreaterThanOrEqual(4);
    expect(filterSurveys(surveys, "vip", "draft").length).toBe(1);

    const csat = await adapter.getSurvey(conn, "srv_csat");
    expect(csat?.blocks.length).toBe(3);
    expect(summarizeCondition(csat.blocks[1].visibilityCondition)).toBe("q1 <= 3");

    const stats = await adapter.getSurveyStats(conn, "srv_csat");
    expect(stats.responses.total).toBe(3);

    const responses = await adapter.listResponses(conn, "srv_csat");
    const dist = computeQuestionDistribution(csat, responses);
    expect(dist[0]).toEqual({ label: "5", count: 2, pct: 67 });

    const created = await adapter.createSurvey(conn, {
      title: "New Research Pulse",
      questionBlocks: [{ id: "q1", type: "rating", label: "Rate 1-5", required: true }],
    });
    expect(created.status).toBe("draft");

    const updated = await adapter.updateSurvey(conn, {
      surveyId: created.id,
      status: "published",
    });
    expect(updated.status).toBe("published");

    const inv = await adapter.createInvitation(conn, {
      surveyId: created.id,
      recipientName: "Alex",
      channel: "whatsapp",
    });
    expect(inv.token).toBeTruthy();

    const wf = await adapter.upsertWorkflow(conn, {
      surveyId: created.id,
      name: "Low Score Alert",
      trigger: "survey_response_submitted",
      graph: {
        trigger: "survey_response_submitted",
        nodes: [{ type: "admin_alert", conditions: { maxScore: 3 }, channels: { email: true } }],
        edges: [],
      },
    });
    expect(wf.conditionSummary).toContain("score <= 3");

    await adapter.archiveSurvey(conn, created.id);
    const afterArchive = await adapter.listSurveys(conn);
    expect(afterArchive.some((s) => s.id === created.id)).toBe(false);
  });

  test("module disabled detection handles provider disabled errors cleanly", async () => {
    const adapter = createFavcrmMcpAdapter(
      fakeHostCall(createSyntheticSurveysAdapter({ surveysDisabled: true })),
    );
    const conn = { id: SYNTHETIC_CONNECTION_FULL.id, revision: 4 };
    let capturedErr = null;
    try {
      await adapter.listSurveys(conn);
    } catch (e) {
      capturedErr = e;
    }
    expect(isModuleDisabledError(capturedErr)).toBe(true);
  });
});
