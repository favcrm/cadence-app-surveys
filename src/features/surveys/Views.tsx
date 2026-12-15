import { Button, DataTable, EmptyState, Notice, Select } from "@cadence/screen-ui";
import { useState } from "react";
import { computeQuestionDistribution, filterSurveys } from "../../domain/favcrm-mcp-adapter";
import type {
  SurveyInvitationItem,
  SurveyResponseItem,
  SurveyStats,
  SurveyStatus,
  SurveySummary,
  SurveyWorkflowItem,
} from "../../domain/types";
import { useLocale } from "./locale";
import {
  InvitationStatusPill,
  StatusPill,
  SurveyStatusPill,
  WorkflowStatusPill,
  visibilityLabel,
} from "./uiParts";

export function SurveysListView({
  surveys,
  onSelectSurvey,
}: {
  surveys: SurveySummary[];
  onSelectSurvey: (survey: SurveySummary) => void;
}) {
  const { t } = useLocale();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | SurveyStatus>("all");

  const filtered = filterSurveys(surveys, search, statusFilter);
  const publishedCount = surveys.filter((s) => s.status === "published").length;
  const draftCount = surveys.filter((s) => s.status === "draft").length;
  const totalResponses = surveys.reduce((sum, s) => sum + s.responseCount, 0);
  const totalBlocks = surveys.reduce((sum, s) => sum + s.blocks.length, 0);

  return (
    <div className="s-list-region">
      <div className="s-kpi-strip">
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.surveys.kpiActive}</span>
          <span className="s-kpi-value">{publishedCount}</span>
        </div>
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.surveys.kpiDrafts}</span>
          <span className="s-kpi-value">{draftCount}</span>
        </div>
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.surveys.kpiTotalResponses}</span>
          <span className="s-kpi-value">{totalResponses}</span>
        </div>
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.surveys.kpiPublishedShare}</span>
          <span className="s-kpi-value">{totalBlocks}</span>
        </div>
      </div>

      <div className="s-toolbar">
        <div className="s-toolbar-search">
          <input
            className="field"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.surveys.searchPlaceholder}
            aria-label={t.surveys.searchPlaceholder}
          />
        </div>
        <div className="s-chips">
          {(
            [
              ["all", t.surveys.filterAll],
              ["published", t.surveys.filterPublished],
              ["draft", t.surveys.filterDraft],
              ["closed", t.surveys.filterClosed],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              className="s-chip"
              aria-pressed={statusFilter === key}
              onClick={() => setStatusFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title={t.surveys.empty} />
      ) : (
        <DataTable<SurveySummary>
          label={t.sections.surveys.title}
          rows={filtered}
          rowKey={(row) => row.id}
          columns={[
            {
              key: "survey",
              header: t.surveys.colSurvey,
              cell: (row) => (
                <div className="sv-cell-stack">
                  <button
                    type="button"
                    className="s-row-link"
                    onClick={() => onSelectSurvey(row)}
                  >
                    {row.title}
                  </button>
                  <span className="sv-mono-muted">/{row.slug}</span>
                </div>
              ),
            },
            {
              key: "status",
              header: t.surveys.colStatus,
              cell: (row) => <SurveyStatusPill status={row.status} />,
            },
            {
              key: "visibility",
              header: t.surveys.colVisibility,
              cell: (row) => <span>{visibilityLabel(row.visibility, t)}</span>,
            },
            {
              key: "responses",
              header: t.surveys.colResponses,
              cell: (row) => <span className="sv-mono">{row.responseCount}</span>,
            },
            {
              key: "questions",
              header: t.surveys.colQuestions,
              cell: (row) => <span className="sv-mono">{row.blocks.length}</span>,
            },
            {
              key: "updated",
              header: t.surveys.colUpdated,
              cell: (row) => <span className="sv-mono-muted">{row.updatedAt || "—"}</span>,
            },
          ]}
        />
      )}
    </div>
  );
}

export function SurveySelector({
  surveys,
  selectedSurveyId,
  onSelectSurveyId,
}: {
  surveys: SurveySummary[];
  selectedSurveyId: string;
  onSelectSurveyId: (id: string) => void;
}) {
  const { t } = useLocale();
  if (surveys.length === 0) return null;
  return (
    <div className="s-toolbar">
      <span className="sv-note-muted">{t.insights.selectSurveyLabel}</span>
      <Select
        id="survey-picker"
        aria-label={t.insights.selectSurveyLabel}
        value={selectedSurveyId}
        onChange={onSelectSurveyId}
        options={surveys.map((s) => ({ value: s.id, label: s.title }))}
      />
    </div>
  );
}

