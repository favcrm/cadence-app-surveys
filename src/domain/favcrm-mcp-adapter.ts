import type { HostCall, Section } from "../bridge/services";
import type {
  ConnectionResolution,
  CreateInvitationInput,
  CreateSurveyInput,
  DistributionBucket,
  McpConnectionSummary,
  SurveyAttributionMetricRow,
  SurveyAttributionReport,
  SurveyAttributionTouch,
  SurveyCampaignAttributionRow,
  SurveyInvitationItem,
  SurveyInvitationStatus,
  SurveyQuestionBlock,
  SurveyQuestionOption,
  SurveyQuestionReport,
  SurveyReport,
  SurveyReportFilters,
  SurveyResponseAttribution,
  SurveyResponseItem,
  SurveyResponseStatus,
  SurveyStats,
  SurveyStatus,
  SurveySummary,
  SurveyUtmParams,
  SurveyVisibilityMode,
  SurveyWorkflowItem,
  SurveyWorkflowRunItem,
  SurveyWorkflowStatus,
  UpdateSurveyInput,
  UpsertWorkflowInput,
} from "./types";

export const FAVCRM_PUBLIC_MCP_ENDPOINT = "https://api.favcrm.io/mcp/oauth";
export const FAVCRM_CONNECTION_NAME = "FavCRM";
export const FAVCRM_SURVEYS_READ_SCOPES = ["surveys:read"] as const;
export const FAVCRM_SURVEYS_SCOPES = ["surveys:read", "surveys:write"] as const;

let keySeq = 0;
export function nextIdempotencyKey(prefix = "srv"): string {
  keySeq += 1;
  const g = typeof globalThis !== "undefined" ? globalThis : undefined;
  const uuid =
    g && typeof g.crypto?.randomUUID === "function"
      ? g.crypto.randomUUID()
      : `${Date.now().toString(36)}-${keySeq}`;
  return `${prefix}-${uuid}`;
}

export function hasSurveysReadScope(connection: McpConnectionSummary | null): boolean {
  if (!connection || connection.status !== "active") return false;
  const scopes = Array.isArray(connection.oauth_scopes) ? connection.oauth_scopes : [];
  return scopes.includes("surveys:read");
}

export function hasSurveysWriteScope(connection: McpConnectionSummary | null): boolean {
  if (!connection || connection.status !== "active") return false;
  const scopes = Array.isArray(connection.oauth_scopes) ? connection.oauth_scopes : [];
  return scopes.includes("surveys:write");
}

export function buildUtmUrl(baseUrl: string, utm?: SurveyUtmParams | null): string {
  const base = baseUrl.trim();
  if (!base || !utm) return base;
  const pairs: Array<[string, string | null | undefined]> = [
    ["utm_source", utm.utmSource],
    ["utm_medium", utm.utmMedium],
    ["utm_campaign", utm.utmCampaign],
    ["utm_content", utm.utmContent],
    ["utm_term", utm.utmTerm],
  ];
  const params = new URLSearchParams();
  for (const [key, val] of pairs) {
    const trimmed = typeof val === "string" ? val.trim() : "";
    if (trimmed) params.set(key, trimmed);
  }
  const qs = params.toString();
  if (!qs) return base;
  return `${base}${base.includes("?") ? "&" : "?"}${qs}`;
}

export function isModuleDisabledError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return /module.*disabled|survey.*disabled|MODULE_DISABLED|not enabled|403|forbidden/i.test(msg);
}

function asRecord(v: unknown): Record<string, unknown> | null {
  return typeof v === "object" && v !== null && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : null;
}

function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v : v === null || v === undefined ? fallback : String(v);
}

function asNullableString(v: unknown): string | null {
  return typeof v === "string" && v.trim().length > 0 ? v.trim() : null;
}

