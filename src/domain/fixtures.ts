import {
  FAVCRM_PUBLIC_MCP_ENDPOINT,
  FAVCRM_SURVEYS_READ_SCOPES,
  FAVCRM_SURVEYS_SCOPES,
} from "./favcrm-mcp-adapter";
import type { McpConnectionSummary } from "./types";

export const SYNTHETIC_CONNECTION_READ_ONLY: McpConnectionSummary = {
  id: "conn_mcp_favcrm_demo",
  name: "FavCRM Demo Store",
  endpoint_url: FAVCRM_PUBLIC_MCP_ENDPOINT,
  status: "active",
  needs_review: false,
  revision: 3,
  oauth_scopes: [...FAVCRM_SURVEYS_READ_SCOPES],
  oauth_resource_url: FAVCRM_PUBLIC_MCP_ENDPOINT,
};

export const SYNTHETIC_CONNECTION_FULL: McpConnectionSummary = {
  ...SYNTHETIC_CONNECTION_READ_SCOPES_FIX(),
};

function SYNTHETIC_CONNECTION_READ_SCOPES_FIX(): McpConnectionSummary {
  return {
    ...SYNTHETIC_CONNECTION_READ_ONLY,
    revision: 4,
    oauth_scopes: [...FAVCRM_SURVEYS_SCOPES],
  };
}

function toolOk(payload: unknown) {
  return {
    is_error: false,
    content: [{ type: "text", text: JSON.stringify(payload) }],
    structured_content: typeof payload === "object" && payload !== null ? payload : undefined,
  };
}

function toolErr(message: string) {
  return { is_error: true, content: [{ type: "text", text: message }] };
}

