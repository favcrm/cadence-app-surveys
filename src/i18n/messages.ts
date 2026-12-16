import type { Section } from "../bridge/services";

export interface LocaleDictionary {
  readonly appTitle: string;
  readonly verifiedProviderBadge: string;
  readonly connecting: string;
  readonly unreachable: string;
  readonly refresh: string;
  readonly retry: string;
  readonly close: string;
  readonly cancel: string;
  readonly save: string;
  readonly moduleDisabled: string;
  readonly sections: Readonly<Record<Section, { readonly title: string; readonly subtitle: string }>>;
  readonly connection: {
    readonly unconnectedTitle: string;
    readonly unconnectedBody: string;
    readonly connectButton: string;
    readonly scopeMissingTitle: string;
    readonly scopeMissingBody: string;
    readonly grantReadButton: string;
    readonly authExpiredTitle: string;
    readonly authExpiredBody: string;
    readonly reconnectButton: string;
    readonly needsReviewTitle: string;
    readonly needsReviewBody: string;
    readonly refusedTitle: string;
    readonly writeBannerTitle: string;
    readonly writeBannerBody: string;
    readonly authorizeWriteButton: string;
    readonly canvasReadonly: string;
  };
  readonly surveys: {
    readonly kpiActive: string;
    readonly kpiDrafts: string;
    readonly kpiTotalResponses: string;
    readonly kpiPublishedShare: string;
    readonly searchPlaceholder: string;
    readonly filterAll: string;
    readonly filterPublished: string;
    readonly filterDraft: string;
    readonly filterClosed: string;
    readonly newSurveyButton: string;
    readonly colSurvey: string;
    readonly colStatus: string;
    readonly colVisibility: string;
    readonly colResponses: string;
    readonly colQuestions: string;
    readonly colUpdated: string;
    readonly empty: string;
    readonly statusPublished: string;
    readonly statusDraft: string;
    readonly statusClosed: string;
    readonly statusArchived: string;
    readonly visPublic: string;
    readonly visMembers: string;
    readonly visInvite: string;
    readonly visPrivate: string;
  };
  readonly surveyDrawer: {
    readonly blocksHeading: string;
    readonly noBlocks: string;
    readonly requiredPill: string;
    readonly conditionPrefix: string;
    readonly draftGuardTitle: string;
    readonly draftGuardBody: string;
    readonly approvePublishButton: string;
    readonly closeSurveyButton: string;
    readonly reopenDraftButton: string;
    readonly archiveSurveyButton: string;
    readonly copySlugButton: string;
    readonly copiedSlug: string;
    readonly copyLinkButton: string;
    readonly copiedLink: string;
    readonly openLinkButton: string;
    readonly shareUtmHeading: string;
    readonly publicUrlLabel: string;
    readonly utmSourceLabel: string;
    readonly utmMediumLabel: string;
    readonly utmCampaignLabel: string;
    readonly utmContentLabel: string;
    readonly trackedLinkLabel: string;
    readonly boundaryTitle: string;
    readonly boundaryBody: string;
  };
  readonly insights: {
    readonly selectSurveyLabel: string;
    readonly kpiTotal: string;
    readonly kpiCompleted: string;
    readonly kpiPartial: string;
    readonly kpiInvitesResponded: string;
    readonly kpiCompletionRate: string;
    readonly kpiNps: string;
    readonly kpiAvgRating: string;
    readonly kpiAvgTime: string;
    readonly kpiUtmTracked: string;
    readonly distHeading: string;
    readonly distEmpty: string;
    readonly allQuestionsHeading: string;
    readonly answeredLabel: string;
    readonly excerptsHeading: string;
    readonly npsPromoters: string;
    readonly npsPassives: string;
    readonly npsDetractors: string;
    readonly attributionHeading: string;
    readonly attributionEmpty: string;
    readonly byCampaignHeading: string;
    readonly bySourceHeading: string;
    readonly byClickPlatformHeading: string;
    readonly byReferrerHeading: string;
    readonly colCampaign: string;
    readonly colSourceMedium: string;
    readonly colCompletion: string;
    readonly colNps: string;
    readonly colAvgRating: string;
    readonly filterUtmSourcePlaceholder: string;
    readonly filterUtmCampaignPlaceholder: string;
    readonly clearFilterButton: string;
    readonly attributionDrawerHeading: string;
    readonly firstTouchLabel: string;
    readonly submissionTouchLabel: string;
    readonly clickIdsLabel: string;
    readonly referrerLabel: string;
    readonly responsesHeading: string;
    readonly colRespondent: string;
    readonly colStatus: string;
    readonly colChannel: string;
    readonly colUtm: string;
    readonly colSubmitted: string;
    readonly colPreview: string;
    readonly empty: string;
    readonly statusCompleted: string;
    readonly statusPartial: string;
    readonly answersHeading: string;
    readonly scoresHeading: string;
    readonly crmBoundaryTitle: string;
    readonly crmBoundaryBody: string;
  };
  readonly invitations: {
    readonly noticeTitle: string;
    readonly noticeBody: string;
    readonly createButton: string;
    readonly colRecipient: string;
    readonly colChannel: string;
    readonly colStatus: string;
    readonly colCreated: string;
    readonly empty: string;
    readonly statusPending: string;
    readonly statusSent: string;
    readonly statusOpened: string;
    readonly statusResponded: string;
    readonly statusExpired: string;
    readonly statusRevoked: string;
    readonly latestTokenBanner: string;
    readonly latestInviteUrlBanner: string;
    readonly copyInviteUrlButton: string;
    readonly copiedInviteUrl: string;
  };
  readonly automations: {
    readonly addButton: string;
    readonly empty: string;
    readonly triggerLabel: string;
    readonly conditionLabel: string;
    readonly audienceAdmin: string;
    readonly audienceCustomer: string;
    readonly enableButton: string;
    readonly disableButton: string;
    readonly statusActive: string;
    readonly statusDraft: string;
    readonly statusDisabled: string;
    readonly runsHeading: string;
    readonly runsEmpty: string;
    readonly colWorkflow: string;
    readonly colRunStatus: string;
    readonly colTriggeredAt: string;
    readonly colRunNote: string;
  };
  readonly modals: {
    readonly createSurveyTitle: string;
    readonly titleLabel: string;
    readonly descLabel: string;
    readonly visibilityLabel: string;
    readonly q1Label: string;
    readonly q1TypeLabel: string;
    readonly createSurveySave: string;
    readonly createInviteTitle: string;
    readonly recipientNameLabel: string;
    readonly recipientEmailLabel: string;
    readonly recipientPhoneLabel: string;
    readonly channelLabel: string;
    readonly utmSourceLabel: string;
    readonly utmMediumLabel: string;
    readonly utmCampaignLabel: string;
    readonly createInviteSave: string;
    readonly createWorkflowTitle: string;
    readonly workflowNameLabel: string;
    readonly workflowTriggerLabel: string;
    readonly workflowMaxScoreLabel: string;
    readonly workflowAlertTitleLabel: string;
    readonly workflowAlertBodyLabel: string;
    readonly createWorkflowSave: string;
  };
}