function asNumber(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export function unwrapMcpToolResult(response: unknown): Record<string, unknown> {
  const root = asRecord(response);
  const result = asRecord(root?.result) ?? root;
  if (!result) throw new Error("Empty provider response");
  if (result.is_error === true || root?.is_error === true) {
    const content = Array.isArray(result.content) ? result.content : [];
    const text = content
      .map((item) => asRecord(item)?.text)
      .filter((t): t is string => typeof t === "string")
      .join(" ");
    throw new Error(text || "External provider returned an error");
  }
  const structured = asRecord(result.structured_content);
  if (structured) return structured;
  const content = Array.isArray(result.content) ? result.content : [];
  for (const item of content) {
    const entry = asRecord(item);
    if (entry && typeof entry.text === "string") {
      try {
        const parsed = JSON.parse(entry.text) as unknown;
        const obj = asRecord(parsed);
        if (obj) return obj;
        if (Array.isArray(parsed)) return { items: parsed };
      } catch {
        // ignore non-JSON text
      }
    }
  }
  return result;
}

function extractArray(unwrapped: Record<string, unknown>, ...keys: string[]): unknown[] {
  if (Array.isArray(unwrapped.items)) return unwrapped.items;
  if (Array.isArray(unwrapped.data)) return unwrapped.data;
  const dataObj = asRecord(unwrapped.data);
  if (dataObj && Array.isArray(dataObj.items)) return dataObj.items;
  for (const k of keys) {
    if (dataObj && Array.isArray(dataObj[k])) return dataObj[k] as unknown[];
    if (Array.isArray(unwrapped[k])) return unwrapped[k] as unknown[];
  }
  return [];
}

function extractObject(unwrapped: Record<string, unknown>): Record<string, unknown> {
  return asRecord(unwrapped.data) ?? unwrapped;
}

function mapOption(raw: unknown): SurveyQuestionOption | null {
  if (typeof raw === "string" && raw.trim()) {
    return { value: raw.trim(), label: raw.trim() };
  }
  const r = asRecord(raw);
  if (!r) return null;
  const label = asString(r.label ?? r.title ?? r.value, "").trim();
  const value = asString(r.value ?? label, "").trim();
  if (!value) return null;
  return { value, label: label || value };
}

function mapQuestionBlock(raw: unknown, idx: number): SurveyQuestionBlock | null {
  const r = asRecord(raw);
  if (!r) return null;
  const id = asString(r.id, `q${idx + 1}`);
  const opts = Array.isArray(r.options)
    ? r.options.map(mapOption).filter((o): o is SurveyQuestionOption => o !== null)
    : [];
  return {
    id,
    type: asString(r.type, "short_text"),
    label: asString(r.label ?? r.title ?? r.question, id),
    description: asNullableString(r.description),
    required: r.required === true,
    options: opts,
    visibilityCondition: asRecord(r.visibilityCondition ?? r.visibility_condition),
  };
}

function normalizeStatus(raw: unknown): SurveyStatus {
  const s = asString(raw, "draft").toLowerCase();
  if (s === "published" || s === "closed" || s === "archived") return s;
  return "draft";
}

function normalizeVisibility(raw: unknown): SurveyVisibilityMode {
  const v = asString(raw, "public").toLowerCase();
  if (v === "members_only" || v === "token_only" || v === "private") return v;
  return "public";
}

function mapSurvey(raw: unknown): SurveySummary | null {
  const r = asRecord(raw);
  const id = asNullableString(r?.id ?? r?.surveyId);
  if (!r || !id) return null;
  const rawBlocks = Array.isArray(r.blocks)
    ? r.blocks
    : Array.isArray(r.questionBlocks)
      ? r.questionBlocks
      : [];
  return {
    id,
    slug: asString(r.slug, id),
    title: asString(r.title, id),
    description: asNullableString(r.description),
    status: normalizeStatus(r.status),
    visibility: normalizeVisibility(r.visibility),
    publicUrl: asNullableString(r.publicUrl ?? r.public_url),
    blocks: rawBlocks
      .map((b, i) => mapQuestionBlock(b, i))
      .filter((b): b is SurveyQuestionBlock => b !== null),
    responseCount: asNumber(r.responseCount ?? r.response_count, 0),
    openAt: asNullableString(r.openAt ?? r.open_at),
    closeAt: asNullableString(r.closeAt ?? r.close_at),
    createdAt: asString(r.createdAt ?? r.created_at, "").slice(0, 10),
    updatedAt: asString(r.updatedAt ?? r.updated_at, "").slice(0, 10),
  };
}

function mapAttributionTouch(raw: unknown): SurveyAttributionTouch | null {
  const r = asRecord(raw);
  if (!r) return null;
  const clickRaw = asRecord(r.clickIds);
  const clickIds = clickRaw
    ? {
        ...(asNullableString(clickRaw.google) ? { google: asString(clickRaw.google) } : {}),
        ...(asNullableString(clickRaw.meta) ? { meta: asString(clickRaw.meta) } : {}),
        ...(asNullableString(clickRaw.tiktok) ? { tiktok: asString(clickRaw.tiktok) } : {}),
      }
    : undefined;
  return {
    utmSource: asNullableString(r.utmSource ?? r.utm_source) ?? undefined,
    utmMedium: asNullableString(r.utmMedium ?? r.utm_medium) ?? undefined,
    utmCampaign: asNullableString(r.utmCampaign ?? r.utm_campaign) ?? undefined,
    utmId: asNullableString(r.utmId ?? r.utm_id) ?? undefined,
    utmContent: asNullableString(r.utmContent ?? r.utm_content) ?? undefined,
    utmTerm: asNullableString(r.utmTerm ?? r.utm_term) ?? undefined,
    utmSourcePlatform: asNullableString(r.utmSourcePlatform ?? r.utm_source_platform) ?? undefined,
    ...(clickIds && Object.keys(clickIds).length > 0 ? { clickIds } : {}),
    landingUrl: asNullableString(r.landingUrl ?? r.landing_url) ?? undefined,
    referrer: asNullableString(r.referrer) ?? undefined,
    capturedAt: asNullableString(r.capturedAt ?? r.captured_at) ?? undefined,
    capturedVia: asNullableString(r.capturedVia ?? r.captured_via) ?? undefined,
  };
}

function mapResponseAttribution(raw: Record<string, unknown>): SurveyResponseAttribution | null {
  const meta = asRecord(raw.metadata);
  const attr = asRecord(raw.attribution ?? meta?.attribution);
  if (!attr) return null;
  const placementRaw = asRecord(attr.placement);
  return {
    schemaVersion: asNumber(attr.schemaVersion, 1),
    firstTouch: mapAttributionTouch(attr.firstTouch),
    submissionTouch: mapAttributionTouch(attr.submissionTouch),
    sessionId: asNullableString(attr.sessionId) ?? undefined,
    placement: placementRaw
      ? {
          pagePath: asNullableString(placementRaw.pagePath) ?? undefined,
          form: asNullableString(placementRaw.form) ?? undefined,
        }
      : undefined,
  };
}

function mapResponse(raw: unknown, fallbackSurveyId: string): SurveyResponseItem | null {
  const r = asRecord(raw);
  const id = asNullableString(r?.id);
  if (!r || !id) return null;
  const meta = asRecord(r.metadata) ?? asRecord(r.attribution);
  const attribution = mapResponseAttribution(r);
  const touch = attribution?.firstTouch ?? attribution?.submissionTouch ?? null;
  const answers = asRecord(r.answers) ?? {};
  const scoresRaw = asRecord(r.scores);
  const scores = scoresRaw
    ? Object.fromEntries(
        Object.entries(scoresRaw).map(([k, v]) => [k, asNumber(v, 0)]),
      )
    : null;
  const statusRaw = asString(r.status, "completed").toLowerCase();
  const status: SurveyResponseStatus = statusRaw === "partial" ? "partial" : "completed";
  return {
    id,
    surveyId: asString(r.surveyId ?? r.survey_id, fallbackSurveyId),
    respondentName: asNullableString(
      r.respondentName ?? r.respondent_name ?? meta?.recipientName ?? meta?.name,
    ),
    respondentEmail: asNullableString(r.respondentEmail ?? r.respondent_email ?? meta?.email),
    respondentPhone: asNullableString(r.respondentPhone ?? r.respondent_phone ?? meta?.phone),
    status,
    answers,
    scores,
    channel: asNullableString(
      r.channel ?? touch?.utmSource ?? meta?.channel ?? meta?.source ?? r.source,
    ),
    attribution,
    referrer: asNullableString(r.referrer ?? touch?.referrer),
    timeSpentSeconds:
      r.timeSpentSeconds !== undefined && r.timeSpentSeconds !== null
        ? asNumber(r.timeSpentSeconds, 0)
        : null,
    submittedAt: asString(r.submittedAt ?? r.submitted_at ?? r.createdAt, "")
      .slice(0, 16)
      .replace("T", " "),
  };
}

function mapMetricRow(raw: unknown): SurveyAttributionMetricRow | null {
  const r = asRecord(raw);
  const key = asNullableString(r?.key);
  if (!r || !key) return null;
  return {
    key,
    responses: asNumber(r.responses, 0),
    completed: asNumber(r.completed, 0),
    completionRate: asNumber(r.completionRate, 0),
    npsScore: r.npsScore === null || r.npsScore === undefined ? null : asNumber(r.npsScore, 0),
    averageRating:
      r.averageRating === null || r.averageRating === undefined ? null : asNumber(r.averageRating, 0),
  };
}

function mapCampaignRow(raw: unknown): SurveyCampaignAttributionRow | null {
  const base = mapMetricRow(raw);
  const r = asRecord(raw);
  if (!base || !r) return null;
  return {
    ...base,
    source: asNullableString(r.source),
    medium: asNullableString(r.medium),
  };
}

function mapSurveyReport(raw: Record<string, unknown>): SurveyReport {
  const metaRaw = asRecord(raw.meta) ?? {};
  const overviewRaw = asRecord(raw.overview) ?? {};
  const attrRaw = asRecord(raw.attribution) ?? {};
  const clickRaw = asRecord(attrRaw.byClickPlatform) ?? {};
  const questions: SurveyQuestionReport[] = (Array.isArray(raw.questions) ? raw.questions : [])
    .map((item) => {
      const q = asRecord(item);
      if (!q) return null;
      const dist = (Array.isArray(q.distribution) ? q.distribution : [])
        .map((d) => {
          const rec = asRecord(d);
          if (!rec) return null;
          return {
            value: asString(rec.value),
            label: asString(rec.label, asString(rec.value)),
            count: asNumber(rec.count, 0),
            percentage: asNumber(rec.percentage, 0),
          };
        })
        .filter((d): d is SurveyQuestionReport["distribution"][number] => d !== null);
      const excerpts = (Array.isArray(q.excerpts) ? q.excerpts : [])
        .map((ex) => {
          const rec = asRecord(ex);
          if (!rec) return null;
          return {
            responseId: asString(rec.responseId),
            submittedAt: asString(rec.submittedAt).slice(0, 16).replace("T", " "),
            text: asString(rec.text),
          };
        })
        .filter((ex): ex is SurveyQuestionReport["excerpts"][number] => ex !== null);
      return {
        blockId: asString(q.blockId),
        type: asString(q.type, "short_text"),
        label: asString(q.label, asString(q.blockId)),
        answered: asNumber(q.answered, 0),
        unanswered: asNumber(q.unanswered, 0),
        distribution: dist,
        average: q.average === null || q.average === undefined ? null : asNumber(q.average, 0),
        median: q.median === null || q.median === undefined ? null : asNumber(q.median, 0),
        npsScore: q.npsScore === null || q.npsScore === undefined ? null : asNumber(q.npsScore, 0),
        promoters: q.promoters === null || q.promoters === undefined ? null : asNumber(q.promoters, 0),
        passives: q.passives === null || q.passives === undefined ? null : asNumber(q.passives, 0),
        detractors:
          q.detractors === null || q.detractors === undefined ? null : asNumber(q.detractors, 0),
        excerpts,
      };
    })
    .filter((q): q is SurveyQuestionReport => q !== null);

  const attribution: SurveyAttributionReport = {
    trackedResponses: asNumber(attrRaw.trackedResponses, 0),
    untrackedResponses: asNumber(attrRaw.untrackedResponses, 0),
    bySource: (Array.isArray(attrRaw.bySource) ? attrRaw.bySource : [])
      .map(mapMetricRow)
      .filter((x): x is SurveyAttributionMetricRow => x !== null),
    byMedium: (Array.isArray(attrRaw.byMedium) ? attrRaw.byMedium : [])
      .map(mapMetricRow)
      .filter((x): x is SurveyAttributionMetricRow => x !== null),
    byCampaign: (Array.isArray(attrRaw.byCampaign) ? attrRaw.byCampaign : [])
      .map(mapCampaignRow)
      .filter((x): x is SurveyCampaignAttributionRow => x !== null),
    byContent: (Array.isArray(attrRaw.byContent) ? attrRaw.byContent : [])
      .map((item) => {
        const rec = asRecord(item);
        const key = asNullableString(rec?.key);
        return rec && key
          ? { key, responses: asNumber(rec.responses, 0), completed: asNumber(rec.completed, 0) }
          : null;
      })
      .filter((x): x is { key: string; responses: number; completed: number } => x !== null),
    byTerm: (Array.isArray(attrRaw.byTerm) ? attrRaw.byTerm : [])
      .map((item) => {
        const rec = asRecord(item);
        const key = asNullableString(rec?.key);
        return rec && key
          ? { key, responses: asNumber(rec.responses, 0), completed: asNumber(rec.completed, 0) }
          : null;
      })
      .filter((x): x is { key: string; responses: number; completed: number } => x !== null),
    byClickPlatform: {
      google: asNumber(clickRaw.google, 0),
      meta: asNumber(clickRaw.meta, 0),
      tiktok: asNumber(clickRaw.tiktok, 0),
    },
    byReferrerHost: (Array.isArray(attrRaw.byReferrerHost) ? attrRaw.byReferrerHost : [])
      .map((item) => {
        const rec = asRecord(item);
        const host = asNullableString(rec?.host);
        return rec && host
          ? { host, responses: asNumber(rec.responses, 0), completed: asNumber(rec.completed, 0) }
          : null;
      })
      .filter((x): x is { host: string; responses: number; completed: number } => x !== null),
  };

  return {
    meta: {
      totalResponses: asNumber(metaRaw.totalResponses, 0),
      analyzedResponses: asNumber(metaRaw.analyzedResponses, 0),
      truncated: metaRaw.truncated === true,
      filtered: metaRaw.filtered === true,
      generatedAt: asString(metaRaw.generatedAt, ""),
    },
    overview: {
      completedResponses: asNumber(overviewRaw.completedResponses, 0),
      partialResponses: asNumber(overviewRaw.partialResponses, 0),
      completionRate: asNumber(overviewRaw.completionRate, 0),
      averageTimeSpentSeconds:
        overviewRaw.averageTimeSpentSeconds === null ||
        overviewRaw.averageTimeSpentSeconds === undefined
          ? null
          : asNumber(overviewRaw.averageTimeSpentSeconds, 0),
      npsScore:
        overviewRaw.npsScore === null || overviewRaw.npsScore === undefined
          ? null
          : asNumber(overviewRaw.npsScore, 0),
      averageRating:
        overviewRaw.averageRating === null || overviewRaw.averageRating === undefined
          ? null
          : asNumber(overviewRaw.averageRating, 0),
      lastResponseAt: asNullableString(overviewRaw.lastResponseAt),
    },
    trend: (Array.isArray(raw.trend) ? raw.trend : [])
      .map((item) => {
        const rec = asRecord(item);
        const date = asNullableString(rec?.date);
        return rec && date
          ? { date, total: asNumber(rec.total, 0), completed: asNumber(rec.completed, 0) }
          : null;
      })
      .filter((x): x is { date: string; total: number; completed: number } => x !== null),
    questions,
    attribution,
  };
}

function mapWorkflowRun(raw: unknown, fallbackSurveyId: string): SurveyWorkflowRunItem | null {
  const r = asRecord(raw);
  const id = asNullableString(r?.id);
  if (!r || !id) return null;
  return {
    id,
    workflowId: asString(r.workflowId ?? r.workflow_id),
    workflowName: asNullableString(r.workflowName ?? r.workflow_name),
    surveyId: asString(r.surveyId ?? r.survey_id, fallbackSurveyId),
    responseId: asNullableString(r.responseId ?? r.response_id),
    status: asString(r.status, "queued"),
    errorMessage: asNullableString(r.errorMessage ?? r.error_message),
    startedAt: asNullableString(r.startedAt ?? r.started_at),
    completedAt: asNullableString(r.completedAt ?? r.completed_at),
    createdAt: asString(r.createdAt ?? r.created_at, "").slice(0, 16).replace("T", " "),
  };
}

function mapInvitation(raw: unknown, fallbackSurveyId: string): SurveyInvitationItem | null {
  const r = asRecord(raw);
  const id = asNullableString(r?.id);
  if (!r || !id) return null;
  const meta = asRecord(r.metadata);
  const statusRaw = asString(r.status, "pending").toLowerCase();
  const status: SurveyInvitationStatus =
    statusRaw === "sent" ||
    statusRaw === "opened" ||
    statusRaw === "responded" ||
    statusRaw === "expired" ||
    statusRaw === "revoked"
      ? statusRaw
      : "pending";
  return {
    id,
    surveyId: asString(r.surveyId ?? r.survey_id, fallbackSurveyId),
    accountId: asNullableString(r.accountId ?? r.account_id),
    contactId: asNullableString(r.contactId ?? r.contact_id),
    recipientName: asNullableString(r.recipientName ?? r.recipient_name),
    recipientEmail: asNullableString(r.recipientEmail ?? r.recipient_email),
    recipientPhone: asNullableString(r.recipientPhone ?? r.recipient_phone),
    channel: asString(r.channel ?? meta?.channel, "link"),
    status,
    token: asNullableString(r.token),
    expiresAt: asNullableString(r.expiresAt ?? r.expires_at),
    createdAt: asString(r.createdAt ?? r.created_at, "").slice(0, 10),
  };
}

function summarizeWorkflowGraph(graph: {
  trigger: string;
  nodes: Array<Record<string, unknown>>;
}): { conditionSummary: string; audience: string; channels: string[] } {
  const firstNode = graph.nodes[0] ?? {};
  const nodeType = asString(firstNode.type, "admin_alert");
  const audience = nodeType === "customer_notification" ? "customer_notification" : "admin_alert";
  const cond = asRecord(firstNode.conditions);
  const parts: string[] = [];
  if (cond?.maxScore !== undefined && cond.maxScore !== null) {
    parts.push(`score <= ${cond.maxScore}`);
  }
  if (cond?.minScore !== undefined && cond.minScore !== null) {
    parts.push(`score >= ${cond.minScore}`);
  }
  if (cond?.responseStatus) {
    parts.push(`status = ${cond.responseStatus}`);
  }
  if (cond?.answerBlockId && cond.answerValue !== undefined) {
    parts.push(`${cond.answerBlockId} = ${cond.answerValue}`);
  }
  const channelsObj = asRecord(firstNode.channels) ?? {};
  const channels = Object.entries(channelsObj)
    .filter(([, enabled]) => enabled === true)
    .map(([ch]) => ch);
  return {
    conditionSummary: parts.length > 0 ? parts.join(" · ") : "all submissions",
    audience,
    channels: channels.length > 0 ? channels : ["email"],
  };
}

function mapWorkflow(raw: unknown, fallbackSurveyId: string): SurveyWorkflowItem | null {
  const r = asRecord(raw);
  const id = asNullableString(r?.id);
  if (!r || !id) return null;
  const rawGraph = asRecord(r.graph) ?? {};
  const trigger = asString(r.trigger ?? rawGraph.trigger, "survey_response_submitted");
  const nodes = Array.isArray(rawGraph.nodes)
    ? rawGraph.nodes.filter((n): n is Record<string, unknown> => asRecord(n) !== null)
    : [];
  const edges = Array.isArray(rawGraph.edges)
    ? rawGraph.edges.filter((e): e is Record<string, unknown> => asRecord(e) !== null)
    : [];
  const summary = summarizeWorkflowGraph({ trigger, nodes });
  const statusRaw = asString(r.status, "draft").toLowerCase();
  const status: SurveyWorkflowStatus =
    statusRaw === "active" || statusRaw === "disabled" ? statusRaw : "draft";
  return {
    id,
    surveyId: asString(r.surveyId ?? r.survey_id, fallbackSurveyId),
    name: asString(r.name, id),
    status,
    trigger,
    conditionSummary: summary.conditionSummary,
    audience: summary.audience,
    channels: summary.channels,
    graph: { trigger, nodes, edges },
  };
}

export function resolveFavCrmConnection(
  connections: readonly McpConnectionSummary[],
): ConnectionResolution {
  const matching = connections.filter(
    (c) =>
      c.endpoint_url === FAVCRM_PUBLIC_MCP_ENDPOINT ||
      c.oauth_resource_url?.startsWith(FAVCRM_PUBLIC_MCP_ENDPOINT),
  );
  if (matching.length === 0) {
    return { state: "unconnected", connection: null };
  }
  const active = matching.find((c) => c.status === "active" && !c.needs_review);
  if (active) {
    return hasSurveysReadScope(active)
      ? { state: "active", connection: active }
      : { state: "scope_missing", connection: active };
  }
  const expired = matching.find((c) => c.status === "auth_expired");
  if (expired) return { state: "auth_expired", connection: expired };
  const review = matching.find((c) => c.status === "needs_review" || c.needs_review);
  if (review) return { state: "needs_review", connection: review };
  return { state: "unconnected", connection: matching[0] };
}

export function filterSurveys(
  surveys: readonly SurveySummary[],
  search: string,
  statusFilter: "all" | SurveyStatus,
): SurveySummary[] {
  const q = search.trim().toLowerCase();
  return surveys.filter((s) => {
    if (statusFilter !== "all" && s.status !== statusFilter) return false;
    if (!q) return true;
    return (
      s.title.toLowerCase().includes(q) ||
      s.slug.toLowerCase().includes(q) ||
      (s.description ?? "").toLowerCase().includes(q)
    );
  });
}

export function computeQuestionDistribution(
  survey: SurveySummary | null,
  responses: readonly SurveyResponseItem[],
): DistributionBucket[] {
  if (!survey || responses.length === 0) return [];
  const block = survey.blocks[0];
  if (!block) return [];
  const counts = new Map<string, number>();
  for (const r of responses) {
    const rawVal = r.answers[block.id];
    if (rawVal === undefined || rawVal === null || rawVal === "") continue;
    const key = Array.isArray(rawVal) ? rawVal.map(String).join(", ") : String(rawVal);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const total = Array.from(counts.values()).reduce((sum, n) => sum + n, 0);
  if (total === 0) return [];
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, count]) => ({
      label,
      count,
      pct: Math.round((count / total) * 100),
    }));
}

