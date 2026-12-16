import { Button, ErrorNotice, Loading, Notice } from "@cadence/screen-ui";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { scopeError, useCanvasReadOnly, useScope } from "../../bridge/scope";
import { clientFor } from "../../bridge/services";
import {
  createFavcrmMcpAdapter,
  hasSurveysWriteScope,
  isModuleDisabledError,
  type ConnectionTarget,
} from "../../domain/favcrm-mcp-adapter";
import type {
  ConnectionResolution,
  SurveyInvitationItem,
  SurveyReport,
  SurveyResponseItem,
  SurveyStats,
  SurveySummary,
  SurveyWorkflowItem,
  SurveyWorkflowRunItem,
} from "../../domain/types";
import { SurveysLocaleProvider, useLocale } from "./locale";
import {
  CreateInvitationDrawer,
  CreateSurveyDrawer,
  CreateWorkflowDrawer,
  ResponseDetailDrawer,
  SurveyDetailDrawer,
} from "./SurveyDrawers";
import {
  ConnectionBanner,
  ModuleDisabledCard,
  StatusPill,
  WriteScopeBanner,
} from "./uiParts";
import { AutomationsView, InsightsView, InvitationsView, SurveysListView } from "./Views";
import "./surveys.css";

const HOST_PUSH_TIMEOUT_MS = 15000;

function initialLocale(): "en" | "zh-TW" {
  return typeof navigator !== "undefined" && /^zh\b/i.test(navigator.language ?? "")
    ? "zh-TW"
    : "en";
}

export default function SurveysScreen() {
  const snapshot = useScope();
  const locale = useRef<"en" | "zh-TW">(initialLocale());
  if (snapshot) locale.current = snapshot.presentationLocale;
  return (
    <SurveysLocaleProvider locale={locale.current}>
      <Mounted />
    </SurveysLocaleProvider>
  );
}

