import { Button, DataTable, EmptyState, Notice, Select } from "@cadence/screen-ui";
import { useState } from "react";
import { computeQuestionDistribution, filterSurveys } from "../../domain/favcrm-mcp-adapter";
import type {
  SurveyInvitationItem,
  SurveyReport,
  SurveyResponseItem,
  SurveyStats,
  SurveyStatus,
  SurveySummary,
  SurveyWorkflowItem,
  SurveyWorkflowRunItem,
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
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyUrl = (id: string, url: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(url);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
  };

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
                  <div className="sv-chips-wrap">
                    <span className="sv-mono-muted">/{row.slug}</span>
                    {row.publicUrl && (
                      <button
                        type="button"
                        className="sv-inline-copy"
                        onClick={() => handleCopyUrl(row.id, row.publicUrl!)}
                      >
                        {copiedId === row.id ? t.invitations.copiedInviteUrl : t.surveyDrawer.copyLinkButton}
                      </button>
                    )}
                  </div>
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
  report,
  responses,
  utmSourceFilter,
  utmCampaignFilter,
  onSelectSurveyId,
  onSelectResponse,
  onChangeFilters,
}: {
  surveys: SurveySummary[];
  selectedSurvey: SurveySummary | null;
  stats: SurveyStats | null;
  report: SurveyReport | null;
  responses: SurveyResponseItem[];
  utmSourceFilter: string;
  utmCampaignFilter: string;
  onSelectSurveyId: (id: string) => void;
  onSelectResponse: (resp: SurveyResponseItem) => void;
  onChangeFilters: (next: { utmSource: string; utmCampaign: string }) => void;
}) {
  const { t } = useLocale();
  const dist = computeQuestionDistribution(selectedSurvey, responses);

  const totalCount = report?.meta.totalResponses ?? stats?.responses.total ?? responses.length;
  const completedCount =
    report?.overview.completedResponses ??
    stats?.responses.completed ??
    responses.filter((r) => r.status === "completed").length;
  const completionPct =
    report?.overview.completionRate !== undefined
      ? `${Math.round(report.overview.completionRate)}%`
      : totalCount > 0
        ? `${Math.round((completedCount / totalCount) * 100)}%`
        : "—";
  const npsLabel =
    report?.overview.npsScore !== null && report?.overview.npsScore !== undefined
      ? String(report.overview.npsScore)
      : "—";
  const avgRatingLabel =
    report?.overview.averageRating !== null && report?.overview.averageRating !== undefined
      ? `${report.overview.averageRating.toFixed(1)}★`
      : "—";
  const avgTimeLabel =
    report?.overview.averageTimeSpentSeconds !== null &&
    report?.overview.averageTimeSpentSeconds !== undefined
      ? `${Math.round(report.overview.averageTimeSpentSeconds)}s`
      : "—";
  const utmTrackedCount =
    report?.attribution.trackedResponses ??
    responses.filter(
      (r) =>
        Boolean(r.attribution?.firstTouch?.utmSource || r.attribution?.firstTouch?.utmCampaign),
    ).length;

  return (
    <div className="s-list-region">
      <SurveySelector
        surveys={surveys}
        selectedSurveyId={selectedSurvey?.id ?? ""}
        onSelectSurveyId={onSelectSurveyId}
      />

      <div className="s-kpi-strip s-kpi-strip--6">
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.insights.kpiTotal}</span>
          <span className="s-kpi-value">{totalCount}</span>
        </div>
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.insights.kpiCompletionRate}</span>
          <span className="s-kpi-value">{completionPct}</span>
        </div>
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.insights.kpiNps}</span>
          <span className="s-kpi-value">{npsLabel}</span>
        </div>
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.insights.kpiAvgRating}</span>
          <span className="s-kpi-value">{avgRatingLabel}</span>
        </div>
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.insights.kpiAvgTime}</span>
          <span className="s-kpi-value">{avgTimeLabel}</span>
        </div>
        <div className="s-kpi-cell">
          <span className="s-kpi-label">{t.insights.kpiUtmTracked}</span>
          <span className="s-kpi-value">{`${utmTrackedCount}/${totalCount}`}</span>
        </div>
      </div>

      {report && report.questions.length > 0 ? (
        <div className="sv-panel-box">
          <h4>{t.insights.allQuestionsHeading}</h4>
          <div className="sv-question-breakdown">
            {report.questions.map((q) => {
              return (
                <div key={q.blockId} className="sv-question-card">
                  <div className="sv-row-between">
                    <span className="sv-block-label">{q.label}</span>
                    <div className="sv-chips-wrap">
                      <span className="sv-code-chip">{q.type}</span>
                      <span className="sv-mono-muted">
                        {q.answered} {t.insights.answeredLabel}
                      </span>
                      {q.average !== null && q.average !== undefined && (
                        <StatusPill tone="info" label={`${t.insights.colAvgRating}: ${q.average.toFixed(1)}`} />
                      )}
                      {q.npsScore !== null && q.npsScore !== undefined && (
                        <StatusPill
                          tone={q.npsScore >= 0 ? "ok" : "warn"}
                          label={`NPS: ${q.npsScore} (${t.insights.npsPromoters} ${q.promoters ?? 0} · ${t.insights.npsPassives} ${q.passives ?? 0} · ${t.insights.npsDetractors} ${q.detractors ?? 0})`}
                        />
                      )}
                    </div>
                  </div>
                  {q.distribution && q.distribution.length > 0 && (
                    <div className="sv-dist-list">
                      {q.distribution.map((bucket) => {
                        const pct = Math.round(bucket.percentage);
                        return (
                          <div key={bucket.value} className="sv-dist-row">
                            <span className="sv-dist-label">{bucket.label || bucket.value}</span>
                            <div className="sv-dist-track">
                              <div className="sv-dist-fill" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="sv-mono-muted">
                              {bucket.count} ({pct}%)
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  {q.excerpts && q.excerpts.length > 0 && (
                    <div className="sv-excerpt-list">
                      <span className="sv-note-muted">{t.insights.excerptsHeading}</span>
                      {q.excerpts.slice(0, 4).map((ex) => (
                        <div key={ex.responseId} className="sv-excerpt-item">
                          “{ex.text}”
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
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
      )}

      <div className="sv-panel-box">
        <h4>{t.insights.attributionHeading}</h4>
        {!report ||
        (report.attribution.trackedResponses === 0 &&
          report.attribution.bySource.length === 0 &&
          report.attribution.byCampaign.length === 0 &&
          report.attribution.byReferrerHost.length === 0) ? (
          <p className="sv-note-muted">{t.insights.attributionEmpty}</p>
        ) : (
          <div className="sv-form-stack">
            {report.attribution.byCampaign.length > 0 && (
              <div className="sv-attr-table-wrap">
                <table className="sv-mini-table">
                  <thead>
                    <tr>
                      <th>{t.insights.colCampaign}</th>
                      <th>{t.insights.colSourceMedium}</th>
                      <th>{t.surveys.colResponses}</th>
                      <th>{t.insights.colCompletion}</th>
                      <th>{t.insights.colNps}</th>
                      <th>{t.insights.colAvgRating}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.attribution.byCampaign.map((row) => (
                      <tr key={`${row.key}-${row.source ?? ""}-${row.medium ?? ""}`}>
                        <td>
                          <button
                            type="button"
                            className="s-row-link"
                            onClick={() =>
                              onChangeFilters({
                                utmSource: !row.source || row.source === "(none)" ? "" : row.source,
                                utmCampaign: row.key === "(none)" ? "" : row.key,
                              })
                            }
                          >
                            {row.key}
                          </button>
                        </td>
                        <td className="sv-mono-muted">
                          {row.source ?? "—"} / {row.medium ?? "—"}
                        </td>
                        <td className="sv-mono">{row.responses}</td>
                        <td className="sv-mono">{Math.round(row.completionRate)}%</td>
                        <td className="sv-mono">{row.npsScore ?? "—"}</td>
                        <td className="sv-mono">
                          {row.averageRating !== null && row.averageRating !== undefined
                            ? `${row.averageRating.toFixed(1)}★`
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="sv-attr-strips">
              {report.attribution.bySource.length > 0 && (
                <div className="sv-chips-wrap">
                  <span className="sv-note-muted">{t.insights.bySourceHeading}:</span>
                  {report.attribution.bySource.map((s) => (
                    <StatusPill key={s.key} label={`${s.key} (${s.responses})`} />
                  ))}
                </div>
              )}
              {(report.attribution.byClickPlatform.google > 0 ||
                report.attribution.byClickPlatform.meta > 0 ||
                report.attribution.byClickPlatform.tiktok > 0) && (
                <div className="sv-chips-wrap">
                  <span className="sv-note-muted">{t.insights.byClickPlatformHeading}:</span>
                  {Object.entries(report.attribution.byClickPlatform)
                    .filter(([, count]) => count > 0)
                    .map(([platform, count]) => (
                      <StatusPill key={platform} tone="info" label={`${platform} (${count})`} />
                    ))}
                </div>
              )}
              {report.attribution.byReferrerHost.length > 0 && (
                <div className="sv-chips-wrap">
                  <span className="sv-note-muted">{t.insights.byReferrerHeading}:</span>
                  {report.attribution.byReferrerHost.map((r) => (
                    <StatusPill key={r.host} label={`${r.host} (${r.responses})`} />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="s-toolbar">
        <input
          className="field s-toolbar-search"
          aria-label={t.insights.filterUtmSourcePlaceholder}
          placeholder={t.insights.filterUtmSourcePlaceholder}
          value={utmSourceFilter}
          onChange={(e) =>
            onChangeFilters({ utmSource: e.target.value, utmCampaign: utmCampaignFilter })
          }
        />
        <input
          className="field s-toolbar-search"
          aria-label={t.insights.filterUtmCampaignPlaceholder}
          placeholder={t.insights.filterUtmCampaignPlaceholder}
          value={utmCampaignFilter}
          onChange={(e) =>
            onChangeFilters({ utmSource: utmSourceFilter, utmCampaign: e.target.value })
          }
        />
        {(utmSourceFilter || utmCampaignFilter) && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onChangeFilters({ utmSource: "", utmCampaign: "" })}
          >
            {t.insights.clearFilterButton}
          </Button>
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
              key: "utm",
              header: t.insights.colUtm,
              cell: (row) => {
                const label =
                  row.attribution?.firstTouch?.utmCampaign ??
                  row.attribution?.submissionTouch?.utmCampaign ??
                  row.attribution?.firstTouch?.utmSource ??
                  "—";
                return <span className="sv-code-chip">{label}</span>;
              },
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
  latestInviteUrl,
  onSelectSurveyId,
}: {
  surveys: SurveySummary[];
  selectedSurvey: SurveySummary | null;
  invitations: SurveyInvitationItem[];
  latestToken: string | null;
  latestInviteUrl: string | null;
  onSelectSurveyId: (id: string) => void;
}) {
  const { t } = useLocale();
  const [copiedInvite, setCopiedInvite] = useState(false);

  const handleCopyInviteUrl = () => {
    if (!latestInviteUrl) return;
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(latestInviteUrl);
    }
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 1500);
  };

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

      {(latestInviteUrl || latestToken) && (
        <Notice>
          <div className="sv-form-stack">
            {latestInviteUrl && (
              <div className="sv-link-row">
                <span>{t.invitations.latestInviteUrlBanner}</span>
                <div className="sv-chips-wrap">
                  <code className="sv-code-chip sv-code-block">{latestInviteUrl}</code>
                  <Button variant="secondary" size="sm" onClick={handleCopyInviteUrl}>
                    {copiedInvite ? t.invitations.copiedInviteUrl : t.invitations.copyInviteUrlButton}
                  </Button>
                </div>
              </div>
            )}
            {latestToken && (
              <span>
                {t.invitations.latestTokenBanner} <code className="sv-code-chip">{latestToken}</code>
              </span>
            )}
          </div>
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
  workflowRuns,
  canWrite,
  busy,
  onSelectSurveyId,
  onToggleWorkflow,
}: {
  surveys: SurveySummary[];
  selectedSurvey: SurveySummary | null;
  workflows: SurveyWorkflowItem[];
  workflowRuns: SurveyWorkflowRunItem[];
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

      <div className="sv-panel-box">
        <h4>{t.automations.runsHeading}</h4>
        {workflowRuns.length === 0 ? (
          <p className="sv-note-muted">{t.automations.runsEmpty}</p>
        ) : (
          <DataTable<SurveyWorkflowRunItem>
            label={t.automations.runsHeading}
            rows={workflowRuns}
            rowKey={(row) => row.id}
            columns={[
              {
                key: "workflow",
                header: t.automations.colWorkflow,
                cell: (row) => (
                  <span style={{ fontWeight: 500 }}>
                    {row.workflowName ?? row.workflowId}
                  </span>
                ),
              },
              {
                key: "status",
                header: t.automations.colRunStatus,
                cell: (row) => (
                  <StatusPill
                    tone={
                      row.status === "sent" || row.status === "completed"
                        ? "ok"
                        : row.status === "failed"
                          ? "fail"
                          : "info"
                    }
                    label={row.status}
                  />
                ),
              },
              {
                key: "triggered",
                header: t.automations.colTriggeredAt,
                cell: (row) => (
                  <span className="sv-mono-muted">{row.startedAt ?? row.createdAt ?? "—"}</span>
                ),
              },
              {
                key: "note",
                header: t.automations.colRunNote,
                cell: (row) => (
                  <span className="sv-note-muted">
                    {row.errorMessage ?? row.responseId ?? "—"}
                  </span>
                ),
              },
            ]}
          />
        )}
      </div>
    </div>
  );
}