export const EN_MESSAGES: LocaleDictionary = {
  appTitle: "Surveys & Forms",
  verifiedProviderBadge: "Connected provider",
  connecting: "Connecting to Cadence host…",
  unreachable: "Could not reach Cadence host. Reload this screen to retry.",
  refresh: "Refresh",
  retry: "Retry",
  close: "Close",
  cancel: "Cancel",
  save: "Save",
  moduleDisabled:
    "Surveys module is disabled on this workspace. Enable Surveys in your provider settings to unlock survey creation and responses.",
  sections: {
    surveys: {
      title: "Surveys",
      subtitle: "Design research questionnaires, enforce draft review, and manage hosted visibility",
    },
    insights: {
      title: "Responses & Insights",
      subtitle: "Track completion, question distributions, and individual submissions",
    },
    invitations: {
      title: "Invitations",
      subtitle: "Generate token-tracked invite links tied to provider contacts without unapproved bulk sends",
    },
    automations: {
      title: "Automations",
      subtitle: "Trigger detractor alerts and follow-up notifications on survey submissions",
    },
  },
  connection: {
    unconnectedTitle: "Connect your provider account to manage Surveys & Forms",
    unconnectedBody:
      "Surveys, hosted response links, tracked invitations, and workflow alerts stay anchored in your external provider over public OAuth 2.1 MCP with zero duplicate CRM sync.",
    connectButton: "Connect via OAuth 2.1",
    scopeMissingTitle: "Grant Surveys permission to continue",
    scopeMissingBody:
      "Your connection needs the surveys:read scope to inspect surveys, responses, and invitations.",
    grantReadButton: "Authorize Surveys access",
    authExpiredTitle: "Provider authorization expired",
    authExpiredBody: "Reconnect over OAuth 2.1 to resume reading and managing surveys.",
    reconnectButton: "Reconnect provider",
    needsReviewTitle: "Connection requires owner review",
    needsReviewBody:
      "Open Workspace Settings → Connections to review updated tool permissions before resuming.",
    refusedTitle: "Connection check refused",
    writeBannerTitle: "Read-only connection active",
    writeBannerBody:
      "Connected with surveys:read. Authorize surveys:write to create drafts, publish surveys, generate invitations, or configure automation rules.",
    authorizeWriteButton: "Authorize write scopes",
    canvasReadonly: "Read-only canvas preview. Open the full app to run write actions.",
  },
  surveys: {
    kpiActive: "Published surveys",
    kpiDrafts: "Drafts awaiting review",
    kpiTotalResponses: "Responses loaded",
    kpiPublishedShare: "Open question blocks",
    searchPlaceholder: "Search survey title or slug…",
    filterAll: "All",
    filterPublished: "Published",
    filterDraft: "Draft",
    filterClosed: "Closed",
    newSurveyButton: "+ New draft survey",
    colSurvey: "Survey",
    colStatus: "Status",
    colVisibility: "Visibility",
    colResponses: "Responses",
    colQuestions: "Questions",
    colUpdated: "Updated",
    empty: "No surveys match the current filter.",
    statusPublished: "Published",
    statusDraft: "Draft",
    statusClosed: "Closed",
    statusArchived: "Archived",
    visPublic: "Public",
    visMembers: "Members only",
    visInvite: "Invite only",
    visPrivate: "Private",
  },
  surveyDrawer: {
    blocksHeading: "Question blocks (provider source of truth)",
    noBlocks: "No question blocks configured yet.",
    requiredPill: "Required",
    conditionPrefix: "Shown if ",
    draftGuardTitle: "Draft-first review guardrail",
    draftGuardBody:
      "New and AI-drafted surveys start in draft. Inspect every question block and visibility mode before publishing live.",
    approvePublishButton: "Approve & publish",
    closeSurveyButton: "Close survey",
    reopenDraftButton: "Move to draft",
    archiveSurveyButton: "Archive",
    copySlugButton: "Copy slug",
    copiedSlug: "Survey slug copied",
    copyLinkButton: "Copy public URL",
    copiedLink: "Public survey URL copied",
    openLinkButton: "Open form",
    shareUtmHeading: "Share & UTM link builder",
    publicUrlLabel: "Hosted form URL",
    utmSourceLabel: "utm_source",
    utmMediumLabel: "utm_medium",
    utmCampaignLabel: "utm_campaign",
    utmContentLabel: "utm_content",
    trackedLinkLabel: "Campaign-tracked URL",
    boundaryTitle: "Provider source of truth",
    boundaryBody:
      "Public forms, submissions, and conditional branching execute in your connected provider. Cadence stages edits cleanly with audit trails.",
  },
  insights: {
    selectSurveyLabel: "Survey",
    kpiTotal: "Total responses",
    kpiCompleted: "Completed",
    kpiPartial: "Partial",
    kpiInvitesResponded: "Invites responded",
    kpiCompletionRate: "Completion rate",
    kpiNps: "NPS score",
    kpiAvgRating: "Avg rating",
    kpiAvgTime: "Avg time",
    kpiUtmTracked: "UTM tracked",
    distHeading: "Question distribution",
    distEmpty: "No structured distribution available yet.",
    allQuestionsHeading: "Question-by-question breakdown",
    answeredLabel: "answered",
    excerptsHeading: "Recent open-text feedback",
    npsPromoters: "Promoters",
    npsPassives: "Passives",
    npsDetractors: "Detractors",
    attributionHeading: "UTM attribution & campaign performance",
    attributionEmpty: "No UTM campaign tags or ad click IDs recorded yet. Share a UTM-tagged link to track channel performance.",
    byCampaignHeading: "By campaign",
    bySourceHeading: "By source",
    byClickPlatformHeading: "Ad click IDs",
    byReferrerHeading: "Referrer hosts",
    colCampaign: "Campaign",
    colSourceMedium: "Source / Medium",
    colCompletion: "Completion",
    colNps: "NPS",
    colAvgRating: "Avg ★",
    filterUtmSourcePlaceholder: "Filter utm_source…",
    filterUtmCampaignPlaceholder: "Filter utm_campaign…",
    clearFilterButton: "Clear",
    attributionDrawerHeading: "UTM & referrer attribution",
    firstTouchLabel: "First touch",
    submissionTouchLabel: "Submission touch",
    clickIdsLabel: "Click IDs",
    referrerLabel: "Referrer",
    responsesHeading: "Submitted responses",
    colRespondent: "Respondent",
    colStatus: "Status",
    colChannel: "Channel",
    colUtm: "UTM Campaign",
    colSubmitted: "Submitted",
    colPreview: "First answer",
    empty: "No responses submitted for this survey yet.",
    statusCompleted: "Completed",
    statusPartial: "Partial",
    answersHeading: "Submitted answers",
    scoresHeading: "Recorded scores",
    crmBoundaryTitle: "Zero duplicate CRM sync",
    crmBoundaryBody:
      "Respondent profiles stay linked inside your external provider. Use Cadence specialists to synthesize themes or draft follow-up notes for owner review.",
  },
  invitations: {
    noticeTitle: "Tracked link creation only (no automatic bulk send)",
    noticeBody:
      "Generating an invitation creates a unique token linked to the recipient so responses reconcile cleanly. Messaging channels remain gated on owner confirmation.",
    createButton: "+ Create invitation",
    colRecipient: "Recipient",
    colChannel: "Channel",
    colStatus: "Status",
    colCreated: "Created",
    empty: "No invitations created for this survey yet.",
    statusPending: "Pending",
    statusSent: "Sent",
    statusOpened: "Opened",
    statusResponded: "Responded",
    statusExpired: "Expired",
    statusRevoked: "Revoked",
    latestTokenBanner: "Latest invitation token generated:",
    latestInviteUrlBanner: "Ready-to-share tracked invitation URL:",
    copyInviteUrlButton: "Copy link",
    copiedInviteUrl: "Copied",
  },
  automations: {
    addButton: "+ Add automation rule",
    empty: "No workflow automations configured for this survey.",
    triggerLabel: "Trigger",
    conditionLabel: "Condition",
    audienceAdmin: "Admin alert",
    audienceCustomer: "Customer notification",
    enableButton: "Activate",
    disableButton: "Disable",
    statusActive: "Active",
    statusDraft: "Draft",
    statusDisabled: "Disabled",
    runsHeading: "Recent workflow runs",
    runsEmpty: "No automation runs triggered for this survey yet.",
    colWorkflow: "Workflow",
    colRunStatus: "Status",
    colTriggeredAt: "Triggered",
    colRunNote: "Note",
  },
  modals: {
    createSurveyTitle: "Create draft survey",
    titleLabel: "Survey title",
    descLabel: "Description (optional)",
    visibilityLabel: "Visibility",
    q1Label: "First question",
    q1TypeLabel: "Question type",
    createSurveySave: "Save draft",
    createInviteTitle: "Create tracked invitation",
    recipientNameLabel: "Recipient name",
    recipientEmailLabel: "Recipient email (optional)",
    recipientPhoneLabel: "Recipient phone (optional)",
    channelLabel: "Channel tag",
    utmSourceLabel: "utm_source (optional)",
    utmMediumLabel: "utm_medium (optional)",
    utmCampaignLabel: "utm_campaign (optional)",
    createInviteSave: "Generate invitation",
    createWorkflowTitle: "Add survey automation rule",
    workflowNameLabel: "Rule name",
    workflowTriggerLabel: "Trigger event",
    workflowMaxScoreLabel: "Alert when score <=",
    workflowAlertTitleLabel: "Alert title",
    workflowAlertBodyLabel: "Alert message",
    createWorkflowSave: "Save rule",
  },
};