function previewFirstAnswer(survey: SurveySummary | null, r: SurveyResponseItem): string {
  const firstId = survey?.blocks[0]?.id ?? Object.keys(r.answers)[0];
  if (!firstId) return "—";
  const val = r.answers[firstId];
  if (val === undefined || val === null || val === "") return "—";
  return Array.isArray(val) ? val.join(", ") : String(val);
}

export function InsightsView({
  surveys,
  selectedSurvey,
  stats,
  responses,
  onSelectSurveyId,
  onSelectResponse,
}: {
  surveys: SurveySummary[];
  selectedSurvey: SurveySummary | null;
  stats: SurveyStats | null;
  responses: SurveyResponseItem[];
  onSelectSurveyId: (id: string) => void;
  onSelectResponse: (resp: SurveyResponseItem) => void;
}) {
  const { t } = useLocale();
  const dist = computeQuestionDistribution(selectedSurvey, responses);

  return (
    <div className="s-list-region">
      <SurveySelector
        surveys={surveys}
        selectedSurveyId={selectedSurvey?.id ?? ""}
        onSelectSurveyId={onSelectSurveyId}
      />

      <div className="s-kpi-strip">
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.insights.kpiTotal}</span>
          <span className="s-kpi-value">{stats?.responses.total ?? responses.length}</span>
        </div>
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.insights.kpiCompleted}</span>
          <span className="s-kpi-value">
            {stats?.responses.completed ??
              responses.filter((r) => r.status === "completed").length}
          </span>
        </div>
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.insights.kpiPartial}</span>
          <span className="s-kpi-value">
            {stats?.responses.partial ??
              responses.filter((r) => r.status === "partial").length}
          </span>
        </div>
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.insights.kpiInvitesResponded}</span>
          <span className="s-kpi-value">{stats?.invitations.responded ?? 0}</span>
        </div>
      </div>

      <div className="sv-panel-box">
        <h4>
          {t.insights.distHeading}
          {selectedSurvey?.blocks[0] ? ` — ${selectedSurvey.blocks[0].label}` : ""}
        </h4>
        {dist.length === 0 ? (
          <p className="sv-note-muted">{t.insights.distEmpty}</p>
        ) : (
          <div className="sv-dist-list">
            {dist.map((bucket) => (
              <div key={bucket.label} className="sv-dist-row">
                <span className="sv-dist-label">{bucket.label}</span>
                <div className="sv-dist-track">
                  <div className="sv-dist-fill" style={{ width: `${bucket.pct}%` }} />
                </div>
                <span className="sv-mono-muted">
                  {bucket.count} ({bucket.pct}%)
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {responses.length === 0 ? (
        <EmptyState title={t.insights.empty} />
      ) : (
        <DataTable<SurveyResponseItem>
          label={t.insights.responsesHeading}
          rows={responses}
          rowKey={(row) => row.id}
          columns={[
            {
              key: "respondent",
              header: t.insights.colRespondent,
              cell: (row) => (
                <div className="sv-cell-stack">
                  <button
                    type="button"
                    className="s-row-link"
                    onClick={() => onSelectResponse(row)}
                  >
                    {row.respondentName ?? row.respondentEmail ?? row.respondentPhone ?? row.id}
                  </button>
                  <span className="sv-mono-muted">
                    {row.respondentEmail ?? row.respondentPhone ?? "—"}
                  </span>
                </div>
              ),
            },
            {
              key: "status",
              header: t.insights.colStatus,
              cell: (row) => (
                <StatusPill
                  tone={row.status === "completed" ? "ok" : "warn"}
                  label={
                    row.status === "completed"
                      ? t.insights.statusCompleted
                      : t.insights.statusPartial
                  }
                />
              ),
            },
            {
              key: "channel",
              header: t.insights.colChannel,
              cell: (row) => <span className="sv-code-chip">{row.channel ?? "direct"}</span>,
            },
            {
              key: "submitted",
              header: t.insights.colSubmitted,
              cell: (row) => <span className="sv-mono-muted">{row.submittedAt || "—"}</span>,
            },
            {
              key: "preview",
              header: t.insights.colPreview,
              cell: (row) => <span>{previewFirstAnswer(selectedSurvey, row)}</span>,
            },
          ]}
        />
      )}
    </div>
  );
}

export function InvitationsView({
  surveys,
  selectedSurvey,
  invitations,
  latestToken,
  onSelectSurveyId,
}: {
  surveys: SurveySummary[];
  selectedSurvey: SurveySummary | null;
  invitations: SurveyInvitationItem[];
  latestToken: string | null;
  onSelectSurveyId: (id: string) => void;
}) {
  const { t } = useLocale();
  return (
    <div className="s-list-region">
      <SurveySelector
        surveys={surveys}
        selectedSurveyId={selectedSurvey?.id ?? ""}
        onSelectSurveyId={onSelectSurveyId}
      />

      <Notice>
        <strong>{t.invitations.noticeTitle}</strong>
        <p className="sv-note-muted">{t.invitations.noticeBody}</p>
      </Notice>

      {latestToken && (
        <Notice>
          <span>
            {t.invitations.latestTokenBanner} <code className="sv-code-chip">{latestToken}</code>
          </span>
        </Notice>
      )}

      {invitations.length === 0 ? (
        <EmptyState title={t.invitations.empty} />
      ) : (
        <DataTable<SurveyInvitationItem>
          label={t.sections.invitations.title}
          rows={invitations}
          rowKey={(row) => row.id}
          columns={[
            {
              key: "recipient",
              header: t.invitations.colRecipient,
              cell: (row) => (
                <div className="sv-cell-stack">
                  <span style={{ fontWeight: 500 }}>
                    {row.recipientName ?? row.recipientEmail ?? row.recipientPhone ?? row.id}
                  </span>
                  <span className="sv-mono-muted">
                    {row.recipientEmail ?? row.recipientPhone ?? "—"}
                  </span>
                </div>
              ),
            },
            {
              key: "channel",
              header: t.invitations.colChannel,
              cell: (row) => <span className="sv-code-chip">{row.channel}</span>,
            },
            {
              key: "status",
              header: t.invitations.colStatus,
              cell: (row) => <InvitationStatusPill status={row.status} />,
            },
            {
              key: "created",
              header: t.invitations.colCreated,
              cell: (row) => <span className="sv-mono-muted">{row.createdAt || "—"}</span>,
            },
          ]}
        />
      )}
    </div>
  );
}

export function AutomationsView({
  surveys,
  selectedSurvey,
  workflows,
  canWrite,
  busy,
  onSelectSurveyId,
  onToggleWorkflow,
}: {
  surveys: SurveySummary[];
  selectedSurvey: SurveySummary | null;
  workflows: SurveyWorkflowItem[];
  canWrite: boolean;
  busy: boolean;
  onSelectSurveyId: (id: string) => void;
  onToggleWorkflow: (wf: SurveyWorkflowItem) => Promise<void>;
}) {
  const { t } = useLocale();
  return (
    <div className="s-list-region">
      <SurveySelector
        surveys={surveys}
        selectedSurveyId={selectedSurvey?.id ?? ""}
        onSelectSurveyId={onSelectSurveyId}
      />

      {workflows.length === 0 ? (
        <EmptyState title={t.automations.empty} />
      ) : (
        <div className="sv-workflow-list">
          {workflows.map((wf) => (
            <div key={wf.id} className="sv-card">
              <div className="sv-row-between">
                <div>
                  <h3>{wf.name}</h3>
                  <span className="sv-note-muted">{selectedSurvey?.title ?? wf.surveyId}</span>
                </div>
                <div className="sv-actions">
                  <WorkflowStatusPill status={wf.status} />
                  {canWrite && (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={busy}
                      onClick={() => void onToggleWorkflow(wf)}
                    >
                      {wf.status === "active"
                        ? t.automations.disableButton
                        : t.automations.enableButton}
                    </Button>
                  )}
                </div>
              </div>
              <div className="sv-chips-wrap">
                <span className="sv-code-chip">
                  {t.automations.triggerLabel}: {wf.trigger}
                </span>
                <span className="sv-code-chip">
                  {t.automations.conditionLabel}: {wf.conditionSummary}
                </span>
                <StatusPill
                  tone={wf.audience === "admin_alert" ? "warn" : "info"}
                  label={
                    wf.audience === "admin_alert"
                      ? t.automations.audienceAdmin
                      : t.automations.audienceCustomer
                  }
                />
                {wf.channels.map((ch) => (
                  <StatusPill key={ch} label={ch} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
