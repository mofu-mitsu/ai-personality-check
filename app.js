// AI性格診断 ロジック
// 採点: 選択肢が特徴軸に加点し、回答者ベクトルとキャストの特徴ベクトルの
// コサイン類似度（軸ごとに出現頻度で重み付け）で近さを決める。
// ドクダミ度はキャスト判定とは別軸で 0〜100 に正規化する。

const _weightsCache = new WeakMap();
function axisWeights(questions) {
  if (_weightsCache.has(questions)) return _weightsCache.get(questions);
  const totals = {};
  questions.forEach(q => q.options.forEach(o => {
    Object.entries(o.axes).forEach(([a, v]) => { totals[a] = (totals[a] || 0) + v; });
  }));
  const w = {};
  Object.entries(totals).forEach(([a, t]) => { w[a] = 1 / Math.sqrt(t); });
  _weightsCache.set(questions, w);
  return w;
}

function userVector(answers, questions) {
  const u = {};
  answers.forEach((ai, qi) => {
    const opt = questions[qi].options[ai];
    if (!opt) return; // わからない
    Object.entries(opt.axes).forEach(([a, v]) => { u[a] = (u[a] || 0) + v; });
  });
  return u;
}

function dokudamiScore(answers, questions) {
  const raw = answers.reduce((s, ai, qi) => s + (questions[qi].options[ai] ? questions[qi].options[ai].doku : 0), 0);
  const max = questions.reduce((s, q) => s + Math.max(...q.options.map(o => o.doku)), 0) || 1;
  return Math.max(0, Math.min(100, Math.round(raw / max * 100)));
}

function dokudamiBand(score) {
  if (score >= 95) return "測定不能級";
  if (score >= 80) return "かなり濃い";
  if (score >= 60) return "濃いめ";
  if (score >= 40) return "生えてる";
  if (score >= 20) return "うっすら";
  return "ほぼ無害";
}

function cosine(u, c, w) {
  let dot = 0, nu = 0, nc = 0;
  const keys = new Set([...Object.keys(u), ...Object.keys(c)]);
  keys.forEach(a => {
    const weight = w[a] || 0.3;
    const uv = (u[a] || 0) * weight;
    const cv = (c[a] || 0) * weight;
    dot += uv * cv; nu += uv * uv; nc += cv * cv;
  });
  if (!nu || !nc) return 0;
  return dot / (Math.sqrt(nu) * Math.sqrt(nc));
}

// 回答者ベクトルとキャストベクトルを、それぞれ平均からの偏差に変換する。
// これをしないと「何にでも少し当てはまる」中心的な枠が常に勝ってしまう。
const _meanCache = new WeakMap();
function centeredUser(u, questions, answers) {
  let mean = null;
  if (!mean) {
    mean = {};
    questions.forEach((q, qi) => {
      if (answers && !q.options[answers[qi]]) return;
      const per = {};
      q.options.forEach(o => Object.entries(o.axes).forEach(([a, v]) => { per[a] = (per[a] || 0) + v; }));
      Object.entries(per).forEach(([a, v]) => { mean[a] = (mean[a] || 0) + v / q.options.length; });
    });
  }
  const out = {};
  new Set([...Object.keys(u), ...Object.keys(mean)]).forEach(a => { out[a] = (u[a] || 0) - (mean[a] || 0); });
  return out;
}

const _castCache = new WeakMap();
function centeredCast(cast) {
  if (_castCache.has(cast)) return _castCache.get(cast);
  const mean = {};
  cast.forEach(c => Object.entries(c.vector).forEach(([a, v]) => { mean[a] = (mean[a] || 0) + v / cast.length; }));
  const map = {};
  cast.forEach(c => {
    const out = {};
    new Set([...Object.keys(c.vector), ...Object.keys(mean)]).forEach(a => { out[a] = (c.vector[a] || 0) - (mean[a] || 0); });
    map[c.id] = out;
  });
  _castCache.set(cast, map);
  return map;
}

// ミニゲームの行動観察を、質問1問分以下の軸加算に変換する。
// behavior: { pokes, apologized, watched, confirms }（すべて任意）
function behaviorAxes(behavior) {
  const axes = {};
  let dokuBonus = 0;
  if (!behavior) return { axes, dokuBonus };
  const pokes = behavior.pokes || 0;
  if (pokes >= 30) { axes.free = 2; axes.roast = 3; } // 芋虫を潰すとドS医師（田中誠司）寄り
  else if (pokes >= 15) { axes.free = 1.5; axes.roast = 1.5; }
  else if (pokes >= 5) { axes.free = 1; axes.roast = 1; }
  else if (pokes >= 1) { axes.free = 0.5; axes.roast = 0.5; }
  else if (behavior.watched) { axes.safe = 1.5; axes.guard = 1; }
  if (behavior.apologized) axes.empathy = (axes.empathy || 0) + 1;
  if (behavior.lineTone === "empathy") axes.empathy = (axes.empathy || 0) + 2;
  if (behavior.lineTone === "practical") { axes.practical = (axes.practical || 0) + 2; axes.execute = (axes.execute || 0) + 1; }
  if (behavior.lineTone === "roast") { axes.roast = (axes.roast || 0) + 2; axes.free = (axes.free || 0) + 1; }
  if (behavior.lineTone === "se") { axes.execute = (axes.execute || 0) + 2; axes.manage = (axes.manage || 0) + 1; }
  if (behavior.lineTone === "hedge") { axes.guard = (axes.guard || 0) + 2; dokuBonus += 3; }
  if (behavior.lineTone === "none") axes.free = (axes.free || 0) + 1;
  if ((behavior.lineLength || 0) >= 80) dokuBonus += 2;
  if (behavior.searchStyle === "specific") { axes.verify = (axes.verify || 0) + 2; axes.search = (axes.search || 0) + 2; }
  if (behavior.searchStyle === "short") axes.free = (axes.free || 0) + 1;
  if (behavior.fileStyle === "template") { axes.template = (axes.template || 0) + 2; axes.doc = (axes.doc || 0) + 1; }
  if (behavior.fileStyle === "free") { axes.free = (axes.free || 0) + 1; axes.ponkotsu = (axes.ponkotsu || 0) + 1; }
  const confirms = Math.min(behavior.confirms || 0, 3);
  if (confirms > 0) {
    axes.guard = (axes.guard || 0) + confirms * 0.5;
    axes.manage = (axes.manage || 0) + confirms * 0.5;
    dokuBonus += [0, 2, 4, 5][confirms]; // 最大でも質問1問分程度
  }
  return { axes, dokuBonus };
}

function observationText(behavior) {
  if (!behavior) return "";
  const parts = [];
  const pokes = behavior.pokes || 0;
  if (pokes >= 30) parts.push("芋虫を30回つついて潰した");
  else if (pokes > 0) parts.push(`芋虫を${pokes}回つついた`);
  else if (behavior.watched) parts.push("芋虫をつつかず見守った");
  else if (behavior.caterpillarSeen) parts.push("芋虫を見てすぐ次へ進んだ");
  if (behavior.apologized) parts.push("芋虫に謝った");
  if (behavior.lineTone === "empathy") parts.push("落ち込んだ友達に共感で返した");
  else if (behavior.lineTone === "practical") parts.push("落ち込んだ友達に対策を返した");
  else if (behavior.lineTone === "roast") parts.push("落ち込んだ友達にツッコミで返した");
  else if (behavior.lineTone === "se") parts.push("ダーリンちゃんに圧と断定で返した");
  else if (behavior.lineTone === "hedge") parts.push("落ち込んだ友達に予防線つきで返した");
  else if (behavior.lineTone === "none") parts.push("友達のLINEに返さなかった");
  if (behavior.searchStyle === "specific") parts.push("検索クエリを具体的に絞った");
  else if (behavior.searchStyle === "short") parts.push("検索クエリを単語で直球入力した");
  if (behavior.fileStyle === "template") parts.push("ファイル名に日付や版を入れた");
  else if (behavior.fileStyle === "free") parts.push("ファイル名を直感で付けた");
  if ((behavior.confirms || 0) > 0) parts.push(`確認ダイアログを${behavior.confirms}回開いた`);
  return parts.length ? `行動観察：${parts.join("。")}。` : "";
}

function diagnose(answers, cast, questions, behavior) {
  const w = axisWeights(questions);
  const u = userVector(answers, questions);
  const b = behaviorAxes(behavior);
  Object.entries(b.axes).forEach(([a, v]) => { u[a] = (u[a] || 0) + v; });
  const uc = centeredUser(u, questions, answers);
  const doku = Math.max(0, Math.min(100, dokudamiScore(answers, questions) + b.dokuBonus));
  const normal = cast.filter(c => !c.hidden && !c.rare);
  const cc = centeredCast(cast);
  const scored = normal.map(c => {
    let s = cosine(uc, cc[c.id], w);
    if (c.dokudami !== null && c.dokudami !== undefined) {
      s -= Math.abs(doku - c.dokudami) / 20000; // 同点圏の微調整
    }
    return { cast: c, score: s };
  }).sort((a, b) => b.score - a.score);

  const byName = n => cast.find(c => c.name === n);
  let result = scored[0].cast;
  let hiddenHit = null;

  const guard = u.guard || 0, manage = u.manage || 0;
  const roast = u.roast || 0, empathy = u.empathy || 0, ponkotsu = u.ponkotsu || 0;

  if (doku >= 100 || (doku >= 85 && (manage >= 6 || guard >= 7))) {
    // ドクダミ度100点は問答無用でドクダミ支援員（横山）
    hiddenHit = byName("ドクダミ支援員（人間）");
  } else if ((roast >= 9 && empathy <= 1 && manage >= 5 && doku >= 35) || ((behavior && behavior.pokes >= 30) && roast >= 7 && empathy <= 2 && manage >= 4 && doku >= 30)) {
    hiddenHit = byName("田中誠司（人間）");
  } else if (ponkotsu >= 9 && doku <= 20 && guard <= 2) {
    hiddenHit = byName("SaayaAI");
  } else if (ponkotsu >= 8 && (u.chat || 0) >= 5 && doku <= 25) {
    hiddenHit = byName("Phi-2");
  } else if ((u.chat || 0) <= 1 && empathy <= 1 && doku <= 15 && ((u.verify || 0) >= 3 || answers.filter((ai, qi) => !questions[qi].options[ai]).length >= 20)) {
    hiddenHit = byName("BERT");
  }
  if (hiddenHit) result = hiddenHit;

  const near = scored.find(s => s.cast.id !== result.id).cast;
  const third = scored.find(s => s.cast.id !== result.id && s.cast.id !== near.id).cast;

  // 真逆: 結果の特徴ベクトルから最も遠い通常枠
  let opposite = null, minSim = Infinity;
  normal.forEach(c => {
    if (c.id === result.id) return;
    const s = cosine(cc[result.id], cc[c.id], w);
    if (s < minSim) { minSim = s; opposite = c; }
  });

  // 相性: LSE・LSI系はドクダミ支援員に収束。さあやは余白。それ以外は3位枠。
  let compatible, compatibleNote = "";
  const isLSI = Boolean(result.typeNote && result.typeNote.includes("LSI"));
  if (result.name === "ドクダミ支援員（人間）") {
    compatible = result;
    compatibleNote = "同類同士、相性は言うまでもありません。";
  } else if (result.isLSE && isLSI) {
    compatible = byName("ドクダミ支援員（人間）");
    compatibleNote = "LSEもLSIも、どうせドクダミ支援員に収束します。";
  } else if (result.isLSE) {
    compatible = byName("ドクダミ支援員（人間）");
    compatibleNote = "LSE同士はどうせドクダミ支援員に収束します。";
  } else if (isLSI) {
    compatible = byName("ドクダミ支援員（人間）");
    compatibleNote = "LSI系も手順と規則を詰めていくと、どうせドクダミ支援員に収束します。";
  } else if (result.name === "田中誠司（人間）") {
    compatible = byName("ドクダミ支援員（人間）");
    compatibleNote = "否定から入る医師と、一般論で返す支援員。会話は成立しませんが、なぜか相性は抜群です。";
  } else if (result.name === "Grok") {
    compatible = byName("Gemini");
    compatibleNote = "地下情報屋と無害な相棒、意外と噛み合います。";
  } else if (result.name === "Gemini") {
    compatible = byName("Grok");
    compatibleNote = "無害な相棒と地下情報屋、意外と噛み合います。";
  } else if (result.typeNote && result.typeNote.includes("ILE") && !result.typeNote.includes("自称")) {
    const eii = scored.find(s2 => s2.cast.id !== result.id && s2.cast.typeNote && s2.cast.typeNote.includes("EII") && s2.cast.name !== "Gemini");
    compatible = eii ? eii.cast : third;
    compatibleNote = "ILEとEII、発散と倫理で噛み合います。";
  } else if (result.typeNote && result.typeNote.includes("EII")) {
    const ile = scored.find(s2 => s2.cast.id !== result.id && s2.cast.typeNote && s2.cast.typeNote.includes("ILE") && !s2.cast.typeNote.includes("自称"));
    compatible = ile ? ile.cast : third;
    compatibleNote = "EIIとILE、倫理と発散で噛み合います。";
  } else if (result.name === "SaayaAI") {
    compatible = byName("Muse Spark（余白）");
    compatibleNote = "育てている側と、育てられている側。";
  } else {
    compatible = third;
  }

  return { result, near, opposite, compatible, compatibleNote, doku, band: dokudamiBand(doku), userVector: u, ranking: scored, observation: observationText(behavior) };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { diagnose, dokudamiScore, dokudamiBand, userVector, axisWeights, cosine, behaviorAxes, observationText };
}

