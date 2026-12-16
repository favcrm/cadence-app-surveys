---
app: surveys
title: Surveys & Forms
version: '0.2.1'
summary: Design customer research questionnaires, track token-based invitations, configure low-score alerts, and synthesize survey feedback — Powered by FavCRM.
needs:
  connections: []
  requires:
    contracts: {app-screens: [1], screen-records: [1], screen-startup: [1]}
listing:
  tagline: Design surveys, track invitations, and synthesize feedback — Powered by FavCRM
  category: customers
  tags: [surveys, forms, research, feedback, favcrm]
  icon: assets/surveys.svg
  publisher:
    name: FavCRM
  about: Surveys & Forms gives your workspace an operational console and research companion for questionnaire design, draft-first review, token-tracked invitations, response analytics, and automated detractor alerts — Powered by FavCRM. When connected over public OAuth 2.1 MCP, Cadence displays live response counts and distribution insights while keeping public forms, invitation tokens, submissions, and alert workflows in FavCRM without duplicating CRM records.
  can:
    - Browse active, draft, and closed surveys with live response counts and UTM link builders
    - Create EN and zh-HK questionnaires in draft mode and require owner sign-off before publishing
    - Generate UTM-tagged customer invitations linked to FavCRM contacts without unapproved sends
    - Analyze NPS, average ratings, completion rates, workflow runs, and UTM campaign attribution
  screenshots:
    - file: assets/screenshot-surveys.svg
      caption: Surveys console with draft-first review guardrail
    - file: assets/screenshot-insights.svg
      caption: Responses and insights with score breakdown and drill-down
  changes:
    - version: '0.2.1'
      notes:
        - Scope MCP queries by active section and eliminate duplicate mount refetch for faster Insights loading
    - version: '0.2.0'
      notes:
        - Added Insights analytics report (NPS, average rating, completion rate, all-question breakdowns)
        - Added UTM link builder, campaign attribution tables (source, click IDs, referrer), and response filters
        - Added invitation UTM tracking with copyable inviteUrl and workflow execution logs
    - version: '0.1.0'
      notes:
        - Initial Powered by FavCRM release with surveys, responses insights, tracked invitations, and automations
  setup: []
  data:
    stores:
      - Surveys, question blocks, tracked invitation tokens, responses, and automation rules stay in FavCRM
      - OAuth tokens are held by the Cadence host connector; this app stores no local credentials or databases
    personal: true
  i18n:
    zh-TW:
      title: 問卷與表單
      tagline: 設計市場調研問卷、追蹤邀請及分析客戶意見 — Powered by FavCRM
      summary: 透過已連結的 FavCRM 帳戶，集中設計研究問卷、管理草稿審批、產生追蹤邀請連結及設定低分預警規則。
      about: 問卷與表單為您的工作區提供中英雙語問卷設計、草稿先審後發把關、專屬追蹤邀請、回覆分佈洞察及低分預警自動化介面 — Powered by FavCRM。透過公開 OAuth 2.1 MCP 連結 FavCRM 後，Cadence 即時顯示最新作答數據與主題統計，所有公開表單、作答紀錄及客戶檔案均安全保留於 FavCRM，絕不進行重複 CRM 同步。
      can:
        - 檢視進行中、草稿及已結束問卷，並預覽題型結構與條件跳題邏輯
        - 以草稿模式建立中英雙語調研問卷，並於負責人確認後方可公開發佈
        - 產生對應特定客戶的追蹤邀請連結，不作未經審批的自動群發訊息
        - 追蹤填寫完成率、首題分數分佈及提交時觸發的低分通知規則
    zh-HK:
      title: 問卷與表單
      tagline: 設計調研問卷、追蹤專屬邀請及分析客戶意見 — Powered by FavCRM
      summary: 透過已連結的 FavCRM 帳戶，統一設計市場調研問卷、執行草稿審批、管理追蹤邀請及自動預警低分客戶回饋。
      about: 問卷與表單為您的工作區提供市場調研問卷設計、草稿先審後發把關、專屬邀請追蹤、作答統計與低分預警自動化控制台 — Powered by FavCRM。透過公開 OAuth 2.1 MCP 連結 FavCRM 後，Cadence 會即時呈現最新問卷回覆及分佈洞察，同時將公開表單、追蹤邀請碼與客戶檔案安全保留於 FavCRM，絕不重複同步 CRM 資料庫。
      can:
        - 瀏覽進行中、草稿及已結束問卷，即時查閱題目結構與條件顯示邏輯
        - 以草稿模式起草中英雙語問卷，嚴格由負責人審批確認後才公開發佈
        - 產生獨立客戶追蹤邀請連結，確保不經確認絕不自動外發訊息
        - 追蹤完成率、選項分佈及設定評分過低時即時通知負責人的工作流
---

# Surveys & Forms — Powered by FavCRM

A generic customer research, questionnaire, and feedback operations console for Cadence workspaces,
backed by FavCRM's public OAuth 2.1 + Streamable HTTP MCP endpoint
(`https://api.favcrm.io/mcp/oauth`).

## Architecture & Trust Boundary

- **FavCRM as single source of truth:** Survey definitions, hosted form links, invitation tokens,
  submitted responses, and alert rules stay anchored in FavCRM without duplicating CRM records.
- **Read vs write OAuth scopes:** Connects read-only (`surveys:read`) by default and steps up to
  `surveys:write` only when an owner authorizes creating drafts, publishing, issuing tracked invites,
  or configuring automation rules.
- **Draft-first governance:** AI agents create surveys in `draft` mode via `request_action`
  (emitting a Cadence Approval Action Card) and never publish live or dispatch bulk invites silently.
