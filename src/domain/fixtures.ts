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
      publicUrl: "https://portal.favoredapp.co/demo-club/surveys/post-booking-csat",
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
      publicUrl: "https://portal.favoredapp.co/demo-club/surveys/autumn-league-skill-intake",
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
        channel: "instagram",
        timeSpentSeconds: 38,
        submittedAt: "2026-12-14T21:18:00Z",
        answers: {
          q1: "2",
          q2: "Court 2 was clean, but rental paddles were not labelled at reception.",
          q3: "Likely",
        },
        scores: { csat: 2 },
        metadata: {
          attribution: {
            schemaVersion: 1,
            firstTouch: {
              utmSource: "instagram",
              utmMedium: "paid_social",
              utmCampaign: "spring_court_launch",
              utmContent: "story_ad",
              clickIds: { meta: "fbclid_demo_001" },
              referrer: "https://l.instagram.com/",
              capturedAt: "2026-12-14T21:16:00Z",
              capturedVia: "hosted_form",
            },
          },
        },
      },
      {
        id: "rsp_2",
        surveyId: "srv_csat",
        respondentName: "Joyce Yu",
        respondentPhone: "85259953943",
        status: "completed",
        channel: "google",
        timeSpentSeconds: 22,
        submittedAt: "2026-12-14T19:45:00Z",
        answers: { q1: "5", q3: "Very likely" },
        scores: { csat: 5 },
        metadata: {
          attribution: {
            schemaVersion: 1,
            firstTouch: {
              utmSource: "google",
              utmMedium: "cpc",
              utmCampaign: "pickleball_hk",
              utmTerm: "pickleball court hk",
              clickIds: { google: "gclid_demo_002" },
              referrer: "https://www.google.com/",
              capturedAt: "2026-12-14T19:43:00Z",
              capturedVia: "hosted_form",
            },
          },
        },
      },
      {
        id: "rsp_3",
        surveyId: "srv_csat",
        respondentName: "Anson",
        respondentEmail: "mokanson8@gmail.com",
        status: "completed",
        channel: "email",
        timeSpentSeconds: 19,
        submittedAt: "2026-12-13T22:05:00Z",
        answers: { q1: "5", q3: "Very likely" },
        scores: { csat: 5 },
        metadata: {
          attribution: {
            schemaVersion: 1,
            firstTouch: {
              utmSource: "email",
              utmMedium: "crm",
              utmCampaign: "post_booking_flow",
              capturedAt: "2026-12-13T22:04:00Z",
              capturedVia: "hosted_form",
            },
          },
        },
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
        let items = responsesBySurvey[sid] ?? [];
        if (typeof args.utmSource === "string" && args.utmSource.trim()) {
          const src = args.utmSource.trim().toLowerCase();
          items = items.filter((r) => {
            const meta = r.metadata as { attribution?: { firstTouch?: { utmSource?: string } } } | undefined;
            return (meta?.attribution?.firstTouch?.utmSource ?? "").toLowerCase() === src;
          });
        }
        if (typeof args.utmCampaign === "string" && args.utmCampaign.trim()) {
          const camp = args.utmCampaign.trim().toLowerCase();
          items = items.filter((r) => {
            const meta = r.metadata as { attribution?: { firstTouch?: { utmCampaign?: string } } } | undefined;
            return (meta?.attribution?.firstTouch?.utmCampaign ?? "").toLowerCase() === camp;
          });
        }
        return toolOk({ items, total: items.length });
      }

      if (toolName === "get_survey_report") {
        const sid = String(args.surveyId ?? "");
        const survey = surveys.find((s) => s.id === sid);
        if (!survey) return toolErr("Survey not found");
        const resps = responsesBySurvey[sid] ?? [];
        const blocks = (survey.blocks as Array<Record<string, unknown>>) ?? [];
        const questions = blocks.map((b) => {
          const bid = String(b.id);
          const btype = String(b.type);
          const answeredRows = resps.filter((r) => {
            const ans = (r.answers as Record<string, unknown> | undefined)?.[bid];
            return ans !== undefined && ans !== null && ans !== "";
          });
          const counts = new Map<string, number>();
          const nums: number[] = [];
          for (const r of answeredRows) {
            const val = String((r.answers as Record<string, unknown>)[bid]);
            counts.set(val, (counts.get(val) ?? 0) + 1);
            const n = Number(val);
            if (Number.isFinite(n)) nums.push(n);
          }
          const avg = nums.length ? Math.round((nums.reduce((a, c) => a + c, 0) / nums.length) * 10) / 10 : null;
          return {
            blockId: bid,
            type: btype,
            label: String(b.label ?? bid),
            answered: answeredRows.length,
            unanswered: resps.length - answeredRows.length,
            distribution: [...counts.entries()].map(([value, c]) => ({
              value,
              label: value,
              count: c,
              percentage: answeredRows.length ? Math.round((c / answeredRows.length) * 100) : 0,
            })),
            average: avg,
            median: nums.length ? nums[Math.floor(nums.length / 2)] : null,
            npsScore: btype === "nps" && nums.length ? 50 : null,
            promoters: btype === "nps" ? nums.filter((n) => n >= 9).length : null,
            passives: btype === "nps" ? nums.filter((n) => n >= 7 && n <= 8).length : null,
            detractors: btype === "nps" ? nums.filter((n) => n <= 6).length : null,
            excerpts:
              btype === "textarea" || btype === "long_text" || btype === "short_text"
                ? answeredRows.map((r) => ({
                    responseId: String(r.id),
                    submittedAt: String(r.submittedAt ?? ""),
                    text: String((r.answers as Record<string, unknown>)[bid]),
                  }))
                : [],
          };
        });
        const tracked = resps.filter((r) => Boolean((r.metadata as Record<string, unknown> | undefined)?.attribution));
        return toolOk({
          meta: {
            totalResponses: resps.length,
            analyzedResponses: resps.length,
            truncated: false,
            filtered: false,
            generatedAt: new Date().toISOString(),
          },
          overview: {
            completedResponses: resps.filter((r) => r.status === "completed").length,
            partialResponses: resps.filter((r) => r.status === "partial").length,
            completionRate: resps.length ? Math.round((resps.filter((r) => r.status === "completed").length / resps.length) * 100) : 0,
            averageTimeSpentSeconds: resps.length ? 26 : null,
            npsScore: null,
            averageRating: questions.find((q) => q.type === "rating")?.average ?? null,
            lastResponseAt: String(resps[0]?.submittedAt ?? ""),
          },
          trend: [{ date: "2026-12-14", total: resps.length, completed: resps.filter((r) => r.status === "completed").length }],
          questions,
          attribution: {
            trackedResponses: tracked.length,
            untrackedResponses: Math.max(0, resps.length - tracked.length),
            bySource: tracked.length
              ? [
                  { key: "instagram", responses: 1, completed: 1, completionRate: 100, npsScore: null, averageRating: 2 },
                  { key: "google", responses: 1, completed: 1, completionRate: 100, npsScore: null, averageRating: 5 },
                  { key: "email", responses: 1, completed: 1, completionRate: 100, npsScore: null, averageRating: 5 },
                ]
              : [],
            byMedium: tracked.length
              ? [
                  { key: "paid_social", responses: 1, completed: 1, completionRate: 100, npsScore: null, averageRating: 2 },
                  { key: "cpc", responses: 1, completed: 1, completionRate: 100, npsScore: null, averageRating: 5 },
                  { key: "crm", responses: 1, completed: 1, completionRate: 100, npsScore: null, averageRating: 5 },
                ]
              : [],
            byCampaign: tracked.length
              ? [
                  { key: "spring_court_launch", source: "instagram", medium: "paid_social", responses: 1, completed: 1, completionRate: 100, npsScore: null, averageRating: 2 },
                  { key: "pickleball_hk", source: "google", medium: "cpc", responses: 1, completed: 1, completionRate: 100, npsScore: null, averageRating: 5 },
                  { key: "post_booking_flow", source: "email", medium: "crm", responses: 1, completed: 1, completionRate: 100, npsScore: null, averageRating: 5 },
                ]
              : [],
            byContent: tracked.length ? [{ key: "story_ad", responses: 1, completed: 1 }] : [],
            byTerm: tracked.length ? [{ key: "pickleball court hk", responses: 1, completed: 1 }] : [],
            byClickPlatform: tracked.length ? { google: 1, meta: 1, tiktok: 0 } : { google: 0, meta: 0, tiktok: 0 },
            byReferrerHost: tracked.length
              ? [
                  { host: "l.instagram.com", responses: 1, completed: 1 },
                  { host: "www.google.com", responses: 1, completed: 1 },
                ]
              : [],
          },
        });
      }

      if (toolName === "list_survey_workflow_runs") {
        const sid = String(args.surveyId ?? "");
        const items =
          sid === "srv_csat"
            ? [
                {
                  id: "wfr_1",
                  workflowId: "wf_1",
                  workflowName: "Low CSAT Detractor Alert (Score <= 3)",
                  surveyId: "srv_csat",
                  responseId: "rsp_1",
                  status: "completed",
                  errorMessage: null,
                  createdAt: "2026-12-14T21:18:05Z",
                },
              ]
            : [];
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
        const token = `tok_${Math.random().toString(36).slice(2, 10)}`;
        const qs = new URLSearchParams();
        if (typeof args.utmSource === "string" && args.utmSource.trim()) qs.set("utm_source", args.utmSource.trim());
        if (typeof args.utmMedium === "string" && args.utmMedium.trim()) qs.set("utm_medium", args.utmMedium.trim());
        if (typeof args.utmCampaign === "string" && args.utmCampaign.trim()) qs.set("utm_campaign", args.utmCampaign.trim());
        const suffix = qs.toString() ? `?${qs.toString()}` : "";
        const inv = {
          id: `inv_${Date.now().toString(36)}`,
          surveyId: sid,
          recipientName: args.recipientName ?? null,
          recipientEmail: args.recipientEmail ?? null,
          recipientPhone: args.recipientPhone ?? null,
          status: "pending",
          token,
          inviteUrl: `https://portal.favoredapp.co/demo-club/survey-invite/${token}${suffix}`,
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