export const ZH_TW_MESSAGES: LocaleDictionary = {
  appTitle: "問卷與表單",
  verifiedProviderBadge: "已連結系統",
  connecting: "正在連線至 Cadence 主機…",
  unreachable: "無法連線至 Cadence 主機，請重新整理頁面再試。",
  refresh: "重新整理",
  retry: "重試",
  close: "關閉",
  cancel: "取消",
  save: "儲存",
  moduleDisabled:
    "此工作區尚未啟用問卷模組。請於外部系統設定中開啟問卷功能後再試。",
  sections: {
    surveys: {
      title: "問卷列表",
      subtitle: "建立調研與意見問卷、執行草稿先審後發，並管理存取權限",
    },
    insights: {
      title: "回覆與洞察",
      subtitle: "追蹤完成率、題目作答分佈及個別客戶回覆詳情",
    },
    invitations: {
      title: "邀請追蹤",
      subtitle: "為客戶產生獨立追蹤邀請碼，不作未經審批的自動群發",
    },
    automations: {
      title: "自動化規則",
      subtitle: "於問卷提交時自動觸發低分預警或填畢通知",
    },
  },
  connection: {
    unconnectedTitle: "連結您的外部系統帳戶以管理問卷與表單",
    unconnectedBody:
      "問卷題組、作答連結、專屬邀請及預警規則均安全保留於外部系統，透過公開 OAuth 2.1 MCP 即時存取，絕不重複同步客戶資料。",
    connectButton: "透過 OAuth 2.1 連結",
    scopeMissingTitle: "請授權問卷讀取權限",
    scopeMissingBody: "您的連線需要 surveys:read 權限方可瀏覽問卷、回覆與邀請紀錄。",
    grantReadButton: "授權問卷權限",
    authExpiredTitle: "外部系統授權已過期",
    authExpiredBody: "請透過 OAuth 2.1 重新授權以繼續讀取及管理問卷。",
    reconnectButton: "重新連結系統",
    needsReviewTitle: "連線權限需要負責人確認",
    needsReviewBody: "請前往「工作區設定 → 連線」審閱更新後的工具權限。",
    refusedTitle: "連線檢查被拒絕",
    writeBannerTitle: "目前為唯讀連線",
    writeBannerBody:
      "已取得 surveys:read。授權 surveys:write 後即可建立草稿問卷、確認發佈、產生追蹤邀請及設定自動化規則。",
    authorizeWriteButton: "授權寫入權限",
    canvasReadonly: "畫布唯讀預覽模式。請開啟完整應用程式以執行寫入操作。",
  },
  surveys: {
    kpiActive: "進行中問卷",
    kpiDrafts: "待審閱草稿",
    kpiTotalResponses: "已載入回覆",
    kpiPublishedShare: "題目模組總數",
    searchPlaceholder: "搜尋問卷標題或網址代碼…",
    filterAll: "全部",
    filterPublished: "已發佈",
    filterDraft: "草稿",
    filterClosed: "已結束",
    newSurveyButton: "+ 新增草稿問卷",
    colSurvey: "問卷標題",
    colStatus: "狀態",
    colVisibility: "存取權限",
    colResponses: "回覆數",
    colQuestions: "題數",
    colUpdated: "更新日期",
    empty: "沒有符合篩選條件的問卷。",
    statusPublished: "已發佈",
    statusDraft: "草稿",
    statusClosed: "已結束",
    statusArchived: "已封存",
    visPublic: "公開存取",
    visMembers: "僅限會員",
    visInvite: "僅限邀請連結",
    visPrivate: "私人",
  },
  surveyDrawer: {
    blocksHeading: "問卷題目結構（單一來源）",
    noBlocks: "尚未設定問卷題目。",
    requiredPill: "必填",
    conditionPrefix: "條件顯示：",
    draftGuardTitle: "草稿先審後發守則",
    draftGuardBody: "新建及 AI 起草的問卷均以草稿儲存。請確認所有題目及存取權限後再公開發佈。",
    approvePublishButton: "確認並發佈",
    closeSurveyButton: "結束收集",
    reopenDraftButton: "退回草稿",
    archiveSurveyButton: "封存",
    copySlugButton: "複製代碼",
    copiedSlug: "已複製問卷代碼",
    copyLinkButton: "複製公開連結",
    copiedLink: "已複製公開問卷連結",
    openLinkButton: "開啟問卷表單",
    shareUtmHeading: "分享連結與 UTM 追蹤產生器",
    publicUrlLabel: "公開表單網址",
    utmSourceLabel: "utm_source（來源）",
    utmMediumLabel: "utm_medium（媒介）",
    utmCampaignLabel: "utm_campaign（活動）",
    utmContentLabel: "utm_content（素材）",
    trackedLinkLabel: "含 UTM 追蹤網址",
    boundaryTitle: "單一來源原則",
    boundaryBody: "公開作答表單與條件跳題均於外部系統執行，Cadence 僅安全呈現與呈遞操作審批。",
  },
  insights: {
    selectSurveyLabel: "選擇問卷",
    kpiTotal: "總回覆數",
    kpiCompleted: "完整填寫",
    kpiPartial: "未完成",
    kpiInvitesResponded: "邀請已回覆",
    kpiCompletionRate: "完成率",
    kpiNps: "NPS 指數",
    kpiAvgRating: "平均評分",
    kpiAvgTime: "平均填寫秒數",
    kpiUtmTracked: "含 UTM 追蹤",
    distHeading: "首題作答分佈",
    distEmpty: "暫無足夠結構化作答分佈。",
    allQuestionsHeading: "所有題目作答洞察",
    answeredLabel: "人作答",
    excerptsHeading: "文字意見摘要",
    npsPromoters: "推薦者",
    npsPassives: "中立者",
    npsDetractors: "貶損者",
    attributionHeading: "UTM 歸因與推廣成效",
    attributionEmpty: "暫未錄得 UTM 推廣標籤或廣告點擊 ID；分享含 UTM 參數的問卷連結即可自動統計渠道成效。",
    byCampaignHeading: "按推廣活動（Campaign）",
    bySourceHeading: "按流量來源（Source）",
    byClickPlatformHeading: "廣告平台點擊追蹤",
    byReferrerHeading: "來源網域（Referrer）",
    colCampaign: "推廣活動",
    colSourceMedium: "來源 / 媒介",
    colCompletion: "完成率",
    colNps: "NPS",
    colAvgRating: "平均 ★",
    filterUtmSourcePlaceholder: "篩選 utm_source…",
    filterUtmCampaignPlaceholder: "篩選 utm_campaign…",
    clearFilterButton: "清除",
    attributionDrawerHeading: "UTM 與來源歸因明細",
    firstTouchLabel: "首次接觸 (First touch)",
    submissionTouchLabel: "提交當下 (Submission touch)",
    clickIdsLabel: "廣告點擊 ID",
    referrerLabel: "來源網址",
    responsesHeading: "個別回覆紀錄",
    colRespondent: "填寫人",
    colStatus: "狀態",
    colChannel: "來源渠道",
    colUtm: "UTM 活動",
    colSubmitted: "提交時間",
    colPreview: "首題回覆",
    empty: "此問卷尚未收到回覆。",
    statusCompleted: "已完成",
    statusPartial: "部分填寫",
    answersHeading: "作答內容",
    scoresHeading: "評分紀錄",
    crmBoundaryTitle: "零重複 CRM 同步",
    crmBoundaryBody: "客戶資料保留於外部系統，可由 AI 專員歸納意見主題或起草跟進訊息待負責人確認。",
  },
  invitations: {
    noticeTitle: "僅產生追蹤邀請碼（不會自動群發）",
    noticeBody: "建立邀請會在外部系統產生獨立追蹤 token，實際透過 WhatsApp 或電郵發送仍須經負責人確認。",
    createButton: "+ 建立邀請連結",
    colRecipient: "受邀客戶",
    colChannel: "渠道標籤",
    colStatus: "狀態",
    colCreated: "建立日期",
    empty: "此問卷尚未建立邀請紀錄。",
    statusPending: "待處理",
    statusSent: "已發送",
    statusOpened: "已開啟",
    statusResponded: "已回覆",
    statusExpired: "已過期",
    statusRevoked: "已撤銷",
    latestTokenBanner: "最新產生的追蹤邀請碼：",
    latestInviteUrlBanner: "可分享的追蹤邀請網址：",
    copyInviteUrlButton: "複製連結",
    copiedInviteUrl: "已複製",
  },
  automations: {
    addButton: "+ 新增自動化規則",
    empty: "此問卷尚未設定自動化工作流。",
    triggerLabel: "觸發事件",
    conditionLabel: "條件",
    audienceAdmin: "管理員通知",
    audienceCustomer: "客戶通知",
    enableButton: "啟用",
    disableButton: "停用",
    statusActive: "啟用中",
    statusDraft: "草稿",
    statusDisabled: "已停用",
    runsHeading: "近期自動化執行紀錄",
    runsEmpty: "此問卷暫無自動化執行紀錄。",
    colWorkflow: "規則名稱",
    colRunStatus: "狀態",
    colTriggeredAt: "觸發時間",
    colRunNote: "備註",
  },
  modals: {
    createSurveyTitle: "建立草稿問卷",
    titleLabel: "問卷標題",
    descLabel: "問卷說明（選填）",
    visibilityLabel: "存取權限",
    q1Label: "首條問題",
    q1TypeLabel: "題型",
    createSurveySave: "儲存草稿",
    createInviteTitle: "建立追蹤邀請連結",
    recipientNameLabel: "客戶名稱",
    recipientEmailLabel: "電郵（選填）",
    recipientPhoneLabel: "電話（選填）",
    channelLabel: "渠道標籤",
    utmSourceLabel: "utm_source（選填）",
    utmMediumLabel: "utm_medium（選填）",
    utmCampaignLabel: "utm_campaign（選填）",
    createInviteSave: "產生邀請碼",
    createWorkflowTitle: "新增問卷自動化規則",
    workflowNameLabel: "規則名稱",
    workflowTriggerLabel: "觸發事件",
    workflowMaxScoreLabel: "當評分 <= 時預警",
    workflowAlertTitleLabel: "通知標題",
    workflowAlertBodyLabel: "通知內容",
    createWorkflowSave: "儲存規則",
  },
};

export function getMessages(locale: string | undefined): LocaleDictionary {
  return locale && locale.toLowerCase().startsWith("zh") ? ZH_TW_MESSAGES : EN_MESSAGES;
}
