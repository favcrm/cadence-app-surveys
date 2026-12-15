import { Button, ErrorNotice, Notice } from "@cadence/screen-ui";
import type {
  ConnectionResolution,
  SurveyInvitationStatus,
  SurveyStatus,
  SurveyVisibilityMode,
  SurveyWorkflowStatus,
} from "../../domain/types";
import { useLocale } from "./locale";

export type PillTone = "neutral" | "ok" | "warn" | "fail" | "info";

export function StatusPill({ tone = "neutral", label }: { tone?: PillTone; label: string }) {
  return (
    <span className="s-pill" data-tone={tone}>
      {label}
    </span>
  );
}

export function SurveyStatusPill({ status }: { status: SurveyStatus }) {
  const { t } = useLocale();
  const labelMap: Record<SurveyStatus, string> = {
    published: t.surveys.statusPublished,
    draft: t.surveys.statusDraft,
    closed: t.surveys.statusClosed,
    archived: t.surveys.statusArchived,
  };
  const tone: PillTone =
    status === "published" ? "ok" : status === "draft" ? "warn" : "neutral";
  return <StatusPill tone={tone} label={labelMap[status]} />;
}

export function visibilityLabel(mode: SurveyVisibilityMode, t: ReturnType<typeof useLocale>["t"]): string {
  switch (mode) {
    case "public":
      return t.surveys.visPublic;
    case "members_only":
      return t.surveys.visMembers;
    case "token_only":
      return t.surveys.visInvite;
    case "private":
      return t.surveys.visPrivate;
  }
}

export function InvitationStatusPill({ status }: { status: SurveyInvitationStatus }) {
  const { t } = useLocale();
  const labelMap: Record<SurveyInvitationStatus, string> = {
    pending: t.invitations.statusPending,
    sent: t.invitations.statusSent,
    opened: t.invitations.statusOpened,
    responded: t.invitations.statusResponded,
    expired: t.invitations.statusExpired,
    revoked: t.invitations.statusRevoked,
  };
  const tone: PillTone =
    status === "responded"
      ? "ok"
      : status === "opened" || status === "sent"
        ? "info"
        : status === "expired" || status === "revoked"
          ? "fail"
          : "warn";
  return <StatusPill tone={tone} label={labelMap[status]} />;
}

export function WorkflowStatusPill({ status }: { status: SurveyWorkflowStatus }) {
  const { t } = useLocale();
  const label =
    status === "active"
      ? t.automations.statusActive
      : status === "draft"
        ? t.automations.statusDraft
        : t.automations.statusDisabled;
  const tone: PillTone = status === "active" ? "ok" : status === "draft" ? "warn" : "neutral";
  return <StatusPill tone={tone} label={label} />;
}

export function ConnectionBanner({
  resolution,
  canConnect,
  busy,
  error,
  onConnect,
  onRetry,
}: {
  resolution: ConnectionResolution;
  canConnect: boolean;
  busy: boolean;
  error: string | null;
  onConnect: (reconnectId?: string | null) => void;
  onRetry: () => void;
}) {
  const { t } = useLocale();

  if (resolution.state === "refused") {
    return (
      <div className="s-connect-card" role="region" aria-label={t.connection.refusedTitle}>
        <h3>{t.connection.refusedTitle}</h3>
        <ErrorNotice>{error ?? resolution.message ?? t.unreachable}</ErrorNotice>
        <Button variant="secondary" size="sm" disabled={busy} onClick={onRetry}>
          {t.refresh}
        </Button>
      </div>
    );
  }

  if (resolution.state === "needs_review") {
    return (
      <div className="s-connect-card" role="region" aria-label={t.connection.needsReviewTitle}>
        <h3>{t.connection.needsReviewTitle}</h3>
        <Notice>{t.connection.needsReviewBody}</Notice>
        <Button variant="secondary" size="sm" disabled={busy} onClick={onRetry}>
          {t.refresh}
        </Button>
      </div>
    );
  }

  if (resolution.state === "scope_missing") {
    return (
      <div className="s-connect-card" role="region" aria-label={t.connection.scopeMissingTitle}>
        <h3>{t.connection.scopeMissingTitle}</h3>
        <p>{t.connection.scopeMissingBody}</p>
        {error && <ErrorNotice>{error}</ErrorNotice>}
        {canConnect && (
          <Button
            variant="primary"
            size="sm"
            disabled={busy}
            onClick={() => onConnect(resolution.connection?.id)}
          >
            {t.connection.grantReadButton}
          </Button>
        )}
      </div>
    );
  }

  if (resolution.state === "auth_expired") {
    return (
      <div className="s-connect-card" role="region" aria-label={t.connection.authExpiredTitle}>
        <h3>{t.connection.authExpiredTitle}</h3>
        <p>{t.connection.authExpiredBody}</p>
        {error && <ErrorNotice>{error}</ErrorNotice>}
        {canConnect && (
          <Button
            variant="primary"
            size="sm"
            disabled={busy}
            onClick={() => onConnect(resolution.connection?.id)}
          >
            {t.connection.reconnectButton}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="s-connect-card" role="region" aria-label={t.connection.unconnectedTitle}>
      <h3>{t.connection.unconnectedTitle}</h3>
      <p>{t.connection.unconnectedBody}</p>
      {error && <ErrorNotice>{error}</ErrorNotice>}
      {canConnect && (
        <Button variant="primary" size="sm" disabled={busy} onClick={() => onConnect(null)}>
          {t.connection.connectButton}
        </Button>
      )}
    </div>
  );
}

export function WriteScopeBanner({
  busy,
  onAuthorizeWrite,
}: {
  busy: boolean;
  onAuthorizeWrite: () => void;
}) {
  const { t } = useLocale();
  return (
    <Notice>
      <div className="sv-row-between">
        <div>
          <strong>{t.connection.writeBannerTitle}</strong>
          <p className="sv-note-muted">{t.connection.writeBannerBody}</p>
        </div>
        <Button variant="primary" size="sm" disabled={busy} onClick={onAuthorizeWrite}>
          {t.connection.authorizeWriteButton}
        </Button>
      </div>
    </Notice>
  );
}

export function ModuleDisabledCard() {
  const { t } = useLocale();
  return (
    <div className="s-connect-card">
      <Notice>{t.moduleDisabled}</Notice>
    </div>
  );
}