export function createSyntheticSurveysAdapter(
  opts: { readOnlyScope?: boolean; surveysDisabled?: boolean } = {},
) {
  const surveys: Array<Record<string, unknown>> = [
    {
      id: "srv_csat",
      slug: "post-booking-csat",
      title: "Post-Booking CSAT & Court Experience Pulse",
      description: "Automated 3-question check-in after completed court sessions.",
      status: "published",
      visibility: "public",
      responseCount: 3,
      createdAt: "2026-12-01T10:00:00Z",
      updatedAt: "2026-12-14T21:18:00Z",
      blocks: [
        {
          id: "q1",
          type: "rating",
          label: "How would you rate today's court & booking experience (1–5)?",
          required: true,
          options: ["5", "4", "3", "2", "1"],
        },
        {
          id: "q2",
          type: "textarea",
          label: "What fell short today so we can fix it right away?",
          required: false,
          visibilityCondition: { blockId: "q1", operator: "<=", value: 3 },
        },
        {
          id: "q3",
          type: "single_choice",
          label: "How likely are you to book again next month?",
          required: true,
          options: ["Very likely", "Likely", "Unsure"],
        },
      ],
    },
    {
      id: "srv_vip_wtp",
      slug: "vip-annual-pass-pricing-study",
      title: "VIP HK$3,000 Annual Pass — Willingness-to-Pay Study",
      description: "Research draft created pending owner approval before publishing to members.",
      status: "draft",
      visibility: "members_only",
      responseCount: 0,
      createdAt: "2026-12-15T01:00:00Z",
      updatedAt: "2026-12-15T01:00:00Z",
      blocks: [
        {
          id: "q1",
          type: "single_choice",
          label: "How often do you play pickleball per month?",
          required: true,
          options: ["1–2 times", "3–5 times", "6+ times"],
        },
        {
          id: "q2",
          type: "single_choice",
          label: "At HK$250/month (HK$3,000/yr) with 15% off peak courts, how would you decide?",
          required: true,
          options: ["Would upgrade", "Need more perks", "Too expensive"],
        },
        {
          id: "q3",
          type: "textarea",
          label: "What annual price or perk would make VIP worthwhile for you?",
          required: false,
          visibilityCondition: { blockId: "q2", operator: "=", value: "Too expensive" },
        },
      ],
    },
    {
      id: "srv_league",
      slug: "autumn-league-skill-intake",
      title: "Autumn Pickleball League — Skill & Schedule Intake",
      description: "Collects player DUPR level and preferred evening slots prior to draw.",
      status: "published",
      visibility: "token_only",
      responseCount: 2,
      createdAt: "2026-11-28T09:00:00Z",
      updatedAt: "2026-12-12T18:00:00Z",
      blocks: [
        {
          id: "q1",
          type: "single_choice",
          label: "Current self-rated DUPR / skill bracket",
          required: true,
          options: ["2.5 Novice", "3.0–3.5 Intermediate", "4.0+ Advanced"],
        },
      ],
    },
    {
      id: "srv_winback",
      slug: "lapsed-member-winback-pulse",
      title: "Lapsed Member Win-Back Check-In",
      description: "Closed November check-in for members inactive 45+ days.",
      status: "closed",
      visibility: "token_only",
      responseCount: 1,
      createdAt: "2026-11-10T09:00:00Z",
      updatedAt: "2026-12-03T15:00:00Z",
      blocks: [
        {
          id: "q1",
          type: "single_choice",
          label: "Main reason you haven't booked in 45+ days",
          required: true,
          options: ["Evening schedule", "Need 4-player group", "Pricing"],
        },
      ],
    },
  ];

  const responsesBySurvey: Record<string, Array<Record<string, unknown>>> = {
    srv_csat: [
      {
        id: "rsp_1",
        surveyId: "srv_csat",
        respondentName: "Alvin",
        respondentPhone: "85256482240",
        status: "completed",
        channel: "whatsapp",
        submittedAt: "2026-12-14T21:18:00Z",
        answers: {
          q1: "2",
          q2: "Court 2 was clean, but rental paddles were not labelled at reception.",
          q3: "Likely",
        },
        scores: { csat: 2 },
      },
      {
        id: "rsp_2",
        surveyId: "srv_csat",
        respondentName: "Joyce Yu",
        respondentPhone: "85259953943",
        status: "completed",
        channel: "public",
        submittedAt: "2026-12-14T19:45:00Z",
        answers: { q1: "5", q3: "Very likely" },
        scores: { csat: 5 },
      },
      {
        id: "rsp_3",
        surveyId: "srv_csat",
        respondentName: "Anson",
        respondentEmail: "mokanson8@gmail.com",
        status: "completed",
        channel: "email",
        submittedAt: "2026-12-13T22:05:00Z",
        answers: { q1: "5", q3: "Very likely" },
        scores: { csat: 5 },
      },
    ],
    srv_league: [
      {
        id: "rsp_4",
        surveyId: "srv_league",
        respondentName: "Cherry Lo",
        respondentPhone: "85267222233",
        status: "completed",
        channel: "whatsapp",
        submittedAt: "2026-12-12T16:10:00Z",
        answers: { q1: "3.0–3.5 Intermediate" },
      },
      {
        id: "rsp_5",
        surveyId: "srv_league",
        respondentName: "David Wong",
        respondentPhone: "85261859079",
        status: "partial",
        channel: "link",
        submittedAt: "2026-12-12T14:22:00Z",
        answers: { q1: "2.5 Novice" },
      },
    ],
    srv_winback: [
      {
        id: "rsp_6",
        surveyId: "srv_winback",
        respondentName: "Gary",
        respondentPhone: "85291370409",
        status: "completed",
        channel: "whatsapp",
        submittedAt: "2026-12-03T14:00:00Z",
        answers: { q1: "Need 4-player group" },
      },
    ],
  };

  const invitationsBySurvey: Record<string, Array<Record<string, unknown>>> = {
    srv_csat: [
      {
        id: "inv_1",
        surveyId: "srv_csat",
        recipientName: "Alvin",
        recipientPhone: "85256482240",
        status: "responded",
        metadata: { channel: "whatsapp" },
        createdAt: "2026-12-14T11:00:00Z",
      },
      {
        id: "inv_2",
        surveyId: "srv_csat",
        recipientName: "Anson",
        recipientEmail: "mokanson8@gmail.com",
        status: "responded",
        metadata: { channel: "email" },
        createdAt: "2026-12-13T10:00:00Z",
      },
    ],
    srv_league: [
      {
        id: "inv_3",
        surveyId: "srv_league",
        recipientName: "Cherry Lo",
        recipientPhone: "85267222233",
        status: "opened",
        metadata: { channel: "whatsapp" },
        createdAt: "2026-12-14T09:00:00Z",
      },
    ],
  };

  const workflowsBySurvey: Record<string, Array<Record<string, unknown>>> = {
    srv_csat: [
      {
        id: "wf_1",
        surveyId: "srv_csat",
        name: "Low CSAT Detractor Alert (Score <= 3)",
        status: "active",
        trigger: "survey_response_submitted",
        graph: {
          trigger: "survey_response_submitted",
          nodes: [
            {
              type: "admin_alert",
              title: "Low CSAT Response",
              body: "A customer rated their experience 3 or below.",
              channels: { email: true },
              conditions: { maxScore: 3 },
            },
          ],
          edges: [],
        },
      },
    ],
    srv_league: [
      {
        id: "wf_2",
        surveyId: "srv_league",
        name: "Thank-You Confirmation on Completion",
        status: "active",
        trigger: "survey_completed",
        graph: {
          trigger: "survey_completed",
          nodes: [
            {
              type: "customer_notification",
              title: "Thanks for joining",
              body: "We recorded your league skill level.",
              channels: { email: true },
              conditions: { responseStatus: "completed" },
            },
          ],
          edges: [],
        },
      },
    ],
  };

  return {
    callTool(toolName: string, args: Record<string, unknown> = {}) {
      if (opts.surveysDisabled) {
        return toolErr("Module survey is disabled for this workspace (MODULE_DISABLED).");
      }

      const writeTools = new Set([
        "create_survey",
        "update_survey",
        "archive_survey",
        "create_survey_invitation",
        "upsert_survey_workflow",
      ]);
      if (opts.readOnlyScope && writeTools.has(toolName)) {
        return toolErr("OAuth scope surveys:write required for write operations.");
      }

      if (toolName === "list_surveys") {
        let items = surveys.filter((s) => s.status !== "archived");
        if (args.status) items = items.filter((s) => s.status === args.status);
        if (typeof args.search === "string" && args.search.trim()) {
          const q = args.search.trim().toLowerCase();
          items = items.filter(
            (s) =>
              String(s.title).toLowerCase().includes(q) || String(s.slug).toLowerCase().includes(q),
          );
        }
        return toolOk({ items, total: items.length });
      }

      if (toolName === "get_survey") {
        const found = surveys.find((s) => s.id === args.surveyId);
        return found ? toolOk(found) : toolErr("Survey not found");
      }

      if (toolName === "get_survey_stats") {
        const sid = String(args.surveyId ?? "");
        const resps = responsesBySurvey[sid] ?? [];
        const invs = invitationsBySurvey[sid] ?? [];
        return toolOk({
          responses: {
            total: resps.length,
            completed: resps.filter((r) => r.status === "completed").length,
            partial: resps.filter((r) => r.status === "partial").length,
          },
          invitations: {
            total: invs.length,
            pending: invs.filter((i) => i.status === "pending").length,
            sent: invs.filter((i) => i.status === "sent").length,
            opened: invs.filter((i) => i.status === "opened").length,
            responded: invs.filter((i) => i.status === "responded").length,
            expired: 0,
            revoked: 0,
          },
        });
      }

      if (toolName === "get_survey_responses") {
        const sid = String(args.surveyId ?? "");
        const items = responsesBySurvey[sid] ?? [];
        return toolOk({ items, total: items.length });
      }

      if (toolName === "list_survey_invitations") {
        const sid = String(args.surveyId ?? "");
        const items = invitationsBySurvey[sid] ?? [];
        return toolOk({ items, total: items.length });
      }

      if (toolName === "list_survey_workflows") {
        const sid = String(args.surveyId ?? "");
        return toolOk({ items: workflowsBySurvey[sid] ?? [] });
      }

      if (toolName === "create_survey") {
        const title = String(args.title ?? "").trim();
        if (!title) return toolErr("Survey title is required");
        const id = `srv_${Date.now().toString(36)}`;
        const created = {
          id,
          slug:
            String(args.slug ?? title)
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/^-|-$/g, "") || id,
          title,
          description: args.description ?? null,
          status: args.status ?? "draft",
          visibility: args.visibility ?? "public",
          blocks: Array.isArray(args.questionBlocks) ? args.questionBlocks : [],
          responseCount: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        surveys.unshift(created);
        return toolOk(created);
      }

      if (toolName === "update_survey") {
        const target = surveys.find((s) => s.id === args.surveyId);
        if (!target) return toolErr("Survey not found");
        if (args.title !== undefined) target.title = args.title;
        if (args.description !== undefined) target.description = args.description;
        if (args.status !== undefined) target.status = args.status;
        if (args.visibility !== undefined) target.visibility = args.visibility;
        if (args.questionBlocks !== undefined) target.blocks = args.questionBlocks;
        target.updatedAt = new Date().toISOString();
        return toolOk(target);
      }

      if (toolName === "archive_survey") {
        const target = surveys.find((s) => s.id === args.surveyId);
        if (!target) return toolErr("Survey not found");
        target.status = "archived";
        return toolOk({ surveyId: target.id, archived: true });
      }

      if (toolName === "create_survey_invitation") {
        const sid = String(args.surveyId ?? "");
        const inv = {
          id: `inv_${Date.now().toString(36)}`,
          surveyId: sid,
          recipientName: args.recipientName ?? null,
          recipientEmail: args.recipientEmail ?? null,
          recipientPhone: args.recipientPhone ?? null,
          status: "pending",
          token: `tok_${Math.random().toString(36).slice(2, 10)}`,
          metadata: { channel: args.channel ?? "link" },
          createdAt: new Date().toISOString(),
        };
        invitationsBySurvey[sid] ??= [];
        invitationsBySurvey[sid].unshift(inv);
        return toolOk(inv);
      }

      if (toolName === "upsert_survey_workflow") {
        const sid = String(args.surveyId ?? "");
        workflowsBySurvey[sid] ??= [];
        const existing = args.workflowId
          ? workflowsBySurvey[sid].find((w) => w.id === args.workflowId)
          : null;
        if (existing) {
          existing.name = args.name;
          if (args.status) existing.status = args.status;
          if (args.trigger) existing.trigger = args.trigger;
          if (args.graph) existing.graph = args.graph;
          return toolOk(existing);
        }
        const wf = {
          id: `wf_${Date.now().toString(36)}`,
          surveyId: sid,
          name: String(args.name ?? "Rule"),
          status: args.status ?? "active",
          trigger: args.trigger ?? "survey_response_submitted",
          graph: args.graph ?? { trigger: "survey_response_submitted", nodes: [], edges: [] },
        };
        workflowsBySurvey[sid].unshift(wf);
        return toolOk(wf);
      }

      return toolErr(`Unknown synthetic survey tool: ${toolName}`);
    },
  };
}
