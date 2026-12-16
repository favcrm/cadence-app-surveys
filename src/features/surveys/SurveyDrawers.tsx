import {
  Button,
  Detail,
  DrawerShell,
  ErrorNotice,
  Field,
  Notice,
  Select,
} from "@cadence/screen-ui";
import { useState, type FormEvent } from "react";
import { useUnsavedEdits } from "../../bridge/leave";
import {
  buildUtmUrl,
  createFavcrmMcpAdapter,
  summarizeCondition,
  type ConnectionTarget,
} from "../../domain/favcrm-mcp-adapter";
import type {
  SurveyResponseItem,
  SurveySummary,
  SurveyUtmParams,
  SurveyVisibilityMode,
} from "../../domain/types";
import { useLocale } from "./locale";
import { StatusPill, SurveyStatusPill, visibilityLabel } from "./uiParts";

type Adapter = ReturnType<typeof createFavcrmMcpAdapter>;

export function SurveyDetailDrawer({
  adapter,
  connection,
  survey,
  canWrite,
  onClose,
  onMutated,
}: {
  adapter: Adapter;
  connection: ConnectionTarget;
  survey: SurveySummary;
  canWrite: boolean;
  onClose: () => void;
  onMutated: () => Promise<void>;
}) {
  const { t } = useLocale();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [utmSource, setUtmSource] = useState("instagram");
  const [utmMedium, setUtmMedium] = useState("paid_social");
  const [utmCampaign, setUtmCampaign] = useState("");
  const [utmContent, setUtmContent] = useState("");

  const handleStatusChange = async (status: "published" | "closed" | "draft") => {
    if (!canWrite || busy) return;
    setBusy(true);
    setErr(null);
    setNotice(null);
    try {
      await adapter.updateSurvey(connection, { surveyId: survey.id, status });
      await onMutated();
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Could not update survey status.");
    } finally {
      setBusy(false);
    }
  };

  const handleArchive = async () => {
    if (!canWrite || busy) return;
    setBusy(true);
    setErr(null);
    try {
      await adapter.archiveSurvey(connection, survey.id);
      await onMutated();
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Could not archive survey.");
    } finally {
      setBusy(false);
    }
  };

  const handleCopyText = (text: string, message: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(text);
    }
    setNotice(message);
  };

  const handleCopySlug = () => {
    handleCopyText(survey.slug, t.surveyDrawer.copiedSlug);
  };

  const utmParams: SurveyUtmParams = {
    utmSource: utmSource.trim() || undefined,
    utmMedium: utmMedium.trim() || undefined,
    utmCampaign: utmCampaign.trim() || undefined,
    utmContent: utmContent.trim() || undefined,
  };
  const trackedUrl = survey.publicUrl ? buildUtmUrl(survey.publicUrl, utmParams) : null;

  return (
    <DrawerShell
      kind="survey"
      label={survey.title}
      title={survey.title}
      subtitle={`/${survey.slug} · ${visibilityLabel(survey.visibility, t)}`}
      pills={
        <>
          <SurveyStatusPill status={survey.status} />
          <StatusPill label={`${survey.responseCount} ${t.surveys.colResponses}`} />
        </>
      }
      onClose={onClose}
      secondary={
        <Button variant="secondary" size="sm" onClick={onClose}>
          {t.close}
        </Button>
      }
      tabs={[
        {
          id: "detail",
          label: t.sections.surveys.title,
          panel: (
            <div className="sv-form-stack">
              <Detail
                label={survey.title}
                items={[
                  { key: "slug", term: "Slug", value: `/${survey.slug}` },
                  {
                    key: "vis",
                    term: t.surveys.colVisibility,
                    value: visibilityLabel(survey.visibility, t),
                  },
                  {
                    key: "resp",
                    term: t.surveys.colResponses,
                    value: String(survey.responseCount),
                  },
                  { key: "updated", term: t.surveys.colUpdated, value: survey.updatedAt || "—" },
                ]}
              />

              {err && <ErrorNotice>{err}</ErrorNotice>}
              {notice && <Notice>{notice}</Notice>}

              {survey.publicUrl && (
                <div className="sv-panel-box">
                  <h4>{t.surveyDrawer.shareUtmHeading}</h4>
                  <div className="sv-link-row">
                    <span className="sv-note-muted">{t.surveyDrawer.publicUrlLabel}</span>
                    <code className="sv-code-chip sv-code-block">{survey.publicUrl}</code>
                    <div className="sv-actions">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleCopyText(survey.publicUrl!, t.surveyDrawer.copiedLink)}
                      >
                        {t.surveyDrawer.copyLinkButton}
                      </Button>
                      <a
                        className="btn btn-secondary btn-sm"
                        href={survey.publicUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {t.surveyDrawer.openLinkButton}
                      </a>
                    </div>
                  </div>
                  <div className="sv-utm-grid">
                    <Field label={t.surveyDrawer.utmSourceLabel}>
                      {(c) => (
                        <input
                          {...c}
                          className="field"
                          placeholder="instagram"
                          value={utmSource}
                          onChange={(e) => setUtmSource(e.target.value)}
                        />
                      )}
                    </Field>
                    <Field label={t.surveyDrawer.utmMediumLabel}>
                      {(c) => (
                        <input
                          {...c}
                          className="field"
                          placeholder="paid_social"
                          value={utmMedium}
                          onChange={(e) => setUtmMedium(e.target.value)}
                        />
                      )}
                    </Field>
                    <Field label={t.surveyDrawer.utmCampaignLabel}>
                      {(c) => (
                        <input
                          {...c}
                          className="field"
                          placeholder="hk_q4_cx_demo"
                          value={utmCampaign}
                          onChange={(e) => setUtmCampaign(e.target.value)}
                        />
                      )}
                    </Field>
                    <Field label={t.surveyDrawer.utmContentLabel}>
                      {(c) => (
                        <input
                          {...c}
                          className="field"
                          placeholder="story_cta"
                          value={utmContent}
                          onChange={(e) => setUtmContent(e.target.value)}
                        />
                      )}
                    </Field>
                  </div>
                  {trackedUrl && (
                    <div className="sv-link-row">
                      <span className="sv-note-muted">{t.surveyDrawer.trackedLinkLabel}</span>
                      <code className="sv-code-chip sv-code-block">{trackedUrl}</code>
                      <div className="sv-actions">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleCopyText(trackedUrl, t.surveyDrawer.copiedLink)}
                        >
                          {t.surveyDrawer.copyLinkButton}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {survey.status === "draft" && (
                <div className="sv-boundary-callout">
                  <strong>{t.surveyDrawer.draftGuardTitle}</strong>
                  <span>{t.surveyDrawer.draftGuardBody}</span>
                  <div className="sv-actions">
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={!canWrite || busy}
                      onClick={() => void handleStatusChange("published")}
                    >
                      {t.surveyDrawer.approvePublishButton}
                    </Button>
                    <Button variant="secondary" size="sm" onClick={handleCopySlug}>
                      {t.surveyDrawer.copySlugButton}
                    </Button>
                  </div>
                </div>
              )}

              {survey.status !== "draft" && (
                <div className="sv-actions">
                  <Button variant="secondary" size="sm" onClick={handleCopySlug}>
                    {t.surveyDrawer.copySlugButton}
                  </Button>
                  {survey.status === "published" && (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={!canWrite || busy}
                      onClick={() => void handleStatusChange("closed")}
                    >
                      {t.surveyDrawer.closeSurveyButton}
                    </Button>
                  )}
                  {survey.status === "closed" && (
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={!canWrite || busy}
                      onClick={() => void handleStatusChange("draft")}
                    >
                      {t.surveyDrawer.reopenDraftButton}
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={!canWrite || busy}
                    onClick={() => void handleArchive()}
                  >
                    {t.surveyDrawer.archiveSurveyButton}
                  </Button>
                </div>
              )}

              <div className="sv-panel-box">
                <h4>{t.surveyDrawer.blocksHeading}</h4>
                {survey.blocks.length === 0 ? (
                  <p className="sv-note-muted">{t.surveyDrawer.noBlocks}</p>
                ) : (
                  <div className="sv-blocks-list">
                    {survey.blocks.map((block, index) => {
                      const condText = summarizeCondition(block.visibilityCondition);
                      return (
                        <div key={block.id} className="sv-block-card">
                          <div className="sv-chips-wrap">
                            <span className="sv-code-chip">
                              Q{index + 1} · {block.type}
                            </span>
                            {block.required && (
                              <StatusPill tone="info" label={t.surveyDrawer.requiredPill} />
                            )}
                            {condText && (
                              <StatusPill
                                tone="warn"
                                label={`${t.surveyDrawer.conditionPrefix}${condText}`}
                              />
                            )}
                          </div>
                          <div className="sv-block-label">{block.label}</div>
                          {block.options.length > 0 && (
                            <div className="sv-chips-wrap">
                              {block.options.map((opt) => (
                                <span key={opt.value} className="sv-code-chip">
                                  {opt.label}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="sv-boundary-callout">
                <strong>{t.surveyDrawer.boundaryTitle}</strong>
                <span>{t.surveyDrawer.boundaryBody}</span>
              </div>
            </div>
          ),
        },
      ]}
    />
  );
}

export function ResponseDetailDrawer({
  survey,
  response,
  onClose,
}: {
  survey: SurveySummary | null;
  response: SurveyResponseItem;
  onClose: () => void;
}) {
  const { t } = useLocale();
  const displayName =
    response.respondentName ??
    response.respondentEmail ??
    response.respondentPhone ??
    response.id;

  const entries = Object.entries(response.answers);
  const labelFor = (key: string) =>
    survey?.blocks.find((b) => b.id === key)?.label ?? key;

  return (
    <DrawerShell
      kind="response"
      label={displayName}
      title={displayName}
      subtitle={`${response.submittedAt || "—"} · ${response.channel ?? "direct"}`}
      pills={
        <StatusPill
          tone={response.status === "completed" ? "ok" : "warn"}
          label={
            response.status === "completed"
              ? t.insights.statusCompleted
              : t.insights.statusPartial
          }
        />
      }
      onClose={onClose}
      secondary={
        <Button variant="secondary" size="sm" onClick={onClose}>
          {t.close}
        </Button>
      }
      tabs={[
        {
          id: "answers",
          label: t.insights.answersHeading,
          panel: (
            <div className="sv-form-stack">
              <Detail
                label={displayName}
                items={[
                  { key: "email", term: "Email", value: response.respondentEmail ?? "—" },
                  { key: "phone", term: "Phone", value: response.respondentPhone ?? "—" },
                  { key: "channel", term: t.insights.colChannel, value: response.channel ?? "direct" },
                  { key: "submitted", term: t.insights.colSubmitted, value: response.submittedAt || "—" },
                ]}
              />

              {response.scores && Object.keys(response.scores).length > 0 && (
                <div className="sv-panel-box">
                  <h4>{t.insights.scoresHeading}</h4>
                  <div className="sv-chips-wrap">
                    {Object.entries(response.scores).map(([k, v]) => (
                      <StatusPill key={k} tone="info" label={`${k}: ${v}`} />
                    ))}
                  </div>
                </div>
              )}

              {(response.attribution || response.referrer) && (() => {
                const clickEntries = Object.entries({
                  ...(response.attribution?.firstTouch?.clickIds ?? {}),
                  ...(response.attribution?.submissionTouch?.clickIds ?? {}),
                }).filter(([, v]) => Boolean(v));
                return (
                  <div className="sv-panel-box">
                    <h4>{t.insights.attributionDrawerHeading}</h4>
                    <Detail
                      label={t.insights.attributionDrawerHeading}
                      items={[
                        ...(response.attribution?.firstTouch
                          ? [
                              {
                                key: "first-touch",
                                term: t.insights.firstTouchLabel,
                                value:
                                  [
                                    response.attribution.firstTouch.utmSource,
                                    response.attribution.firstTouch.utmMedium,
                                    response.attribution.firstTouch.utmCampaign,
                                  ]
                                    .filter(Boolean)
                                    .join(" / ") || "—",
                              },
                            ]
                          : []),
                        ...(response.attribution?.submissionTouch
                          ? [
                              {
                                key: "sub-touch",
                                term: t.insights.submissionTouchLabel,
                                value:
                                  [
                                    response.attribution.submissionTouch.utmSource,
                                    response.attribution.submissionTouch.utmMedium,
                                    response.attribution.submissionTouch.utmCampaign,
                                  ]
                                    .filter(Boolean)
                                    .join(" / ") || "—",
                              },
                            ]
                          : []),
                        ...(clickEntries.length > 0
                          ? [
                              {
                                key: "click-ids",
                                term: t.insights.clickIdsLabel,
                                value: clickEntries.map(([k, v]) => `${k}: ${v}`).join(", "),
                              },
                            ]
                          : []),
                        ...(response.referrer
                          ? [
                              {
                                key: "referrer",
                                term: t.insights.referrerLabel,
                                value: response.referrer,
                              },
                            ]
                          : []),
                      ]}
                    />
                  </div>
                );
              })()}

              <div className="sv-panel-box">
                <h4>{t.insights.answersHeading}</h4>
                {entries.map(([key, value]) => (
                  <div key={key} className="sv-block-card">
                    <div className="sv-note-muted">{labelFor(key)}</div>
                    <div className="sv-block-label">
                      {Array.isArray(value) ? value.join(", ") : String(value ?? "—")}
                    </div>
                  </div>
                ))}
              </div>

              <div className="sv-boundary-callout">
                <strong>{t.insights.crmBoundaryTitle}</strong>
                <span>{t.insights.crmBoundaryBody}</span>
              </div>
            </div>
          ),
        },
      ]}
    />
  );
}

export function CreateSurveyDrawer({
  adapter,
  connection,
  onClose,
  onCreated,
}: {
  adapter: Adapter;
  connection: ConnectionTarget;
  onClose: () => void;
  onCreated: () => Promise<void>;
}) {
  const { t } = useLocale();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<SurveyVisibilityMode>("public");
  const [q1Label, setQ1Label] = useState("How satisfied are you with your recent experience (1–5)?");
  const [q1Type, setQ1Type] = useState("rating");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useUnsavedEdits({ title: "" }, { title });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || busy) return;
    setBusy(true);
    setErr(null);
    try {
      await adapter.createSurvey(connection, {
        title: title.trim(),
        description: description.trim() || undefined,
        status: "draft",
        visibility,
        questionBlocks: [
          {
            id: "q1",
            type: q1Type,
            label: q1Label.trim() || "Overall rating",
            required: true,
            ...(q1Type === "rating"
              ? { options: ["5", "4", "3", "2", "1"] }
              : q1Type === "single_choice"
                ? { options: ["Yes", "No"] }
                : {}),
          },
        ],
      });
      await onCreated();
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Could not create draft survey.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DrawerShell
      kind="create-survey"
      label={t.modals.createSurveyTitle}
      title={t.modals.createSurveyTitle}
      subtitle="status: draft"
      onClose={onClose}
      secondary={
        <Button variant="secondary" size="sm" onClick={onClose}>
          {t.cancel}
        </Button>
      }
      tabs={[
        {
          id: "create",
          label: t.modals.createSurveyTitle,
          panel: (
            <form className="sv-form-stack" noValidate onSubmit={(e) => void handleSubmit(e)}>
              {err && <ErrorNotice>{err}</ErrorNotice>}
              <Field label={t.modals.titleLabel}>
                {(c) => (
                  <input
                    {...c}
                    className="field"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Post-Booking CSAT Pulse"
                  />
                )}
              </Field>
              <Field label={t.modals.descLabel}>
                {(c) => (
                  <input
                    {...c}
                    className="field"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                )}
              </Field>
              <Field label={t.modals.visibilityLabel}>
                {(c) => (
                  <Select
                    id={c.id}
                    value={visibility}
                    onChange={(v) => setVisibility(v as SurveyVisibilityMode)}
                    options={[
                      { value: "public", label: t.surveys.visPublic },
                      { value: "members_only", label: t.surveys.visMembers },
                      { value: "token_only", label: t.surveys.visInvite },
                      { value: "private", label: t.surveys.visPrivate },
                    ]}
                  />
                )}
              </Field>
              <Field label={t.modals.q1TypeLabel}>
                {(c) => (
                  <Select
                    id={c.id}
                    value={q1Type}
                    onChange={setQ1Type}
                    options={[
                      { value: "rating", label: "Rating (1–5)" },
                      { value: "single_choice", label: "Single choice" },
                      { value: "textarea", label: "Long text" },
                    ]}
                  />
                )}
              </Field>
              <Field label={t.modals.q1Label}>
                {(c) => (
                  <input
                    {...c}
                    className="field"
                    value={q1Label}
                    onChange={(e) => setQ1Label(e.target.value)}
                  />
                )}
              </Field>
              <Button type="submit" variant="primary" size="sm" disabled={busy || !title.trim()}>
                {t.modals.createSurveySave}
              </Button>
            </form>
          ),
        },
      ]}
    />
  );
}

export function CreateInvitationDrawer({
  adapter,
  connection,
  surveyId,
  onClose,
  onCreated,
}: {
  adapter: Adapter;
  connection: ConnectionTarget;
  surveyId: string;
  onClose: () => void;
  onCreated: (created: { token: string | null; inviteUrl?: string | null }) => Promise<void>;
}) {
  const { t } = useLocale();
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientPhone, setRecipientPhone] = useState("");
  const [channel, setChannel] = useState("whatsapp");
  const [utmSource, setUtmSource] = useState("");
  const [utmMedium, setUtmMedium] = useState("");
  const [utmCampaign, setUtmCampaign] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useUnsavedEdits({ recipientName: "" }, { recipientName });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setErr(null);
    try {
      const inv = await adapter.createInvitation(connection, {
        surveyId,
        recipientName: recipientName.trim() || undefined,
        recipientEmail: recipientEmail.trim() || undefined,
        recipientPhone: recipientPhone.trim() || undefined,
        channel,
        utmSource: utmSource.trim() || undefined,
        utmMedium: utmMedium.trim() || undefined,
        utmCampaign: utmCampaign.trim() || undefined,
      });
      await onCreated({ token: inv.token, inviteUrl: inv.inviteUrl ?? null });
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Could not create invitation.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DrawerShell
      kind="create-invite"
      label={t.modals.createInviteTitle}
      title={t.modals.createInviteTitle}
      onClose={onClose}
      secondary={
        <Button variant="secondary" size="sm" onClick={onClose}>
          {t.cancel}
        </Button>
      }
      tabs={[
        {
          id: "invite",
          label: t.sections.invitations.title,
          panel: (
            <form className="sv-form-stack" noValidate onSubmit={(e) => void handleSubmit(e)}>
              {err && <ErrorNotice>{err}</ErrorNotice>}
              <Field label={t.modals.recipientNameLabel}>
                {(c) => (
                  <input
                    {...c}
                    className="field"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                  />
                )}
              </Field>
              <Field label={t.modals.recipientEmailLabel}>
                {(c) => (
                  <input
                    {...c}
                    className="field"
                    type="email"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                  />
                )}
              </Field>
              <Field label={t.modals.recipientPhoneLabel}>
                {(c) => (
                  <input
                    {...c}
                    className="field"
                    value={recipientPhone}
                    onChange={(e) => setRecipientPhone(e.target.value)}
                  />
                )}
              </Field>
              <Field label={t.modals.channelLabel}>
                {(c) => (
                  <Select
                    id={c.id}
                    value={channel}
                    onChange={setChannel}
                    options={[
                      { value: "whatsapp", label: "WhatsApp" },
                      { value: "email", label: "Email" },
                      { value: "link", label: "Tracked Link" },
                    ]}
                  />
                )}
              </Field>
              <div className="sv-utm-grid">
                <Field label={t.modals.utmSourceLabel}>
                  {(c) => (
                    <input
                      {...c}
                      className="field"
                      placeholder="whatsapp"
                      value={utmSource}
                      onChange={(e) => setUtmSource(e.target.value)}
                    />
                  )}
                </Field>
                <Field label={t.modals.utmMediumLabel}>
                  {(c) => (
                    <input
                      {...c}
                      className="field"
                      placeholder="broadcast"
                      value={utmMedium}
                      onChange={(e) => setUtmMedium(e.target.value)}
                    />
                  )}
                </Field>
              </div>
              <Field label={t.modals.utmCampaignLabel}>
                {(c) => (
                  <input
                    {...c}
                    className="field"
                    placeholder="hk_q4_vip_followup"
                    value={utmCampaign}
                    onChange={(e) => setUtmCampaign(e.target.value)}
                  />
                )}
              </Field>
              <Button type="submit" variant="primary" size="sm" disabled={busy}>
                {t.modals.createInviteSave}
              </Button>
            </form>
          ),
        },
      ]}
    />
  );
}

export function CreateWorkflowDrawer({
  adapter,
  connection,
  surveyId,
  onClose,
  onCreated,
}: {
  adapter: Adapter;
  connection: ConnectionTarget;
  surveyId: string;
  onClose: () => void;
  onCreated: () => Promise<void>;
}) {
  const { t } = useLocale();
  const [name, setName] = useState("Low CSAT Detractor Alert");
  const [trigger, setTrigger] = useState("survey_response_submitted");
  const [maxScore, setMaxScore] = useState("3");
  const [alertTitle, setAlertTitle] = useState("Low survey rating received");
  const [alertBody, setAlertBody] = useState("A respondent scored 3 or below and needs follow-up.");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useUnsavedEdits({ name: "Low CSAT Detractor Alert" }, { name });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    setErr(null);
    const parsedScore = Number(maxScore);
    try {
      await adapter.upsertWorkflow(connection, {
        surveyId,
        name: name.trim(),
        status: "active",
        trigger,
        graph: {
          trigger,
          nodes: [
            {
              id: "node_1",
              type: "admin_alert",
              title: alertTitle.trim() || name.trim(),
              body: alertBody.trim() || "Survey automation alert",
              channels: { email: true },
              conditions: Number.isFinite(parsedScore) ? { maxScore: parsedScore } : {},
            },
          ],
          edges: [],
        },
      });
      await onCreated();
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Could not save workflow.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <DrawerShell
      kind="create-workflow"
      label={t.modals.createWorkflowTitle}
      title={t.modals.createWorkflowTitle}
      onClose={onClose}
      secondary={
        <Button variant="secondary" size="sm" onClick={onClose}>
          {t.cancel}
        </Button>
      }
      tabs={[
        {
          id: "workflow",
          label: t.sections.automations.title,
          panel: (
            <form className="sv-form-stack" noValidate onSubmit={(e) => void handleSubmit(e)}>
              {err && <ErrorNotice>{err}</ErrorNotice>}
              <Field label={t.modals.workflowNameLabel}>
                {(c) => (
                  <input
                    {...c}
                    className="field"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                )}
              </Field>
              <Field label={t.modals.workflowTriggerLabel}>
                {(c) => (
                  <Select
                    id={c.id}
                    value={trigger}
                    onChange={setTrigger}
                    options={[
                      { value: "survey_response_submitted", label: "survey_response_submitted" },
                      { value: "survey_completed", label: "survey_completed" },
                    ]}
                  />
                )}
              </Field>
              <Field label={t.modals.workflowMaxScoreLabel}>
                {(c) => (
                  <input
                    {...c}
                    className="field"
                    type="number"
                    min={0}
                    max={10}
                    value={maxScore}
                    onChange={(e) => setMaxScore(e.target.value)}
                  />
                )}
              </Field>
              <Field label={t.modals.workflowAlertTitleLabel}>
                {(c) => (
                  <input
                    {...c}
                    className="field"
                    value={alertTitle}
                    onChange={(e) => setAlertTitle(e.target.value)}
                  />
                )}
              </Field>
              <Field label={t.modals.workflowAlertBodyLabel}>
                {(c) => (
                  <input
                    {...c}
                    className="field"
                    value={alertBody}
                    onChange={(e) => setAlertBody(e.target.value)}
                  />
                )}
              </Field>
              <Button type="submit" variant="primary" size="sm" disabled={busy || !name.trim()}>
                {t.modals.createWorkflowSave}
              </Button>
            </form>
          ),
        },
      ]}
    />
  );
}