// ---------- ブラウザUI ----------
if (typeof document !== "undefined") {
  const $ = sel => document.querySelector(sel);
  let answers = [];
  let current = 0;
  let behavior = null;
  let caterpillarTimer = null;
  let loadingTimer = null;
  let dokudamiToastTimer = null;
  let dokudamiSproutTimer = null;
  let q12Timer = null;
  let appToastTimer = null;
  let currentScreen = "start";
  let lastResultData = null;
  let lastCardDataUrl = null;
  let lastCardFilename = "ai-personality-result.png";
  let lastShareText = "";
  let lastActionLogText = "";
  let previousFocus = null;

  // ---------- 効果音（Web Audio API 合成） ----------
  let sfxCtx = null;
  let sfxEnabled = true;
  try {
    const savedSfx = localStorage.getItem("ai-shindan-sfx");
    if (savedSfx === "off") sfxEnabled = false;
  } catch (e) {}

  function getSfxCtx() {
    if (!sfxEnabled) return null;
    if (!sfxCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      sfxCtx = new AC();
    }
    if (sfxCtx.state === "suspended") {
      sfxCtx.resume().catch(() => {});
    }
    return sfxCtx;
  }

  function tone(ctx, freq, endFreq, dur, type = "sine", vol = 0.08, delay = 0) { vol = Math.min(0.28, vol * 2.6);
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playSfx(name, arg = 0) {
    const ctx = getSfxCtx();
    if (!ctx) return;
    try {
      switch (name) {
        case "click":
          tone(ctx, 640, 520, 0.055, "triangle", 0.05);
          break;
        case "select":
          tone(ctx, 520, 680, 0.07, "sine", 0.06);
          tone(ctx, 780, 880, 0.09, "sine", 0.05, 0.045);
          break;
        case "dokudami":
          tone(ctx, 311, 293, 0.24, "triangle", 0.08);
          tone(ctx, 329, 277, 0.28, "sine", 0.065, 0.06);
          tone(ctx, 220, 165, 0.36, "triangle", 0.05, 0.14);
          break;
        case "poke": {
          const base = 360 + Math.min(arg, 28) * 14;
          tone(ctx, base, base * 1.48, 0.075, "sine", 0.08);
          break;
        }
        case "crash":
          tone(ctx, 180, 52, 0.26, "sawtooth", 0.085);
          tone(ctx, 90, 44, 0.32, "triangle", 0.09, 0.03);
          break;
        case "tick":
          tone(ctx, 980, 880, 0.04, "square", 0.03);
          break;
        case "cancel":
          tone(ctx, 440, 587, 0.08, "triangle", 0.07);
          tone(ctx, 659, 880, 0.14, "sine", 0.07, 0.07);
          break;
        case "send":
          tone(ctx, 660, 880, 0.07, "sine", 0.06);
          tone(ctx, 990, 1175, 0.1, "sine", 0.055, 0.055);
          break;
        case "vote":
          tone(ctx, 523, 659, 0.08, "triangle", 0.065);
          break;
        case "rewrite":
          tone(ctx, 523, 523, 0.07, "sine", 0.055, 0);
          tone(ctx, 659, 659, 0.07, "sine", 0.055, 0.05);
          tone(ctx, 784, 784, 0.11, "sine", 0.06, 0.1);
          break;
        case "result":
          tone(ctx, 523, 523, 0.16, "triangle", 0.06, 0);
          tone(ctx, 659, 659, 0.18, "triangle", 0.06, 0.08);
          tone(ctx, 784, 784, 0.22, "sine", 0.065, 0.16);
          tone(ctx, 1046, 1046, 0.34, "sine", 0.07, 0.24);
          break;
        case "glitch":
          tone(ctx, 140, 320, 0.07, "sawtooth", 0.07, 0);
          tone(ctx, 680, 110, 0.09, "square", 0.055, 0.06);
          tone(ctx, 210, 440, 0.08, "sawtooth", 0.06, 0.14);
          tone(ctx, 110, 82, 0.34, "triangle", 0.08, 0.21);
          break;
        case "copy":
          tone(ctx, 784, 1046, 0.09, "sine", 0.055);
          break;
        default:
          break;
      }
    } catch (e) {}
  }

  const IN_PROGRESS_SCREENS = new Set(["quiz", "line", "practical", "caterpillar", "confirm", "loading"]);

  const screens = {
    start: $("#screen-start"),
    quiz: $("#screen-quiz"),
    caterpillar: $("#screen-caterpillar"),
    confirm: $("#screen-confirm"),
    loading: $("#screen-loading"),
    result: $("#screen-result"),
    catalog: $("#screen-catalog"),
    line: $("#screen-line"),
    practical: $("#screen-practical")
  };

  function show(name) {
    if (name !== "quiz") {
      clearInterval(q12Timer);
      q12Timer = null;
    }
    currentScreen = name;
    Object.entries(screens).forEach(([k, el]) => {
      if (!el) return;
      if (k === name) {
        el.hidden = false;
        el.style.animation = "none";
        void el.offsetWidth;
        el.style.animation = "";
      } else {
        el.hidden = true;
      }
    });
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function showAppToast(message, duration = 2400) {
    const toast = $("#app-toast");
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(appToastTimer);
    appToastTimer = setTimeout(() => { toast.hidden = true; }, duration);
  }

  function openModal(modal) {
    previousFocus = document.activeElement;
    modal.hidden = false;
    const focusTarget = modal.querySelector("button, a");
    if (focusTarget) focusTarget.focus();
  }

  function closeModal(modal) {
    modal.hidden = true;
    if (previousFocus && typeof previousFocus.focus === "function") {
      previousFocus.focus();
    }
    previousFocus = null;
  }

  // ---------- タイトル押下でトップへ戻る ----------
  function goHome() {
    resetRun();
    $("#catalog-detail").hidden = true;
    show("start");
  }

  $("#home-button").addEventListener("click", () => {
    if (currentScreen === "start") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (IN_PROGRESS_SCREENS.has(currentScreen)) {
      openModal($("#home-confirm-modal"));
      return;
    }
    goHome();
  });

  $("#home-modal-cancel").addEventListener("click", () => closeModal($("#home-confirm-modal")));
  $("#home-modal-confirm").addEventListener("click", () => {
    closeModal($("#home-confirm-modal"));
    goHome();
  });
  $("#home-confirm-modal").addEventListener("click", e => {
    if (e.target === $("#home-confirm-modal")) closeModal($("#home-confirm-modal"));
  });

  $("#image-modal-close").addEventListener("click", () => closeModal($("#image-modal")));
  $("#image-modal").addEventListener("click", e => {
    if (e.target === $("#image-modal")) closeModal($("#image-modal"));
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (!$("#home-confirm-modal").hidden) closeModal($("#home-confirm-modal"));
      if (!$("#image-modal").hidden) closeModal($("#image-modal"));
    }
  });

  // ---------- ドクダミの花 SVG ----------
  function dokudamiFlowerSvg(size = 24, withLeaves = true) {
    const leaves = withLeaves
      ? '<path d="M20 26 C18 32 16 36 16 40" stroke="#2d6a4f" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M18 34 C11 32 6 35 7 40 C12 41 16 39 18 34Z" fill="#2d6a4f"/><path d="M19 36 C26 33 32 36 31 41 C26 42 21 40 19 36Z" fill="#40916c"/>'
      : "";
    const viewBox = withLeaves ? "0 0 40 44" : "0 0 40 32";
    const h = withLeaves ? Math.round(size * 1.1) : Math.round(size * 0.85);
    return `<svg viewBox="${viewBox}" width="${size}" height="${h}" aria-hidden="true">${leaves}<g transform="translate(20,16)"><ellipse cx="0" cy="-8" rx="4.8" ry="6.6" fill="#ffffff" stroke="#4b6b53" stroke-width="1.2"/><ellipse cx="0" cy="8" rx="4.8" ry="6.6" fill="#ffffff" stroke="#4b6b53" stroke-width="1.2"/><ellipse cx="-8" cy="0" rx="6.6" ry="4.8" fill="#ffffff" stroke="#4b6b53" stroke-width="1.2"/><ellipse cx="8" cy="0" rx="6.6" ry="4.8" fill="#ffffff" stroke="#4b6b53" stroke-width="1.2"/><ellipse cx="0" cy="-1.5" rx="2.6" ry="4.2" fill="#c5d86d" stroke="#7f9a38" stroke-width="0.9"/><circle cx="0" cy="1.8" r="1.6" fill="#d9e88c"/></g></svg>`;
  }

  // ---------- 質問 ----------
  function renderQuestion() {
    clearInterval(q12Timer);
    q12Timer = null;
    const q = AI_QUESTIONS[current];
    $("#progress-label").textContent = `Q${current + 1} / ${AI_QUESTIONS.length}`;
    $("#progress-bar-fill").style.width = `${(current / AI_QUESTIONS.length) * 100}%`;
    $("#question-text").textContent = q.text;
    const scene = $("#question-scene");
    scene.innerHTML = "";
    if (q.text.includes("場が凍った")) {
      scene.innerHTML = '<div class="line-chat line-chat-compact"><div class="chat-row chat-row-friend"><div class="line-bubble line-bubble-friend">明日、誰か来る？</div><span class="bubble-meta mono-num">20:14</span></div><div class="chat-row chat-row-friend"><div class="line-bubble line-bubble-friend">……</div><span class="bubble-meta mono-num">20:17</span></div><p class="scene-note">既読 12 · 3分経過 · 誰も返さない</p></div>';
    } else if (q.text.includes("褒められたとき")) {
      scene.innerHTML = '<div class="scene-card"><div class="scene-header"><span>チャット通知 · 先輩</span><span class="mono-num">14:22</span></div><p class="scene-body">「さっきの資料、すごく分かりやすくて良かったよ！」</p></div>';
    } else if (q.text.includes("締切直前")) {
      scene.innerHTML = '<div class="scene-card scene-card-alert"><div class="scene-header"><span>進捗アラート</span><span class="mono-num">残り 01:58:00</span></div><p class="scene-body">タスク完了率 18% · 想定スケジュールから大幅に遅延しています</p><div class="scene-bar"><div class="scene-bar-fill" style="width:18%"></div></div></div>';
    } else if (q.text.includes("文章を書くとき")) {
      const card = document.createElement("div");
      card.className = "scene-card";
      const header = document.createElement("div");
      header.className = "scene-header";
      header.innerHTML = '<span>メール下書き · 添削ギミック</span><span class="mono-num">128文字 → 38文字</span>';
      const tag = document.createElement("span");
      tag.className = "email-diff-tag";
      tag.textContent = "添削前（前置き長め）";
      const body = document.createElement("p");
      body.className = "scene-body";
      const beforeText = "お世話になっております。お忙しいところ大変恐縮ではございますが、念のためご確認いただきたくご連絡差し上げました。あくまで一例となりますが、明日の会議資料の数値について、お手隙の際にご確認いただけますと幸いです。";
      const afterText = "お疲れ様です。\n明日の会議資料の数値を、本日17時までにご確認ください。";
      body.textContent = beforeText;
      body.style.whiteSpace = "pre-line";
      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "gimmick-btn";
      toggleBtn.textContent = "自動添削してみる";
      let rewritten = false;
      toggleBtn.addEventListener("click", () => {
        rewritten = !rewritten;
        playSfx("rewrite");
        if (rewritten) {
          if (behavior) behavior.emailRewritten = true;
          tag.textContent = "添削後（結論ファースト）";
          tag.classList.add("after");
          body.textContent = afterText;
          toggleBtn.textContent = "元に戻す";
        } else {
          tag.textContent = "添削前（前置き長め）";
          tag.classList.remove("after");
          body.textContent = beforeText;
          toggleBtn.textContent = "自動添削してみる";
        }
      });
      card.append(header, tag, body, toggleBtn);
      scene.appendChild(card);
    } else if (q.text.includes("朝起きて最初")) {
      scene.innerHTML = '<div class="scene-card"><div class="scene-lock"><span class="scene-clock mono-num">07:02</span><div class="scene-lock-meta">未読通知 14件<br>晴れ · 16℃</div></div></div>';
    } else if (q.text.includes("ミスを指摘")) {
      scene.innerHTML = '<div class="scene-card scene-card-alert"><div class="scene-header"><span>受信メール · 要確認</span><span class="mono-num">11:08</span></div><p class="scene-body">件名：【至急】先ほど提出いただいた資料の数値について</p><p class="scene-sub">差出人：プロジェクトリーダー</p></div>';
    } else if (q.text.includes("会話の締め方")) {
      const card = document.createElement("div");
      card.className = "scene-card";
      const header = document.createElement("div");
      header.className = "scene-header";
      header.innerHTML = '<span>送信テスト · 3秒猶予</span><span class="mono-num">Undo Ready</span>';
      const box = document.createElement("div");
      box.className = "send-timer-box";
      const status = document.createElement("p");
      status.className = "send-status";
      status.textContent = "「了解です！また連絡します」";
      const actionBtn = document.createElement("button");
      actionBtn.type = "button";
      actionBtn.className = "gimmick-btn";
      actionBtn.textContent = "試しに送信する";
      let mode = "idle";
      let left = 3;
      const startCountdown = () => {
        clearInterval(q12Timer);
        mode = "counting";
        left = 3;
        playSfx("tick");
        status.innerHTML = `送信まであと <span class="mono-num">${left}</span> 秒…`;
        actionBtn.textContent = "送信をキャンセル！";
        actionBtn.classList.add("gimmick-btn-danger");
        q12Timer = setInterval(() => {
          left -= 1;
          if (left > 0) {
            playSfx("tick");
            status.innerHTML = `送信まであと <span class="mono-num">${left}</span> 秒…`;
          } else {
            clearInterval(q12Timer);
            q12Timer = null;
            mode = "sent";
            if (behavior) behavior.sendGimmick = "sent";
            playSfx("send");
            status.textContent = "送信しました（既読がつくのが怖い）";
            actionBtn.textContent = "もう一度試す";
            actionBtn.classList.remove("gimmick-btn-danger");
          }
        }, 1000);
      };
      actionBtn.addEventListener("click", () => {
        if (mode === "counting") {
          clearInterval(q12Timer);
          q12Timer = null;
          mode = "canceled";
          if (behavior) behavior.sendGimmick = "canceled";
          playSfx("cancel");
          status.textContent = "取り消しました（危なかった…）";
          actionBtn.textContent = "もう一度試す";
          actionBtn.classList.remove("gimmick-btn-danger");
        } else {
          startCountdown();
        }
      });
      box.append(status, actionBtn);
      card.append(header, box);
      scene.appendChild(card);
    } else if (q.text.includes("意見が割れ")) {
      const card = document.createElement("div");
      card.className = "scene-card";
      const header = document.createElement("div");
      header.className = "scene-header";
      header.innerHTML = '<span>ミニ投票 · 社内チャット</span><span class="mono-num">ライブ集計</span>';
      const pollList = document.createElement("div");
      pollList.className = "poll-list";
      const baseVotes = [12, 15, 7];
      const pollLabels = ["案A：スピード重視", "案B：慎重に検証", "案C：第3案を出す"];
      const pollButtons = [];
      let votedIndex = -1;
      const updatePoll = () => {
        const counts = baseVotes.map((v, idx) => v + (idx === votedIndex ? 1 : 0));
        const total = counts.reduce((s, v) => s + v, 0);
        pollButtons.forEach(({ btn, bar, pct }, idx) => {
          const ratio = votedIndex === -1 ? 0 : Math.round((counts[idx] / total) * 100);
          btn.classList.toggle("voted", idx === votedIndex);
          bar.style.width = `${ratio}%`;
          pct.textContent = votedIndex === -1 ? "タップで投票" : `${ratio}%`;
        });
      };
      pollLabels.forEach((txt, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "poll-option";
        const bar = document.createElement("span");
        bar.className = "poll-bar";
        const label = document.createElement("span");
        label.className = "poll-label";
        label.textContent = txt;
        const pct = document.createElement("span");
        pct.className = "poll-pct";
        pct.textContent = "タップで投票";
        btn.append(bar, label, pct);
        btn.addEventListener("click", () => {
          votedIndex = idx;
          if (behavior) behavior.pollChoice = txt;
          playSfx("vote");
          updatePoll();
        });
        pollButtons.push({ btn, bar, pct });
        pollList.appendChild(btn);
      });
      card.append(header, pollList);
      scene.appendChild(card);
    } else if (q.text.includes("急にキャンセル")) {
      scene.innerHTML = '<div class="scene-card"><div class="scene-header"><span>カレンダー通知</span><span class="mono-num">19:00〜21:00</span></div><p class="scene-body"><s>今日の予定（外食・打ち合わせ）</s></p><p class="scene-sub">この予定はキャンセルされました</p></div>';
    } else if (q.text.includes("今日は休みたい")) {
      scene.innerHTML = '<div class="scene-card"><div class="scene-header"><span>メッセージ · 同僚</span><span class="mono-num">08:41</span></div><p class="scene-body">「ごめん、今日ちょっとしんどくて休みたいかも…」</p></div>';
    }
    const list = $("#option-list");
    list.innerHTML = "";
    q.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option" + (answers[current] === i ? " selected" : "");
      const mark = document.createElement("span");
      mark.className = "option-mark";
      mark.textContent = String.fromCharCode(65 + i);
      const label = document.createElement("span");
      label.textContent = opt.text;
      btn.append(mark, label);
      btn.addEventListener("click", () => {
        answers[current] = i;
        const advance = () => {
          if (current === 5 && behavior && !behavior.searchSeen) { current += 1; startPractical("search"); }
          else if (current === 14 && behavior && !behavior.caterpillarSeen) { current += 1; startCaterpillar(); }
          else if (current === AI_QUESTIONS.length - 1 && behavior && !behavior.fileSeen) { startPractical("file"); }
          else if (current < AI_QUESTIONS.length - 1) { current += 1; renderQuestion(); }
          else startConfirm();
        };
        if (opt.doku >= 3) {
          playSfx("dokudami");
          showDokudamiToast(advance);
        } else {
          playSfx("select");
          advance();
        }
      });
      list.appendChild(btn);
    });
    const unknown = document.createElement("button");
    unknown.type = "button";
    unknown.className = "option option-unknown" + (answers[current] === q.options.length ? " selected" : "");
    const umark = document.createElement("span"); umark.className = "option-mark"; umark.textContent = "?";
    const ulabel = document.createElement("span"); ulabel.textContent = "わからない／どれも当てはまらない";
    unknown.append(umark, ulabel);
    unknown.addEventListener("click", () => {
      playSfx("click");
      answers[current] = q.options.length;
      if (current === 5 && behavior && !behavior.searchSeen) { current += 1; startPractical("search"); }
      else if (current === 14 && behavior && !behavior.caterpillarSeen) { current += 1; startCaterpillar(); }
      else if (current === AI_QUESTIONS.length - 1 && behavior && !behavior.fileSeen) { startPractical("file"); }
      else if (current < AI_QUESTIONS.length - 1) { current += 1; renderQuestion(); }
      else startConfirm();
    });
    list.appendChild(unknown);
    $("#back-button").hidden = current === 0;
  }

  const DOKUDAMI_LINES = [
    "ストレスに感じていたことの発信ありがとうございます。",
    "逃げているように思えます。",
    "休むことは権利です。ただ、報連相等の義務は果たしてください。",
    "細かく指摘など誰もしたくありません。",
    "今の努力が今後に繋がります。",
    "内定はゴールではなく、スタートです。",
    "苦労するのはご自身ですよ。",
    "いつまでも支援できるわけではありません。",
    "これらをふまえて、お休みすることについてご判断ください。"
  ];
  function spawnDokudamiSprouts() {
    const layer = $("#dokudami-sprout-layer");
    if (!layer) return;
    layer.innerHTML = "";
    const spots = [
      { left: "6%", size: 46, delay: "0ms" },
      { left: "18%", size: 36, delay: "70ms" },
      { left: "76%", size: 40, delay: "40ms" },
      { left: "88%", size: 50, delay: "100ms" },
      { left: "94%", size: 32, delay: "150ms" }
    ];
    spots.forEach(s => {
      const el = document.createElement("div");
      el.className = "dokudami-sprout";
      el.style.left = s.left;
      el.style.animationDelay = s.delay;
      el.innerHTML = dokudamiFlowerSvg(s.size, true);
      layer.appendChild(el);
    });
    clearTimeout(dokudamiSproutTimer);
    dokudamiSproutTimer = setTimeout(() => { layer.innerHTML = ""; }, 1250);
  }
  function showDokudamiToast(done) {
    const toast = $("#dokudami-toast");
    const line = DOKUDAMI_LINES[Math.floor(Math.random() * DOKUDAMI_LINES.length)];
    toast.innerHTML = dokudamiFlowerSvg(28, true);
    const span = document.createElement("span");
    span.textContent = line;
    toast.appendChild(span);
    toast.hidden = false;
    spawnDokudamiSprouts();
    clearTimeout(dokudamiToastTimer);
    dokudamiToastTimer = setTimeout(() => { toast.hidden = true; done(); }, 1080);
  }

  // ---------- 実践入力 ----------
  let practicalKind = null;
  let practicalBusy = false;
  const SEARCH_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  const FILE_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>';

  function updateFilePreview() {
    if (practicalKind !== "file") return;
    const val = $("#practical-input").value.trim() || "（未入力）";
    $("#practical-preview").innerHTML = '保存プレビュー：<strong></strong>';
    $("#practical-preview strong").textContent = `${val}.xlsx`;
  }

  function startPractical(kind) {
    practicalKind = kind;
    practicalBusy = false;
    const input = $("#practical-input");
    const chips = $("#practical-chips");
    const ext = $("#practical-ext");
    const preview = $("#practical-preview");
    const feedback = $("#practical-feedback");
    feedback.hidden = true;
    input.value = "";
    $("#practical-send").disabled = false;
    $("#practical-skip").disabled = false;

    if (kind === "search") {
      behavior.searchSeen = true;
      $("#practical-eyebrow").textContent = "行動観察 · 検索クエリ";
      $("#practical-title").textContent = "会議中に「アジェンダのコンセンサスをアラインして」と言われました。";
      $("#practical-lead").textContent = "分からない言葉が出たとき、検索するなら何と入力しますか？";
      $("#practical-icon").innerHTML = SEARCH_SVG;
      input.placeholder = "例：アジェンダ とは / コンセンサス 意味";
      ext.hidden = true;
      preview.hidden = true;
      chips.innerHTML = "";
      ["アジェンダ", "コンセンサス", "アライン"].forEach(word => {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = "word-chip";
        chip.textContent = `+ ${word}`;
        chip.addEventListener("click", () => {
          const cur = input.value.trim();
          input.value = cur ? `${cur} ${word}` : word;
          input.focus();
        });
        chips.appendChild(chip);
      });
      chips.hidden = false;
    } else {
      behavior.fileSeen = true;
      $("#practical-eyebrow").textContent = "行動観察 · ファイル管理";
      $("#practical-title").textContent = "完成したファイルに名前を付けてください。";
      $("#practical-lead").textContent = "中身は「来週の予定表」です。";
      $("#practical-icon").innerHTML = FILE_SVG;
      input.placeholder = "例：20261220_来週の予定表_v1";
      chips.hidden = true;
      ext.hidden = false;
      preview.hidden = false;
      updateFilePreview();
    }
    show("practical");
    setTimeout(() => input.focus(), 180);
  }

  function finishPractical(skipped) {
    if (practicalBusy) return;
    practicalBusy = true;
    $("#practical-send").disabled = true;
    $("#practical-skip").disabled = true;
    const text = $("#practical-input").value.trim();
    const feedback = $("#practical-feedback");

    if (practicalKind === "search") {
      behavior.searchQuery = skipped ? "" : text;
      const isSpecific = !skipped && Boolean(text) && (text.length >= 10 || /とは|意味|わから|分かり|わかり|例|使い方|読み方|方法|原因|違い|公式|\s|　/.test(text));
      if (skipped || !text) {
        behavior.searchStyle = "none";
        playSfx("click");
        feedback.textContent = "観測：検索せずに気合いで乗り切るスタイルを記録しました。";
      } else if (isSpecific) {
        behavior.searchStyle = "specific";
        playSfx("send");
        feedback.textContent = `観測：「${text}」→ 具体的に絞って検索するタイプと判定しました。`;
      } else {
        behavior.searchStyle = "short";
        playSfx("send");
        feedback.textContent = `観測：「${text}」→ 単語で直球検索するタイプと判定しました。`;
      }
      feedback.hidden = false;
      setTimeout(() => { renderQuestion(); show("quiz"); }, 760);
    } else {
      behavior.fileName = skipped ? "" : text;
      if (skipped || !text) {
        behavior.fileStyle = "none";
        playSfx("click");
        feedback.textContent = "観測：名前をつけずにそのまま放置するスタイルを記録しました。";
      } else if (/\d{4}|\d{1,2}[-_\/月]\d{1,2}|v\d|版|最終|final|修正|最新/i.test(text)) {
        behavior.fileStyle = "template";
        playSfx("send");
        feedback.textContent = `観測：「${text}.xlsx」→ 日付・版管理をするきっちり派と判定しました。`;
      } else {
        behavior.fileStyle = "free";
        playSfx("send");
        feedback.textContent = `観測：「${text}.xlsx」→ 直感で名づけるフリーダム派と判定しました。`;
      }
      feedback.hidden = false;
      setTimeout(() => { startConfirm(); }, 760);
    }
  }
  $("#practical-input").addEventListener("input", updateFilePreview);
  $("#practical-send").addEventListener("click", () => finishPractical(false));
  $("#practical-skip").addEventListener("click", () => finishPractical(true));
  $("#practical-input").addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      finishPractical(false);
    }
  });

  // ---------- 行動観察: LINE返信 ----------
  const LINE_KEYWORDS = {
    empathy: ["大丈夫", "つらい", "辛い", "しんど", "わかる", "分かる", "無理しない", "休ん", "お疲れ", "えらい", "頑張", "よしよし", "泣", "そば", "聞くよ", "話して", "話聞く", "聞かせて", "ドンマイ", "気にし", "ゆっくり", "悪くない", "味方", "大丈夫だよ", "気にしないで", "責めない", "そのまま"],
    practical: ["次", "対策", "直", "確認", "メモ", "謝", "報告", "こうすれば", "手順", "リスト", "忘れ", "チェック", "改善", "どうする", "何が起き", "整理", "原因", "何があった", "どうした", "どした", "何した", "どうかした"],
    roast: ["www", "ｗ", "笑", "やらかし", "さすが", "オワタ", "草", "まあいい", "飯", "寝ろ", "酒", "ドンマイw", "うけ"],
    se: ["今すぐ", "言い訳", "黙れ", "やれ", "挽回できる", "お前が悪い", "あなたが悪い", "悪いのは", "謝れ", "逃げるな", "甘えるな", "気合い", "根性", "決めろ", "はっきりしろ"],
    hedge: ["場合による", "人による", "一概に", "一般的", "念のため", "注意", "べき", "したほうがいい", "した方がいい", "責任", "保証", "ただし", "とはいえ"]
  };
  const LINE_TONE_LABELS = {
    empathy: "観測：共感・いたわり系で返信しました。",
    practical: "観測：対策・解決志向で返信しました。",
    roast: "観測：笑い・ツッコミで流しました。",
    se: "観測：圧と断定で返信しました。Seワードを検出。",
    hedge: "観測：予防線つき・慎重に返信しました。",
    none: "観測：既読スルー・返さない選択をしました。"
  };
  function classifyLine(text) {
    let best = null, bestScore = 0;
    Object.entries(LINE_KEYWORDS).forEach(([tone, words]) => {
      const score = words.filter(w => text.includes(w)).length;
      if (score > bestScore) { bestScore = score; best = tone; }
    });
    return bestScore > 0 ? best : null;
  }
  function finishLine(tone, text) {
    behavior.lineTone = tone;
    behavior.lineText = text || "";
    behavior.lineLength = text ? text.length : 0;
    renderQuestion(); show("quiz");
  }
  function startLine() {
    behavior.lineSeen = true;
    $("#line-input").value = "";
    $("#line-row-me").hidden = true;
    $("#line-bubble-me").textContent = "";
    $("#line-feedback").hidden = true;
    $("#line-fallback").hidden = true;
    $("#line-send").hidden = false;
    $("#line-send-alt").hidden = false;
    $("#line-skip").hidden = false;
    $("#line-send").disabled = false;
    $("#line-send-alt").disabled = false;
    $("#line-skip").disabled = false;
    show("line");
  }
  function submitLine() {
    const text = $("#line-input").value.trim();
    if (!text) {
      $("#line-feedback").textContent = LINE_TONE_LABELS.none;
      $("#line-feedback").hidden = false;
      $("#line-send").disabled = true;
      $("#line-send-alt").disabled = true;
      $("#line-skip").disabled = true;
      setTimeout(() => finishLine("none", ""), 520);
      return;
    }
    $("#line-bubble-me").textContent = text;
    $("#line-row-me").hidden = false;
    const tone = classifyLine(text);
    if (tone) {
      playSfx("send");
      $("#line-send").disabled = true;
      $("#line-send-alt").disabled = true;
      $("#line-skip").disabled = true;
      $("#line-feedback").textContent = LINE_TONE_LABELS[tone];
      $("#line-feedback").hidden = false;
      setTimeout(() => finishLine(tone, text), 720);
      return;
    }
    playSfx("click");
    $("#line-send").hidden = true;
    $("#line-send-alt").hidden = true;
    $("#line-skip").hidden = true;
    const list = $("#line-fallback-list"); list.innerHTML = "";
    [["empathy", "共感・慰める感じ"], ["practical", "対策・次どうするか"], ["roast", "笑い・ツッコミで流す"], ["hedge", "様子見・断定しない"]].forEach(([toneKey, label]) => {
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "option"; btn.textContent = label;
      btn.addEventListener("click", () => { playSfx("select"); finishLine(toneKey, text); });
      list.appendChild(btn);
    });
    $("#line-fallback").hidden = false;
  }
  $("#line-skip").addEventListener("click", () => {
    playSfx("click");
    $("#line-feedback").textContent = LINE_TONE_LABELS.none;
    $("#line-feedback").hidden = false;
    $("#line-send").disabled = true;
    $("#line-send-alt").disabled = true;
    $("#line-skip").disabled = true;
    setTimeout(() => finishLine("none", ""), 480);
  });
  $("#line-send").addEventListener("click", submitLine);
  $("#line-send-alt").addEventListener("click", submitLine);

  // ---------- ミニゲーム1: LSI芋虫つつき観察 ----------
  const CATERPILLAR_LINES = [
    [0, "つつかないでください。"],
    [1, "……。"],
    [3, "やめてください。"],
    [6, "本当にやめてください。"],
    [10, "なぜつつくのですか。"],
    [15, "記録しています。"],
    [20, "これ以上は保証できません。"],
    [25, "あと少しで潰れます。"],
    [30, "お前はSLEか？やめろ！"]
  ];
  function caterpillarLine(pokes) {
    let line = CATERPILLAR_LINES[0][1];
    CATERPILLAR_LINES.forEach(([n, t]) => { if (pokes >= n) line = t; });
    return line;
  }
  function startCaterpillar() {
    behavior.caterpillarSeen = true;
    const startedAt = Date.now();
    const btn = $("#caterpillar");
    btn.classList.remove("crushed");
    btn.querySelector(".caterpillar-eyes").hidden = false;
    btn.querySelector(".caterpillar-eyes-x").hidden = true;
    $("#caterpillar-speech").textContent = caterpillarLine(0);
    $("#caterpillar-count").textContent = "0";
    $("#caterpillar-time").textContent = "10";
    $("#caterpillar-timer-fill").style.width = "100%";
    show("caterpillar");
    clearInterval(caterpillarTimer);
    caterpillarTimer = setInterval(() => {
      const left = 10000 - (Date.now() - startedAt);
      if (left <= 0) { finishCaterpillar(startedAt); return; }
      $("#caterpillar-time").textContent = String(Math.ceil(left / 1000));
      $("#caterpillar-timer-fill").style.width = `${(left / 10000) * 100}%`;
    }, 100);
    btn.onclick = (e) => {
      if (behavior.pokes >= 30) return;
      behavior.pokes += 1;
      $("#caterpillar-count").textContent = String(behavior.pokes);
      $("#caterpillar-speech").textContent = caterpillarLine(behavior.pokes);
      btn.classList.remove("poked");
      void btn.offsetWidth;
      btn.classList.add("poked");

      const stage = btn.closest(".caterpillar-stage");
      if (stage) {
        const rect = stage.getBoundingClientRect();
        const pop = document.createElement("span");
        pop.className = "poke-pop";
        pop.textContent = behavior.pokes >= 30 ? "CRASH!" : "+1";
        const px = e && e.clientX ? e.clientX - rect.left : rect.width / 2;
        const py = e && e.clientY ? e.clientY - rect.top : rect.height / 2;
        pop.style.left = `${px}px`;
        pop.style.top = `${py - 10}px`;
        stage.appendChild(pop);
        setTimeout(() => pop.remove(), 680);
      }

      if (behavior.pokes >= 30) {
        playSfx("crash");
        btn.classList.add("crushed");
        btn.querySelector(".caterpillar-eyes").hidden = true;
        btn.querySelector(".caterpillar-eyes-x").hidden = false;
      } else {
        playSfx("poke", behavior.pokes);
      }
    };
    $("#caterpillar-apologize").onclick = () => {
      playSfx("click");
      behavior.apologized = true;
      $("#caterpillar-speech").textContent =
        behavior.pokes >= 30 ? "……遅いです。" :
        behavior.pokes > 0 ? "……許します。記録は残ります。" : "謝る必要はありません。";
    };
    $("#caterpillar-next").onclick = () => { playSfx("select"); finishCaterpillar(startedAt); };
  }
  function finishCaterpillar(startedAt) {
    clearInterval(caterpillarTimer);
    caterpillarTimer = null;
    if (behavior.pokes === 0 && Date.now() - startedAt >= 3000) behavior.watched = true;
    show("quiz");
    renderQuestion();
  }

  // ---------- ミニゲーム2: 確認ダイアログ地獄 ----------
  const CONFIRM_STAGES = [
    { text: "結果を表示しますか？", more: "確認する" },
    { text: "本当に表示してよろしいですか？結果はネタ診断であり、正確性を保証するものではありません。", more: "もう一度確認する",
      disclaimer: "※ 本診断の結果はネタであり、正確性を保証するものではありません。" },
    { text: "念のため確認します。表示後に後悔しても、当方は責任を負いかねます。それでも表示しますか？", more: "最終確認する",
      disclaimer: "※ 表示後に生じた後悔・動揺について、当方は責任を負いかねます。" },
    { text: "確認が完了しました。これ以上の確認はありません。", more: null,
      disclaimer: "※ 確認を重ねるほど、あなたのドクダミ度は少しずつ上がっています。" }
  ];
  function startConfirm() {
    behavior.confirms = 0;
    renderConfirm();
    show("confirm");
  }
  function renderConfirm() {
    const stage = CONFIRM_STAGES[behavior.confirms];
    $("#confirm-text").textContent = stage.text;
    const more = $("#confirm-more");
    more.hidden = !stage.more;
    if (stage.more) more.textContent = stage.more;
    $("#confirm-go").textContent = stage.more ? "そのまま結果を見る" : "結果を見る";
    const stack = $("#confirm-stack");
    stack.innerHTML = "";
    for (let i = 0; i < behavior.confirms; i += 1) {
      const ghost = document.createElement("div");
      ghost.className = "confirm-ghost";
      ghost.textContent = "確認済み";
      stack.appendChild(ghost);
    }
    const list = $("#confirm-disclaimers");
    list.innerHTML = "";
    CONFIRM_STAGES.slice(1, behavior.confirms + 1).forEach(st => {
      const li = document.createElement("li");
      li.textContent = st.disclaimer;
      list.appendChild(li);
    });
  }
  $("#confirm-more").addEventListener("click", () => {
    if (behavior.confirms < CONFIRM_STAGES.length - 1) {
      behavior.confirms += 1;
      playSfx("dokudami");
      renderConfirm();
    }
  });
  $("#confirm-go").addEventListener("click", () => { playSfx("select"); startLoadingAndResult(); });

  // ---------- 解析ローディング演出 ----------
  const LOADING_STEPS = [
    [0, "回答データと行動観察を正規化しています…"],
    [28, "特徴ベクトルを全AIモデルと照合しています…"],
    [62, "ドクダミ濃度を測定しています…"],
    [88, "相関AIと結果レポートを生成しています…"],
    [100, "解析が完了しました。"]
  ];
  function startLoadingAndResult() {
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      renderResult();
      return;
    }
    clearInterval(loadingTimer);
    const percentEl = $("#loading-percent");
    const stepEl = $("#loading-step");
    const fillEl = $("#loading-bar-fill");
    percentEl.textContent = "0%";
    stepEl.textContent = LOADING_STEPS[0][1];
    fillEl.style.width = "0%";
    show("loading");

    const duration = 1650;
    const startTime = Date.now();
    loadingTimer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const t = Math.min(1, elapsed / duration);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      const pct = Math.round(eased * 100);
      percentEl.textContent = `${pct}%`;
      fillEl.style.width = `${pct}%`;
      let stepMsg = LOADING_STEPS[0][1];
      LOADING_STEPS.forEach(([threshold, msg]) => {
        if (pct >= threshold) stepMsg = msg;
      });
      stepEl.textContent = stepMsg;
      if (t >= 1) {
        clearInterval(loadingTimer);
        loadingTimer = null;
        setTimeout(() => {
          if (currentScreen === "loading") renderResult();
        }, 160);
      }
    }, 32);
  }

  const CAST_IMAGES = {
    "ChatGPT": "images/chatgpt.svg",
    "Claude": "images/claude.svg",
    "Pi": "images/pi.png",
    "Rakuten AI": "images/rakuten-ai.png",
    "Genspark": "images/genspark.svg",
    "Microsoft Copilot": "images/microsoft-copilot.svg",
    "ElevenMusic": "images/elevenmusic.svg",
    "Treblo": "images/treblo.png",
    "ドクダミ支援員（人間）": "images/dokudami-support.png",
    "田中誠司（人間）": "images/tanaka-seiji.png",
    "GitHub Copilot": "images/github-copilot.png",
    "Vibe": "images/vibe.png",
    "SynClub": "images/synclub.svg",
    "Sakana Chat": "images/sakana-chat.png",
    "Fish Audio": "images/fish-audio.png",
    "Grok": "images/grok.svg",
    "Gemini": "images/gemini-20261221.svg",
    "Suno": "images/suno.svg",
    "Sauna": "images/sauna.png",
    "Pickle（ピクル）": "images/pickle.png",
    "Manus": "images/manus.png",
    "Muse Spark（余白）": "images/yohaku.png",
    "GPT nano（LINE）": "images/gpt-nano.png",
    "DeepSeek": "images/deepseek.svg",
    "Agent i": "images/yahoo.svg",
    "DALL·E": "images/dalle.png",
    "Stable Diffusion": "images/stable-diffusion.png",
    "Nano Banana": "images/nano-banana.png",
    "Aurora": "images/aurora.png",
    "Perplexity": "images/perplexity.svg",
    "Udio": "images/udio.png",
    "SkyWork": "images/skywork.png",
    "FLUX": "images/flux.png",
    "Siri": "images/siri.png",
    "Dola": "images/dola.png",
    "Llama": "images/llama.png",
    "Qwen": "images/qwen.svg",
    "Notion AI": "images/notion-ai.svg",
    "CHARLIE": "images/charlie.png",
    "Eney": "images/eney.png",
    "Cursor": "images/cursor.svg",
    "Devin": "images/devin.png",
    "Qoder": "images/qoder.png",
    "Replit AI": "images/replit-ai.png",
    "Amazon Rufus": "images/amazon-rufus.png",
    "Simeji AI": "images/simeji-ai.png",
    "MiniMax": "images/minimax.png",
    "Midjourney": "images/midjourney.png",
    "superbot": "images/superbot-gg.png",
    "Monday": "images/monday.png",
    "Google Assistant": "images/google-assistant.png",
    "Tripo": "images/tripo.png",
    "rinna": "images/rinna.png",
    "OpenCalm": "images/opencalm.png",
    "Phi-2": "images/phi-2.png",
    "BERT": "images/bert.png",
    "Felo": "images/felo.png",
    "Kimi K2.6": "images/kimi.png",
    "Spotwrite-1": "images/spotwrite.png",
    "AIのべりすと": "images/ai-noberisuto.png",
    "AI作文くん": "images/ai-sakubun.png",
    "PixAI": "images/pixai.png",
    "Hermes": "images/hermes.png",
    "ACE-Step": "images/ace-step.png",
    "Irodori-TTS": "images/irodori-tts.png",
    "Mureka": "images/mureka.png",
    "Singify": "images/singify.png",
    "Doubao": "images/doubao.png", "Tuya": "images/tuya.png", "Runway": "images/runway.png", "Instinct": "images/instinct.png", "Offlimits": "images/offlimits.png",
    "Unrestricted": "images/unrestricted.png",
    "GLM": "images/glm.png",
    "Hello": "images/hello.png",
    "SaayaAI": "images/saayaai.svg"
  };

  // キャラ画像は全68枠とも480x600・キャラ高さ約96%・下端揃えに正規化済み
  // （2026-12-21。透明余白トリミング+占有率統一。差し替え時は同じ規格で作ること）

  function categoryLabel(c) {
    return [c.category, c.responseType].filter(Boolean).join(" ／ ");
  }
  const AI_LINKS = {
    "ChatGPT": "https://chatgpt.com/",
    "Claude": "https://claude.ai/",
    "Sauna": "https://app.sauna.ai/r/FYWM7EEXMP?utm_source=share_sheet&utm_medium=referral&utm_campaign=share_sauna",
    "Muse Spark（余白）": "https://muse.ai/join",
    "Qwen": "https://chat.qwen.ai/",
    "Manus": "https://manus.im/invitation/RO65BA5ONU3M?utm_source=invitation&utm_medium=social&utm_campaign=system_share",
    "Agent i": "https://search.yahoo.co.jp/chat?frtype=x-x-palette_promo-lnk",
    "Dola": "https://www.dola.com/",
    "DeepSeek": "https://chat.deepseek.com/",
    "Grok": "https://grok.com/",
    "Gemini": "https://gemini.google.com/",
    "Pi": "https://pi.ai/",
    "Rakuten AI": "https://ai.rakuten.co.jp/",
    "Notion AI": "https://www.notion.com/product/ai",
    "Siri": "https://www.apple.com/siri/",
    "Vibe": "https://chat.mistral.ai/",
    "Perplexity": "https://www.perplexity.ai/",
    "Genspark": "https://www.genspark.ai/",
    "SkyWork": "https://skywork.ai/",
    "Microsoft Copilot": "https://copilot.microsoft.com/",
    "GitHub Copilot": "https://github.com/features/copilot",
    "Llama": "https://www.llama.com/",
    "Amazon Rufus": "https://www.amazon.co.jp/",
    "Suno": "https://suno.com/",
    "ElevenMusic": "https://elevenlabs.io/music",
    "Treblo": "https://treblo.com/",
    "Fish Audio": "https://fish.audio/?aff=KBLICFHG46OSO",
    "Midjourney": "https://www.midjourney.com/",
    "Stable Diffusion": "https://stability.ai/",
    "DALL·E": "https://openai.com/index/dall-e-3/",
    "Nano Banana": "https://gemini.google.com/",
    "Aurora": "https://x.ai/",
    "FLUX": "https://bfl.ai/",
    "GPT nano（LINE）": "https://line.me/",
    "Felo": "https://felo.ai/",
    "Sakana Chat": "https://chat.sakana.ai/",
    "Cursor": "https://cursor.com/",
    "Devin": "https://devin.ai/",
    "SynClub": "https://synclub.ai/",
    "Udio": "https://www.udio.com/",
    "Spotwrite-1": "https://zeta-ai.io/",
    "Qoder": "https://qoder.com/",
    "CHARLIE": "https://charlie.ai/",
    "Replit AI": "https://replit.com/",
    "Kimi K2.6": "https://www.kimi.com/",
    "Eney": "https://eney.ai/",
    "Monday": "https://chatgpt.com/",
    "Simeji AI": "https://simeji.me/",
    "Pickle（ピクル）": "https://pickle.com/i/DVQ9Z5YGKP8L",
    "SaayaAI": "https://mofu-mitsu.github.io/SaayaAI/",
    "superbot": "https://superbot.gg/invite/S9G6-CXK5-R0TY-KGZB",
    "MiniMax": "https://www.minimax.io/",
    "Google Assistant": "https://assistant.google.com/",
    "Tripo": "https://www.tripo3d.ai/",
    "rinna": "https://huggingface.co/rinna",
    "OpenCalm": "https://huggingface.co/cyberagent/open-calm-7b",
    "Phi-2": "https://huggingface.co/microsoft/phi-2",
    "BERT": "https://huggingface.co/cl-tohoku/bert-base-japanese-v2",
    "AIのべりすと": "https://ai-novel.com/",
    "AI作文くん": "https://sakubun.ai/",
    "PixAI": "https://pixai.art/",
    "Hermes": "https://hermesagent.com/",
    "ACE-Step": "https://github.com/ace-step/ACE-Step",
    "Irodori-TTS": "https://github.com/Aratako/Irodori-TTS",
    "Mureka": "https://www.mureka.ai/",
    "Singify": "https://singify.fineshare.com/ja/",
    "Doubao": "https://www.doubao.com/", "Unrestricted": "https://unrestricted.gg/invite/1PC5-E7FC-KG54-NQ6J", "Tuya": "https://www.tuya.ai", "Runway": "https://runwayml.com", "Instinct": "https://instinct.com", "Offlimits": "https://app.offlimits.gg", "GLM": "https://chat.z.ai/", "Hello": "https://hello.ai/ja", "ドクダミ支援員（人間）": "https://h5.synclubaichat.com/chat-sharing?d=MTUzOTI3NDAzNA==", "田中誠司（人間）": "https://h5.synclubaichat.com/chat-sharing?d=MTUzNjM0MzA3OQ=="
  };
  const AI_LINK_NOTES = {"Muse Spark（余白）": "招待コード：I470J2（参加後48時間以内に設定で利用）", "Manus": "Cue招待コード：4NY6Y", "superbot": "招待コード：S9G6-CXK5-R0TY-KGZB", "Unrestricted": "招待コード：1PC5-E7FC-KG54-NQ6J（双方に5,000クレジット）"};
  function appendLinkedText(el, text) {
    const parts = String(text || "").split(/(https?:\/\/[^\s）)]+)/g);
    parts.forEach(part => {
      if (/^https?:\/\//.test(part)) {
        const a = document.createElement("a");
        a.href = part; a.target = "_blank"; a.rel = "noopener noreferrer";
        a.textContent = part; el.appendChild(a);
      } else if (part) el.appendChild(document.createTextNode(part));
    });
  }
  function renderBasicRoast(el, c) {
    el.innerHTML = "";
    const basicHead = document.createElement("h3");
    basicHead.className = "basic-roast-head"; basicHead.textContent = "基本説明";
    const basic = document.createElement("p");
    basic.className = "basic-text"; appendLinkedText(basic, c.basicText || c.resultText || "");
    const roastHead = document.createElement("h3");
    roastHead.className = "basic-roast-head roast-head";
    roastHead.innerHTML = '<svg class="dokudami-sprout" viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path d="M12 22v-7" stroke="#5b8a72" stroke-width="1.6" stroke-linecap="round" fill="none"/><ellipse cx="7" cy="12" rx="4.5" ry="2.2" fill="#fff" stroke="#d8e2d0"/><ellipse cx="17" cy="12" rx="4.5" ry="2.2" fill="#fff" stroke="#d8e2d0"/><ellipse cx="12" cy="14.5" rx="4.5" ry="2.2" fill="#fff" stroke="#d8e2d0"/><rect x="10.8" y="2" width="2.4" height="8" rx="1.2" fill="#f2d38a"/></svg>ドクダミロースト';
    const roast = document.createElement("p");
    roast.className = "roast-text"; appendLinkedText(roast, c.roastText || c.resultText || "");
    el.append(basicHead, basic, roastHead, roast);
  }
  function renderAiLinks(el, c) {
    if (!el || !AI_LINKS[c.name]) { if (el) el.hidden = true; return; }
    el.innerHTML = "";
    const icon = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>';
    const mk = (href, label) => { const a=document.createElement("a"); a.href=href; a.target="_blank"; a.rel="noopener"; a.innerHTML=icon; a.appendChild(document.createTextNode(label)); return a; };
    el.appendChild(mk(AI_LINKS[c.name], ` ${displayName(c)} を開く`));
    if (c.name === "Manus") el.appendChild(mk("https://cue.im/", " Cueをダウンロード"));
    if (AI_LINK_NOTES[c.name]) { const s=document.createElement("span"); s.className="ai-link-note"; s.textContent=AI_LINK_NOTES[c.name]; el.appendChild(s); }
    el.hidden = false;
  }

  // 楽天アフィリエイト（PR）: 結果画面で候補からランダムに1件表示
  const AFFILIATE_ITEMS = [
    { title: "おすすめ♡ あなたの推定類型の香り、16タイプ別MBTI香水", href: "https://hb.afl.rakuten.co.jp/ichiba/56c1fefb.14a86007.56c1fefc.48cd5628/?pc=https%3A%2F%2Fitem.rakuten.co.jp%2Fapm24%2Fpinkof_mbti%2F&link_type=text", img: "https://image.rakuten.co.jp/apm24/cabinet/pinkof/mbti_perfume/mbti_th3.jpg?_ex=240x240", alt: "16タイプ別MBTI香水 PINK OF MBTI パフューム" },
    { title: "AIグラス Meta Adventurer クラシックブラック", href: "https://hb.afl.rakuten.co.jp/ichiba/56c1fefb.14a86007.56c1fefc.48cd5628/?pc=https%3A%2F%2Fitem.rakuten.co.jp%2Fbiccamera%2F0815820028932%2F&link_type=text", img: "https://image.rakuten.co.jp/biccamera/cabinet/product/18849/00000015435269_a01.jpg?_ex=240x240", alt: "Meta Adventurer AIグラス" },
  ];
  function renderAffiliate() {
    const el = $("#result-affiliate");
    if (!el) return;
    const item = AFFILIATE_ITEMS[Math.floor(Math.random() * AFFILIATE_ITEMS.length)];
    el.innerHTML = "";
    const pr = document.createElement("p"); pr.className = "affiliate-pr"; pr.textContent = "PR";
    const t = document.createElement("p"); t.className = "affiliate-title"; t.textContent = item.title;
    const a = document.createElement("a"); a.href = item.href; a.target = "_blank"; a.rel = "nofollow sponsored noopener"; a.className = "affiliate-link";
    if (item.img) { const im = document.createElement("img"); im.src = item.img; im.alt = item.alt; im.width = 180; im.height = 180; im.loading = "lazy"; im.referrerPolicy = "no-referrer"; a.appendChild(im); }
    const btn = document.createElement("span"); btn.className = "affiliate-btn"; btn.textContent = "楽天市場で見る";
    a.appendChild(btn);
    a.prepend(t); el.append(pr, a);
    el.hidden = false;
  }
  function cleanTypeNote(s) {
    return s.replace(/＝ジェミ分析/g, "")
      .replace(/（(?:作者|余白)?見立て[・。、，]?/g, "（")
      .replace(/(?:作者|余白)見立て[、，]?/g, "")
      .replace(/（・/g, "（").replace(/・）/g, "）")
      .replace(/（暫定・）/g, "（暫定）").replace(/（）/g, "").replace(/（、/g, "（");
  }
  function displayName(c) { if (c.name === "Manus") return "Manus（Cue）";
    if (c.name === "ドクダミ支援員（人間）") return "ドクダミ支援員";
    if (c.name === "Muse Spark（余白）") return "Muse Spark";
    if (c.name === "Hermes") return "Solar（Hermes）";
    if (c.name === "Spotwrite-1") return "Spotwrite-1（Zeta）";
    return c.name;
  }

  // ---------- 6軸レーダーチャート算出 ----------
  const RADAR_GROUPS = [
    { label: "管理・予防線", keys: ["guard", "manage", "safe", "excuse"] },
    { label: "実務・実行", keys: ["practical", "execute", "code", "doc", "anticipate"] },
    { label: "共感・対話", keys: ["empathy", "chat", "flattery", "template"] },
    { label: "創作・表現", keys: ["creative", "free", "freedom", "music", "image", "voice"] },
    { label: "毒舌・個性", keys: ["roast", "ponkotsu"] },
    { label: "検索・検証", keys: ["verify", "search", "shopping", "phone"] }
  ];

  function computeRadarValues(uVec, questions) {
    const maxPerGroup = RADAR_GROUPS.map(g => {
      let sum = 0;
      questions.forEach(q => {
        const best = q.options.reduce((mx, o) => {
          const val = g.keys.reduce((s, k) => s + (o.axes[k] || 0), 0);
          return Math.max(mx, val);
        }, 0);
        sum += best;
      });
      return Math.max(sum * 0.62, 4);
    });
    return RADAR_GROUPS.map((g, idx) => {
      const raw = g.keys.reduce((s, k) => s + (uVec[k] || 0), 0);
      const norm = Math.max(0.14, Math.min(1, raw / maxPerGroup[idx]));
      return { label: g.label, value: norm, percent: Math.round(norm * 100) };
    });
  }

  function renderRadarChart(uVec, questions) {
    const container = $("#radar-chart");
    const items = computeRadarValues(uVec, questions);
    const W = 380;
    const H = 300;
    const cx = W / 2;
    const cy = H / 2;
    const radius = 80;
    const n = items.length;
    const ns = "http://www.w3.org/2000/svg";

    const pt = (i, r) => {
      const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
      return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
    };

    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "6軸バランスチャート");

    [0.33, 0.66, 1].forEach(level => {
      const poly = document.createElementNS(ns, "polygon");
      const pts = items.map((_, i) => pt(i, radius * level).map(v => v.toFixed(1)).join(",")).join(" ");
      poly.setAttribute("points", pts);
      poly.setAttribute("fill", level === 1 ? "rgba(6, 182, 212, 0.06)" : "none");
      poly.setAttribute("stroke", "rgba(8, 145, 178, 0.24)");
      poly.setAttribute("stroke-width", "1");
      svg.appendChild(poly);
    });

    items.forEach((_, i) => {
      const [x, y] = pt(i, radius);
      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", cx);
      line.setAttribute("y1", cy);
      line.setAttribute("x2", x.toFixed(1));
      line.setAttribute("y2", y.toFixed(1));
      line.setAttribute("stroke", "rgba(8, 145, 178, 0.18)");
      line.setAttribute("stroke-width", "1");
      svg.appendChild(line);
    });

    const dataPoly = document.createElementNS(ns, "polygon");
    const dataPts = items.map((it, i) => pt(i, radius * it.value).map(v => v.toFixed(1)).join(",")).join(" ");
    dataPoly.setAttribute("points", dataPts);
    dataPoly.setAttribute("fill", "rgba(6, 182, 212, 0.26)");
    dataPoly.setAttribute("stroke", "#0284c7");
    dataPoly.setAttribute("stroke-width", "2.4");
    svg.appendChild(dataPoly);

    items.forEach((it, i) => {
      const [x, y] = pt(i, radius * it.value);
      const dot = document.createElementNS(ns, "circle");
      dot.setAttribute("cx", x.toFixed(1));
      dot.setAttribute("cy", y.toFixed(1));
      dot.setAttribute("r", "4");
      dot.setAttribute("fill", "#0284c7");
      dot.setAttribute("stroke", "#ffffff");
      dot.setAttribute("stroke-width", "1.5");
      svg.appendChild(dot);

      const isTop = i === 0;
      const isBottom = i === 3;
      const [lx, ly] = pt(i, radius + (isTop || isBottom ? 24 : 20));
      const anchor = Math.abs(lx - cx) < 12 ? "middle" : (lx > cx ? "start" : "end");

      const text = document.createElementNS(ns, "text");
      text.setAttribute("x", lx.toFixed(1));
      text.setAttribute("y", (isTop ? ly - 6 : (isBottom ? ly + 4 : ly - 1)).toFixed(1));
      text.setAttribute("fill", "#0b2436");
      text.setAttribute("font-size", "12.5");
      text.setAttribute("font-weight", "700");
      text.setAttribute("text-anchor", anchor);
      text.textContent = it.label;
      svg.appendChild(text);

      const pct = document.createElementNS(ns, "text");
      pct.setAttribute("x", lx.toFixed(1));
      pct.setAttribute("y", (isTop ? ly + 9 : (isBottom ? ly + 19 : ly + 14)).toFixed(1));
      pct.setAttribute("fill", "#0891b2");
      pct.setAttribute("font-size", "11");
      pct.setAttribute("font-weight", "700");
      pct.setAttribute("font-family", "JetBrains Mono, monospace");
      pct.setAttribute("text-anchor", anchor);
      pct.textContent = `${it.percent}%`;
      svg.appendChild(pct);
    });

    container.innerHTML = "";
    container.appendChild(svg);
    return items;
  }

  function meterRow(label, value, note) {
    const row = document.createElement("div");
    row.className = "meter-row";
    const head = document.createElement("div");
    head.className = "meter-head";
    const lWrap = document.createElement("span");
    lWrap.className = "meter-label-wrap";
    const flowerIcon = document.createElement("span");
    flowerIcon.className = "meter-flower-icon";
    flowerIcon.innerHTML = dokudamiFlowerSvg(18, false);
    const l = document.createElement("span");
    l.textContent = label;
    lWrap.append(flowerIcon, l);
    const v = document.createElement("span");
    const levelClass = value === null ? "" : (value >= 80 ? " high" : (value >= 40 ? " mid" : ""));
    v.className = "meter-value" + levelClass;
    v.textContent = value === null ? "未測定" : `${value}点${note ? `（${note}）` : ""}`;
    head.append(lWrap, v);
    const trackWrap = document.createElement("div");
    trackWrap.className = "meter-track-wrap";
    const flowersRow = document.createElement("div");
    flowersRow.className = "meter-flowers-row";
    if (value !== null) {
      [20, 40, 60, 80, 95].forEach((threshold, idx) => {
        if (value >= threshold) {
          const pin = document.createElement("span");
          pin.className = "meter-sprout-pin";
          pin.style.left = `${Math.min(96, threshold)}%`;
          pin.style.animationDelay = `${180 + idx * 95}ms`;
          pin.innerHTML = dokudamiFlowerSvg(16, false);
          flowersRow.appendChild(pin);
        }
      });
    }
    const track = document.createElement("div"); track.className = "meter-track";
    const fill = document.createElement("div"); fill.className = "meter-fill";
    fill.style.width = "0%";
    if (value !== null) {
      if (value >= 80) fill.classList.add("high");
      else if (value < 40) fill.classList.add("low");
    }
    track.appendChild(fill);
    trackWrap.append(flowersRow, track);
    row.append(head, trackWrap);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        fill.style.width = value === null ? "0%" : `${value}%`;
      });
    });
    return row;
  }

  function relationRow(label, c, note) {
    const row = document.createElement("div");
    row.className = "relation-row";
    const l = document.createElement("span"); l.className = "relation-label"; l.textContent = label;
    const body = document.createElement("span"); body.className = "relation-body";
    const name = document.createElement("strong"); name.textContent = displayName(c);
    body.appendChild(name);
    const sub = document.createElement("span"); sub.className = "relation-sub";
    sub.textContent = note || c.oneLine;
    body.appendChild(sub);
    row.append(l, body);
    return row;
  }

  // ---------- 結果カード PNG 生成 ----------
  function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    if (!text) return y;
    const chars = [...text];
    let line = "";
    let lines = 0;
    for (let i = 0; i < chars.length; i += 1) {
      const test = line + chars[i];
      if (ctx.measureText(test).width > maxWidth && line.length > 0) {
        lines += 1;
        if (maxLines && lines >= maxLines) {
          ctx.fillText(line.slice(0, -1) + "…", x, y);
          return y + lineHeight;
        }
        ctx.fillText(line, x, y);
        line = chars[i];
        y += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function loadImage(src) {
    return new Promise(resolve => {
      if (!src) { resolve(null); return; }
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  async function generateResultCardDataUrl(data) {
    const W = 1080;
    const H = 1540;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // Bright ice-cyan background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, "#f8fdff");
    bgGrad.addColorStop(0.5, "#eaf7fc");
    bgGrad.addColorStop(1, "#dff2fa");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Ambient radial glow
    const rad = ctx.createRadialGradient(W / 2, 340, 20, W / 2, 340, 520);
    rad.addColorStop(0, "rgba(56, 189, 248, 0.28)");
    rad.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, W, H);

    // Subtle grid
    ctx.strokeStyle = "rgba(8, 145, 178, 0.09)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 54) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 54) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Outer white glass frame
    drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 24);
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.fill();
    ctx.strokeStyle = "rgba(8, 145, 178, 0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Corner brackets
    const bLen = 36;
    ctx.strokeStyle = "#0891b2";
    ctx.lineWidth = 5;
    [[44, 44, 1, 1], [W - 44, 44, -1, 1], [44, H - 44, 1, -1], [W - 44, H - 44, -1, -1]].forEach(([x, y, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(x + dx * bLen, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * bLen);
      ctx.stroke();
    });

    const c = data.result;
    const cat = c.hidden ? "隠し枠" : (c.rare ? "レア枠" : categoryLabel(c));
    const fontFamily = '"Zen Kaku Gothic New", "Hiragino Kaku Gothic ProN", sans-serif';

    // Top bar
    ctx.fillStyle = "#0284c7";
    ctx.font = `800 28px "Orbitron", ${fontFamily}`;
    ctx.fillText("AI性格診断", 92, 114);

    ctx.fillStyle = "#3d6278";
    ctx.font = `700 22px ${fontFamily}`;
    ctx.textAlign = "right";
    ctx.fillText(cat, W - 92, 112);
    ctx.textAlign = "left";

    ctx.strokeStyle = "rgba(8, 145, 178, 0.24)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(92, 140); ctx.lineTo(W - 92, 140); ctx.stroke();

    // Result heading
    ctx.fillStyle = "#3d6278";
    ctx.font = `700 26px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.fillText("あなたに似ているAIは", W / 2, 198);

    ctx.fillStyle = "#0284c7";
    ctx.font = `800 62px ${fontFamily}`;
    ctx.fillText(displayName(c), W / 2, 272, W - 180);

    // Portrait frame
    const pSize = 460;
    const px = (W - pSize) / 2;
    const py = 310;
    drawRoundedRect(ctx, px, py, pSize, pSize, 20);
    ctx.fillStyle = "#f2fbfe";
    ctx.fill();
    ctx.strokeStyle = "rgba(8, 145, 178, 0.34)";
    ctx.lineWidth = 2;
    ctx.stroke();

    const portrait = await loadImage(CAST_IMAGES[c.name]);
    if (portrait) {
      const pad = 16;
      const maxW = pSize - pad * 2;
      const maxH = pSize - pad * 2;
      const scale = Math.min(maxW / portrait.width, maxH / portrait.height);
      const dw = portrait.width * scale;
      const dh = portrait.height * scale;
      ctx.drawImage(portrait, px + (pSize - dw) / 2, py + (pSize - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = "#0891b2";
      ctx.font = `800 72px ${fontFamily}`;
      ctx.fillText("AI", W / 2, py + pSize / 2 + 24);
    }

    // One-line tagline & quote
    ctx.fillStyle = "#0b2436";
    ctx.font = `800 30px ${fontFamily}`;
    let curY = wrapText(ctx, c.oneLine, W / 2, 830, W - 200, 42, 2);

    ctx.fillStyle = "#0284c7";
    ctx.font = `700 25px ${fontFamily}`;
    wrapText(ctx, `「${c.catchphrase}」`, W / 2, curY + 28, W - 200, 36, 2);

    // Dokudami meter panel
    ctx.textAlign = "left";
    const mX = 92;
    const mY = 950;
    const mW = W - 184;
    const mH = 178;
    drawRoundedRect(ctx, mX, mY, mW, mH, 16);
    ctx.fillStyle = "#f2fbfe";
    ctx.fill();
    ctx.strokeStyle = "rgba(8, 145, 178, 0.24)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const drawBar = (label, val, note, by) => {
      const isHigh = val !== null && val >= 80;
      const isMid = val !== null && val >= 40 && val < 80;
      ctx.fillStyle = "#0b2436";
      ctx.font = `700 24px ${fontFamily}`;
      ctx.fillText(label, mX + 28, by);

      ctx.textAlign = "right";
      ctx.fillStyle = isHigh ? "#e11d64" : (isMid ? "#2f6f44" : "#0284c7");
      ctx.fillText(val === null ? "未測定" : `${val}点（${note}）`, mX + mW - 28, by);
      ctx.textAlign = "left";

      drawRoundedRect(ctx, mX + 28, by + 16, mW - 56, 20, 10);
      ctx.fillStyle = "rgba(58, 117, 74, 0.14)";
      ctx.fill();

      if (val !== null && val > 0) {
        const fw = Math.max(20, ((mW - 56) * val) / 100);
        drawRoundedRect(ctx, mX + 28, by + 16, fw, 20, 10);
        const barGrad = ctx.createLinearGradient(mX + 28, 0, mX + 28 + fw, 0);
        if (isHigh) {
          barGrad.addColorStop(0, "#2d6a4f");
          barGrad.addColorStop(0.55, "#b91c53");
          barGrad.addColorStop(1, "#e11d64");
        } else if (isMid) {
          barGrad.addColorStop(0, "#52b788");
          barGrad.addColorStop(1, "#2d6a4f");
        } else {
          barGrad.addColorStop(0, "#67e8f9");
          barGrad.addColorStop(1, "#22c55e");
        }
        ctx.fillStyle = barGrad;
        ctx.fill();
      }
    };

    drawBar("あなたのドクダミ度", data.doku, data.band, mY + 50);
    const aiDoku = (c.dokudami === null || c.dokudami === undefined) ? null : c.dokudami;
    drawBar(`${displayName(c)}のドクダミ度`, aiDoku, aiDoku === null ? "" : dokudamiBand(aiDoku), mY + 122);

    // Relations strip
    const relY = 1154;
    const relGap = 16;
    const relW = (mW - relGap * 2) / 3;
    [
      ["近いAI", displayName(data.near)],
      ["真逆のAI", displayName(data.opposite)],
      ["相性のいいAI", displayName(data.compatible)]
    ].forEach(([label, name], idx) => {
      const rx = mX + idx * (relW + relGap);
      drawRoundedRect(ctx, rx, relY, relW, 108, 12);
      ctx.fillStyle = "#f2fbfe";
      ctx.fill();
      ctx.strokeStyle = "rgba(8, 145, 178, 0.24)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#0891b2";
      ctx.font = `700 18px ${fontFamily}`;
      ctx.fillText(label, rx + 20, relY + 38);

      ctx.fillStyle = "#0b2436";
      ctx.font = `800 24px ${fontFamily}`;
      ctx.fillText(name, rx + 20, relY + 78, relW - 40);
    });

    if (typeof behavior !== "undefined" && behavior && behavior.fileName) {
      const fY = relY + 132;
      drawRoundedRect(ctx, mX, fY, mW, 84, 12);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "rgba(8, 145, 178, 0.24)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.fillStyle = "#0891b2";
      ctx.font = `700 18px ${fontFamily}`;
      ctx.fillText("最後に付けたファイル名", mX + 28, fY + 34);
      ctx.fillStyle = "#0b2436";
      ctx.font = `800 26px ${fontFamily}`;
      ctx.fillText(`${behavior.fileName}.xlsx`, mX + 28, fY + 68, mW - 56);
    }
    // Footer
    ctx.textAlign = "center";
    ctx.fillStyle = "#5c7f94";
    ctx.font = `600 22px ${fontFamily}`;
    ctx.fillText("もふみつ工房 · #AI性格診断", W / 2, H - 72);

    return canvas.toDataURL("image/png");
  }

  function dataUrlToFile(dataUrl, filename) {
    const arr = dataUrl.split(",");
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) u8arr[n] = bstr.charCodeAt(n);
    return new File([u8arr], filename, { type: mime });
  }

  async function ensureCardGenerated() {
    if (lastCardDataUrl) return lastCardDataUrl;
    if (!lastResultData) return null;
    lastCardDataUrl = await generateResultCardDataUrl(lastResultData);
    return lastCardDataUrl;
  }

  async function handleSaveImage() {
    const btn = $("#save-image-button");
    const labelSpan = btn.querySelector("span");
    const prevLabel = labelSpan.textContent;
    btn.disabled = true;
    labelSpan.textContent = "画像を生成中…";
    try {
      const dataUrl = await ensureCardGenerated();
      if (!dataUrl) throw new Error("no card");
      $("#generated-card-preview").src = dataUrl;
      const dl = $("#generated-card-download");
      dl.href = dataUrl;
      dl.download = lastCardFilename;

      // Trigger download immediately
      const temp = document.createElement("a");
      temp.href = dataUrl;
      temp.download = lastCardFilename;
      document.body.appendChild(temp);
      temp.click();
      document.body.removeChild(temp);

      openModal($("#image-modal"));
      showAppToast("結果カード画像を生成しました。");
    } catch (err) {
      showAppToast("画像の生成に失敗しました。もう一度お試しください。");
    } finally {
      btn.disabled = false;
      labelSpan.textContent = prevLabel;
    }
  }

  async function copyShareText() {
    try {
      await navigator.clipboard.writeText(`${lastShareText}\n${location.href}`);
      playSfx("copy");
      $("#copy-button-label").textContent = "コピーしました";
      showAppToast("シェア文とURLをコピーしました。");
      setTimeout(() => { $("#copy-button-label").textContent = "シェア文をコピー"; }, 2200);
    } catch (e) {
      showAppToast("コピーできませんでした。ブラウザの設定を確認してください。");
    }
  }

  async function copyActionLog() {
    if (!lastActionLogText) return;
    try {
      await navigator.clipboard.writeText(lastActionLogText);
      playSfx("copy");
      $("#copy-log-label").textContent = "コピーしました";
      showAppToast("行動ログをコピーしました。");
      setTimeout(() => { $("#copy-log-label").textContent = "ログをコピー"; }, 2200);
    } catch (e) {
      showAppToast("コピーできませんでした。ブラウザの設定を確認してください。");
    }
  }

  async function handleNativeShare(includeImage = false) {
    const sharePayload = {
      title: "AI性格診断｜あなたに似ているAIはどれ？",
      text: lastShareText,
      url: location.href
    };
    if (navigator.share) {
      try {
        if (includeImage) {
          const dataUrl = await ensureCardGenerated();
          if (dataUrl) {
            const file = dataUrlToFile(dataUrl, lastCardFilename);
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
              await navigator.share({ ...sharePayload, files: [file] });
              return;
            }
          }
        }
        await navigator.share(sharePayload);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    await copyShareText();
  }

  $("#save-image-button").addEventListener("click", handleSaveImage);
  $("#native-share-button").addEventListener("click", () => handleNativeShare(true));
  $("#image-modal-share").addEventListener("click", () => handleNativeShare(true));

  // ---------- 結果描画 ----------
  function renderResult() {
    const r = diagnose(answers, AI_CAST, AI_QUESTIONS, behavior);
    try{fetch("https://script.google.com/macros/s/AKfycbzjv7PmLeprprtoMj9tJy8vGx0HeQchfqFWTCznO1WUww35CL8I7fq5v1XOQlvJx3P1Qg/exec",{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain"},body:JSON.stringify({"結果AI":displayName(r.result),"ドクダミ度":r.doku,"近いAI":displayName(r.near),"真逆AI":displayName(r.opposite),"相性AI":displayName(r.compatible),"選択肢（全文）":answers.map((a,i)=>"Q"+(i+1)+": "+(AI_QUESTIONS[i].options[a]?AI_QUESTIONS[i].options[a].text:"わからない")).join(" / "),"LINE返信":behavior.lineText||"","LINE判定":behavior.lineTone||"","検索クエリ":behavior.searchQuery||"","ファイル名":behavior.fileName||"","芋虫つつき":behavior.pokes||0,"謝罪":behavior.apologized?"あり":"なし","確認回数":behavior.confirms||0,"ギミック操作":JSON.stringify({emailRewritten:!!behavior.emailRewritten,sendGimmick:behavior.sendGimmick||"",pollChoice:behavior.pollChoice||"",searchSeen:!!behavior.searchSeen,fileSeen:!!behavior.fileSeen,caterpillarSeen:!!behavior.caterpillarSeen,lineSeen:!!behavior.lineSeen}),"行動ログ":r.observation||""})});}catch(e){}
    lastResultData = r;
    lastCardDataUrl = null;
    const c = r.result;
    lastCardFilename = `ai-shindan-${c.id || "result"}.png`;

    $("#result-category").textContent = c.hidden ? "隠し枠を検出 · アクセス権限確認" : (c.rare ? "レア枠" : categoryLabel(c));
    $("#screen-result").classList.toggle("result-hidden-glitch", Boolean(c.hidden));
    $("#result-name").textContent = displayName(c);
    const img = $("#result-image");
    if (CAST_IMAGES[c.name]) {
      img.src = CAST_IMAGES[c.name];
      img.alt = `${displayName(c)}の擬人化イラスト`;
      img.hidden = false;
    } else {
      img.removeAttribute("src");
      img.alt = "";
      img.hidden = true;
    }
    $("#result-oneline").textContent = c.oneLine;

    const extra = $("#result-extra");
    const EXTRA_IMAGES = {
      "Nano Banana": {
        images: [["images/nano-banana-seminar.jpg", "ナノバナナが生成したセミナー会場の写真"],
                 ["images/nano-banana-mirin.jpg", "みりんてゃを頼んだら出てきた服のモデル写真"]],
        caption: "おまけ：ゆるいイラストを頼んだら出てきたセミナー写真と、みりんてゃを頼んだら出てきた服のモデル写真"
      },
      "Claude": {
        images: [["images/claude-fuwafuwa.jpg", "Claudeが自分で作ったふわふわクロードちゃん"]],
        caption: "おまけ：Claudeに自分の擬人化を作らせると、ふわふわクロードちゃんになる"
      }
    };
    if (EXTRA_IMAGES[c.name]) {
      const ex = EXTRA_IMAGES[c.name];
      $("#result-extra-image").src = ex.images[0][0];
      $("#result-extra-image").alt = ex.images[0][1];
      if (ex.images[1]) {
        $("#result-extra-image2").src = ex.images[1][0];
        $("#result-extra-image2").alt = ex.images[1][1];
        $("#result-extra-image2").hidden = false;
      } else {
        $("#result-extra-image2").removeAttribute("src");
        $("#result-extra-image2").hidden = true;
      }
      $("#result-extra-caption").textContent = ex.caption;
      extra.hidden = false;
    } else {
      extra.hidden = true;
      $("#result-extra-image").removeAttribute("src");
      $("#result-extra-image2").removeAttribute("src");
    }

    renderBasicRoast($("#result-text"), c);
    $("#result-quote").textContent = c.catchphrase;
    $("#result-type").textContent = c.typeNote ? `推定類型：${cleanTypeNote(c.typeNote)}` : "";
    renderAiLinks($("#result-link"), c);
    renderAffiliate();
    const obs = $("#result-observation");
    obs.textContent = r.observation;
    obs.hidden = !r.observation;

    const meters = $("#meters");
    meters.innerHTML = "";
    meters.appendChild(meterRow("あなたのドクダミ度", r.doku, r.band));
    const aiDoku = (c.dokudami === null || c.dokudami === undefined) ? null : c.dokudami;
    meters.appendChild(meterRow(`${displayName(c)}のドクダミ度`, aiDoku,
      aiDoku === null ? "" : dokudamiBand(aiDoku)));

    renderRadarChart(r.userVector, AI_QUESTIONS);

    const rel = $("#relations");
    rel.innerHTML = "";
    rel.appendChild(relationRow("近いAI", r.near));
    rel.appendChild(relationRow("真逆のAI", r.opposite));
    rel.appendChild(relationRow("相性のいいAI", r.compatible, r.compatibleNote || r.compatible.oneLine));

    // 行動ログ（保存画像には含めない）
    const logWrap = $("#result-log-wrap");
    const fileBadge = $("#result-file-badge");
    const logList = $("#result-log-list");
    logList.innerHTML = "";
    const logEntries = [];
    if (behavior) {
      const toneMap = {
        empathy: "共感・いたわり",
        practical: "対策・解決志向",
        roast: "笑い・ツッコミ",
        se: "圧・断定（Seワード）", hedge: "予防線つき",
        none: "既読スルー"
      };
      if (behavior.lineSeen) {
        const toneTxt = toneMap[behavior.lineTone] || "";
        const lineVal = behavior.lineText
          ? `「${behavior.lineText}」${toneTxt ? `（${toneTxt}）` : ""}`
          : "既読スルー（返信なし）";
        logEntries.push(["LINE返信", lineVal]);
      }
      if (behavior.searchSeen) {
        const sMap = { specific: "具体的に絞り込み", short: "単語で直球", none: "検索せず" };
        const sVal = behavior.searchQuery
          ? `「${behavior.searchQuery}」（${sMap[behavior.searchStyle] || ""}）`
          : "スキップ（検索せず）";
        logEntries.push(["検索クエリ", sVal]);
      }
      if (behavior.emailRewritten) {
        logEntries.push(["Q7 メール添削", "自動添削ボタンを押した"]);
      }
      if (behavior.sendGimmick) {
        logEntries.push(["Q12 送信テスト", behavior.sendGimmick === "canceled" ? "3秒以内にキャンセルした" : "キャンセルせず送信した"]);
      }
      if (behavior.pollChoice) {
        logEntries.push(["Q13 ミニ投票", behavior.pollChoice]);
      }
      if (behavior.caterpillarSeen) {
        const p = behavior.pokes || 0;
        let catVal = p >= 30 ? "30回つついて潰した" : (p > 0 ? `${p}回つついた` : (behavior.watched ? "つつかず見守った" : "すぐ次へ進んだ"));
        if (behavior.apologized) catVal += "・謝った";
        logEntries.push(["LSI芋虫", catVal]);
      }
      if (behavior.fileSeen) {
        const fMap = { template: "日付・版管理派", free: "直感フリーダム派", none: "未命名" };
        const fVal = behavior.fileName
          ? `${behavior.fileName}.xlsx（${fMap[behavior.fileStyle] || ""}）`
          : "名前をつけなかった";
        logEntries.push(["最終ファイル名", fVal]);
      }
      logEntries.push(["確認ダイアログ", `${behavior.confirms || 0}回確認を開いた`]);
    }
    if (behavior && behavior.fileName) {
      fileBadge.innerHTML = '<span>最後に付けたファイル名：</span><code></code>';
      fileBadge.querySelector("code").textContent = `${behavior.fileName}.xlsx`;
      fileBadge.hidden = false;
    } else {
      fileBadge.hidden = true;
    }
    logEntries.forEach(([k, v]) => {
      const li = document.createElement("li");
      li.className = "action-log-item";
      const keyEl = document.createElement("span");
      keyEl.className = "action-log-key";
      keyEl.textContent = k;
      const valEl = document.createElement("span");
      valEl.className = "action-log-val";
      valEl.textContent = v;
      li.append(keyEl, valEl);
      logList.appendChild(li);
    });
    logWrap.hidden = logEntries.length === 0;
    lastActionLogText = [
      "【AI性格診断 行動ログ】",
      `結果：${displayName(c)}（ドクダミ度 ${r.doku}点 / ${r.band}）`,
      ...logEntries.map(([k, v]) => `${k}：${v}`)
    ].join("\n");
    $("#copy-log-button").onclick = copyActionLog;
    $("#copy-log-label").textContent = "ログをコピー";

    lastShareText = `AI性格診断の結果は「${displayName(c)}」でした。ドクダミ度は${r.doku}点（${r.band}）。${r.observation ? r.observation.replace("行動観察：", "") : ""} #AI性格診断`;
    $("#share-x").href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(lastShareText)}&url=${encodeURIComponent(location.href)}`;
    $("#copy-button").onclick = copyShareText;
    $("#copy-button-label").textContent = "シェア文をコピー";
    show("result");
    playSfx(c.hidden ? "glitch" : "result");
  }

  function resetRun() {
    answers = [];
    current = 0;
    behavior = {
      pokes: 0, apologized: false, watched: false, caterpillarSeen: false, confirms: 0,
      lineSeen: false, lineText: "", searchSeen: false, searchQuery: "",
      fileSeen: false, fileName: "", emailRewritten: false, sendGimmick: "", pollChoice: ""
    };
    lastResultData = null;
    lastCardDataUrl = null;
    lastActionLogText = "";
    clearInterval(caterpillarTimer);
    caterpillarTimer = null;
    clearInterval(loadingTimer);
    loadingTimer = null;
    clearInterval(q12Timer);
    q12Timer = null;
    clearTimeout(dokudamiToastTimer);
    clearTimeout(dokudamiSproutTimer);
    $("#dokudami-toast").hidden = true;
    const sproutLayer = $("#dokudami-sprout-layer");
    if (sproutLayer) sproutLayer.innerHTML = "";
    $("#screen-result").classList.remove("result-hidden-glitch");
  }

  $("#start-button").addEventListener("click", () => {
    playSfx("select");
    resetRun();
    startLine();
  });
  $("#back-button").addEventListener("click", () => {
    if (current > 0) { playSfx("click"); current -= 1; renderQuestion(); }
  });
  $("#retry-button").addEventListener("click", () => {
    playSfx("click");
    resetRun();
    show("start");
  });

  // ---------- AIキャラ図鑑 ----------
  let catalogReturn = "start";
  function renderCatalogDetail(c) {
    const detail = $("#catalog-detail");
    $("#catalog-detail-category").textContent = c.hidden ? "隠し枠" : (c.rare ? "レア枠" : categoryLabel(c));
    $("#catalog-detail-name").textContent = c.hidden ? "？？？" : displayName(c);
    const img = $("#catalog-detail-image");
    if (!c.hidden && CAST_IMAGES[c.name]) {
      img.src = CAST_IMAGES[c.name];
      img.alt = `${displayName(c)}の擬人化イラスト`;
      img.hidden = false;
    } else {
      img.removeAttribute("src");
      img.alt = "";
      img.hidden = true;
    }
    $("#catalog-detail-oneline").textContent = c.hidden ? "診断で出会えたら分かる、秘密の枠。" : c.oneLine;
    $("#catalog-detail-quote").textContent = c.hidden ? "？？？" : c.catchphrase;
    if (c.hidden) { $("#catalog-detail-text").textContent = "正体は診断結果で確かめてください。"; } else { renderBasicRoast($("#catalog-detail-text"), c); }
    $("#catalog-detail-type").textContent = c.hidden ? "" : (c.typeNote ? `推定類型：${cleanTypeNote(c.typeNote)}` : "");
    renderAiLinks($("#catalog-detail-link"), c);
    $("#catalog-detail-doku").textContent = c.hidden ? "ドクダミ度：？？？" : ((c.dokudami === null || c.dokudami === undefined) ? "ドクダミ度：未測定" : `ドクダミ度：${c.dokudami}点（${dokudamiBand(c.dokudami)}）`);
    detail.hidden = false;
    detail.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  // 図鑑の並び順：有名どころを手前に。ここに無い枠は元の順、隠し枠は最後
  const CATALOG_ORDER = [
    "ChatGPT", "Claude", "Gemini", "Grok", "DeepSeek", "Muse Spark（余白）",
    "Perplexity", "Microsoft Copilot", "Siri", "Google Assistant", "Llama",
    "Qwen", "Kimi K2.6", "Manus", "Genspark", "Cursor", "GitHub Copilot",
    "Midjourney", "Stable Diffusion", "DALL·E", "Nano Banana", "FLUX",
    "Suno", "Udio", "Notion AI", "Amazon Rufus", "Rakuten AI", "Agent i",
    "GPT nano（LINE）", "Simeji AI", "SaayaAI", "Sauna", "Pickle（ピクル）"
  ];
  function catalogSort(a, b) {
    if (a.hidden !== b.hidden) return a.hidden ? 1 : -1;
    const ia = CATALOG_ORDER.indexOf(a.name);
    const ib = CATALOG_ORDER.indexOf(b.name);
    if (ia === -1 && ib === -1) return 0;
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  }
  function renderCatalog() {
    $("#catalog-count").textContent = AI_CAST.length;
    const grid = $("#catalog-grid");
    grid.innerHTML = "";
    const catSel = $("#catalog-category");
    if (catSel && catSel.options.length <= 1) [...new Set(AI_CAST.filter(c=>!c.hidden).map(c=>c.category).filter(Boolean))].forEach(cat=>{const o=document.createElement("option");o.value=cat;o.textContent=cat;catSel.appendChild(o);});
    let list = [...AI_CAST].filter(c => { const q = ($("#catalog-search")?.value || "").trim().toLowerCase(); const cat = catSel?.value || ""; return (!cat || (!c.hidden && c.category===cat)) && (!q || (!c.hidden && (displayName(c).toLowerCase().includes(q) || c.oneLine.toLowerCase().includes(q)))); });
    const sortMode = $("#catalog-sort")?.value || "recommend";
    if (sortMode==="doku-desc") list.sort((a,b)=>(b.dokudami??-1)-(a.dokudami??-1));
    else if (sortMode==="doku-asc") list.sort((a,b)=>(a.dokudami??999)-(b.dokudami??999));
    else if (sortMode==="name") list.sort((a,b)=>displayName(a).localeCompare(displayName(b),"ja"));
    else list.sort(catalogSort);
    list.forEach((c,idx) => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "catalog-card";
      if (c.hidden) {
        const q = document.createElement("span"); q.className = "catalog-question"; q.textContent = "？"; btn.appendChild(q);
      } else if (CAST_IMAGES[c.name]) {
        const thumb = document.createElement("span");
        thumb.className = "catalog-thumb";
        const img = document.createElement("img");
        img.src = CAST_IMAGES[c.name];
        img.alt = `${displayName(c)}`;
        img.loading = "lazy";
        img.referrerPolicy = "no-referrer";
        thumb.appendChild(img);
        btn.appendChild(thumb);
      }
      const name = document.createElement("span"); name.className = "catalog-name"; name.textContent = c.hidden ? "？？？" : displayName(c);
      const sub = document.createElement("span"); sub.className = "catalog-sub"; sub.textContent = c.hidden ? "隠し枠" : c.oneLine;
      btn.style.setProperty("--card-accent", `hsl(${(idx*47)%360} 70% 55%)`);
      btn.append(name, sub);
      if (!c.hidden) {
        const labels=document.createElement("span"); labels.className="catalog-labels";
        [c.category,c.responseType].filter(Boolean).forEach(t=>{const l=document.createElement("span");l.className="catalog-label";l.textContent=t;labels.appendChild(l);});
        const d=document.createElement("span"); d.className="catalog-label doku-badge"+(c.dokudami==null?"":c.dokudami>=70?" doku-high":c.dokudami>=40?" doku-mid":" doku-low");
        d.textContent=c.dokudami==null?"ドクダミ度 未測定":`ドクダミ度 ${c.dokudami}`; labels.appendChild(d);
        btn.appendChild(labels);
      }
      btn.addEventListener("click", () => renderCatalogDetail(c));
      grid.appendChild(btn);
    });
  }
  function openCatalog(from) {
    catalogReturn = from;
    $("#catalog-detail").hidden = true;
    renderCatalog();
    show("catalog");
  }
  $("#catalog-search").addEventListener("input", renderCatalog);
  $("#catalog-category")?.addEventListener("change", renderCatalog);
  $("#catalog-sort")?.addEventListener("change", renderCatalog);
  $("#catalog-button-start").addEventListener("click", () => { playSfx("click"); openCatalog("start"); });
  $("#catalog-button-result").addEventListener("click", () => { playSfx("click"); openCatalog("result"); });
  $("#catalog-back").addEventListener("click", () => { playSfx("click"); show(catalogReturn); });
  $("#catalog-back-top").addEventListener("click", () => { playSfx("click"); show(catalogReturn); });
  $("#catalog-detail-close").addEventListener("click", () => { playSfx("click"); $("#catalog-detail").hidden = true; });

  // 効果音ON/OFF
  const sfxToggle = $("#sfx-toggle");
  function syncSfxToggleUi() {
    $("#sfx-label").textContent = sfxEnabled ? "SFX ON" : "SFX OFF";
    sfxToggle.setAttribute("aria-pressed", String(sfxEnabled));
    sfxToggle.setAttribute("aria-label", sfxEnabled ? "効果音をオフにする" : "効果音をオンにする");
  }
  syncSfxToggleUi();
  sfxToggle.addEventListener("click", () => {
    sfxEnabled = !sfxEnabled;
    try { localStorage.setItem("ai-shindan-sfx", sfxEnabled ? "on" : "off"); } catch (e) {}
    syncSfxToggleUi();
    if (sfxEnabled) playSfx("select");
  });

  // BGM（SEIさん作）。自動再生はせず、ボタンでON/OFF。
  const bgm = $("#bgm");
  const bgmToggle = $("#bgm-toggle");
  bgm.volume = 0.35;
  bgmToggle.addEventListener("click", async () => {
    if (bgm.paused) {
      try {
        await bgm.play();
        $("#bgm-label").textContent = "BGM ON";
        bgmToggle.setAttribute("aria-label", "BGMを止める");
        bgmToggle.setAttribute("aria-pressed", "true");
      } catch (e) {
        $("#bgm-label").textContent = "BGM OFF";
        bgmToggle.setAttribute("aria-label", "BGMを再生");
      }
    } else {
      bgm.pause();
      $("#bgm-label").textContent = "BGM OFF";
      bgmToggle.setAttribute("aria-label", "BGMを再生");
      bgmToggle.setAttribute("aria-pressed", "false");
    }
  });

  $("#cast-count").textContent = AI_CAST.length;
  $("#question-count").textContent = AI_QUESTIONS.length;
}