function Mounted() {
  const { t } = useLocale();
  const snapshot = useScope();
  const canvas = useCanvasReadOnly();
  const [unreachable, setUnreachable] = useState(false);

  useEffect(() => {
    if (snapshot) return;
    const timer = setTimeout(() => setUnreachable(true), HOST_PUSH_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [snapshot]);

  const adapter = useMemo(
    () => (snapshot ? createFavcrmMcpAdapter(clientFor(snapshot.scope)) : null),
    [snapshot?.scope.installId, snapshot?.scope.digest],
  );

  const [connState, setConnState] = useState<ConnectionResolution | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [moduleDisabled, setModuleDisabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [connectBusy, setConnectBusy] = useState(false);

  const [surveys, setSurveys] = useState<SurveySummary[]>([]);
  const [selectedSurveyId, setSelectedSurveyId] = useState<string>("");
  const [stats, setStats] = useState<SurveyStats | null>(null);
  const [report, setReport] = useState<SurveyReport | null>(null);
  const [responses, setResponses] = useState<SurveyResponseItem[]>([]);
  const [invitations, setInvitations] = useState<SurveyInvitationItem[]>([]);
  const [workflows, setWorkflows] = useState<SurveyWorkflowItem[]>([]);
  const [workflowRuns, setWorkflowRuns] = useState<SurveyWorkflowRunItem[]>([]);
  const [latestToken, setLatestToken] = useState<string | null>(null);
  const [latestInviteUrl, setLatestInviteUrl] = useState<string | null>(null);
  const [utmSourceFilter, setUtmSourceFilter] = useState<string>("");
  const [utmCampaignFilter, setUtmCampaignFilter] = useState<string>("");

  const [detailSurvey, setDetailSurvey] = useState<SurveySummary | null>(null);
  const [detailResponse, setDetailResponse] = useState<SurveyResponseItem | null>(null);
  const [createSurveyOpen, setCreateSurveyOpen] = useState(false);
  const [createInviteOpen, setCreateInviteOpen] = useState(false);
  const [createWorkflowOpen, setCreateWorkflowOpen] = useState(false);

  const routeTargetId = snapshot?.route.params?.id ?? snapshot?.route.record_id ?? null;

  const loadSurveyDetail = useCallback(
    async (
      target: ConnectionTarget,
      surveyId: string,
      filters?: { utmSource?: string; utmCampaign?: string },
    ) => {
      if (!adapter || !surveyId) return;
      const filterArgs = {
        utmSource: filters?.utmSource?.trim() || undefined,
        utmCampaign: filters?.utmCampaign?.trim() || undefined,
      };
      try {
        const [st, rep, rs, invs, wfs, runs] = await Promise.all([
          adapter.getSurveyStats(target, surveyId).catch(() => null),
          adapter.getSurveyReport(target, surveyId, filterArgs).catch(() => null),
          adapter.listResponses(target, surveyId, { limit: 50, ...filterArgs }).catch(() => []),
          adapter.listInvitations(target, surveyId, 50).catch(() => []),
          adapter.listWorkflows(target, surveyId).catch(() => []),
          adapter.listWorkflowRuns(target, surveyId, 20).catch(() => []),
        ]);
        setStats(st);
        setReport(rep);
        setResponses(rs);
        setInvitations(invs);
        setWorkflows(wfs);
        setWorkflowRuns(runs);
      } catch (err) {
        if (isModuleDisabledError(err)) setModuleDisabled(true);
      }
    },
    [adapter],
  );

  const refreshAll = useCallback(async () => {
    if (!adapter) return;
    setBusy(true);
    setLoadErr(null);
    setModuleDisabled(false);
    try {
      const resolution = await adapter.listConnections();
      setConnState(resolution);
      if (resolution.state !== "active" || !resolution.connection) {
        setSurveys([]);
        return;
      }
      const target: ConnectionTarget = {
        id: resolution.connection.id,
        revision: resolution.connection.revision,
      };
      const rows = await adapter.listSurveys(target, { limit: 50 });
      setSurveys(rows);
      const nextId =
        (routeTargetId && rows.some((s) => s.id === routeTargetId) ? routeTargetId : null) ??
        (selectedSurveyId && rows.some((s) => s.id === selectedSurveyId) ? selectedSurveyId : null) ??
        rows[0]?.id ??
        "";
      setSelectedSurveyId(nextId);
      if (nextId) {
        await loadSurveyDetail(target, nextId);
      }
    } catch (err) {
      if (isModuleDisabledError(err)) {
        setModuleDisabled(true);
      } else {
        setLoadErr(err instanceof Error ? err.message : "Could not load survey data.");
      }
    } finally {
      setBusy(false);
    }
  }, [adapter, loadSurveyDetail, routeTargetId, selectedSurveyId]);

  useEffect(() => {
    if (!adapter) return;
    void refreshAll();
  }, [adapter, refreshAll]);

  useEffect(() => {
    if (!routeTargetId || surveys.length === 0) return;
    const found = surveys.find((s) => s.id === routeTargetId);
    if (!found) return;
    setSelectedSurveyId(found.id);
    if (snapshot?.route.section === "surveys") {
      setDetailSurvey(found);
    }
  }, [routeTargetId, snapshot?.route.section, surveys]);

  const hostLost = scopeError();
  if (hostLost) return <ErrorNotice>{hostLost}</ErrorNotice>;
  if (!snapshot || !adapter) {
    return unreachable ? <ErrorNotice>{t.unreachable}</ErrorNotice> : <Loading>{t.connecting}</Loading>;
  }

  const section = snapshot.route.section ?? "surveys";
  const meta = t.sections[section];
  const canConnect = snapshot.actions.includes("mcp.connect");
  const canWrite =
    !canvas &&
    snapshot.actions.includes("mcp.write") &&
    hasSurveysWriteScope(connState?.connection ?? null);

  const connTarget: ConnectionTarget | null = connState?.connection
    ? { id: connState.connection.id, revision: connState.connection.revision }
    : null;
  const selectedSurvey = surveys.find((s) => s.id === selectedSurveyId) ?? surveys[0] ?? null;

  const handleSelectSurveyId = async (id: string) => {
    setSelectedSurveyId(id);
    setLatestToken(null);
    setLatestInviteUrl(null);
    setUtmSourceFilter("");
    setUtmCampaignFilter("");
    if (connTarget && id) {
      await loadSurveyDetail(connTarget, id);
    }
  };

  const handleChangeFilters = async (next: { utmSource: string; utmCampaign: string }) => {
    setUtmSourceFilter(next.utmSource);
    setUtmCampaignFilter(next.utmCampaign);
    if (!adapter || !connTarget || !selectedSurvey) return;
    const filterArgs = {
      utmSource: next.utmSource.trim() || undefined,
      utmCampaign: next.utmCampaign.trim() || undefined,
    };
    try {
      const [rep, rs] = await Promise.all([
        adapter.getSurveyReport(connTarget, selectedSurvey.id, filterArgs).catch(() => null),
        adapter.listResponses(connTarget, selectedSurvey.id, { limit: 50, ...filterArgs }).catch(() => []),
      ]);
      setReport(rep);
      setResponses(rs);
    } catch (err) {
      if (isModuleDisabledError(err)) setModuleDisabled(true);
    }
  };

  const handleConnect = async (writeScopes = false, reconnectId?: string | null) => {
    if (!canConnect || connectBusy) return;
    setConnectBusy(true);
    setLoadErr(null);
    try {
      await adapter.startConnect(section, writeScopes, reconnectId);
      await refreshAll();
    } catch (err) {
      setLoadErr(err instanceof Error ? err.message : "Could not connect provider.");
    } finally {
      setConnectBusy(false);
    }
  };

  const handleToggleWorkflow = async (wf: SurveyWorkflowItem) => {
    if (!connTarget || !canWrite || busy) return;
    setBusy(true);
    setLoadErr(null);
    try {
      await adapter.upsertWorkflow(connTarget, {
        surveyId: wf.surveyId,
        workflowId: wf.id,
        name: wf.name,
        status: wf.status === "active" ? "disabled" : "active",
        trigger: wf.trigger,
        graph: wf.graph,
      });
      await loadSurveyDetail(connTarget, wf.surveyId);
    } catch (err) {
      setLoadErr(err instanceof Error ? err.message : "Could not update workflow status.");
    } finally {
      setBusy(false);
    }
  };

  const renderSection = () => {
    if (!connState) return <Loading>{t.connecting}</Loading>;
    if (connState.state !== "active" || !connTarget) {
      return (
        <ConnectionBanner
          resolution={connState}
          canConnect={canConnect}
          busy={connectBusy}
          error={loadErr}
          onConnect={(id) => void handleConnect(false, id)}
          onRetry={() => void refreshAll()}
        />
      );
    }
    if (moduleDisabled) return <ModuleDisabledCard />;

    return (
      <>
        {!hasSurveysWriteScope(connState.connection) && !canvas && canConnect && (
          <WriteScopeBanner
            busy={connectBusy}
            onAuthorizeWrite={() => void handleConnect(true, connState.connection?.id)}
          />
        )}
        {canvas && <Notice>{t.connection.canvasReadonly}</Notice>}
        {loadErr && <ErrorNotice>{loadErr}</ErrorNotice>}
        {section === "surveys" && (
          <SurveysListView surveys={surveys} onSelectSurvey={(s) => setDetailSurvey(s)} />
        )}
        {section === "insights" && (
          <InsightsView
            surveys={surveys}
            selectedSurvey={selectedSurvey}
            stats={stats}
            report={report}
            responses={responses}
            utmSourceFilter={utmSourceFilter}
            utmCampaignFilter={utmCampaignFilter}
            onSelectSurveyId={(id) => void handleSelectSurveyId(id)}
            onSelectResponse={(r) => setDetailResponse(r)}
            onChangeFilters={(next) => void handleChangeFilters(next)}
          />
        )}
        {section === "invitations" && (
          <InvitationsView
            surveys={surveys}
            selectedSurvey={selectedSurvey}
            invitations={invitations}
            latestToken={latestToken}
            latestInviteUrl={latestInviteUrl}
            onSelectSurveyId={(id) => void handleSelectSurveyId(id)}
          />
        )}
        {section === "automations" && (
          <AutomationsView
            surveys={surveys}
            selectedSurvey={selectedSurvey}
            workflows={workflows}
            workflowRuns={workflowRuns}
            canWrite={canWrite}
            busy={busy}
            onSelectSurveyId={(id) => void handleSelectSurveyId(id)}
            onToggleWorkflow={handleToggleWorkflow}
          />
        )}
      </>
    );
  };

  return (
    <div className="app-outlet sv-root">
      <div className="sv-row-between">
        <div>
          <div className="sv-header-meta">
            <h1 className="sv-title">{meta.title}</h1>
            {connState?.state === "active" && (
              <StatusPill tone="ok" label={t.verifiedProviderBadge} />
            )}
          </div>
          <div className="sv-subtitle">{meta.subtitle}</div>
        </div>
        <div className="sv-actions">
          {section === "surveys" && canWrite && connTarget && !moduleDisabled && (
            <Button variant="primary" size="sm" onClick={() => setCreateSurveyOpen(true)}>
              {t.surveys.newSurveyButton}
            </Button>
          )}
          {section === "invitations" && canWrite && connTarget && selectedSurvey && (
            <Button variant="primary" size="sm" onClick={() => setCreateInviteOpen(true)}>
              {t.invitations.createButton}
            </Button>
          )}
          {section === "automations" && canWrite && connTarget && selectedSurvey && (
            <Button variant="primary" size="sm" onClick={() => setCreateWorkflowOpen(true)}>
              {t.automations.addButton}
            </Button>
          )}
          <Button variant="secondary" size="sm" disabled={busy} onClick={() => void refreshAll()}>
            {t.refresh}
          </Button>
        </div>
      </div>

      {renderSection()}

      {detailSurvey && connTarget && (
        <SurveyDetailDrawer
          adapter={adapter}
          connection={connTarget}
          survey={detailSurvey}
          canWrite={canWrite}
          onClose={() => setDetailSurvey(null)}
          onMutated={refreshAll}
        />
      )}

      {detailResponse && (
        <ResponseDetailDrawer
          survey={selectedSurvey}
          response={detailResponse}
          onClose={() => setDetailResponse(null)}
        />
      )}

      {createSurveyOpen && connTarget && (
        <CreateSurveyDrawer
          adapter={adapter}
          connection={connTarget}
          onClose={() => setCreateSurveyOpen(false)}
          onCreated={refreshAll}
        />
      )}

      {createInviteOpen && connTarget && selectedSurvey && (
        <CreateInvitationDrawer
          adapter={adapter}
          connection={connTarget}
          surveyId={selectedSurvey.id}
          onClose={() => setCreateInviteOpen(false)}
          onCreated={async ({ token, inviteUrl }) => {
            setLatestToken(token);
            setLatestInviteUrl(inviteUrl ?? null);
            await loadSurveyDetail(connTarget, selectedSurvey.id);
          }}
        />
      )}

      {createWorkflowOpen && connTarget && selectedSurvey && (
        <CreateWorkflowDrawer
          adapter={adapter}
          connection={connTarget}
          surveyId={selectedSurvey.id}
          onClose={() => setCreateWorkflowOpen(false)}
          onCreated={async () => {
            await loadSurveyDetail(connTarget, selectedSurvey.id);
          }}
        />
      )}
    </div>
  );
}