export function summarizeCondition(condition: Record<string, unknown> | null): string | null {
  if (!condition) return null;
  const blockId = asNullableString(condition.blockId ?? condition.questionId ?? condition.field);
  const op = asNullableString(condition.operator ?? condition.op) ?? "=";
  const val = condition.value ?? condition.expected;
  if (blockId && val !== undefined) return `${blockId} ${op} ${String(val)}`;
  const entries = Object.entries(condition).slice(0, 2);
  if (entries.length === 0) return null;
  return entries.map(([k, v]) => `${k}: ${String(v)}`).join(", ");
}

export type ConnectionTarget = { id: string; revision?: number };

export function createFavcrmMcpAdapter(call: HostCall) {
  const runRead = async (
    target: ConnectionTarget,
    toolName: string,
    args: Record<string, unknown> = {},
  ): Promise<Record<string, unknown>> => {
    const raw = await call(
      "mcp.call",
      {
        connection_id: target.id,
        tool_name: "execute_tool",
        arguments: { toolName, arguments: args },
        ...(target.revision !== undefined ? { expected_revision: target.revision } : {}),
      },
      { keepAliveOnForbidden: true },
    );
    return unwrapMcpToolResult(raw);
  };

  const runWrite = async (
    target: ConnectionTarget,
    toolName: string,
    args: Record<string, unknown>,
    idempotencyPrefix: string,
  ): Promise<Record<string, unknown>> => {
    const idempotencyKey = nextIdempotencyKey(idempotencyPrefix);
    const raw = await call(
      "mcp.write",
      {
        connection_id: target.id,
        tool_name: "request_action",
        arguments: { toolName, arguments: args, idempotencyKey },
        ...(target.revision !== undefined ? { expected_revision: target.revision } : {}),
        idempotency_key: idempotencyKey,
      },
      { keepAliveOnForbidden: true },
    );
    return unwrapMcpToolResult(raw);
  };

  return {
    async listConnections(): Promise<ConnectionResolution> {
      try {
        const res = asRecord(
          await call(
            "mcp.connections.list",
            { endpoint_url: FAVCRM_PUBLIC_MCP_ENDPOINT },
            { keepAliveOnForbidden: true },
          ),
        );
        const rows = Array.isArray(res?.connections)
          ? (res.connections as McpConnectionSummary[])
          : [];
        return resolveFavCrmConnection(rows);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Could not check external connections.";
        return { state: "refused", connection: null, message: msg };
      }
    },

    async startConnect(section: Section, writeScopes = false, _connectionId?: string | null) {
      const scopes = writeScopes ? [...FAVCRM_SURVEYS_SCOPES] : [...FAVCRM_SURVEYS_READ_SCOPES];
      return await call(
        "mcp.connect",
        {
          endpoint_url: FAVCRM_PUBLIC_MCP_ENDPOINT,
          name: FAVCRM_CONNECTION_NAME,
          required_scopes: scopes,
          section,
        },
        { keepAliveOnForbidden: true },
      );
    },

    async listSurveys(
      conn: ConnectionTarget,
      params: { status?: SurveyStatus; search?: string; limit?: number } = {},
    ): Promise<SurveySummary[]> {
      const unwrapped = await runRead(conn, "list_surveys", {
        ...(params.status ? { status: params.status } : {}),
        ...(params.search?.trim() ? { search: params.search.trim() } : {}),
        limit: params.limit ?? 50,
      });
      return extractArray(unwrapped, "surveys", "items", "rows")
        .map(mapSurvey)
        .filter((s): s is SurveySummary => s !== null);
    },

    async getSurvey(conn: ConnectionTarget, surveyId: string): Promise<SurveySummary | null> {
      const unwrapped = await runRead(conn, "get_survey", { surveyId });
      return mapSurvey(extractObject(unwrapped));
    },

    async getSurveyStats(conn: ConnectionTarget, surveyId: string): Promise<SurveyStats> {
      const unwrapped = await runRead(conn, "get_survey_stats", { surveyId });
      const data = extractObject(unwrapped);
      const r = asRecord(data.responses) ?? {};
      const inv = asRecord(data.invitations) ?? {};
      return {
        responses: {
          total: asNumber(r.total, 0),
          completed: asNumber(r.completed, 0),
          partial: asNumber(r.partial, 0),
        },
        invitations: {
          total: asNumber(inv.total, 0),
          pending: asNumber(inv.pending, 0),
          sent: asNumber(inv.sent, 0),
          opened: asNumber(inv.opened, 0),
          responded: asNumber(inv.responded, 0),
          expired: asNumber(inv.expired, 0),
          revoked: asNumber(inv.revoked, 0),
        },
      };
    },

    async listResponses(
      conn: ConnectionTarget,
      surveyId: string,
      limitOrOpts: number | ({ limit?: number } & SurveyReportFilters & { status?: "partial" | "completed" }) = 50,
    ): Promise<SurveyResponseItem[]> {
      const opts = typeof limitOrOpts === "number" ? { limit: limitOrOpts } : limitOrOpts;
      const unwrapped = await runRead(conn, "get_survey_responses", {
        surveyId,
        limit: opts.limit ?? 50,
        ...(opts.status ? { status: opts.status } : {}),
        ...(opts.utmSource?.trim() ? { utmSource: opts.utmSource.trim() } : {}),
        ...(opts.utmMedium?.trim() ? { utmMedium: opts.utmMedium.trim() } : {}),
        ...(opts.utmCampaign?.trim() ? { utmCampaign: opts.utmCampaign.trim() } : {}),
        ...(opts.from ? { from: opts.from } : {}),
        ...(opts.to ? { to: opts.to } : {}),
      });
      return extractArray(unwrapped, "responses", "items", "rows")
        .map((item) => mapResponse(item, surveyId))
        .filter((r): r is SurveyResponseItem => r !== null);
    },

    async getSurveyReport(
      conn: ConnectionTarget,
      surveyId: string,
      filters?: SurveyReportFilters,
    ): Promise<SurveyReport | null> {
      try {
        const unwrapped = await runRead(conn, "get_survey_report", {
          surveyId,
          ...(filters?.from ? { from: filters.from } : {}),
          ...(filters?.to ? { to: filters.to } : {}),
          ...(filters?.utmSource?.trim() ? { utmSource: filters.utmSource.trim() } : {}),
          ...(filters?.utmMedium?.trim() ? { utmMedium: filters.utmMedium.trim() } : {}),
          ...(filters?.utmCampaign?.trim() ? { utmCampaign: filters.utmCampaign.trim() } : {}),
        });
        return mapSurveyReport(extractObject(unwrapped));
      } catch {
        return null;
      }
    },

    async listWorkflowRuns(
      conn: ConnectionTarget,
      surveyId: string,
      limit = 25,
    ): Promise<SurveyWorkflowRunItem[]> {
      try {
        const unwrapped = await runRead(conn, "list_survey_workflow_runs", { surveyId, limit });
        return extractArray(unwrapped, "runs", "items", "rows")
          .map((item) => mapWorkflowRun(item, surveyId))
          .filter((r): r is SurveyWorkflowRunItem => r !== null);
      } catch {
        return [];
      }
    },

    async listInvitations(
      conn: ConnectionTarget,
      surveyId: string,
      limit = 50,
    ): Promise<SurveyInvitationItem[]> {
      const unwrapped = await runRead(conn, "list_survey_invitations", { surveyId, limit });
      return extractArray(unwrapped, "invitations", "items", "rows")
        .map((item) => mapInvitation(item, surveyId))
        .filter((i): i is SurveyInvitationItem => i !== null);
    },

    async listWorkflows(conn: ConnectionTarget, surveyId: string): Promise<SurveyWorkflowItem[]> {
      const unwrapped = await runRead(conn, "list_survey_workflows", { surveyId });
      return extractArray(unwrapped, "workflows", "items", "rows")
        .map((item) => mapWorkflow(item, surveyId))
        .filter((w): w is SurveyWorkflowItem => w !== null);
    },

    async createSurvey(conn: ConnectionTarget, input: CreateSurveyInput): Promise<SurveySummary> {
      const unwrapped = await runWrite(
        conn,
        "create_survey",
        {
          title: input.title.trim(),
          ...(input.description?.trim() ? { description: input.description.trim() } : {}),
          ...(input.slug?.trim() ? { slug: input.slug.trim() } : {}),
          status: input.status ?? "draft",
          visibility: input.visibility ?? "public",
          questionBlocks: input.questionBlocks,
          ...(input.settings ? { settings: input.settings } : {}),
        },
        "srv-create",
      );
      const created = mapSurvey(extractObject(unwrapped));
      if (!created) throw new Error("Provider did not return created survey");
      return created;
    },

    async updateSurvey(conn: ConnectionTarget, input: UpdateSurveyInput): Promise<SurveySummary> {
      const unwrapped = await runWrite(
        conn,
        "update_survey",
        {
          surveyId: input.surveyId,
          ...(input.title !== undefined ? { title: input.title.trim() } : {}),
          ...(input.description !== undefined ? { description: input.description } : {}),
          ...(input.status !== undefined ? { status: input.status } : {}),
          ...(input.visibility !== undefined ? { visibility: input.visibility } : {}),
          ...(input.questionBlocks !== undefined ? { questionBlocks: input.questionBlocks } : {}),
        },
        "srv-update",
      );
      const updated = mapSurvey(extractObject(unwrapped));
      if (!updated) throw new Error("Provider did not return updated survey");
      return updated;
    },

    async archiveSurvey(conn: ConnectionTarget, surveyId: string): Promise<void> {
      await runWrite(conn, "archive_survey", { surveyId }, "srv-archive");
    },

    async createInvitation(
      conn: ConnectionTarget,
      input: CreateInvitationInput,
    ): Promise<SurveyInvitationItem> {
      const unwrapped = await runWrite(
        conn,
        "create_survey_invitation",
        {
          surveyId: input.surveyId,
          ...(input.accountId ? { accountId: input.accountId } : {}),
          ...(input.contactId ? { contactId: input.contactId } : {}),
          ...(input.recipientName?.trim() ? { recipientName: input.recipientName.trim() } : {}),
          ...(input.recipientEmail?.trim() ? { recipientEmail: input.recipientEmail.trim() } : {}),
          ...(input.recipientPhone?.trim() ? { recipientPhone: input.recipientPhone.trim() } : {}),
          ...(input.channel ? { channel: input.channel } : {}),
          ...(input.utmSource?.trim() ? { utmSource: input.utmSource.trim() } : {}),
          ...(input.utmMedium?.trim() ? { utmMedium: input.utmMedium.trim() } : {}),
          ...(input.utmCampaign?.trim() ? { utmCampaign: input.utmCampaign.trim() } : {}),
          ...(input.utmContent?.trim() ? { utmContent: input.utmContent.trim() } : {}),
          ...(input.utmTerm?.trim() ? { utmTerm: input.utmTerm.trim() } : {}),
          ...(input.expiresAt ? { expiresAt: input.expiresAt } : {}),
        },
        "srv-invite",
      );
      const data = extractObject(unwrapped);
      return {
        id: asString(data.id, nextIdempotencyKey("inv")),
        surveyId: input.surveyId,
        accountId: input.accountId ?? null,
        contactId: input.contactId ?? null,
        recipientName: input.recipientName?.trim() || null,
        recipientEmail: input.recipientEmail?.trim() || null,
        recipientPhone: input.recipientPhone?.trim() || null,
        channel: input.channel || "link",
        status: "pending",
        token: asNullableString(data.token),
        inviteUrl: asNullableString(data.inviteUrl ?? data.invite_url),
        publicUrl: asNullableString(data.publicUrl ?? data.public_url),
        expiresAt: input.expiresAt ?? null,
        createdAt: new Date().toISOString().slice(0, 10),
      };
    },

    async upsertWorkflow(
      conn: ConnectionTarget,
      input: UpsertWorkflowInput,
    ): Promise<SurveyWorkflowItem> {
      const unwrapped = await runWrite(
        conn,
        "upsert_survey_workflow",
        {
          surveyId: input.surveyId,
          ...(input.workflowId ? { workflowId: input.workflowId } : {}),
          name: input.name.trim(),
          status: input.status ?? "active",
          trigger: input.trigger ?? input.graph.trigger,
          graph: input.graph,
        },
        "srv-wf",
      );
      const saved = mapWorkflow(extractObject(unwrapped), input.surveyId);
      if (!saved) throw new Error("Provider did not return saved workflow");
      return saved;
    },
  };
}

export type FavcrmSurveysAdapter = ReturnType<typeof createFavcrmMcpAdapter>;
