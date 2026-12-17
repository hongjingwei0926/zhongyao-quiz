(() => {
  "use strict";

  const RAW = window.QUIZ_DATA || {
    meta: { title: "中藥學習題集", edition: "全國中醫藥行業高等教育「十四五」規劃教材配套用書", questionTotal: 0 },
    chapters: [],
    questions: [],
  };

  const STORAGE_KEY = "bencao_quiz_state_v1";
  const TYPE_META = {
    A1: { label: "A1 型題", short: "單項選擇", section: "choice", help: "每題只有一個最佳答案" },
    A2: { label: "A2 型題", short: "病例單選", section: "choice", help: "結合病例選出最佳答案" },
    A: { label: "A 型題", short: "單項選擇", section: "choice", help: "每題只有一個最佳答案" },
    B: { label: "B 型題", short: "配伍選擇", section: "choice", help: "每組選項對應兩道小題" },
    C: { label: "C 型題", short: "比較選擇", section: "choice", help: "比較共用選項與兩個問題的關係" },
    X: { label: "X 型題", short: "多項選擇", section: "choice", help: "正確答案為 2 至 5 個" },
    FILL: { label: "填空題", short: "填空", section: "fill", help: "對照原書答案自我核對" },
    SHORT: { label: "簡答題", short: "簡答", section: "short", help: "答出要點後對照評分點" },
    ESSAY: { label: "論述題", short: "論述", section: "essay", help: "完整闡述後對照原書答案" },
  };
  const SECTION_META = {
    choice: { label: "選擇題", icon: "list" },
    fill: { label: "填空題", icon: "edit" },
    short: { label: "簡答題", icon: "book" },
    essay: { label: "論述題", icon: "layers" },
  };

  const ICONS = {
    home: '<path d="M3 11.5 12 4l9 7.5v8a.5.5 0 0 1-.5.5H15v-6H9v6H3.5a.5.5 0 0 1-.5-.5z"/>',
    chapters: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 5.5v15M8 7h8M8 11h6"/>',
    exam: '<path d="M7 3h10v4H7zM5 5h2v15h10V5h2a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/><path d="m8.5 13 2.2 2.2 4.8-5"/>',
    wrong: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5V22M9 8l5 5m0-5-5 5"/>',
    favorite: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',
    report: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/><path d="m4 7 5-4 6 6 5-5"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3V2.8h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    flame: '<path d="M12 22c4 0 7-2.8 7-7 0-3.1-2.3-5.2-4.1-7.5C13.6 5.9 13 4 13 2c-3.5 2-6 6.6-6 9.5 0-1-.6-2.4-1.2-3.2C4.6 10.1 5 16.8 12 22Z"/><path d="M9.5 17c0 1.6 1.1 2.7 2.5 2.7s2.5-1.1 2.5-2.7c0-1.3-1-2.2-2.5-3.5-1.5 1.3-2.5 2.2-2.5 3.5Z"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    edit: '<path d="M4 20h4l11-11-4-4L4 16zM13.5 6.5l4 4M4 20v-4"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5V22M8 7h8M8 11h7"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
    check: '<path d="m5 12 4 4 10-10"/>',
    x: '<path d="m6 6 12 12M18 6 6 18"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z"/>',
    rotate: '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M6.1 8.5A7 7 0 0 1 18.7 7L20 12M4 12l1.3 5A7 7 0 0 0 17.9 15.5"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
    upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 20h16"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14M10 11v6M14 11v6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
    spark: '<path d="m12 2 1.7 5.3L19 9l-5.3 1.7L12 16l-1.7-5.3L5 9l5.3-1.7zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    flag: '<path d="M5 21V4m0 1c4-3 7 3 14 0v9c-7 3-10-3-14 0"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  };

  function icon(name, extra = "") {
    return `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra}>${ICONS[name] || ICONS.info}</svg>`;
  }

  function esc(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function pct(part, total) {
    return total ? Math.round((part / total) * 100) : 0;
  }

  function shuffle(items) {
    const copy = [...items];
    for (let index = copy.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[randomIndex]] = [copy[randomIndex], copy[index]];
    }
    return copy;
  }

  function dateKey(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function formatDateTime(value) {
    if (!value) return "";
    const date = new Date(value);
    return new Intl.DateTimeFormat("zh-TW", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  }

  function formatDuration(seconds) {
    const safe = Math.max(0, Math.round(seconds || 0));
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    if (hours) return `${hours} 小時 ${minutes} 分`;
    if (minutes) return `${minutes} 分 ${String(secs).padStart(2, "0")} 秒`;
    return `${secs} 秒`;
  }

  function formatTimer(seconds) {
    const safe = Math.max(0, Math.floor(seconds || 0));
    const hours = Math.floor(safe / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const secs = safe % 60;
    return hours
      ? `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
      : `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function defaultState() {
    return {
      version: 1,
      progress: {},
      favorites: [],
      notes: {},
      history: [],
      activity: {},
      activeSession: null,
      reviewSession: null,
      lastSummary: null,
      settings: {
        largeText: false,
        showPageRef: true,
        confirmNext: true,
      },
    };
  }

  function loadState() {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!stored || typeof stored !== "object") return defaultState();
      const baseline = defaultState();
      return {
        ...baseline,
        ...stored,
        progress: stored.progress || {},
        favorites: Array.isArray(stored.favorites) ? stored.favorites : [],
        notes: stored.notes || {},
        history: Array.isArray(stored.history) ? stored.history : [],
        activity: stored.activity || {},
        settings: { ...baseline.settings, ...(stored.settings || {}) },
      };
    } catch {
      return defaultState();
    }
  }

  let state = loadState();
  let saveTimer = null;
  let practiceTextTimer = null;
  let currentRoute = "";
  let chapterFilter = "all";
  let chapterSearch = "";
  let searchQuery = "";
  let wrongFilter = { chapter: "all", type: "all" };
  let favoriteFilter = { chapter: "all", type: "all" };
  let tickTimer = null;

  function saveState(immediate = false) {
    const write = () => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch {
        showToast("本機儲存空間不足，請先匯出並清理舊紀錄。", "x");
      }
    };
    if (immediate) {
      clearTimeout(saveTimer);
      write();
      return;
    }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(write, 180);
  }

  const normalizeType = (type) => {
    const value = String(type || "").toUpperCase().replace(/型題?/, "");
    if (value === "A") return "A1";
    if (value === "填空" || value === "FILL") return "FILL";
    if (value === "簡答" || value === "SHORT") return "SHORT";
    if (value === "論述" || value === "ESSAY") return "ESSAY";
    return value || "A1";
  };

  const chapters = (RAW.chapters || []).map((chapter, index) => ({
    ...chapter,
    id: String(chapter.id),
    order: Number.isFinite(chapter.order) ? chapter.order : index + 1,
    kind: chapter.kind || (String(chapter.part || "").includes("模擬") ? "mock" : "chapter"),
  }));
  const chapterMap = new Map(chapters.map((chapter) => [chapter.id, chapter]));
  const questions = (RAW.questions || []).map((question, index) => {
    const chapterId = String(question.chapterId ?? question.chapter_id ?? "");
    const chapter = chapterMap.get(chapterId);
    const rawType = question.type || (question.section === "fill" ? "FILL" : question.section === "short" ? "SHORT" : question.section === "essay" ? "ESSAY" : "A1");
    const type = normalizeType(rawType);
    const typeMeta = TYPE_META[type] || TYPE_META.A1;
    return {
      ...question,
      id: String(question.id || `${chapterId}-${index + 1}`),
      chapterId,
      chapterTitle: question.chapterTitle || chapter?.title || "未分章",
      type,
      section: question.section || typeMeta.section,
      order: Number.isFinite(question.order) ? question.order : index + 1,
      stem: String(question.stem || question.question || "").trim(),
      options: Array.isArray(question.options)
        ? question.options.map((option, optionIndex) =>
            typeof option === "string"
              ? { key: String.fromCharCode(65 + optionIndex), text: option }
              : { key: String(option.key || String.fromCharCode(65 + optionIndex)).toUpperCase(), text: String(option.text || option.value || "") },
          )
        : [],
      answerKeys: Array.isArray(question.answerKeys)
        ? question.answerKeys.map((key) => String(key).toUpperCase())
        : Array.isArray(question.answer)
          ? question.answer.map((key) => String(key).toUpperCase())
          : [],
      answerText: String(question.answerText ?? question.answerRaw ?? question.answer ?? "").trim(),
      answerRaw: String(question.answerRaw ?? question.answerText ?? question.answer ?? "").trim(),
      explanation: String(question.explanation ?? question.answerAnalysis ?? "").trim(),
      explanationSource: String(question.explanationSource || ""),
      analysisLabel: String(question.analysisLabel || ""),
      notes: Array.isArray(question.notes) ? question.notes : [],
      pages: Array.isArray(question.pages) ? question.pages : Number(question.page || question.sourcePage || 0) ? [Number(question.page || question.sourcePage)] : [],
      page: Number(question.page || question.sourcePage || 0),
      groupId: question.groupId || question.group_id || null,
      groupSize: Number(question.groupSize || question.group_size || 1),
      sharedOptions: Boolean(question.sharedOptions || question.groupId || question.group_id),
      objective: typeMeta.section === "choice",
    };
  });
  const questionMap = new Map(questions.map((question) => [question.id, question]));

  function normalizeAnswer(input) {
    if (Array.isArray(input)) return [...new Set(input.map((v) => String(v).toUpperCase()))].sort();
    return [...new Set(String(input || "").toUpperCase().match(/[A-E]/g) || [])].sort();
  }

  function questionMode(type) {
    return ["X"].includes(type) ? "multi" : "single";
  }

  function questionMatchesAnswer(question, selected) {
    return normalizeAnswer(selected).join("") === normalizeAnswer(question.answerKeys).join("");
  }

  function getChapterQuestions(chapterId) {
    return questions.filter((question) => question.chapterId === chapterId).sort((a, b) => a.order - b.order);
  }

  function getProgress(qid) {
    return state.progress[qid] || null;
  }

  function isFavourite(qid) {
    return state.favorites.includes(qid);
  }

  function chapterStats(chapterId) {
    const items = getChapterQuestions(chapterId);
    let attempted = 0;
    let correct = 0;
    let wrong = 0;
    let objectiveAttempted = 0;
    let objectiveCorrect = 0;
    for (const question of items) {
      const entry = state.progress[question.id];
      if (!entry) continue;
      attempted += 1;
      if (entry.status === "correct") correct += 1;
      else wrong += 1;
      if (question.objective) {
        objectiveAttempted += 1;
        if (entry.status === "correct") objectiveCorrect += 1;
      }
    }
    return {
      total: items.length,
      attempted,
      remaining: items.length - attempted,
      correct,
      wrong,
      objectiveAttempted,
      objectiveCorrect,
      progress: pct(attempted, items.length),
      accuracy: attempted ? pct(correct, attempted) : 0,
    };
  }

  function overallStats() {
    let attempted = 0;
    let correct = 0;
    let wrong = 0;
    let objectiveAttempted = 0;
    let objectiveCorrect = 0;
    for (const question of questions) {
      const entry = state.progress[question.id];
      if (!entry) continue;
      attempted += 1;
      if (entry.status === "correct") correct += 1;
      else wrong += 1;
      if (question.objective) {
        objectiveAttempted += 1;
        if (entry.status === "correct") objectiveCorrect += 1;
      }
    }
    return {
      total: questions.length,
      attempted,
      correct,
      wrong,
      objectiveAttempted,
      objectiveCorrect,
      progress: pct(attempted, questions.length),
      accuracy: attempted ? pct(correct, attempted) : 0,
      objectiveAccuracy: objectiveAttempted ? pct(objectiveCorrect, objectiveAttempted) : 0,
    };
  }

  function getWrongQuestions() {
    return questions.filter((question) => {
      const entry = state.progress[question.id];
      return entry && entry.status === "wrong";
    });
  }

  function getFavoriteQuestions() {
    return state.favorites.map((id) => questionMap.get(id)).filter(Boolean);
  }

  function todayCount() {
    return Number(state.activity[dateKey()] || 0);
  }

  function studyDays() {
    return Object.keys(state.activity).filter((key) => state.activity[key] > 0).length;
  }

  function addActivity(count = 1) {
    const key = dateKey();
    state.activity[key] = (state.activity[key] || 0) + count;
  }

  function recordProgress(question, status, payload = {}) {
    const previous = state.progress[question.id] || {
      attempts: 0,
      correctCount: 0,
      wrongCount: 0,
      everWrong: false,
      firstAt: Date.now(),
    };
    state.progress[question.id] = {
      ...previous,
      status,
      attempts: previous.attempts + 1,
      correctCount: previous.correctCount + (status === "correct" ? 1 : 0),
      wrongCount: previous.wrongCount + (status === "wrong" ? 1 : 0),
      everWrong: Boolean(previous.everWrong || status === "wrong"),
      lastSelected: payload.selected || previous.lastSelected || [],
      lastAt: Date.now(),
      subjective: Boolean(payload.subjective),
      manual: Boolean(payload.manual),
    };
    addActivity(1);
  }

  function showToast(message, iconName = "check") {
    const region = document.getElementById("toast-region");
    const node = document.createElement("div");
    node.className = "toast";
    node.innerHTML = `${icon(iconName)}<span>${esc(message)}</span>`;
    region.appendChild(node);
    setTimeout(() => node.remove(), 2600);
  }

  function openConfirm(title, message, confirmLabel = "確認", danger = false) {
    return new Promise((resolve) => {
      const existing = document.getElementById("confirm-dialog");
      if (existing) existing.remove();
      const dialog = document.createElement("dialog");
      dialog.id = "confirm-dialog";
      dialog.innerHTML = `<div class="dialog-body">
        <h2>${esc(title)}</h2>
        <p>${esc(message)}</p>
        <div class="dialog-actions">
          <button class="btn" type="button" data-confirm="cancel">取消</button>
          <button class="btn ${danger ? "btn-danger" : "btn-primary"}" type="button" data-confirm="ok">${esc(confirmLabel)}</button>
        </div>
      </div>`;
      document.body.appendChild(dialog);
      dialog.addEventListener("click", (event) => {
        const action = event.target.closest("[data-confirm]")?.dataset.confirm;
        if (!action) return;
        dialog.close();
        dialog.remove();
        resolve(action === "ok");
      });
      dialog.addEventListener("cancel", () => {
        dialog.remove();
        resolve(false);
      });
      dialog.showModal();
    });
  }

  function navMarkup(mobile = false) {
    const route = currentRoute;
    const isHome = route === "home" || route === "";
    const isChapters = route.startsWith("chapter");
    const isMock = route.startsWith("mock");
    const isWrong = route === "wrong";
    const isReport = route === "report";
    const isFav = route === "favorites";
    const isSearch = route === "search";
    const isSettings = route === "settings";
    const wrongCount = getWrongQuestions().length;
    if (mobile) {
      return `
        <a class="nav-item ${isHome || route === "practice" || route === "review" || route === "summary" ? "active" : ""}" href="#/home">${icon("home")}<span>首頁</span></a>
        <a class="nav-item ${isChapters ? "active" : ""}" href="#/chapters">${icon("chapters")}<span>章節</span></a>
        <a class="nav-item ${isMock ? "active" : ""}" href="#/mocks">${icon("exam")}<span>模考</span></a>
        <a class="nav-item ${isWrong ? "active" : ""}" href="#/wrong">${icon("wrong")}<span>錯題</span></a>
        <a class="nav-item ${isReport ? "active" : ""}" href="#/report">${icon("report")}<span>報告</span></a>`;
    }
    return `
      <div class="nav-label">學習</div>
      <a class="nav-item ${isHome ? "active" : ""}" href="#/home">${icon("home")}<span>學習首頁</span></a>
      <a class="nav-item ${isChapters ? "active" : ""}" href="#/chapters">${icon("chapters")}<span>章節練習</span><span class="nav-count">${chapters.filter((c) => c.kind !== "mock").length}</span></a>
      <a class="nav-item ${isMock ? "active" : ""}" href="#/mocks">${icon("exam")}<span>全真模考</span><span class="nav-count">${chapters.filter((c) => c.kind === "mock").length}</span></a>
      <div class="nav-label">個人題本</div>
      <a class="nav-item ${isWrong ? "active" : ""}" href="#/wrong">${icon("wrong")}<span>錯題本</span>${wrongCount ? `<span class="nav-count">${wrongCount}</span>` : ""}</a>
      <a class="nav-item ${isFav ? "active" : ""}" href="#/favorites">${icon("favorite")}<span>我的收藏</span>${state.favorites.length ? `<span class="nav-count">${state.favorites.length}</span>` : ""}</a>
      <a class="nav-item ${isReport ? "active" : ""}" href="#/report">${icon("report")}<span>學習報告</span></a>
      <div class="nav-label">工具</div>
      <a class="nav-item ${isSearch ? "active" : ""}" href="#/search">${icon("search")}<span>搜尋題目</span></a>
      <a class="nav-item ${isSettings ? "active" : ""}" href="#/settings">${icon("settings")}<span>使用設定</span></a>`;
  }

  function updateChrome(route) {
    currentRoute = route;
    document.getElementById("main-nav").innerHTML = navMarkup(false);
    document.getElementById("bottom-nav").innerHTML = navMarkup(true);
    document.body.classList.toggle("large-text", Boolean(state.settings.largeText));
  }

  function iconButton(action, title, iconName, extraClass = "", extraAttrs = "") {
    return `<button class="icon-only ${extraClass}" type="button" data-action="${action}" aria-label="${esc(title)}" title="${esc(title)}" ${extraAttrs}>${icon(iconName)}</button>`;
  }

  function chapterProgressMarkup(chapter, compact = false) {
    const stats = chapterStats(chapter.id);
    return `<div class="progress-inline">
      <div class="progress-label"><span>${compact ? `已練 ${stats.attempted} / ${stats.total}` : `已練 ${stats.attempted} / ${stats.total} 題`}</span><strong>${stats.progress}%</strong></div>
      <div class="progress-track" role="progressbar" aria-label="${esc(chapter.title)}完成進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${stats.progress}">
        <span class="progress-fill ${chapter.kind === "mock" ? "is-amber" : ""}" style="width:${stats.progress}%"></span>
      </div>
    </div>`;
  }

  function typeCountsFor(items) {
    const counts = {};
    for (const item of items) counts[item.type] = (counts[item.type] || 0) + 1;
    return counts;
  }

  function chapterTags(items, limit = 4) {
    const counts = typeCountsFor(items);
    const preferred = ["A1", "A2", "B", "C", "X", "FILL", "SHORT", "ESSAY"];
    return preferred
      .filter((type) => counts[type])
      .slice(0, limit)
      .map((type) => `<span class="tag ${type === "X" ? "blue" : type === "FILL" || type === "SHORT" || type === "ESSAY" ? "amber" : "jade"}">${esc(TYPE_META[type]?.short || type)} ${counts[type]}</span>`)
      .join("");
  }

  function renderHome() {
    const stats = overallStats();
    const active = state.activeSession && !state.activeSession.completed ? state.activeSession : null;
    const activeQuestion = active ? questionMap.get(active.questionIds[active.index]) : null;
    const activeChapter = active ? chapterMap.get(active.chapterId) : null;
    let continueHref = "#/chapters";
    let continueLabel = "開始第一章";
    let continueNote = "從中藥學起源開始建立知識框架";
    if (active) {
      continueHref = "#/practice";
      continueLabel = "繼續上次練習";
      continueNote = `${active.title} · 第 ${active.index + 1} / ${active.questionIds.length} 題`;
    } else {
      const firstChapter = chapters.find((chapter) => chapter.kind !== "mock");
      if (firstChapter) {
        continueHref = `#/chapter/${encodeURIComponent(firstChapter.id)}`;
        continueLabel = "開始第一章";
        continueNote = `${firstChapter.title} · ${getChapterQuestions(firstChapter.id).length} 題`;
      }
    }
    const recommended = [...chapters.filter((chapter) => chapter.kind !== "mock")]
      .sort((a, b) => {
        const sa = chapterStats(a.id);
        const sb = chapterStats(b.id);
        const scoreA = sa.attempted ? sa.progress + (sa.remaining ? 0 : 1000) : -1;
        const scoreB = sb.attempted ? sb.progress + (sb.remaining ? 0 : 1000) : -1;
        return scoreA - scoreB || a.order - b.order;
      })
      .slice(0, 6);
    const today = todayCount();
    const goal = 30;
    const dailyPct = clamp(pct(today, goal), 0, 100);
    const recent = state.history.slice(0, 3);
    const questionTotal = questions.length || RAW.meta?.questionTotal || 0;
    const chapterCount = chapters.filter((chapter) => chapter.kind !== "mock").length;
    const mockCount = chapters.filter((chapter) => chapter.kind === "mock").length;
    const heroTitle = stats.attempted
      ? stats.progress >= 100
        ? "全書已走過一遍，現在把錯題磨成把握"
        : "一題一得，把中藥學練成系統把握"
      : "從第一味藥開始，把中藥學答得更準";
    const heroCopy = stats.attempted
      ? `你已練習 ${stats.attempted} 題，累積答對 ${stats.objectiveCorrect} 道客觀題。系統會保留每章進度、錯題與原書頁碼，讓下一輪複習更有方向。`
      : `收錄原書 ${questionTotal.toLocaleString()} 道題與 ${mockCount} 套模擬卷。章節選擇題保留原書答案分析，填空、簡答與論述保留原書參考答案；模擬卷則依原書集中答案頁核對。`;
    return `
      <div class="page-enter">
        <section class="home-hero">
          <div class="hero-main">
            <div class="hero-kicker">${icon("spark")} 中藥學 · 十四五配套題庫</div>
            <h1 class="hero-title">${heroTitle}</h1>
            <p class="hero-copy">${heroCopy}</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="${continueHref}">${icon(active ? "arrow" : "book")} ${continueLabel}</a>
              <a class="btn btn-ghost" href="#/chapters">${icon("grid")} 瀏覽 ${chapterCount} 章題庫</a>
            </div>
          </div>
          <div class="hero-art" aria-hidden="true">
            <svg viewBox="0 0 250 300">
              <defs>
                <linearGradient id="leafGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stop-color="#b8dece" stop-opacity=".9"/>
                  <stop offset="1" stop-color="#4e9a80" stop-opacity=".55"/>
                </linearGradient>
              </defs>
              <path d="M130 278C125 221 131 139 138 48" fill="none" stroke="#b6d7ca" stroke-width="3" stroke-linecap="round"/>
              <path d="M132 204c-44 9-72-10-83-52 43-5 74 12 83 52Z" fill="url(#leafGrad)" opacity=".8"/>
              <path d="M133 159c39 9 66-5 81-42-39-8-68 5-81 42Z" fill="url(#leafGrad)" opacity=".72"/>
              <path d="M135 111c-36 4-59-9-68-42 35-5 60 7 68 42Z" fill="url(#leafGrad)" opacity=".76"/>
              <path d="M138 68c27 0 45-12 52-36-27-2-46 10-52 36Z" fill="url(#leafGrad)" opacity=".82"/>
              <path d="M132 204c-27-8-49-26-67-45M133 159c27 9 49 7 68-5M135 111c-23-4-41-16-55-31" fill="none" stroke="#8bbda8" stroke-width="1.2" opacity=".65"/>
              <g fill="#d96f5b" opacity=".9">
                <circle cx="189" cy="91" r="7"/><circle cx="203" cy="82" r="4"/><circle cx="207" cy="99" r="5"/>
              </g>
              <path d="M189 91c4 5 7 11 9 19" fill="none" stroke="#d96f5b" stroke-width="2.5" stroke-linecap="round"/>
            </svg>
            <div class="hero-art-seal">十四五<br/>十一版</div>
          </div>
        </section>

        <section class="metric-strip" aria-label="學習總覽">
          <div class="metric"><div class="metric-label">全書完成進度</div><div class="metric-value">${stats.progress}% <small>${stats.attempted} / ${stats.total.toLocaleString()} 題</small></div></div>
          <div class="metric"><div class="metric-label">累計正確率</div><div class="metric-value">${stats.accuracy}% <small>含主觀自評</small></div></div>
          <div class="metric"><div class="metric-label">目前錯題</div><div class="metric-value">${stats.wrong} <small>題待複習</small></div></div>
          <div class="metric"><div class="metric-label">學習足跡</div><div class="metric-value">${studyDays()} <small>天已學習</small></div></div>
        </section>

        <div class="home-grid">
          <section>
            <div class="section-head">
              <div>
                <h2 class="section-title">建議從這裡繼續</h2>
                <div class="section-note">依你的進度安排，優先完成尚未練習與待鞏固的章節</div>
              </div>
              <a class="text-link" href="#/chapters">全部章節 ${icon("arrow")}</a>
            </div>
            <div class="panel chapter-preview">
              ${recommended
                .map((chapter, index) => {
                  const items = getChapterQuestions(chapter.id);
                  const cs = chapterStats(chapter.id);
                  return `<a class="chapter-preview-row" href="#/chapter/${encodeURIComponent(chapter.id)}">
                    <span class="chapter-number">${String(chapter.number ?? index + 1).padStart(2, "0")}</span>
                    <div>
                      <h3 class="chapter-row-title">${esc(chapter.title)}</h3>
                      <div class="chapter-row-meta">${items.length} 題 · ${cs.attempted ? `正確率 ${cs.accuracy}%` : "尚未開始"}</div>
                    </div>
                    ${chapterProgressMarkup(chapter, true)}
                    <span class="row-arrow">${icon("chevron")}</span>
                  </a>`;
                })
                .join("")}
            </div>
          </section>

          <aside class="panel daily-panel">
            <div class="daily-head">
              <h3>今日練習</h3>
              <span class="date-stamp">${new Intl.DateTimeFormat("zh-TW", { month: "numeric", day: "numeric" }).format(new Date())}</span>
            </div>
            <div class="ring-wrap">
              <div class="progress-ring" style="--ring-value:${dailyPct}%"><span>${today}</span></div>
              <div class="ring-copy">
                <strong>${today >= goal ? "今日目標達成" : `還差 ${goal - today} 題`}</strong>
                <p>站內建議每日完成 ${goal} 題，建立穩定節奏。</p>
              </div>
            </div>
            <div class="daily-list">
              <div class="daily-item">${icon("target")} <span>${active ? `續練：${esc(active.title)}` : "從第一章建立知識框架"}</span></div>
              <div class="daily-item">${icon("rotate")} <span>${stats.wrong ? `優先清掉 ${stats.wrong} 道錯題` : "完成後即時歸納薄弱點"}</span></div>
              <div class="daily-item">${icon("book")} <span>每題保留原書頁碼與官方答案</span></div>
            </div>
            ${active ? `<a class="btn btn-primary" href="#/practice">${icon("arrow")} 繼續練習</a>` : `<a class="btn btn-primary" href="${continueHref}">${icon("book")} 開始今日練習</a>`}
          </aside>
        </div>

        ${
          recent.length
            ? `<section style="margin-top:28px">
                <div class="section-head"><div><h2 class="section-title">最近練習</h2><div class="section-note">保留每次完成紀錄，方便回看學習節奏</div></div><a class="text-link" href="#/report">完整報告 ${icon("arrow")}</a></div>
                <div class="question-list">${recent
                  .map(
                    (entry) => `<div class="question-list-item">
                      <div><div class="question-list-meta"><span>${formatDateTime(entry.finishedAt)}</span><span>·</span><span>${formatDuration(entry.duration)}</span></div>
                      <h3 class="question-list-stem">${esc(entry.title)}</h3><div class="question-list-answer">完成 ${entry.attempted} / ${entry.total} 題 · 作答正確率 ${entry.accuracy}%</div></div>
                      <div class="question-list-actions"><span class="tag ${entry.accuracy >= 80 ? "jade" : entry.accuracy >= 60 ? "amber" : "vermilion"}">${entry.accuracy >= 80 ? "掌握良好" : entry.accuracy >= 60 ? "持續鞏固" : "建議重練"}</span></div>
                    </div>`,
                  )
                  .join("")}</div>
              </section>`
            : ""
        }
      </div>`;
  }

  function renderChapters() {
    const selectedPart = chapterFilter === "matter" ? "各論" : chapterFilter === "general" ? "總論" : chapterFilter;
    const displayChapters = chapters.filter((chapter) => {
      if (chapterFilter === "mock") return chapter.kind === "mock";
      if (chapter.kind === "mock") return false;
      if (chapterSearch && !`${chapter.title} ${chapter.part || ""}`.toLowerCase().includes(chapterSearch.toLowerCase())) return false;
      return chapterFilter === "all" || selectedPart === chapter.part;
    });
    const general = displayChapters.filter((chapter) => chapter.part === "總論");
    const herbs = displayChapters.filter((chapter) => chapter.part === "各論");
    const renderGroup = (title, note, items) =>
      items.length
        ? `<div class="part-heading"><h2>${esc(title)}</h2><span>${esc(note)}</span></div><div class="chapter-library">${items.map(renderChapterCard).join("")}</div>`
        : "";
    return `<div class="page-enter">
      <div class="page-head">
        <div><div class="eyebrow">章節題庫</div><h1 class="page-title">按教材脈絡，逐章練透</h1><p class="page-subtitle">共 ${chapters.filter((c) => c.kind !== "mock").length} 章、${questions.filter((q) => chapterMap.get(q.chapterId)?.kind !== "mock").length.toLocaleString()} 道章節題。每個章節獨立保存進度，可從全章、未掌握或指定題型開始。</p></div>
        <a class="btn btn-primary" href="#/mocks">${icon("exam")} 前往模擬試卷</a>
      </div>
      <div class="filter-bar">
        <button class="filter-chip ${chapterFilter === "all" ? "active" : ""}" data-action="chapter-filter" data-value="all">全部章節</button>
        <button class="filter-chip ${chapterFilter === "general" ? "active" : ""}" data-action="chapter-filter" data-value="general">總論</button>
        <button class="filter-chip ${chapterFilter === "matter" ? "active" : ""}" data-action="chapter-filter" data-value="matter">各論</button>
        <button class="filter-chip ${chapterFilter === "mock" ? "active" : ""}" data-action="chapter-filter" data-value="mock">模擬試卷</button>
        <div class="search-box">${icon("search")}<input id="chapter-search" type="search" placeholder="搜尋章節名稱" value="${esc(chapterSearch)}" aria-label="搜尋章節" /></div>
      </div>
      ${
        chapterFilter === "mock"
          ? `<div class="part-heading"><h2>模擬試卷</h2><span>四套完整模擬卷</span></div><div class="mock-grid">${displayChapters.map(renderChapterCard).join("")}</div>`
          : `${renderGroup("總論", "中藥學基礎理論", general)}${renderGroup("各論", "常用中藥分類精練", herbs)}`
      }
      ${!displayChapters.length ? emptyState("search", "找不到相符章節", "換個關鍵字，或切換上方章節分類試試。", "") : ""}
    </div>`;
  }

  function renderChapterCard(chapter) {
    const items = getChapterQuestions(chapter.id);
    const stats = chapterStats(chapter.id);
    if (chapter.kind === "mock") {
      const letter = String(chapter.mockId || chapter.title.match(/（([A-D])卷）/)?.[1] || chapter.number || "A");
      return `<a class="mock-card" href="#/mock/${encodeURIComponent(chapter.id)}">
        <span class="mock-letter">${esc(letter)}</span>
        <div><h3>${esc(chapter.title)}</h3><p>${items.length} 題 · 選擇題自動評分 · 主觀題原書量分</p><div class="chapter-type-tags">${chapterTags(items, 5)}</div></div>
        <div>${chapterProgressMarkup(chapter)}<div class="mock-footer"><span class="tag ${stats.attempted ? "jade" : ""}">${stats.attempted ? `已練 ${stats.attempted} 題` : "尚未作答"}</span><span class="btn btn-sm btn-soft">${stats.attempted ? "繼續模考" : "進入試卷"} ${icon("arrow")}</span></div></div>
      </a>`;
    }
    return `<a class="chapter-card" href="#/chapter/${encodeURIComponent(chapter.id)}">
      <div class="chapter-card-index"><strong>${String(chapter.number ?? chapter.order).padStart(2, "0")}</strong><span>章</span></div>
      <div class="chapter-card-body">
        <h3>${esc(chapter.title)}</h3>
        <div class="chapter-card-meta">${items.length} 題 · ${stats.attempted ? `答對率 ${stats.accuracy}%` : "尚未開始"}</div>
        <div class="chapter-type-tags">${chapterTags(items, 5)}</div>
        <div class="chapter-card-progress">${chapterProgressMarkup(chapter, true)}<div class="chapter-card-footer"><span>${stats.attempted ? `已掌握 ${stats.correct} 題` : "點此查看章節練習方式"}</span><span>${icon("arrow")}</span></div></div>
      </div>
    </a>`;
  }

  function emptyState(iconName, title, copy, actionHref, actionLabel = "") {
    return `<div class="empty-state"><div class="empty-illustration">${icon(iconName)}</div><h2>${esc(title)}</h2><p>${esc(copy)}</p>${actionHref ? `<a class="btn btn-primary" href="${actionHref}">${esc(actionLabel)}</a>` : ""}</div>`;
  }

  function groupQuestionTypes(items) {
    const types = [];
    for (const item of items) if (!types.includes(item.type)) types.push(item.type);
    const preferred = ["A1", "A2", "B", "C", "X", "FILL", "SHORT", "ESSAY"];
    return preferred.filter((type) => types.includes(type));
  }

  function renderChapter(chapterId) {
    const chapter = chapterMap.get(chapterId);
    if (!chapter) {
      return emptyState("book", "找不到這個章節", "章節可能已經更新，請返回章節列表重新選擇。", "#/chapters", "返回章節列表");
    }
    if (chapter.kind === "mock") return renderMockDetail(chapter);
    const items = getChapterQuestions(chapterId);
    const stats = chapterStats(chapterId);
    const active = state.activeSession && !state.activeSession.completed && state.activeSession.chapterId === chapterId ? state.activeSession : null;
    const types = groupQuestionTypes(items);
    const partNumber = chapter.part === "總論" ? "總論" : "各論";
    return `<div class="page-enter">
      <a class="back-link" href="#/chapters">${icon("back")} 返回章節題庫</a>
      <section class="chapter-hero">
        <div>
          <div class="chapter-hero-index">${partNumber} · 第 ${chapter.number ?? chapter.order} 章</div>
          <h1>${esc(chapter.title)}</h1>
          <p>本題集依《中藥學》全國中醫藥行業高等教育「十四五」規劃教材配套用書順序編排。作答後可查看原書答案；選擇題同時呈現原書答案分析與來源頁碼。</p>
        </div>
        <div class="chapter-progress-box">
          <div class="progress-label"><span>章節完成進度</span><strong>${stats.progress}%</strong></div>
          <div class="progress-track" role="progressbar" aria-label="章節完成進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${stats.progress}"><span class="progress-fill" style="width:${stats.progress}%"></span></div>
          <div class="chapter-progress-stats"><span>已練 ${stats.attempted} / ${stats.total} 題</span><span>${stats.attempted ? `正確率 ${stats.accuracy}%` : "尚未開始"}</span></div>
        </div>
      </section>
      <div class="chapter-actions">
        ${active ? `<button class="btn btn-primary" data-action="resume-session">${icon("arrow")} 繼續上次練習 · 第 ${active.index + 1} 題</button>` : `<button class="btn btn-primary" data-action="start-chapter" data-chapter="${esc(chapterId)}" data-mode="full">${icon("book")} 開始全章練習</button>`}
        <button class="btn btn-soft" data-action="start-chapter" data-chapter="${esc(chapterId)}" data-mode="unmastered" ${stats.remaining ? "" : "disabled"}>${icon("target")} 只練未掌握 ${stats.remaining ? `（${stats.remaining} 題）` : ""}</button>
        <button class="btn" data-action="start-chapter" data-chapter="${esc(chapterId)}" data-mode="random20" ${stats.total ? "" : "disabled"}>${icon("rotate")} 隨機 20 題</button>
      </div>
      <div class="start-grid">
        <div class="start-tile"><span class="start-tile-icon">${icon("clock")}</span><div><strong>約 ${Math.max(5, Math.round(items.length * 0.7))} 分鐘</strong><span>依個人速度彈性安排</span></div></div>
        <div class="start-tile"><span class="start-tile-icon">${icon("eye")}</span><div><strong>作答後即時解析</strong><span>選擇題可立即核對答案</span></div></div>
        <div class="start-tile"><span class="start-tile-icon">${icon("upload")}</span><div><strong>進度自動保存</strong><span>離開後仍可從原題續答</span></div></div>
      </div>
      <div class="section-head"><div><h2 class="section-title">依題型練習</h2><div class="section-note">共 ${items.length} 題，各題型可單獨開始，也可切回全章順序練習</div></div></div>
      <div class="panel type-breakdown">
        ${types
          .map((type) => {
            const typeItems = items.filter((item) => item.type === type);
            const typeStats = chapterTypeStats(typeItems);
            return `<div class="type-row">
              <div><div class="type-row-name">${esc(TYPE_META[type]?.label || type)}</div><div class="type-row-sub">${esc(TYPE_META[type]?.help || "")}</div></div>
              <div class="progress-inline"><div class="progress-label"><span>${typeItems.length} 題 · 已練 ${typeStats.attempted} 題</span><strong>${typeStats.progress}%</strong></div><div class="progress-track"><span class="progress-fill" style="width:${typeStats.progress}%"></span></div></div>
              <div class="type-row-sub">${typeStats.attempted ? `正確率 ${typeStats.accuracy}%` : "尚未開始"}</div>
              <button class="row-arrow" type="button" data-action="start-chapter" data-chapter="${esc(chapterId)}" data-mode="type" data-type="${esc(type)}" aria-label="練習${esc(TYPE_META[type]?.label || type)}">${icon("chevron")}</button>
            </div>`;
          })
          .join("")}
      </div>
    </div>`;
  }

  function chapterTypeStats(items) {
    let attempted = 0;
    let correct = 0;
    for (const item of items) {
      const entry = state.progress[item.id];
      if (entry) {
        attempted += 1;
        if (entry.status === "correct") correct += 1;
      }
    }
    return { attempted, correct, progress: pct(attempted, items.length), accuracy: attempted ? pct(correct, attempted) : 0 };
  }

  function renderMocks() {
    const mocks = chapters.filter((chapter) => chapter.kind === "mock");
    return `<div class="page-enter">
      <div class="page-head"><div><div class="eyebrow">全真模考</div><h1 class="page-title">四套綜合模擬卷，檢驗全書掌握度</h1><p class="page-subtitle">每卷依原書收錄 A1、A2、B、C、X 型選擇題、填空題、簡答題與論述題。模考模式可在交卷後統一核對客觀題，主觀題對照原書評分點自評。</p></div></div>
      <div class="mock-grid">${mocks.map(renderChapterCard).join("")}</div>
      <div class="panel" style="margin-top:20px;padding:18px 20px;color:var(--ink-soft);font-size:12px">
        ${icon("info", 'style="width:17px;height:17px;vertical-align:-3px;fill:none;stroke:currentColor;stroke-width:2"')} 原書四卷標稱滿分均為 100 分。A、B 卷實有 65 題，C 卷 60 題（填空實印 5 題），D 卷 59 題（填空實印 4 題）；C、D 卷原書標稱填空 10 題但未印足，本站忠實保留實有題目，不自行補造。系統自動核算選擇題得分，主觀題依原書答案與分值點自評。
      </div>
    </div>`;
  }

  function renderMockDetail(chapter) {
    const items = getChapterQuestions(chapter.id);
    const stats = chapterStats(chapter.id);
    const active = state.activeSession && !state.activeSession.completed && state.activeSession.chapterId === chapter.id ? state.activeSession : null;
    const objective = items.filter((item) => item.objective);
    const subjective = items.filter((item) => !item.objective);
    const letter = String(chapter.mockId || chapter.title.match(/（([A-D])卷）/)?.[1] || "A");
    const countType = (type) => items.filter((item) => item.type === type).length;
    const structure = [
      ["A1 型題", "單項最佳選擇", countType("A1"), 10],
      ["A2 型題", "病例最佳選擇", countType("A2"), 10],
      ["B 型題", "配伍選擇", countType("B"), 10],
      ["C 型題", "比較選擇", countType("C"), 10],
      ["X 型題", "多項選擇", countType("X"), 10],
      ["填空題", "原書參考答案核對", countType("FILL"), 10],
      ["簡答題", "原書評分點自評", countType("SHORT"), 10],
      ["論述題", "原書評分點自評", countType("ESSAY"), 30],
    ];
    const declaredFillTen = ["C", "D"].includes(letter) && countType("FILL") !== 10;
    return `<div class="page-enter">
      <a class="back-link" href="#/mocks">${icon("back")} 返回模擬試卷</a>
      <section class="mock-intro">
        <h1>模擬試卷（${esc(letter)} 卷）</h1>
        <p>建議在不受干擾的時段完成全卷。未交卷前不顯示答案與解析，交卷後統一核算客觀題並進入逐題解析。</p>
      </section>
      <div class="mock-rules">
        <div class="mock-rule"><strong>${items.length} 題</strong><span>選擇題 ${objective.length} 題 · 主觀題 ${subjective.length} 題</span></div>
        <div class="mock-rule"><strong>100 分</strong><span>依原書分值設置</span></div>
        <div class="mock-rule"><strong>自由計時</strong><span>系統記錄實際作答時間</span></div>
        <div class="mock-rule"><strong>${stats.progress}%</strong><span>本卷歷史完成進度</span></div>
      </div>
      <div class="chapter-actions">
        ${active ? `<button class="btn btn-primary" data-action="resume-session">${icon("arrow")} 繼續本卷 · 第 ${active.index + 1} 題</button>` : `<button class="btn btn-primary" data-action="start-mock" data-chapter="${esc(chapter.id)}" data-mode="full">${icon("exam")} 開始全卷模考</button>`}
        <button class="btn btn-soft" data-action="start-mock" data-chapter="${esc(chapter.id)}" data-mode="objective">${icon("list")} 只練客觀題（${objective.length} 題）</button>
        <button class="btn" data-action="start-mock" data-chapter="${esc(chapter.id)}" data-mode="subjective">${icon("edit")} 只練主觀題（${subjective.length} 題）</button>
      </div>
      <div class="section-head"><div><h2 class="section-title">試卷結構</h2><div class="section-note">依《中藥學習題集》模擬試卷原書結構</div></div></div>
      <div class="panel mock-structure">
        <div class="mock-structure-row head"><span>題型</span><span>作答方式</span><span>題數</span><span>分值</span></div>
        ${structure.map((row) => `<div class="mock-structure-row"><strong>${row[0]}</strong><span>${row[1]}</span><span>${row[2]} 題</span><span>${row[3]} 分</span></div>`).join("")}
      </div>
      ${declaredFillTen ? `<div class="missing-explanation" style="margin-top:14px">原書 ${esc(letter)} 卷填空題標題標稱 10 題，實際正文與集中答案均只列 ${countType("FILL")} 題；本站保留原書實有 ${countType("FILL")} 題，未自行補造。</div>` : ""}
      <div class="panel" style="margin-top:18px;padding:16px 18px">
        ${chapterProgressMarkup(chapter)}
      </div>
    </div>`;
  }

  function ensureResponse(session, qid) {
    if (!session.responses) session.responses = {};
    if (!session.responses[qid]) {
      session.responses[qid] = {
        selected: [],
        draft: "",
        submitted: false,
        revealed: false,
        selfScore: null,
        skipped: false,
      };
    }
    return session.responses[qid];
  }

  function createSession({ chapterId, title, questionIds, mode = "chapter", examMode = false, origin = "chapter" }) {
    return {
      id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      chapterId,
      title,
      questionIds,
      mode,
      examMode,
      origin,
      index: 0,
      responses: {},
      startedAt: Date.now(),
      completed: false,
      submittedAt: null,
    };
  }

  async function replaceActiveSession(session) {
    if (state.activeSession && !state.activeSession.completed) {
      const sameSession = state.activeSession.chapterId === session.chapterId && state.activeSession.mode === session.mode;
      if (!sameSession) {
        const accepted = await openConfirm(
          "開始新的練習？",
          "目前還有一輪未完成的練習。開始新內容後，舊進度仍已保存在各題紀錄中，但本輪的作答順序會被新練習取代。",
          "開始新練習",
        );
        if (!accepted) return false;
      }
    }
    state.activeSession = session;
    state.reviewSession = null;
    state.lastSummary = null;
    saveState(true);
    location.hash = "#/practice";
    return true;
  }

  async function startChapterSession(chapterId, mode, type = null) {
    const chapter = chapterMap.get(chapterId);
    if (!chapter) return;
    let items = getChapterQuestions(chapterId);
    let title = chapter.title;
    if (mode === "unmastered") {
      items = items.filter((item) => state.progress[item.id]?.status !== "correct");
      title = `${chapter.title} · 未掌握`;
    } else if (mode === "random20") {
      items = shuffle(items).slice(0, Math.min(20, items.length));
      title = `${chapter.title} · 隨機 20 題`;
    } else if (mode === "type") {
      items = items.filter((item) => item.type === type);
      title = `${chapter.title} · ${TYPE_META[type]?.label || type}`;
    }
    if (!items.length) {
      showToast(mode === "unmastered" ? "本章已沒有未掌握的題目。" : "目前沒有可練習的題目。", "info");
      return;
    }
    const session = createSession({
      chapterId,
      title,
      questionIds: items.map((item) => item.id),
      mode,
      examMode: false,
      origin: "chapter",
    });
    await replaceActiveSession(session);
  }

  async function startMockSession(chapterId, mode) {
    const chapter = chapterMap.get(chapterId);
    if (!chapter) return;
    let items = getChapterQuestions(chapterId);
    let title = chapter.title;
    let examMode = true;
    if (mode === "objective") {
      items = items.filter((item) => item.objective);
      title = `${chapter.title} · 客觀題`;
    } else if (mode === "subjective") {
      items = items.filter((item) => !item.objective);
      title = `${chapter.title} · 主觀題`;
      examMode = false;
    }
    if (!items.length) {
      showToast("這份試卷沒有可練習的題目。", "info");
      return;
    }
    const session = createSession({
      chapterId,
      title,
      questionIds: items.map((item) => item.id),
      mode,
      examMode,
      origin: "mock",
    });
    await replaceActiveSession(session);
  }

  async function startCustomSession(title, items, mode = "custom", examMode = false, origin = "custom") {
    if (!items.length) {
      showToast("目前沒有可開始的題目。", "info");
      return;
    }
    const session = createSession({
      chapterId: items[0].chapterId,
      title,
      questionIds: items.map((item) => item.id),
      mode,
      examMode,
      origin,
    });
    await replaceActiveSession(session);
  }

  function currentSessionForRoute(route) {
    if (route === "review") return state.reviewSession;
    return state.activeSession;
  }

  function sessionStats(session) {
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    let objectiveAnswered = 0;
    let objectiveCorrect = 0;
    let objectiveTotal = 0;
    let subjectiveGraded = 0;
    for (const qid of session.questionIds) {
      const question = questionMap.get(qid);
      if (!question) continue;
      const response = session.responses?.[qid];
      if (question.objective) {
        objectiveTotal += 1;
        if (response?.submitted && response.skipped) {
          skipped += 1;
        } else {
          if (response?.submitted || (session.examMode && !session.completed && response?.selected?.length)) {
            answered += 1;
            objectiveAnswered += 1;
          }
          if (response?.submitted && response.correct) {
            correct += 1;
            objectiveCorrect += 1;
          } else if (response?.submitted) {
            wrong += 1;
          }
        }
      } else if (response?.selfScore) {
        answered += 1;
        subjectiveGraded += 1;
        if (response.selfScore === "good") correct += 1;
        else wrong += 1;
      } else if (session.examMode && !session.completed && response?.draft?.trim()) {
        answered += 1;
      }
    }
    return {
      total: session.questionIds.length,
      answered,
      correct,
      wrong,
      skipped,
      objectiveTotal,
      objectiveAnswered,
      objectiveCorrect,
      subjectiveGraded,
      progress: pct(answered, session.questionIds.length),
      accuracy: answered ? pct(correct, answered) : 0,
      objectiveAccuracy: objectiveTotal ? pct(objectiveCorrect, objectiveTotal) : 0,
      pending: Math.max(0, session.questionIds.length - correct - wrong),
    };
  }

  function responseStatus(session, qid) {
    const question = questionMap.get(qid);
    const response = session.responses?.[qid];
    if (!question || !response) return "";
    if (question.objective) {
      if (response.skipped) return "skipped";
      if (response.submitted) return response.correct ? "correct" : "wrong";
      if (response.selected?.length) return "draft";
      return "";
    }
    if (response.selfScore === "good") return "correct";
    if (response.selfScore === "review") return "review";
    if (response.revealed || response.draft?.trim()) return "draft";
    return "";
  }

  function sessionBackTarget(session, review = false) {
    if (session.origin === "mock") {
      const chapter = chapterMap.get(session.chapterId);
      return { href: review ? "#/summary" : `#/mock/${encodeURIComponent(chapter?.id || session.chapterId)}`, label: review ? "返回成績" : "返回試卷" };
    }
    if (session.mode === "wrong") return { href: "#/wrong", label: "返回錯題本" };
    if (session.mode === "favorite") return { href: "#/favorites", label: "返回收藏" };
    if (session.mode === "random") return { href: "#/home", label: "返回首頁" };
    if (session.mode === "search") return { href: "#/search", label: "返回搜尋" };
    const chapter = chapterMap.get(session.chapterId);
    return { href: chapter ? `#/chapter/${encodeURIComponent(chapter.id)}` : "#/chapters", label: "返回章節" };
  }

  function cleanReference(value) {
    return String(value || "").replace(/^答案[：:]\s*/, "").trim();
  }

  function sourcePageMarkup(question) {
    if (!state.settings.showPageRef) return "";
    const pages = question.pages?.length ? question.pages : question.page ? [question.page] : [];
    const page = pages.length === 1
      ? `原書 p.${pages[0]}`
      : pages.length > 1
        ? `原書 pp.${Math.min(...pages)}–${Math.max(...pages)}`
        : "";
    const number = question.number ? `第 ${question.number} 題` : "";
    return [page, number].filter(Boolean).join(" · ");
  }

  function renderOptions(question, response, session, readonly) {
    const selected = response.selected || [];
    const submitted = response.submitted || readonly;
    const keyList = new Set(["A", "B", "C", "D", "E"]);
    for (const option of question.options) keyList.add(option.key);
    const wholeAnswer = normalizeAnswer(question.answerKeys);
    return `<div class="options" role="${question.type === "X" ? "group" : "radiogroup"}" aria-label="備選答案">
      ${question.options
        .map((option) => {
          const isSelected = selected.includes(option.key);
          const isRightAnswer = wholeAnswer.includes(option.key);
          let stateClass = "";
          let mark = "";
          if (isSelected) stateClass += " is-selected";
          if (submitted) {
            if (isRightAnswer) {
              stateClass += isSelected ? " is-correct" : " is-missed";
              mark = icon("check");
            } else if (isSelected) {
              stateClass += " is-wrong";
              mark = icon("x");
            }
          } else if (isSelected) {
            mark = icon("check");
          }
          return `<button class="option${stateClass}" type="button" role="${question.type === "X" ? "checkbox" : "radio"}" aria-checked="${isSelected}" data-action="select-option" data-key="${esc(option.key)}" ${submitted ? "disabled" : ""}>
            <span class="option-letter">${esc(option.key)}</span>
            <span class="option-text">${esc(option.text)}</span>
            <span class="option-mark">${mark}</span>
          </button>`;
        })
        .join("")}
    </div>`;
  }

  function objectiveFeedback(question, response) {
    const correct = Boolean(response.correct);
    const selected = response.selected || [];
    const answer = question.answerKeys.length ? question.answerKeys.join("") : cleanReference(question.answerText);
    const isMock = question.chapterId?.startsWith("mock") || question.mockId;
    const explanation = question.explanation?.trim();
    const fallback = isMock
      ? "原書模擬卷的集中答案頁僅列答案，未附逐題解析；本題答案與下方原書頁碼均依原書核錄。"
      : "原書此處未另附逐題分析，答案與頁碼依原書核錄。";
    const sourceLabel =
      question.analysisLabel ||
      (question.explanationSource === "related-bank-analysis"
        ? "同書相關題庫解析"
        : question.explanationSource === "official-answer-derived"
          ? "官方答案核對提示"
          : "原書答案解析");
    return `<section class="answer-feedback ${correct ? "correct" : "wrong"}" aria-live="polite">
      <div class="feedback-head">
        ${icon(correct ? "check" : "x")}
        <strong>${response.skipped ? "本題未作答" : correct ? "回答正確" : "回答有誤"}</strong>
        <span>${response.skipped ? "未作答不計入錯題本" : correct ? "已加入掌握進度" : "已收入錯題本"}</span>
      </div>
      <div class="feedback-body">
        <div class="answer-line">
          ${selected.length ? `<b>你的答案</b><span>${esc(selected.join(""))}</span>` : ""}
          <b>原書答案</b><span class="answer-value">${esc(answer)}</span>
        </div>
        <div class="explanation-block">
          <div class="explanation-label">${icon("book")} ${explanation ? esc(sourceLabel) : "解析與答案核錄說明"}</div>
          <p class="explanation-text">${esc(explanation || fallback)}</p>
          ${question.notes?.length ? `<div class="question-source-note">${icon("info")}<span>${esc(question.notes.join("；"))}</span></div>` : ""}
        </div>
      </div>
    </section>`;
  }

  function subjectiveGuidance(question) {
    if (question.type === "FILL") {
      return "逐空核對原書答案。藥名、方名與功效術語應使用教材規範表述；書中列出的「任選」「或」項依原答案範圍判斷。";
    }
    if (question.type === "SHORT") {
      return "對照原書參考答案中的功效、藥性、主治與比較要點自評；關鍵術語齊全、層次清楚是主要得分依據。";
    }
    return "對照原書參考答案按知識點自評，重點檢查藥性、功效、主治病證、異同點及配伍機制是否完整、表述是否精確。";
  }

  function subjectiveFeedback(question, response, session, readonly) {
    const reference = cleanReference(question.answerText || question.answerRaw);
    const extra = question.explanation?.trim();
    const score = response.selfScore;
    const statusClass = score === "good" ? "correct" : score === "review" ? "wrong" : "reference";
    const heading = score === "good" ? "已掌握參考要點" : score === "review" ? "已加入錯題，稍後再練" : "原書參考答案與評析";
    const canGrade = !readonly || session.completed;
    return `<section class="answer-feedback ${statusClass}" aria-live="polite">
      <div class="feedback-head">
        ${icon(score === "review" ? "rotate" : score === "good" ? "check" : "book")}
        <strong>${heading}</strong>
        <span>${question.type === "FILL" ? "對照原書逐空核對" : "主觀題採自我核對評分"}</span>
      </div>
      <div class="feedback-body">
        <div class="answer-line"><b>原書參考答案</b></div>
        <p class="reference-text">${esc(reference || "原書未提供可辨識文字答案。")}</p>
        ${
          extra
            ? `<div class="explanation-block" style="margin-top:14px"><div class="explanation-label">${icon("spark")} 解析與作答提示</div><p class="explanation-text">${esc(extra)}</p></div>`
            : ""
        }
        <div class="explanation-block" style="margin-top:14px">
          <div class="explanation-label">${icon("target")} 核對要點</div>
          <p class="explanation-text">${esc(subjectiveGuidance(question))}</p>
          ${question.notes?.length ? `<div class="question-source-note">${icon("info")}<span>${esc(question.notes.join("；"))}</span></div>` : ""}
        </div>
      </div>
      ${
        canGrade
          ? `<div class="self-grade">
              <span>${score ? "可重新調整自評結果" : "核對後，選擇目前掌握程度"}</span>
              <button class="btn btn-sm ${score === "good" ? "btn-primary" : "btn-soft"}" type="button" data-action="self-grade" data-score="good">${icon("check")} 已掌握</button>
              <button class="btn btn-sm ${score === "review" ? "btn-danger" : ""}" type="button" data-action="self-grade" data-score="review">${icon("rotate")} 需再練</button>
            </div>`
          : ""
      }
    </section>`;
  }

  function answerSheetGroups(session) {
    const groups = [];
    session.questionIds.forEach((qid, index) => {
      const question = questionMap.get(qid);
      if (!question) return;
      const key = question.type;
      let group = groups.find((entry) => entry.key === key);
      if (!group) {
        group = { key, label: TYPE_META[key]?.label || key, items: [] };
        groups.push(group);
      }
      group.items.push({ qid, index, question });
    });
    return groups;
  }

  function renderAnswerSheet(session, review) {
    const stats = sessionStats(session);
    const groups = answerSheetGroups(session);
    return `<aside class="answer-sheet" id="answer-sheet" aria-label="答題卡">
      <div class="sheet-head">
        <strong>答題卡</strong>
        <div style="display:flex;gap:6px;align-items:center">
          <span class="tag">${stats.answered} / ${stats.total}</span>
          <button class="icon-only sheet-close" type="button" data-action="close-sheet" aria-label="關閉答題卡">${icon("x")}</button>
        </div>
      </div>
      <div class="sheet-summary">
        <span><i class="legend-dot"></i>已掌握 ${stats.correct}</span>
        <span><i class="legend-dot wrong"></i>待鞏固 ${stats.wrong}</span>
        <span><i class="legend-dot empty"></i>${session.completed ? "待核對" : "待完成"} ${stats.pending}</span>
      </div>
      <div class="sheet-groups">
        ${groups
          .map(
            (group) => `<section class="sheet-group">
              <h3 class="sheet-group-title">${esc(group.label)} · ${group.items.length} 題</h3>
              <div class="sheet-grid">${group.items
                .map(({ qid, index }) => {
                  const status = responseStatus(session, qid);
                  const current = index === session.index ? "current" : "";
                  return `<button class="sheet-num ${current} ${status === "correct" ? "correct" : status === "wrong" || status === "review" ? "wrong" : status === "draft" ? "draft" : status === "skipped" ? "skipped" : ""}" type="button" data-action="go-question" data-index="${index}" aria-label="前往第 ${index + 1} 題">${index + 1}</button>`;
                })
                .join("")}</div>
            </section>`,
          )
          .join("")}
      </div>
      ${session.examMode ? `<p class="sheet-legacy">${session.completed ? "本卷已交卷，可逐題核對原書答案與分級解析。" : "模考模式下，作答內容即時保存；交卷前不顯示正誤。"}</p>` : `<p class="sheet-legacy">${review ? "目前為交卷後逐題解析，主觀題可在此完成自評。" : "可自由跳題；每題提交後即保存進度與解析。"}</p>`}
    </aside>`;
  }

  function practiceHeader(session, question, index, review) {
    const back = sessionBackTarget(session, review);
    const typeMeta = TYPE_META[question.type] || TYPE_META.A1;
    const submittedExam = session.examMode && session.completed;
    return `<div class="practice-header">
      <div>
        <a class="back-link" href="${back.href}" style="margin-bottom:8px">${icon("back")} ${back.label}</a>
        <div class="practice-title-line">
          <h1>${esc(session.title)}</h1>
          <span class="tag ${session.examMode && !session.completed ? "amber" : "jade"}">${session.examMode && !session.completed ? "模考中" : review ? "交卷解析" : "章節練習"}</span>
        </div>
        <div class="practice-subline">${esc(question.chapterTitle)} · ${esc(typeMeta.label)} · 第 ${index + 1} / ${session.questionIds.length} 題</div>
      </div>
      <div class="practice-tools">
        ${
          session.examMode && !session.completed
            ? `<span class="tag amber" style="padding:7px 10px">${icon("clock")} <span id="exam-timer">${formatTimer((Date.now() - session.startedAt) / 1000)}</span></span><button class="btn btn-primary btn-sm" type="button" data-action="submit-exam">${icon("exam")} 交卷</button>`
            : submittedExam
              ? `<a class="btn btn-sm btn-soft" href="#/summary">${icon("report")} 查看成績</a>`
              : ""
        }
        ${iconButton("open-sheet", "開啟答題卡", "grid", "open-sheet")}
        ${iconButton("toggle-favorite", isFavourite(question.id) ? "取消收藏" : "收藏本題", "star", isFavourite(question.id) ? "is-favorite" : "")}
      </div>
    </div>`;
  }

  function renderPractice(session, review = false) {
    if (!session || !session.questionIds?.length) {
      return emptyState("book", "目前沒有進行中的練習", "從章節、模擬卷、錯題本或收藏中選擇一組題目開始。", "#/chapters", "前往章節題庫");
    }
    const safeIndex = clamp(session.index || 0, 0, session.questionIds.length - 1);
    session.index = safeIndex;
    const question = questionMap.get(session.questionIds[safeIndex]);
    if (!question) {
      return emptyState("info", "找不到本輪題目", "練習資料可能已更新，請返回題庫重新開始。", "#/chapters", "返回章節題庫");
    }
    const response = ensureResponse(session, question.id);
    if (review && session.completed) {
      if (question.objective) response.submitted = true;
      else response.revealed = true;
    }
    const stats = sessionStats(session);
    const submitted = question.objective ? Boolean(response.submitted) : Boolean(response.revealed || response.selfScore);
    const readonly = Boolean(review && session.completed);
    const isLast = safeIndex === session.questionIds.length - 1;
    const isExam = Boolean(session.examMode && !session.completed);
    const canGoNext = submitted || !question.objective ? true : true;
    const correctCount = stats.correct;
    const wrongCount = stats.wrong;
    const answeredNow = stats.answered;
    const pageRef = sourcePageMarkup(question);
    const groupNote = question.sharedOptions && ["B", "C"].includes(question.type)
      ? `<div class="shared-options-note">${icon("info")} 本題與同組小題共用備選項；解析保留該組完整說明</div>`
      : "";
    let contentBottom = "";
    if (question.objective) {
      if (submitted) contentBottom = objectiveFeedback(question, response);
    } else {
      if (response.revealed || response.selfScore) contentBottom = subjectiveFeedback(question, response, session, readonly);
    }
    const nextLabel = isLast
      ? isExam
        ? "檢查並交卷"
        : review
          ? "返回成績"
          : "完成本輪"
      : "下一題";
    let primaryAction = "";
    let primaryLabel = "";
    if (isExam) {
      primaryAction = isLast ? "submit-exam" : "next-question";
      primaryLabel = nextLabel;
    } else if (review) {
      primaryAction = isLast ? "back-to-summary" : "next-question";
      primaryLabel = nextLabel;
    } else if (question.objective) {
      if (!response.submitted) {
        primaryAction = "submit-answer";
        primaryLabel = "確認答案";
      } else {
        primaryAction = "next-question";
        primaryLabel = nextLabel;
      }
    } else if (!response.revealed && !response.selfScore) {
      primaryAction = "reveal-reference";
      primaryLabel = question.type === "FILL" ? "核對原書答案" : "查看參考答案";
    } else if (!response.selfScore) {
      primaryAction = "";
      primaryLabel = "請先完成自評";
    } else {
      primaryAction = "next-question";
      primaryLabel = nextLabel;
    }
    const canSubmitObjective = Boolean(response.selected?.length);
    return `<div class="page-enter practice-page">
      ${practiceHeader(session, question, safeIndex, review)}
      <div class="practice-progress">
        <div class="practice-progress-top"><span>本輪進度</span><span><strong>${answeredNow} / ${stats.total}</strong> 題 · 已掌握 ${correctCount} · 待鞏固 ${wrongCount}</span></div>
        <div class="progress-track" role="progressbar" aria-label="本輪作答進度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${stats.progress}"><span class="progress-fill ${isExam ? "is-amber" : ""}" style="width:${stats.progress}%"></span></div>
      </div>
      <div class="practice-layout">
        <article class="question-paper">
          <div class="question-meta">
            <span class="question-number">第 ${safeIndex + 1} 題</span>
            <span class="tag ${question.type === "X" ? "blue" : question.objective ? "jade" : "amber"}">${esc(TYPE_META[question.type]?.label || question.type)}</span>
            ${session.mode === "wrong" ? '<span class="tag vermilion">錯題重練</span>' : ""}
            ${session.mode === "favorite" ? '<span class="tag amber">收藏精練</span>' : ""}
            ${pageRef ? `<span class="question-source">${esc(pageRef)}</span>` : ""}
          </div>
          <h2 class="question-stem">${esc(question.stem)}</h2>
          ${groupNote}
          ${
            question.objective
              ? renderOptions(question, response, session, readonly || (isExam ? false : response.submitted))
              : `<div class="subjective-area">
                  <label class="subjective-label" for="subjective-answer">${question.type === "FILL" ? "在此逐空寫下你的答案" : "先整理作答要點"}<span>本站不自動批改主觀內容，將對照原書答案自評</span></label>
                  <textarea class="subjective-input" id="subjective-answer" placeholder="${question.type === "FILL" ? "依題幹空格順序作答，可用頓號或逗號分隔……" : "寫下你的答案、關鍵詞或比較層次……"}" ${readonly || response.revealed || response.submitted ? "disabled" : ""}>${esc(response.draft || "")}</textarea>
                  ${!isExam && !response.revealed && !response.submitted && !readonly ? `<div style="display:flex;justify-content:flex-end;margin-top:9px"><span class="tag">${(response.draft || "").trim().length} 字</span></div>` : ""}
                </div>`
          }
          ${contentBottom}
          <div class="question-actions">
            <button class="btn" type="button" data-action="prev-question" ${safeIndex === 0 ? "disabled" : ""}>${icon("back")} 上一題</button>
            <div class="question-actions-right">
              ${
                !isExam && submitted && !review
                  ? `<button class="btn btn-sm" type="button" data-action="redo-question">${icon("rotate")} 重做本題</button>`
                  : ""
              }
              ${
                !isExam && question.objective && response.submitted && isFavourite(question.id)
                  ? `<span class="tag amber">已收藏</span>`
                  : ""
              }
              ${
                primaryAction
                  ? `<button class="btn btn-primary" type="button" data-action="${primaryAction}" ${primaryAction === "submit-answer" && !canSubmitObjective ? "disabled" : ""}>${esc(primaryLabel)} ${icon("arrow")}</button>`
                  : ""
              }
            </div>
          </div>
        </article>
        ${renderAnswerSheet(session, review)}
      </div>
    </div>`;
  }

  function startPracticeTimer(session, review) {
    clearInterval(tickTimer);
    if (!session?.examMode || review || session.completed) return;
    const update = () => {
      const node = document.getElementById("exam-timer");
      if (!node) return;
      node.textContent = formatTimer((Date.now() - session.startedAt) / 1000);
    };
    update();
    tickTimer = setInterval(update, 1000);
  }

  function goToQuestion(index) {
    const route = parseRoute()[0];
    const session = route === "review" ? state.reviewSession : state.activeSession;
    if (!session) return;
    session.index = clamp(index, 0, session.questionIds.length - 1);
    saveState();
    renderCurrent();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitObjectiveAnswer() {
    const session = state.activeSession;
    if (!session || session.completed) return;
    const question = questionMap.get(session.questionIds[session.index]);
    if (!question?.objective) return;
    const response = ensureResponse(session, question.id);
    if (!response.selected?.length) {
      showToast("請先選擇答案。", "info");
      return;
    }
    if (response.submitted) return;
    response.submitted = true;
    response.skipped = false;
    response.correct = questionMatchesAnswer(question, response.selected);
    recordProgress(question, response.correct ? "correct" : "wrong", { selected: response.selected });
    saveState(true);
    renderCurrent(true);
    showToast(response.correct ? "回答正確，已更新掌握進度。" : "已收入錯題本，請查看原書解析。", response.correct ? "check" : "rotate");
  }

  function updateSubjectiveGrade(score) {
    const route = parseRoute()[0];
    const session = route === "review" ? state.reviewSession : state.activeSession;
    if (!session) return;
    const question = questionMap.get(session.questionIds[session.index]);
    if (!question || question.objective) return;
    const response = ensureResponse(session, question.id);
    response.revealed = true;
    response.selfScore = score;
    response.submitted = true;
    recordProgress(question, score === "good" ? "correct" : "wrong", { subjective: true });
    syncReviewSummary(session);
    saveState(true);
    renderCurrent(true);
    showToast(score === "good" ? "已標記掌握。" : "已加入錯題本，之後可再練。", score === "good" ? "check" : "rotate");
  }

  function syncReviewSummary(session) {
    if (!state.lastSummary || state.reviewSession?.id !== session.id) return;
    const stats = sessionStats(session);
    const updated = {
      ...state.lastSummary,
      answered: stats.answered,
      skipped: stats.total - stats.answered,
      correct: stats.correct,
      wrong: stats.wrong,
      accuracy: stats.accuracy,
      objectiveAnswered: stats.objectiveAnswered,
      objectiveCorrect: stats.objectiveCorrect,
      subjectiveGraded: stats.subjectiveGraded,
      duration: Math.max(1, Math.round(((state.lastSummary.finishedAt || Date.now()) - session.startedAt) / 1000)),
    };
    state.lastSummary = updated;
    const historyIndex = state.history.findIndex((entry) => entry.id === updated.id);
    if (historyIndex >= 0) state.history[historyIndex] = updated;
  }

  function redoCurrentQuestion() {
    const session = state.activeSession;
    if (!session) return;
    const qid = session.questionIds[session.index];
    session.responses[qid] = {
      selected: [],
      draft: "",
      submitted: false,
      revealed: false,
      selfScore: null,
      skipped: false,
    };
    saveState(true);
    renderCurrent(true);
  }

  function buildSummary(session, type = "practice") {
    const stats = sessionStats(session);
    let answered = 0;
    let correct = 0;
    let wrong = 0;
    for (const qid of session.questionIds) {
      const question = questionMap.get(qid);
      const response = session.responses?.[qid];
      if (!question || !response) continue;
      if (question.objective) {
        if (response.submitted && !response.skipped) {
          answered += 1;
          if (response.correct) correct += 1;
          else wrong += 1;
        }
      } else if (response.selfScore) {
        answered += 1;
        if (response.selfScore === "good") correct += 1;
        else wrong += 1;
      }
    }
    return {
      id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sessionType: type,
      chapterId: session.chapterId,
      title: session.title,
      origin: session.origin,
      mode: session.mode,
      examMode: session.examMode,
      questionIds: session.questionIds,
      startedAt: session.startedAt,
      finishedAt: Date.now(),
      duration: Math.max(1, Math.round((Date.now() - session.startedAt) / 1000)),
      total: stats.total,
      answered,
      skipped: Math.max(0, stats.total - answered),
      correct,
      wrong,
      accuracy: answered ? pct(correct, answered) : 0,
      objectiveTotal: stats.objectiveTotal,
      objectiveAnswered: answered - (session.questionIds.filter((id) => {
        const q = questionMap.get(id);
        const r = session.responses?.[id];
        return q && !q.objective && r?.selfScore;
      }).length),
      objectiveCorrect: session.questionIds.filter((id) => {
        const q = questionMap.get(id);
        return q?.objective && session.responses?.[id]?.submitted && session.responses[id].correct;
      }).length,
      subjectiveTotal: stats.total - stats.objectiveTotal,
      subjectiveGraded: stats.subjectiveGraded,
    };
  }

  function finishNormalSession() {
    const session = state.activeSession;
    if (!session) return;
    session.completed = true;
    session.submittedAt = Date.now();
    for (const qid of session.questionIds) {
      const question = questionMap.get(qid);
      const response = ensureResponse(session, qid);
      if (question.objective && !response.submitted) {
        response.skipped = true;
        response.selected = [];
      }
    }
    const summary = buildSummary(session, "practice");
    state.lastSummary = summary;
    state.reviewSession = session;
    state.activeSession = null;
    state.history.unshift(summary);
    state.history = state.history.slice(0, 60);
    saveState(true);
    navigate("#/summary");
  }

  async function submitExam() {
    const session = state.activeSession;
    if (!session || session.completed || !session.examMode) return;
    let unanswered = 0;
    for (const qid of session.questionIds) {
      const question = questionMap.get(qid);
      const response = ensureResponse(session, qid);
      if (question.objective) {
        if (!response.selected?.length) unanswered += 1;
      } else if (!response.draft?.trim()) {
        unanswered += 1;
      }
    }
    const accepted = await openConfirm(
      "確認交卷？",
      unanswered
        ? `目前還有 ${unanswered} 題未作答。交卷後將統一顯示答案、客觀題成績與解析，不能再修改客觀題答案。`
        : "交卷後將統一顯示答案、客觀題成績與逐題解析，不能再修改客觀題答案。",
      "交卷並核對",
    );
    if (!accepted) return;
    for (const qid of session.questionIds) {
      const question = questionMap.get(qid);
      const response = ensureResponse(session, qid);
      if (question.objective) {
        response.submitted = true;
        response.skipped = !response.selected?.length;
        response.correct = response.selected?.length ? questionMatchesAnswer(question, response.selected) : false;
        if (response.selected?.length) {
          recordProgress(question, response.correct ? "correct" : "wrong", { selected: response.selected });
        }
      } else {
        response.revealed = true;
        response.submitted = Boolean(response.selfScore);
      }
    }
    session.completed = true;
    session.submittedAt = Date.now();
    const summary = buildSummary(session, "exam");
    state.lastSummary = summary;
    state.reviewSession = session;
    state.activeSession = null;
    state.history.unshift(summary);
    state.history = state.history.slice(0, 60);
    saveState(true);
    navigate("#/summary");
  }

  function elapsedForSummary(summary) {
    if (!summary) return 0;
    const end = summary.finishedAt || Date.now();
    return Math.max(1, Math.round((end - summary.startedAt) / 1000));
  }

  function renderSummary() {
    const summary = state.lastSummary;
    if (!summary) {
      return emptyState("report", "尚未產生練習報告", "完成一輪章節練習或模擬卷後，這裡會顯示成績、用時與逐題解析入口。", "#/chapters", "開始一輪練習");
    }
    const isExam = summary.sessionType === "exam";
    const session = state.reviewSession;
    const liveStats = session && session.completed ? sessionStats(session) : null;
    const objectiveCorrect = liveStats?.objectiveCorrect ?? summary.objectiveCorrect ?? 0;
    const objectiveTotal = liveStats?.objectiveTotal ?? summary.objectiveTotal ?? 0;
    const objectiveAnswered = liveStats?.objectiveAnswered ?? summary.objectiveAnswered ?? 0;
    const objectiveUnanswered = Math.max(0, objectiveTotal - objectiveAnswered);
    const subjectiveTotal = liveStats ? liveStats.total - liveStats.objectiveTotal : summary.subjectiveTotal || 0;
    const subjectiveGraded = liveStats?.subjectiveGraded ?? summary.subjectiveGraded ?? 0;
    const ringValue = isExam ? pct(objectiveCorrect, objectiveTotal) : summary.accuracy;
    const accuracy = isExam ? pct(objectiveCorrect, objectiveTotal) : summary.accuracy;
    const title = isExam ? "模擬卷客觀題已完成核分" : summary.accuracy >= 85 ? "這一輪掌握得很扎實" : summary.accuracy >= 60 ? "方向是對的，再鞏固薄弱點" : "先對照解析，把錯題逐一吃透";
    const copy = isExam
      ? `客觀題按每題 1 分自動核分，${objectiveUnanswered ? `其中 ${objectiveUnanswered} 題未作答；` : ""}${subjectiveTotal ? `目前完成 ${subjectiveGraded} / ${subjectiveTotal} 道主觀題自評。` : "本輪只練客觀題，無需主觀自評。"}可逐題查看答案依據與核對提示。`
      : `本輪實際作答 ${summary.answered} 題，用時 ${formatDuration(elapsedForSummary(summary))}。未答題保留原書答案，可在逐題解析中繼續核對。`;
    const mockChapter = isExam ? chapterMap.get(summary.chapterId) : null;
    return `<div class="page-enter">
      <div class="section-head" style="margin-bottom:20px"><div><div class="eyebrow">本輪結果</div><h1 class="page-title">${isExam ? "模擬卷成績報告" : "練習完成"}</h1></div></div>
      <section class="practice-summary">
        <div class="summary-score">
          <div class="summary-ring" style="--ring-value:${ringValue}%"><strong>${isExam ? objectiveCorrect : accuracy}${isExam ? "" : "%"}</strong><span>${isExam ? `客觀題得分 / ${objectiveTotal}` : "本輪正確率"}</span></div>
          <span class="tag ${accuracy >= 80 ? "jade" : accuracy >= 60 ? "amber" : "vermilion"}">${accuracy >= 80 ? "表現良好" : accuracy >= 60 ? "穩步前進" : "重點回爐"}</span>
        </div>
        <div class="summary-copy">
          <h1>${title}</h1>
          <p>${esc(copy)}</p>
          <div class="summary-stats">
            <div class="summary-stat"><strong>${isExam ? objectiveAnswered : summary.answered}</strong><span>${isExam ? "客觀題已答" : "已作答題數"}</span></div>
            <div class="summary-stat"><strong>${isExam ? objectiveCorrect : summary.correct}</strong><span>${isExam ? "客觀題答對" : "已掌握題數"}</span></div>
            <div class="summary-stat"><strong>${isExam ? Math.max(0, objectiveAnswered - objectiveCorrect) : summary.wrong}</strong><span>${isExam ? "客觀題答錯" : "待鞏固題數"}</span></div>
            <div class="summary-stat"><strong>${formatDuration(elapsedForSummary(summary)).replace(" 小時 ", "h ").replace(" 分 ", "m ").replace(" 秒", "s")}</strong><span>本輪用時</span></div>
          </div>
          <div class="summary-actions">
            <button class="btn btn-primary" type="button" data-action="review-summary">${icon("book")} 逐題查看解析</button>
            <button class="btn btn-soft" type="button" data-action="redo-summary">${icon("rotate")} 重做本輪</button>
            ${
              isExam
                ? `<a class="btn" href="#/mock/${encodeURIComponent(summary.chapterId)}">${icon("back")} 返回試卷</a>`
                : summary.mode === "wrong"
                  ? `<a class="btn" href="#/wrong">${icon("wrong")} 返回錯題本</a>`
                  : summary.mode === "favorite"
                    ? `<a class="btn" href="#/favorites">${icon("favorite")} 返回收藏</a>`
                    : summary.mode === "random"
                      ? `<a class="btn" href="#/home">${icon("home")} 返回首頁</a>`
                      : `<a class="btn" href="#/chapter/${encodeURIComponent(summary.chapterId)}">${icon("back")} 返回章節</a>`
            }
            ${getWrongQuestions().length ? `<a class="btn btn-danger" href="#/wrong">${icon("wrong")} 整理錯題（${getWrongQuestions().length}）</a>` : ""}
          </div>
          ${
            isExam && /（[CD]卷）/.test(mockChapter?.title || summary.title)
              ? `<div class="missing-explanation" style="margin-top:16px">原書本卷填空題標稱 10 題，實際印出 ${questionMap.get(summary.questionIds.find((id) => questionMap.get(id)?.type === "FILL")) ? summary.questionIds.filter((id) => questionMap.get(id)?.type === "FILL").length : 0} 題；本站依原書實有題目呈現，未自行補題。</div>`
              : ""
          }
        </div>
      </section>
    </div>`;
  }

  function filterToolbar(type, chapterValue, typeValue, actionPrefix) {
    const regularChapters = chapters.filter((chapter) => chapter.kind !== "mock");
    const types = ["A1", "A2", "B", "C", "X", "FILL", "SHORT", "ESSAY"];
    return `<div class="compact-toolbar">
      <select data-change="${actionPrefix}-chapter" aria-label="依章節篩選">
        <option value="all">全部章節</option>
        ${regularChapters.map((chapter) => `<option value="${esc(chapter.id)}" ${chapterValue === chapter.id ? "selected" : ""}>第 ${chapter.number ?? chapter.order} 章 · ${esc(chapter.title)}</option>`).join("")}
      </select>
      <select data-change="${actionPrefix}-type" aria-label="依題型篩選">
        <option value="all">全部題型</option>
        ${types.map((value) => `<option value="${value}" ${typeValue === value ? "selected" : ""}>${esc(TYPE_META[value].label)}</option>`).join("")}
      </select>
    </div>`;
  }

  function filteredQuestionList(items, filter) {
    return items.filter((question) => {
      if (filter.chapter !== "all" && question.chapterId !== filter.chapter) return false;
      if (filter.type !== "all" && question.type !== filter.type) return false;
      return true;
    });
  }

  function questionListItem(question, context = "wrong") {
    const entry = state.progress[question.id];
    const answer = question.objective
      ? question.answerKeys.join("") || cleanReference(question.answerText)
      : cleanReference(question.answerText).slice(0, 90) + (cleanReference(question.answerText).length > 90 ? "…" : "");
    return `<article class="question-list-item">
      <div>
        <div class="question-list-meta"><span class="tag">${esc(TYPE_META[question.type]?.label || question.type)}</span><span>${esc(question.chapterTitle)}</span>${question.page ? `<span>· 原書 p.${question.page}</span>` : ""}</div>
        <h3 class="question-list-stem">${esc(question.stem)}</h3>
        <div class="question-list-answer">原書答案：${esc(answer)}${entry?.lastSelected?.length ? ` · 上次作答：${esc(entry.lastSelected.join(""))}` : ""}</div>
      </div>
      <div class="question-list-actions">
        <button class="btn btn-sm btn-primary" type="button" data-action="practice-one" data-qid="${esc(question.id)}">${icon("arrow")} 練這一題</button>
        ${
          context === "wrong"
            ? `<button class="icon-only" type="button" data-action="set-mastered" data-qid="${esc(question.id)}" title="標記已掌握並移出錯題" aria-label="標記已掌握">${icon("check")}</button>`
            : `<button class="icon-only is-favorite" type="button" data-action="remove-favorite" data-qid="${esc(question.id)}" title="取消收藏" aria-label="取消收藏">${icon("star")}</button>`
        }
      </div>
    </article>`;
  }

  function renderWrong() {
    const allWrong = getWrongQuestions();
    const items = filteredQuestionList(allWrong, wrongFilter);
    return `<div class="page-enter">
      <div class="page-head">
        <div><div class="eyebrow">個人題本</div><h1 class="page-title">錯題本</h1><p class="page-subtitle">最近一次作答答錯，或主觀題自評為「需再練」的題目會留在這裡。重練答對或標記已掌握後，自動移出目前錯題。</p></div>
        <button class="btn btn-primary" type="button" data-action="start-wrong" ${items.length ? "" : "disabled"}>${icon("rotate")} 重練目前篩選的 ${items.length} 題</button>
      </div>
      ${filterToolbar("wrong", wrongFilter.chapter, wrongFilter.type, "wrong")}
      <div class="result-count" style="margin-top:-8px;margin-bottom:10px">共 ${items.length} 道待鞏固題目</div>
      ${items.length ? `<div class="question-list">${items.map((item) => questionListItem(item, "wrong")).join("")}</div>` : emptyState("check", allWrong.length ? "這個篩選下沒有錯題" : "目前錯題本很乾淨", allWrong.length ? "切換章節或題型，查看其他待鞏固題目。" : "作答時答錯的客觀題與自評需再練的主觀題，會自動收集到這裡。", "#/chapters", "去章節練習")}
    </div>`;
  }

  function renderFavorites() {
    const all = getFavoriteQuestions();
    const items = filteredQuestionList(all, favoriteFilter);
    return `<div class="page-enter">
      <div class="page-head">
        <div><div class="eyebrow">個人題本</div><h1 class="page-title">我的收藏</h1><p class="page-subtitle">把需要反覆記憶或容易混淆的題目收在一起，可跨章節集中重練。</p></div>
        <button class="btn btn-primary" type="button" data-action="start-favorites" ${items.length ? "" : "disabled"}>${icon("book")} 精練目前篩選的 ${items.length} 題</button>
      </div>
      ${filterToolbar("favorite", favoriteFilter.chapter, favoriteFilter.type, "favorite")}
      <div class="result-count" style="margin-top:-8px;margin-bottom:10px">共收藏 ${items.length} 題</div>
      ${items.length ? `<div class="question-list">${items.map((item) => questionListItem(item, "favorite")).join("")}</div>` : emptyState("favorite", "還沒有收藏題目", "練習時點擊右上角星標，就能把這道題加入個人精練題本。", "#/chapters", "去章節練習")}
    </div>`;
  }

  function searchQuestions(query) {
    const normalized = query.trim().toLowerCase();
    if (normalized.length < 2) return [];
    return questions.filter((question) => {
      const haystack = `${question.stem} ${question.options.map((option) => option.text).join(" ")} ${question.chapterTitle}`.toLowerCase();
      return haystack.includes(normalized);
    });
  }

  function renderSearch() {
    const results = searchQuestions(searchQuery);
    const hasQuery = searchQuery.trim().length >= 2;
    return `<div class="page-enter">
      <div class="page-head"><div><div class="eyebrow">全書檢索</div><h1 class="page-title">搜尋題目</h1><p class="page-subtitle">輸入藥名、方書名、功效或關鍵術語，可跨 28 章搜尋題幹與備選項。最多顯示前 120 題，方便快速找回相同知識點。</p></div></div>
      <div class="filter-bar">
        <div class="search-box" style="width:min(100%,620px);margin-left:0">${icon("search")}<input id="global-search" type="search" value="${esc(searchQuery)}" placeholder="例如：麻黃、解表、妊娠禁忌、十八反" aria-label="搜尋全書題目" autofocus /></div>
        ${searchQuery ? `<button class="btn btn-sm" type="button" data-action="clear-search">${icon("x")} 清除</button>` : ""}
        <span class="result-count">${hasQuery ? `找到 ${results.length} 題` : "至少輸入 2 個字"}</span>
      </div>
      ${
        hasQuery
          ? results.length
            ? `<div class="question-list">${results.slice(0, 120).map((question) => questionListItem(question, "search")).join("")}</div>${results.length > 120 ? `<div class="missing-explanation" style="margin-top:14px">僅顯示前 120 題，請輸入更精確的藥名或術語以縮小範圍。</div>` : ""}`
            : emptyState("search", "沒有找到相符題目", "請嘗試更短的藥名、功效詞，或改用原書中的規範術語。", "", "")
          : emptyState("search", "輸入關鍵詞開始搜尋", "例如搜尋「石膏」「妊娠用藥」「清熱燥濕」，就可跨章找到相關題目。", "", "")
      }
    </div>`;
  }

  function renderReport() {
    const stats = overallStats();
    const wrong = getWrongQuestions().length;
    const days = studyDays();
    const totalAttempts = Object.values(state.activity).reduce((sum, value) => sum + Number(value || 0), 0);
    const rows = chapters
      .filter((chapter) => chapter.kind !== "mock")
      .map((chapter) => {
        const cs = chapterStats(chapter.id);
        return `<div class="chapter-stat-row"><span>${String(chapter.number ?? chapter.order).padStart(2, "0")} · ${esc(chapter.title)}</span><div class="progress-track"><span class="progress-fill" style="width:${cs.progress}%"></span></div><strong>${cs.progress}%</strong></div>`;
      })
      .join("");
    const cells = [];
    for (let offset = 27; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      const count = Number(state.activity[dateKey(date)] || 0);
      const level = count === 0 ? 0 : count < 10 ? 1 : count < 25 ? 2 : count < 50 ? 3 : 4;
      cells.push(`<span class="heat-cell" data-level="${level}" title="${dateKey(date)}：${count} 題"></span>`);
    }
    const recent = state.history.slice(0, 6);
    return `<div class="page-enter">
      <div class="page-head">
        <div><div class="eyebrow">學習數據</div><h1 class="page-title">學習報告</h1><p class="page-subtitle">以實際作答紀錄統計章節完成度、掌握率與學習節奏；客觀題按正誤計算，主觀題按自我核對結果計入。</p></div>
        <button class="btn btn-sm" type="button" data-action="export-data">${icon("download")} 匯出學習數據</button>
      </div>
      <div class="report-grid">
        <div class="report-card"><span>全書完成進度</span><strong>${stats.progress}%</strong><small>${stats.attempted} / ${stats.total} 題已有作答紀錄</small></div>
        <div class="report-card"><span>累計掌握率</span><strong>${stats.accuracy}%</strong><small>${stats.correct} 題掌握 · ${stats.wrong} 題待鞏固</small></div>
        <div class="report-card"><span>客觀題正確率</span><strong>${stats.objectiveAccuracy}%</strong><small>${stats.objectiveCorrect} / ${stats.objectiveAttempted} 道選擇題</small></div>
        <div class="report-card"><span>累計學習足跡</span><strong>${days} 天</strong><small>共完成 ${totalAttempts} 次作答</small></div>
      </div>
      <div class="report-columns">
        <section class="panel report-panel">
          <h2>章節掌握進度</h2><p>已作答题目即計入章節進度；答對或主觀自評已掌握計入掌握率。</p>
          ${rows}
        </section>
        <div style="display:grid;gap:18px">
          <section class="panel report-panel">
            <h2>近 28 日練習</h2><p>顏色越深，當日完成題目越多。</p>
            <div class="activity-heatmap">${cells.join("")}</div>
            <div class="activity-foot"><span>28 天前</span><span>今天</span></div>
            <div class="activity-log">
              ${
                recent.length
                  ? recent
                      .map(
                        (entry) => `<div class="activity-item"><span class="activity-icon">${icon(entry.sessionType === "exam" ? "exam" : "book")}</span><div><strong>${esc(entry.title)}</strong><small>${formatDateTime(entry.finishedAt)} · ${entry.answered} 題 · ${entry.accuracy}%</small></div></div>`,
                      )
                      .join("")
                  : `<p style="margin:4px 0 0;color:var(--ink-soft);font-size:11px">完成一輪練習後，這裡會出現近期紀錄。</p>`
              }
            </div>
          </section>
          <section class="panel report-panel">
            <h2>下一步建議</h2><p>依目前數據生成的複習順序。</p>
            <div class="daily-list" style="margin-bottom:0">
              <div class="daily-item">${icon("target")}<span>${wrong ? `先重練 ${wrong} 道錯題，修正易混知識點` : "錯題本目前為空，可進行章節鞏固"}</span></div>
              <div class="daily-item">${icon("book")}<span>${stats.attempted < stats.total ? `尚有 ${stats.total - stats.attempted} 道題未作答，優先補齊空白章節` : "全書已有作答紀錄，可開始四套模擬卷"}</span></div>
              <div class="daily-item">${icon("exam")}<span>完成全書第一輪後，再以模擬卷檢查綜合表現</span></div>
            </div>
          </section>
        </div>
      </div>
    </div>`;
  }

  function renderSettings() {
    const meta = RAW.meta || {};
    const questionTotal = questions.length || meta.questionTotal || 0;
    const sourceCounts = meta.explanationSourceCounts || {};
    const relatedCount = Number(sourceCounts["related-bank-analysis"] || 0);
    const curatedCount = Number(sourceCounts["curated-official-answer-analysis"] || 0);
    const derivedCount = Number(sourceCounts["official-answer-derived"] || 0);
    return `<div class="page-enter">
      <div class="page-head"><div><div class="eyebrow">系統與資料</div><h1 class="page-title">使用設定</h1><p class="page-subtitle">所有作答進度、錯題、收藏與文字草稿只保存在目前瀏覽器；可隨時匯出備份或匯入另一台裝置。</p></div></div>
      <div class="settings-grid">
        <section class="panel settings-panel">
          <h2>顯示與作答</h2><p>依個人閱讀習慣調整介面。</p>
          <div class="setting-row"><div><strong>較大題幹字體</strong><span>放大題目與解析文字，適合長時間閱讀</span></div><label class="switch"><input type="checkbox" data-change="setting-large-text" ${state.settings.largeText ? "checked" : ""} /><span></span></label></div>
          <div class="setting-row"><div><strong>顯示原書頁碼</strong><span>在每題上方顯示對應 PDF 頁碼與原書題號</span></div><label class="switch"><input type="checkbox" data-change="setting-page-ref" ${state.settings.showPageRef ? "checked" : ""} /><span></span></label></div>
          <div class="setting-row"><div><strong>跳過未答題時確認</strong><span>避免練習時無意跳過尚未提交的題目</span></div><label class="switch"><input type="checkbox" data-change="setting-confirm-next" ${state.settings.confirmNext ? "checked" : ""} /><span></span></label></div>
        </section>
        <section class="panel settings-panel">
          <h2>題庫來源</h2><p>保留原書出版資訊與內容邊界，便於核對。</p>
          <div class="source-card">
            <span class="source-book">中藥學<br/>題集</span>
            <div><strong>${esc(meta.title || "中藥學習題集")}</strong><p>${esc(meta.edition || "全國中醫藥行業高等教育「十四五」規劃教材配套用書")}<br/>主編：${esc(meta.editor || "鍾贛生")} · 中國中醫藥出版社有限公司<br/>ISBN：${esc(meta.isbn || "9787513276320")} · 2022 年 9 月</p></div>
          </div>
          <div class="setting-row" style="margin-top:12px"><div><strong>已錄入題目</strong><span>${questionTotal.toLocaleString()} 道（含原書實有題目）</span></div><span class="tag jade">本地題庫</span></div>
          <div class="setting-row"><div><strong>題量口徑</strong><span>章節 2,369 題、模擬卷 249 題；其中第 26 章 1 道 A2 題原書漏印題號，但題幹、選項與答案解析完整，依實有題目收錄</span></div><span class="tag">已校勘</span></div>
          <div class="setting-row"><div><strong>選擇題答案解析</strong><span>章節題保留原書逐題／分組解析；模擬卷中 ${relatedCount} 題依同書同源題改寫並適配本卷選項，${curatedCount} 題提供同書考點解析提示${derivedCount ? `，${derivedCount} 題標為官方答案核對提示` : ""}，均不冒充原書模擬卷獨立分析</span></div><span class="tag jade">來源分級</span></div>
          <div class="setting-row"><div><strong>主觀題核對</strong><span>填空、簡答、論述不自動猜分，對照原書答案自評</span></div><span class="tag amber">人工核對</span></div>
          <div class="setting-row"><div><strong>題面字形</strong><span>題目、選項、答案與解析保留原書簡體文字；導覽與介面標籤採繁體</span></div><span class="tag">原書字形</span></div>
        </section>
        <section class="panel settings-panel">
          <h2>資料備份</h2><p>學習資料不經伺服器傳輸，請自行備份重要紀錄。</p>
          <div class="setting-row"><div><strong>匯出學習資料</strong><span>下載 JSON，內含進度、錯題、收藏、活動與未完成練習</span></div><button class="btn btn-sm btn-soft" type="button" data-action="export-data">${icon("download")} 匯出</button></div>
          <div class="setting-row"><div><strong>匯入學習資料</strong><span>以備份檔還原，匯入前會再次確認覆蓋目前資料</span></div><button class="btn btn-sm" type="button" data-action="import-data">${icon("upload")} 匯入</button></div>
          <div class="setting-row"><div><strong>清除全部學習進度</strong><span>此操作無法復原，章節進度、錯題、收藏與歷史將全部移除</span></div><button class="btn btn-sm btn-danger" type="button" data-action="reset-data">${icon("trash")} 清除</button></div>
        </section>
        <section class="panel settings-panel">
          <h2>內容說明</h2><p>本站以可追溯的原書內容為準，不把推測包裝成原書解析。</p>
          <div class="setting-row"><div><strong>答案與解析來源</strong><span>章節選擇題保留原書「答案分析」；填空、簡答與論述保留原書參考答案。模擬卷原書僅有集中答案頁，介面將同源解析、同書考點解析與官方答案核對提示分級明示。</span></div>${icon("book", 'style="width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8"')}</div>
          <div class="setting-row"><div><strong>原書缺印與編號異常</strong><span>模擬 C、D 卷填空題原書標稱 10 題，實際只印 5、4 題；系統保留實有題目並在成績及題目中提示，不自行補造。個別分組題號錯位亦依答案分析與題目位置校正。</span></div>${icon("info", 'style="width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8"')}</div>
          <div class="setting-row"><div><strong>使用範圍</strong><span>供中藥學課程學習、自測與備考使用；不替代教材原文、臨床診療規範或執業考試主管機構發布之公告。</span></div>${icon("target", 'style="width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8"')}</div>
        </section>
      </div>
    </div>`;
  }

  function parseRoute() {
    const raw = (location.hash || "#/home").replace(/^#\/?/, "") || "home";
    const path = raw.split("?")[0];
    const parts = path.split("/").filter(Boolean).map((part) => decodeURIComponent(part));
    return parts.length ? parts : ["home"];
  }

  function navigate(hash) {
    if (location.hash === hash) {
      renderCurrent();
    } else {
      location.hash = hash;
    }
  }

  function renderCurrent(preserveScroll = false) {
    const scrollY = window.scrollY;
    const parts = parseRoute();
    const route = parts[0] || "home";
    updateChrome(route);
    clearInterval(tickTimer);
    const app = document.getElementById("app");
    let html = "";
    let title = "本草題庫｜中藥學答題與模考";
    switch (route) {
      case "home":
        html = renderHome();
        break;
      case "chapters":
        html = renderChapters();
        title = "章節練習｜本草題庫";
        break;
      case "chapter":
        html = renderChapter(parts[1] || "");
        title = `${chapterMap.get(parts[1] || "")?.title || "章節"}｜本草題庫`;
        break;
      case "mocks":
        html = renderMocks();
        title = "全真模考｜本草題庫";
        break;
      case "mock":
        html = renderMockDetail(chapterMap.get(parts[1] || "") || chapters.find((c) => c.kind === "mock"));
        title = `${chapterMap.get(parts[1] || "")?.title || "模擬試卷"}｜本草題庫`;
        break;
      case "practice":
        html = renderPractice(state.activeSession, false);
        title = `${state.activeSession?.title || "練習"}｜本草題庫`;
        startPracticeTimer(state.activeSession, false);
        break;
      case "review":
        html = renderPractice(state.reviewSession, true);
        title = `${state.reviewSession?.title || "逐題解析"}｜本草題庫`;
        break;
      case "summary":
        html = renderSummary();
        title = "本輪成績｜本草題庫";
        break;
      case "wrong":
        html = renderWrong();
        title = "錯題本｜本草題庫";
        break;
      case "favorites":
        html = renderFavorites();
        title = "我的收藏｜本草題庫";
        break;
      case "search":
        html = renderSearch();
        title = "搜尋題目｜本草題庫";
        break;
      case "report":
        html = renderReport();
        title = "學習報告｜本草題庫";
        break;
      case "settings":
        html = renderSettings();
        title = "使用設定｜本草題庫";
        break;
      default:
        navigate("#/home");
        return;
    }
    document.title = title;
    app.innerHTML = html;
    if (preserveScroll) {
      requestAnimationFrame(() => window.scrollTo(0, scrollY));
    } else if (route !== "practice" && route !== "review") {
      requestAnimationFrame(() => window.scrollTo(0, 0));
    }
  }

  function exportData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "本草題庫",
      schema: 1,
      data: state,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `本草題庫-學習備份-${dateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("學習資料已匯出為 JSON 備份。", "download");
  }

  function openImportPicker() {
    let input = document.getElementById("import-file-input");
    if (!input) {
      input = document.createElement("input");
      input.type = "file";
      input.id = "import-file-input";
      input.accept = "application/json,.json";
      input.hidden = true;
      input.addEventListener("change", async () => {
        const file = input.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const parsed = JSON.parse(text);
          const imported = parsed.data || parsed;
          if (!imported || typeof imported !== "object" || !imported.progress || !imported.activity) {
            throw new Error("格式不符");
          }
          const accepted = await openConfirm("匯入並覆蓋目前資料？", "匯入後，目前瀏覽器中的章節進度、錯題、收藏與歷史紀錄將被備份檔取代。", "匯入備份");
          if (!accepted) return;
          const baseline = defaultState();
          state = {
            ...baseline,
            ...imported,
            progress: imported.progress || {},
            favorites: Array.isArray(imported.favorites) ? imported.favorites : [],
            notes: imported.notes || {},
            history: Array.isArray(imported.history) ? imported.history : [],
            activity: imported.activity || {},
            settings: { ...baseline.settings, ...(imported.settings || {}) },
          };
          saveState(true);
          showToast("備份已匯入，學習進度已還原。", "check");
          renderCurrent();
        } catch {
          showToast("無法匯入：檔案不是有效的本草題庫備份。", "x");
        } finally {
          input.value = "";
        }
      });
      document.body.appendChild(input);
    }
    input.click();
  }

  async function goNextQuestion() {
    const parts = parseRoute();
    const review = parts[0] === "review";
    const session = review ? state.reviewSession : state.activeSession;
    if (!session) return;
    const question = questionMap.get(session.questionIds[session.index]);
    const response = ensureResponse(session, question.id);
    const isAnswered = question.objective ? response.submitted : Boolean(response.selfScore);
    if (!review && state.settings.confirmNext && !isAnswered) {
      const accepted = await openConfirm("略過目前題目？", "本題尚未完成作答或自評。略過後仍可從答題卡返回補做。", "下一題");
      if (!accepted) return;
    }
    if (session.index < session.questionIds.length - 1) {
      session.index += 1;
      saveState();
      renderCurrent();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (review) {
      navigate("#/summary");
    } else {
      finishNormalSession();
    }
  }

  async function handleAction(target) {
    const action = target.dataset.action;
    switch (action) {
      case "chapter-filter":
        chapterFilter = target.dataset.value || "all";
        renderCurrent(true);
        break;
      case "start-chapter":
        await startChapterSession(target.dataset.chapter, target.dataset.mode || "full", target.dataset.type || null);
        break;
      case "start-mock":
        await startMockSession(target.dataset.chapter, target.dataset.mode || "full");
        break;
      case "resume-session":
        navigate("#/practice");
        break;
      case "select-option": {
        const session = state.activeSession;
        if (!session || session.completed) return;
        const question = questionMap.get(session.questionIds[session.index]);
        const response = ensureResponse(session, question.id);
        if (!question.objective || response.submitted) return;
        const key = target.dataset.key;
        if (questionMode(question.type) === "multi") {
          response.selected = response.selected.includes(key)
            ? response.selected.filter((item) => item !== key)
            : [...response.selected, key].sort();
        } else {
          response.selected = [key];
        }
        saveState();
        renderCurrent(true);
        break;
      }
      case "submit-answer":
        await submitObjectiveAnswer();
        break;
      case "reveal-reference": {
        const session = state.activeSession;
        if (!session) return;
        const question = questionMap.get(session.questionIds[session.index]);
        if (!question || question.objective) return;
        const response = ensureResponse(session, question.id);
        response.revealed = true;
        saveState(true);
        renderCurrent(true);
        setTimeout(() => document.querySelector(".answer-feedback")?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
        break;
      }
      case "self-grade":
        updateSubjectiveGrade(target.dataset.score);
        break;
      case "redo-question":
        redoCurrentQuestion();
        break;
      case "prev-question": {
        const session = state.activeSession;
        if (!session || session.index <= 0) return;
        goToQuestion(session.index - 1);
        break;
      }
      case "next-question":
        await goNextQuestion();
        break;
      case "back-to-summary":
        navigate("#/summary");
        break;
      case "go-question":
        goToQuestion(Number(target.dataset.index));
        break;
      case "open-sheet":
        document.getElementById("answer-sheet")?.classList.toggle("is-open");
        break;
      case "close-sheet":
        document.getElementById("answer-sheet")?.classList.remove("is-open");
        break;
      case "submit-exam":
        await submitExam();
        break;
      case "toggle-favorite": {
        let qid = target.dataset.qid;
        if (!qid) {
          const session = parseRoute()[0] === "review" ? state.reviewSession : state.activeSession;
          qid = session?.questionIds?.[session.index];
        }
        if (!qid) return;
        if (isFavourite(qid)) {
          state.favorites = state.favorites.filter((id) => id !== qid);
          showToast("已取消收藏。", "star");
        } else {
          state.favorites.push(qid);
          showToast("已加入收藏，之後可跨章精練。", "star");
        }
        saveState(true);
        renderCurrent(true);
        break;
      }
      case "practice-one": {
        const question = questionMap.get(target.dataset.qid);
        if (!question) return;
        await startCustomSession(`${question.chapterTitle} · 單題精練`, [question], "custom", false, "custom");
        break;
      }
      case "set-mastered": {
        const qid = target.dataset.qid;
        if (!qid || !state.progress[qid]) return;
        state.progress[qid] = {
          ...state.progress[qid],
          status: "correct",
          manual: true,
          lastAt: Date.now(),
        };
        saveState(true);
        renderCurrent(true);
        showToast("已標記掌握並移出錯題本。", "check");
        break;
      }
      case "remove-favorite": {
        const qid = target.dataset.qid;
        state.favorites = state.favorites.filter((id) => id !== qid);
        saveState(true);
        renderCurrent(true);
        showToast("已取消收藏。", "star");
        break;
      }
      case "start-wrong": {
        const items = filteredQuestionList(getWrongQuestions(), wrongFilter);
        await startCustomSession(`錯題重練（${items.length} 題）`, items, "wrong", false, "custom");
        break;
      }
      case "start-favorites": {
        const items = filteredQuestionList(getFavoriteQuestions(), favoriteFilter);
        await startCustomSession(`收藏精練（${items.length} 題）`, items, "favorite", false, "custom");
        break;
      }
      case "clear-search":
        searchQuery = "";
        renderCurrent();
        setTimeout(() => document.getElementById("global-search")?.focus(), 20);
        break;
      case "review-summary":
        if (state.reviewSession) navigate("#/review");
        break;
      case "redo-summary": {
        const summary = state.lastSummary;
        if (!summary) return;
        const items = (summary.questionIds || []).map((id) => questionMap.get(id)).filter(Boolean);
        if (!items.length) {
          showToast("找不到本輪題目資料。", "info");
          return;
        }
        const session = createSession({
          chapterId: items[0].chapterId,
          title: `${summary.title.replace(/ · 重做$/, "")} · 重做`,
          questionIds: items.map((item) => item.id),
          mode: summary.mode,
          examMode: Boolean(summary.examMode && summary.sessionType === "exam"),
          origin: summary.origin,
        });
        await replaceActiveSession(session);
        break;
      }
      case "export-data":
        exportData();
        break;
      case "import-data":
        openImportPicker();
        break;
      case "reset-data": {
        const accepted = await openConfirm("清除全部學習資料？", "章節進度、錯題、收藏、歷史紀錄與未完成練習都會從目前瀏覽器移除，且無法復原。建議先匯出備份。", "確認清除", true);
        if (!accepted) return;
        state = defaultState();
        saveState(true);
        navigate("#/home");
        showToast("全部學習資料已清除。", "trash");
        break;
      }
      default:
        break;
    }
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (!target || target.disabled) return;
    handleAction(target);
  });

  document.addEventListener("input", (event) => {
    const target = event.target;
    if (target.id === "chapter-search") {
      if (event.isComposing) return;
      chapterSearch = target.value;
      renderCurrent(true);
      setTimeout(() => {
        const input = document.getElementById("chapter-search");
        if (input) {
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
        }
      }, 0);
      return;
    }
    if (target.id === "global-search") {
      if (event.isComposing) return;
      searchQuery = target.value;
      renderCurrent(true);
      setTimeout(() => {
        const input = document.getElementById("global-search");
        if (input) {
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
        }
      }, 0);
      return;
    }
    if (target.id === "subjective-answer") {
      const session = state.activeSession;
      if (!session) return;
      const qid = session.questionIds[session.index];
      const response = ensureResponse(session, qid);
      response.draft = target.value;
      const counter = target.closest(".subjective-area")?.querySelector(".tag");
      if (counter) counter.textContent = `${target.value.trim().length} 字`;
      clearTimeout(practiceTextTimer);
      practiceTextTimer = setTimeout(() => saveState(), 220);
    }
  });

  document.addEventListener("change", async (event) => {
    const target = event.target;
    if (target.dataset.change === "wrong-chapter") {
      wrongFilter.chapter = target.value;
      renderCurrent(true);
    } else if (target.dataset.change === "wrong-type") {
      wrongFilter.type = target.value;
      renderCurrent(true);
    } else if (target.dataset.change === "favorite-chapter") {
      favoriteFilter.chapter = target.value;
      renderCurrent(true);
    } else if (target.dataset.change === "favorite-type") {
      favoriteFilter.type = target.value;
      renderCurrent(true);
    } else if (target.dataset.change === "setting-large-text") {
      state.settings.largeText = target.checked;
      saveState(true);
      renderCurrent(true);
    } else if (target.dataset.change === "setting-page-ref") {
      state.settings.showPageRef = target.checked;
      saveState(true);
      renderCurrent(true);
    } else if (target.dataset.change === "setting-confirm-next") {
      state.settings.confirmNext = target.checked;
      saveState(true);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target.id === "global-search") {
      searchQuery = event.target.value;
      renderCurrent();
      return;
    }
    const activeElement = document.activeElement;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(activeElement?.tagName)) return;
    if (document.querySelector("dialog[open]")) return;
    const route = parseRoute()[0];
    if (!["practice", "review"].includes(route)) return;
    const session = route === "review" ? state.reviewSession : state.activeSession;
    if (!session) return;
    const question = questionMap.get(session.questionIds[session.index]);
    if (!question) return;
    const keyMap = { "1": "A", "2": "B", "3": "C", "4": "D", "5": "E", a: "A", b: "B", c: "C", d: "D", e: "E" };
    const mapped = keyMap[event.key.toLowerCase()];
    if (mapped && question.options.some((option) => option.key === mapped)) {
      const optionButton = document.querySelector(`[data-action="select-option"][data-key="${mapped}"]`);
      if (optionButton && !optionButton.disabled) {
        event.preventDefault();
        optionButton.click();
      }
      return;
    }
    if (event.key === "ArrowLeft") {
      if (session.index > 0) {
        event.preventDefault();
        goToQuestion(session.index - 1);
      }
    } else if (event.key === "ArrowRight") {
      if (session.index < session.questionIds.length - 1) {
        event.preventDefault();
        goToQuestion(session.index + 1);
      }
    } else if (event.key === "Enter") {
      const primary = document.querySelector(".question-actions .btn-primary");
      if (primary && !primary.disabled) {
        event.preventDefault();
        primary.click();
      }
    }
  });

  window.addEventListener("hashchange", () => renderCurrent());
  window.addEventListener("beforeunload", () => saveState(true));
  document.getElementById("skip-link")?.addEventListener("click", () => {
    const app = document.getElementById("app");
    app.focus();
    app.scrollIntoView({ block: "start" });
  });

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  if (!location.hash) location.hash = "#/home";
  renderCurrent();
})();
