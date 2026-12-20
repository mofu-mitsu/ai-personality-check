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
  const max = answers.reduce((s, ai, qi) => s + (questions[qi].options[ai] ? Math.max(...questions[qi].options.map(o => o.doku)) : 0), 0) || 1;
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
function centeredUser(u, questions) {
  let mean = _meanCache.get(questions);
  if (!mean) {
    mean = {};
    questions.forEach(q => {
      const per = {};
      q.options.forEach(o => Object.entries(o.axes).forEach(([a, v]) => { per[a] = (per[a] || 0) + v; }));
      Object.entries(per).forEach(([a, v]) => { mean[a] = (mean[a] || 0) + v / q.options.length; });
    });
    _meanCache.set(questions, mean);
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
  if (pokes >= 30) { axes.free = 2; axes.roast = 1; }
  else if (pokes >= 15) { axes.free = 1.5; axes.roast = 1.5; }
  else if (pokes >= 5) { axes.free = 1; axes.roast = 1; }
  else if (pokes >= 1) { axes.free = 0.5; axes.roast = 0.5; }
  else if (behavior.watched) { axes.safe = 1.5; axes.guard = 1; }
  if (behavior.apologized) axes.empathy = (axes.empathy || 0) + 1;
  if (behavior.lineTone === "empathy") axes.empathy = (axes.empathy || 0) + 2;
  if (behavior.lineTone === "practical") { axes.practical = (axes.practical || 0) + 2; axes.execute = (axes.execute || 0) + 1; }
  if (behavior.lineTone === "roast") { axes.roast = (axes.roast || 0) + 2; axes.free = (axes.free || 0) + 1; }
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
    dokuBonus = [0, 2, 4, 5][confirms]; // 最大でも質問1問分程度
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
  else if (behavior.lineTone === "hedge") parts.push("落ち込んだ友達に予防線つきで返した");
  else if (behavior.lineTone === "none") parts.push("友達のLINEに返さなかった");
  if (behavior.searchStyle === "specific") parts.push("検索クエリを具体的に絞った");
  if (behavior.fileStyle === "template") parts.push("ファイル名に日付や版を入れた");
  if ((behavior.confirms || 0) > 0) parts.push(`確認ダイアログを${behavior.confirms}回開いた`);
  return parts.length ? `行動観察：${parts.join("。")}。` : "";
}

function diagnose(answers, cast, questions, behavior) {
  const w = axisWeights(questions);
  const u = userVector(answers, questions);
  const b = behaviorAxes(behavior);
  Object.entries(b.axes).forEach(([a, v]) => { u[a] = (u[a] || 0) + v; });
  const uc = centeredUser(u, questions);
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

  if (doku >= 85 && (manage >= 6 || guard >= 7)) {
    hiddenHit = byName("ドクダミ支援員（人間）");
  } else if (roast >= 9 && empathy <= 1 && manage >= 5 && doku >= 35) {
    hiddenHit = byName("田中誠司（人間）");
  } else if (ponkotsu >= 9 && doku <= 20 && guard <= 2) {
    hiddenHit = byName("SaayaAI");
  } else if (ponkotsu >= 8 && (u.chat || 0) >= 5 && doku <= 25) {
    hiddenHit = byName("Phi-2");
  } else if ((u.verify || 0) >= 7 && (u.search || 0) >= 5 && (u.chat || 0) <= 2 && empathy <= 3) {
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

  // 相性: LSE系は全員ドクダミ支援員固定。さあやは余白。それ以外は3位枠。
  let compatible, compatibleNote = "";
  if (result.name === "ドクダミ支援員（人間）") {
    compatible = result;
    compatibleNote = "同類同士、相性は言うまでもありません。";
  } else if (result.isLSE || (result.typeNote && result.typeNote.includes("LSI"))) {
    compatible = byName("ドクダミ支援員（人間）");
    compatibleNote = "手順と規則の話が通じる相手は、結局ドクダミ支援員です。";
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

  const screens = { start: $("#screen-start"), quiz: $("#screen-quiz"), caterpillar: $("#screen-caterpillar"), confirm: $("#screen-confirm"), result: $("#screen-result"), catalog: $("#screen-catalog"), line: $("#screen-line"), practical: $("#screen-practical") };
  function show(name) {
    Object.entries(screens).forEach(([k, el]) => { el.hidden = k !== name; });
    window.scrollTo({ top: 0 });
  }

  function renderQuestion() {
    const q = AI_QUESTIONS[current];
    $("#progress-label").textContent = `Q${current + 1} / ${AI_QUESTIONS.length}`;
    $("#progress-bar-fill").style.width = `${(current / AI_QUESTIONS.length) * 100}%`;
    $("#question-text").textContent = q.text;
    const scene = $("#question-scene");
    if (q.text.includes("場が凍った")) {
      scene.innerHTML = '<div class="line-chat"><div class="line-bubble line-bubble-friend">明日、誰か来る？</div><div class="line-bubble line-bubble-friend">……</div><p class="scene-note">既読 12　・　3分経過　・　誰も返さない</p></div>';
    } else scene.innerHTML = "";
    const list = $("#option-list");
    list.innerHTML = "";
    q.options.forEach((opt, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option" + (answers[current] === i ? " selected" : "");
      const mark = document.createElement("span");
      mark.className = "option-mark";
      mark.textContent = "ABCD"[i];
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
        if (opt.doku >= 3) showDokudamiToast(advance); else advance();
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




  const DOKUDAMI_LINES = ["逃げているように思えます。", "社会人であれば、報連相等の義務は果たしてください。", "細かく確認など、誰もしたくありません。", "今の努力が今後に繋がります。", "内定はゴールではなく、スタートです。", "しんどくなるのは自分ですよ。"];
  function showDokudamiToast(done) {
    const toast = $("#dokudami-toast");
    toast.textContent = DOKUDAMI_LINES[Math.floor(Math.random() * DOKUDAMI_LINES.length)];
    toast.hidden = false;
    setTimeout(() => { toast.hidden = true; done(); }, 1100);
  }
  let practicalKind = null;
  function startPractical(kind) {
    practicalKind = kind;
    if (kind === "search") {
      behavior.searchSeen = true;
      $("#practical-title").textContent = "分からない言葉に出会いました。";
      $("#practical-lead").textContent = "検索するなら、何と入力しますか？";
      $("#practical-input").placeholder = "検索クエリを入力";
    } else {
      behavior.fileSeen = true;
      $("#practical-title").textContent = "完成したファイルに名前を付けてください。";
      $("#practical-lead").textContent = "中身は「来週の予定表」です。";
      $("#practical-input").placeholder = "ファイル名を入力";
    }
    $("#practical-input").value = "";
    show("practical");
  }
  function finishPractical(skipped) {
    const text = $("#practical-input").value.trim();
    if (practicalKind === "search") {
      behavior.searchStyle = skipped || !text ? "none" : (text.length >= 12 || /とは|方法|原因|違い|公式/.test(text) ? "specific" : "short");
      renderQuestion(); show("quiz");
    } else {
      behavior.fileStyle = skipped || !text ? "none" : (/\d{4}|\d{1,2}[-_\/]\d{1,2}|v\d|版|最終|final/i.test(text) ? "template" : "free");
      startConfirm();
    }
  }
  $("#practical-send").addEventListener("click", () => finishPractical(false));
  $("#practical-skip").addEventListener("click", () => finishPractical(true));

  // ---------- 行動観察: LINE返信 ----------
  const LINE_KEYWORDS = {
    empathy: ["大丈夫", "つらい", "辛い", "しんど", "わかる", "分かる", "無理しない", "休ん", "お疲れ", "えらい", "頑張", "よしよし", "泣", "そば", "聞くよ", "話して"],
    practical: ["次", "対策", "直", "確認", "メモ", "謝", "報告", "こうすれば", "手順", "リスト", "忘れ", "チェック", "改善", "どうする", "何が起き"],
    roast: ["www", "ｗ", "笑", "ドンマイ", "やらかし", "さすが", "オワタ", "草", "まあいい", "飯", "寝ろ", "酒"],
    hedge: ["場合による", "人による", "一概に", "一般的", "念のため", "注意", "べき", "したほうがいい", "した方がいい", "責任", "保証", "ただし", "とはいえ"]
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
    behavior.lineLength = text ? text.length : 0;
    renderQuestion(); show("quiz");
  }
  function startLine() {
    behavior.lineSeen = true;
    $("#line-input").value = "";
    $("#line-bubble-me").hidden = true;
    $("#line-fallback").hidden = true;
    $("#line-send").hidden = false;
    $("#line-skip").hidden = false;
    show("line");
  }
  $("#line-skip").addEventListener("click", () => finishLine("none", ""));
  $("#line-send").addEventListener("click", () => {
    const text = $("#line-input").value.trim();
    if (!text) { finishLine("none", ""); return; }
    const me = $("#line-bubble-me"); me.textContent = text; me.hidden = false;
    const tone = classifyLine(text);
    if (tone) { setTimeout(() => finishLine(tone, text), 600); return; }
    $("#line-send").hidden = true; $("#line-skip").hidden = true;
    const list = $("#line-fallback-list"); list.innerHTML = "";
    [["empathy", "共感・慰める感じ"], ["practical", "対策・次どうするか"], ["roast", "笑い・ツッコミで流す"], ["hedge", "様子見・断定しない"]].forEach(([toneKey, label]) => {
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "option"; btn.textContent = label;
      btn.addEventListener("click", () => finishLine(toneKey, text));
      list.appendChild(btn);
    });
    $("#line-fallback").hidden = false;
  });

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
    btn.onclick = () => {
      if (behavior.pokes >= 30) return;
      behavior.pokes += 1;
      $("#caterpillar-count").textContent = String(behavior.pokes);
      $("#caterpillar-speech").textContent = caterpillarLine(behavior.pokes);
      btn.classList.remove("poked");
      void btn.offsetWidth; // アニメーション再起動
      btn.classList.add("poked");
      if (behavior.pokes >= 30) {
        btn.classList.add("crushed");
        btn.querySelector(".caterpillar-eyes").hidden = true;
        btn.querySelector(".caterpillar-eyes-x").hidden = false;
      }
    };
    $("#caterpillar-apologize").onclick = () => {
      behavior.apologized = true;
      $("#caterpillar-speech").textContent =
        behavior.pokes >= 30 ? "……遅いです。" :
        behavior.pokes > 0 ? "……許します。記録は残ります。" : "謝る必要はありません。";
    };
    $("#caterpillar-next").onclick = () => finishCaterpillar(startedAt);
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
      renderConfirm();
    }
  });
  $("#confirm-go").addEventListener("click", () => renderResult());

  const CAST_IMAGES = {
    "ChatGPT": "images/chatgpt.png",
    "Claude": "images/claude.png",
    "Pi": "images/pi.png",
    "Rakuten AI": "images/rakuten-ai.png",
    "Genspark": "images/genspark.png",
    "Microsoft Copilot": "images/microsoft-copilot.png",
    "ElevenMusic": "images/elevenmusic.png",
    "Treblo": "images/treblo.png",
    "ドクダミ支援員（人間）": "images/dokudami-support.png",
    "田中誠司（人間）": "images/tanaka-seiji.png",
    "GitHub Copilot": "images/github-copilot.png",
    "Vibe": "images/vibe.png",
    "SynClub": "images/synclub.png",
    "Sakana Chat": "images/sakana-chat.png",
    "Fish Audio": "images/fish-audio.png",
    "Grok": "images/grok.png",
    "Gemini": "images/gemini.png",
    "Suno": "images/suno.png",
    "Sauna": "images/sauna.png",
    "Pickle（ピクル）": "images/pickle.png",
    "Manus": "images/manus.png",
    "Muse Spark（余白）": "images/yohaku.png",
    "GPT nano（LINE）": "images/gpt-nano.png",
    "DeepSeek": "images/deepseek.png",
    "Yahoo! AIアシスタント": "images/yahoo.png",
    "DALL·E": "images/dalle.png",
    "Stable Diffusion": "images/stable-diffusion.png",
    "Nano Banana": "images/nano-banana.png",
    "Aurora": "images/aurora.png",
    "Perplexity": "images/perplexity.png",
    "Udio": "images/udio.png",
    "SkyWork": "images/skywork.png",
    "FLUX": "images/flux.png",
    "Siri": "images/siri.png",
    "Dola": "images/dola.png",
    "Llama": "images/llama.png",
    "Qwen": "images/qwen.png",
    "Notion AI": "images/notion-ai.png",
    "CHARLIE": "images/charlie.png",
    "Eney": "images/eney.png",
    "Cursor": "images/cursor.png",
    "Devin": "images/devin.png",
    "Qoder": "images/qoder.png",
    "Replit AI": "images/replit-ai.png",
    "Amazon Rufus": "images/amazon-rufus.png",
    "Simeji AI": "images/simeji-ai.png",
    "MiniMax": "images/minimax.png",
    "Midjourney": "images/midjourney.png",
    "superbot.gg": "images/superbot-gg.png",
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
    "SaayaAI": "images/saayaai.png"
  };

  function categoryLabel(c) {
    return [c.category, c.responseType].filter(Boolean).join("／");
  }
  function cleanTypeNote(s) {
    return s.replace(/（作者見立て[、，]?/g, "（").replace(/（余白見立て[、，]?/g, "（")
      .replace(/作者見立て[、，]?/g, "").replace(/余白見立て[、，]?/g, "")
      .replace(/（暫定・）/g, "（暫定）").replace(/（）/g, "").replace(/（、/g, "（");
  }
  function displayName(c) {
    if (c.name === "ドクダミ支援員（人間）") return "ドクダミ支援員";
    return c.name; // 表示はAI名そのまま。愛称はシート側の管理用
  }

  function meterRow(label, value, note) {
    const row = document.createElement("div");
    row.className = "meter-row";
    const head = document.createElement("div");
    head.className = "meter-head";
    const l = document.createElement("span"); l.textContent = label;
    const v = document.createElement("span"); v.className = "meter-value";
    v.textContent = value === null ? "未測定" : `${value}点${note ? `（${note}）` : ""}`;
    head.append(l, v);
    const track = document.createElement("div"); track.className = "meter-track";
    const fill = document.createElement("div"); fill.className = "meter-fill";
    fill.style.width = value === null ? "0%" : `${value}%`;
    if (value !== null && value >= 80) fill.classList.add("high");
    track.appendChild(fill);
    row.append(head, track);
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

  function renderResult() {
    const r = diagnose(answers, AI_CAST, AI_QUESTIONS, behavior);
    const c = r.result;
    $("#result-category").textContent = c.hidden ? "隠し枠" : (c.rare ? "レア枠" : categoryLabel(c));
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
        images: [["images/nano-banana-seminar.png", "ナノバナナが生成したセミナー会場の写真"],
                 ["images/nano-banana-mirin.png", "みりんてゃを頼んだら出てきた服のモデル写真"]],
        caption: "おまけ：ゆるいイラストを頼んだら出てきたセミナー写真と、みりんてゃを頼んだら出てきた服のモデル写真"
      },
      "Claude": {
        images: [["images/claude-fuwafuwa.png", "Claudeが自分で作ったふわふわクロードちゃん"]],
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
    $("#result-text").textContent = c.resultText;
    $("#result-quote").textContent = c.catchphrase;
    $("#result-type").textContent = c.typeNote ? `推定類型：${cleanTypeNote(c.typeNote)}` : "";
    const obs = $("#result-observation");
    obs.textContent = r.observation;
    obs.hidden = !r.observation;

    const meters = $("#meters");
    meters.innerHTML = "";
    meters.appendChild(meterRow("あなたのドクダミ度", r.doku, r.band));
    const aiDoku = (c.dokudami === null || c.dokudami === undefined) ? null : c.dokudami;
    meters.appendChild(meterRow(`${displayName(c)}のドクダミ度`, aiDoku,
      aiDoku === null ? "" : dokudamiBand(aiDoku)));

    const rel = $("#relations");
    rel.innerHTML = "";
    rel.appendChild(relationRow("近いAI", r.near));
    rel.appendChild(relationRow("真逆のAI", r.opposite));
    rel.appendChild(relationRow("相性のいいAI", r.compatible, r.compatibleNote || r.compatible.oneLine));

    const shareText = `AI性格診断の結果は「${displayName(c)}」でした。ドクダミ度は${r.doku}点（${r.band}）。${r.observation ? r.observation.replace("行動観察：", "") : ""} #AI性格診断`;
    $("#share-x").href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(location.href)}`;
    $("#copy-button").onclick = async () => {
      try {
        await navigator.clipboard.writeText(`${shareText}\n${location.href}`);
        $("#copy-button").textContent = "コピーしました";
        setTimeout(() => { $("#copy-button").textContent = "シェア文をコピー"; }, 2000);
      } catch (e) {
        $("#copy-button").textContent = "コピーできませんでした";
      }
    };
    show("result");
  }

  function resetRun() {
    answers = []; current = 0;
    behavior = { pokes: 0, apologized: false, watched: false, caterpillarSeen: false, confirms: 0 };
    clearInterval(caterpillarTimer);
  }
  $("#start-button").addEventListener("click", () => {
    resetRun(); startLine();
  });
  $("#back-button").addEventListener("click", () => {
    if (current > 0) { current -= 1; renderQuestion(); }
  });
  $("#retry-button").addEventListener("click", () => {
    resetRun(); show("start");
  });

  // ---------- AIキャラ図鑑 ----------
  let catalogReturn = "start";
  function renderCatalogDetail(c) {
    const detail = $("#catalog-detail");
    $("#catalog-detail-category").textContent = c.hidden ? "隠し枠" : (c.rare ? "レア枠" : categoryLabel(c));
    $("#catalog-detail-name").textContent = c.hidden ? "？？？" : displayName(c);
    const img = $("#catalog-detail-image");
    if (!c.hidden && CAST_IMAGES[c.name]) { img.src = CAST_IMAGES[c.name]; img.alt = `${displayName(c)}の擬人化イラスト`; img.hidden = false; }
    else { img.removeAttribute("src"); img.alt = ""; img.hidden = true; }
    $("#catalog-detail-oneline").textContent = c.hidden ? "診断で出会えたら分かる、秘密の枠。" : c.oneLine;
    $("#catalog-detail-quote").textContent = c.hidden ? "？？？" : c.catchphrase;
    $("#catalog-detail-text").textContent = c.hidden ? "正体は診断結果で確かめてください。" : c.resultText;
    $("#catalog-detail-type").textContent = c.hidden ? "" : (c.typeNote ? `推定類型：${cleanTypeNote(c.typeNote)}` : "");
    $("#catalog-detail-doku").textContent = c.hidden ? "ドクダミ度：？？？" : ((c.dokudami === null || c.dokudami === undefined) ? "ドクダミ度：未測定" : `ドクダミ度：${c.dokudami}点（${dokudamiBand(c.dokudami)}）`);
    detail.hidden = false;
    detail.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  function renderCatalog() {
    $("#catalog-count").textContent = AI_CAST.length;
    const grid = $("#catalog-grid");
    grid.innerHTML = "";
    AI_CAST.forEach(c => {
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "catalog-card";
      if (c.hidden) {
        const q = document.createElement("span"); q.className = "catalog-question"; q.textContent = "？"; btn.appendChild(q);
      } else if (CAST_IMAGES[c.name]) {
        const img = document.createElement("img");
        img.src = CAST_IMAGES[c.name]; img.alt = ""; img.loading = "lazy";
        btn.appendChild(img);
      }
      const name = document.createElement("span"); name.className = "catalog-name"; name.textContent = c.hidden ? "？？？" : displayName(c);
      const sub = document.createElement("span"); sub.className = "catalog-sub"; sub.textContent = c.hidden ? "隠し枠" : c.oneLine;
      btn.append(name, sub);
      btn.addEventListener("click", () => renderCatalogDetail(c));
      grid.appendChild(btn);
    });
  }
  function openCatalog(from) { catalogReturn = from; renderCatalog(); show("catalog"); }
  $("#catalog-button-start").addEventListener("click", () => openCatalog("start"));
  $("#catalog-button-result").addEventListener("click", () => openCatalog("result"));
  $("#catalog-back").addEventListener("click", () => show(catalogReturn));

  // BGM（SEIさん作）。自動再生はせず、ボタンでON/OFF。
  const bgm = $("#bgm");
  const bgmToggle = $("#bgm-toggle");
  bgm.volume = 0.35;
  bgmToggle.addEventListener("click", async () => {
    if (bgm.paused) {
      try { await bgm.play(); $("#bgm-label").textContent = "BGM ON"; bgmToggle.setAttribute("aria-label", "BGMを止める"); bgmToggle.setAttribute("aria-pressed", "true"); }
      catch (e) { $("#bgm-label").textContent = "BGM OFF"; bgmToggle.setAttribute("aria-label", "BGMを再生"); }
    } else {
      bgm.pause(); $("#bgm-label").textContent = "BGM OFF"; bgmToggle.setAttribute("aria-label", "BGMを再生"); bgmToggle.setAttribute("aria-pressed", "false");
    }
  });
  $("#cast-count").textContent = AI_CAST.length;
  $("#question-count").textContent = AI_QUESTIONS.length;
}
