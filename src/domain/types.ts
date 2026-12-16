export type ConnectionState =
  | "active"
  | "unconnected"
  | "auth_expired"
  | "needs_review"
  | "scope_missing"
  | "refused";

export interface McpConnectionSummary {
  id: string;
  name?: string;
  endpoint_url?: string;
  status: string;
  needs_review?: boolean;
  revision?: number;
  oauth_scopes?: string[];
  oauth_resource_url?: string;
}

export interface ConnectionResolution {
  state: ConnectionState;
  connection: McpConnectionSummary | null;
  message?: string;
}

export type SurveyStatus = "draft" | "published" | "closed" | "archived";
export type SurveyVisibilityMode = "public" | "members_only" | "token_only" | "private";
export type SurveyResponseStatus = "partial" | "completed";
export type SurveyInvitationStatus =
  | "pending"
  | "sent"
  | "opened"
  | "responded"
  | "expired"
  | "revoked";
export type SurveyWorkflowStatus = "draft" | "active" | "disabled";

export interface SurveyQuestionOption {
  value: string;
  label: string;
}

export interface SurveyQuestionBlock {
  id: string;
  type: string;
  label: string;
  description: string | null;
  required: boolean;
  options: SurveyQuestionOption[];
  visibilityCondition: Record<string, unknown> | null;
}

export interface SurveyUtmParams {
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  utmContent?: string | null;
  utmTerm?: string | null;
}

export interface SurveyAttributionTouch {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmId?: string;
  utmContent?: string;
  utmTerm?: string;
  utmSourcePlatform?: string;
  clickIds?: {
    google?: string;
    meta?: string;
    tiktok?: string;
  };
  landingUrl?: string;
  referrer?: string;
  capturedAt?: string;
  capturedVia?: string;
}

export interface SurveyResponseAttribution {
  schemaVersion: number;
  firstTouch?: SurveyAttributionTouch | null;
  submissionTouch?: SurveyAttributionTouch | null;
  sessionId?: string;
  placement?: { pagePath?: string; form?: string };
}

export interface SurveySummary {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  status: SurveyStatus;
  visibility: SurveyVisibilityMode;
  publicUrl?: string | null;
  blocks: SurveyQuestionBlock[];
  responseCount: number;
  openAt: string | null;
  closeAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SurveyStats {
  responses: {
    total: number;
    completed: number;
    partial: number;
  };
  invitations: {
    total: number;
    pending: number;
    sent: number;
    opened: number;
    responded: number;
    expired: number;
    revoked: number;
  };
}

export interface SurveyQuestionReport {
  blockId: string;
  type: string;
  label: string;
  answered: number;
  unanswered: number;
  distribution: Array<{
    value: string;
    label: string;
    count: number;
    percentage: number;
  }>;
  average: number | null;
  median: number | null;
  npsScore: number | null;
  promoters: number | null;
  passives: number | null;
  detractors: number | null;
  excerpts: Array<{ responseId: string; submittedAt: string; text: string }>;
}

export interface SurveyAttributionMetricRow {
  key: string;
  responses: number;
  completed: number;
  completionRate: number;
  npsScore: number | null;
  averageRating: number | null;
}

export interface SurveyCampaignAttributionRow extends SurveyAttributionMetricRow {
  source: string | null;
  medium: string | null;
}

export interface SurveyAttributionReport {
  trackedResponses: number;
  untrackedResponses: number;
  bySource: SurveyAttributionMetricRow[];
  byMedium: SurveyAttributionMetricRow[];
  byCampaign: SurveyCampaignAttributionRow[];
  byContent: Array<{ key: string; responses: number; completed: number }>;
  byTerm: Array<{ key: string; responses: number; completed: number }>;
  byClickPlatform: { google: number; meta: number; tiktok: number };
  byReferrerHost: Array<{ host: string; responses: number; completed: number }>;
}

export interface SurveyReport {
  meta: {
    totalResponses: number;
    analyzedResponses: number;
    truncated: boolean;
    filtered: boolean;
    generatedAt: string;
  };
  overview: {
    completedResponses: number;
    partialResponses: number;
    completionRate: number;
    averageTimeSpentSeconds: number | null;
    npsScore: number | null;
    averageRating: number | null;
    lastResponseAt: string | null;
  };
  trend: Array<{ date: string; total: number; completed: number }>;
  questions: SurveyQuestionReport[];
  attribution: SurveyAttributionReport;
}

export interface SurveyReportFilters {
  from?: string;
  to?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
}

export interface SurveyResponseItem {
  id: string;
  surveyId: string;
  respondentName: string | null;
  respondentEmail: string | null;
  respondentPhone: string | null;
  status: SurveyResponseStatus;
  answers: Record<string, unknown>;
  scores: Record<string, number> | null;
  channel: string | null;
  attribution?: SurveyResponseAttribution | null;
  referrer?: string | null;
  timeSpentSeconds?: number | null;
  submittedAt: string;
}

export interface SurveyInvitationItem {
  id: string;
  surveyId: string;
  accountId: string | null;
  contactId: string | null;
  recipientName: string | null;
  recipientEmail: string | null;
  recipientPhone: string | null;
  channel: string;
  status: SurveyInvitationStatus;
  token: string | null;
  inviteUrl?: string | null;
  publicUrl?: string | null;
  expiresAt: string | null;
  createdAt: string;
}

export interface SurveyWorkflowItem {
  id: string;
  surveyId: string;
  name: string;
  status: SurveyWorkflowStatus;
  trigger: string;
  conditionSummary: string;
  audience: string;
  channels: string[];
  graph: {
    trigger: string;
    nodes: Array<Record<string, unknown>>;
    edges: Array<Record<string, unknown>>;
  };
}

export interface SurveyWorkflowRunItem {
  id: string;
  workflowId: string;
  workflowName: string | null;
  surveyId: string;
  responseId: string | null;
  status: string;
  errorMessage: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface CreateSurveyInput {
  title: string;
  description?: string;
  slug?: string;
  status?: SurveyStatus;
  visibility?: SurveyVisibilityMode;
  questionBlocks: Array<Record<string, unknown>>;
  settings?: Record<string, unknown>;
}

export interface UpdateSurveyInput {
  surveyId: string;
  title?: string;
  description?: string | null;
  status?: SurveyStatus;
  visibility?: SurveyVisibilityMode;
  questionBlocks?: Array<Record<string, unknown>>;
}

export interface CreateInvitationInput extends SurveyUtmParams {
  surveyId: string;
  accountId?: string;
  contactId?: string;
  recipientName?: string;
  recipientEmail?: string;
  recipientPhone?: string;
  channel?: string;
  expiresAt?: string;
}

export interface UpsertWorkflowInput {
  surveyId: string;
  workflowId?: string;
  name: string;
  status?: SurveyWorkflowStatus;
  trigger?: string;
  graph: {
    trigger: string;
    nodes: Array<Record<string, unknown>>;
    edges: Array<Record<string, unknown>>;
  };
}

export interface DistributionBucket {
  label: string;
  count: number;
  pct: number;
}
