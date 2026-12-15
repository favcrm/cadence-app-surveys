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

export interface SurveySummary {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  status: SurveyStatus;
  visibility: SurveyVisibilityMode;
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

export interface CreateInvitationInput {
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
