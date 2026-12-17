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
    Object.entries(opt.axes).forEach(([a, v]) => { u[a] = (u[a] || 0) + v; });
  });
  return u;
}

function dokudamiScore(answers, questions) {
  const raw = answers.reduce((s, ai, qi) => s + questions[qi].options[ai].doku, 0);
  const max = questions.reduce((s, q) => s + Math.max(...q.options.map(o => o.doku)), 0);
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

function diagnose(answers, cast, questions) {
  const w = axisWeights(questions);
  const u = userVector(answers, questions);
  const uc = centeredUser(u, questions);
  const doku = dokudamiScore(answers, questions);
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
  } else if (ponkotsu >= 7 && (u.chat || 0) >= 4 && doku <= 35) {
    hiddenHit = byName("Phi-2");
  } else if ((u.verify || 0) >= 7 && (u.search || 0) >= 5 && (u.chat || 0) <= 1 && empathy <= 2) {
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
  } else if (result.isLSE) {
    compatible = byName("ドクダミ支援員（人間）");
    compatibleNote = "LSE同士はどうせドクダミ支援員に収束します。";
  } else if (result.name === "SaayaAI") {
    compatible = byName("Muse Spark（余白）");
    compatibleNote = "育てている側と、育てられている側。";
  } else {
    compatible = third;
  }

  return { result, near, opposite, compatible, compatibleNote, doku, band: dokudamiBand(doku), userVector: u, ranking: scored };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { diagnose, dokudamiScore, dokudamiBand, userVector, axisWeights, cosine };
}

// ---------- ブラウザUI ----------
if (typeof document !== "undefined") {
  const $ = sel => document.querySelector(sel);
  let answers = [];
  let current = 0;

  const screens = { start: $("#screen-start"), quiz: $("#screen-quiz"), result: $("#screen-result") };
  function show(name) {
    Object.entries(screens).forEach(([k, el]) => { el.hidden = k !== name; });
    window.scrollTo({ top: 0 });
  }

  function renderQuestion() {
    const q = AI_QUESTIONS[current];
    $("#progress-label").textContent = `Q${current + 1} / ${AI_QUESTIONS.length}`;
    $("#progress-bar-fill").style.width = `${(current / AI_QUESTIONS.length) * 100}%`;
    $("#question-text").textContent = q.text;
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
        if (current < AI_QUESTIONS.length - 1) { current += 1; renderQuestion(); }
        else renderResult();
      });
      list.appendChild(btn);
    });
    $("#back-button").hidden = current === 0;
  }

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
    "DALL·E": "images/dalle.jpg",
    "Stable Diffusion": "images/stable-diffusion.png",
    "Nano Banana": "images/nano-banana.jpg",
    "Aurora": "images/aurora.png",
    "Perplexity": "images/perplexity.jpg",
    "Udio": "images/udio.png",
    "SkyWork": "images/skywork.png",
    "FLUX": "images/flux.jpg",
    "Siri": "images/siri.jpg",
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
    "Monday": "images/monday.jpg",
    "Google Assistant": "images/google-assistant.png",
    "Tripo": "images/tripo.png",
    "rinna": "images/rinna.png",
    "OpenCalm": "images/opencalm.png",
    "Phi-2": "images/phi-2.png",
    "BERT": "images/bert.png"
  };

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
    const r = diagnose(answers, AI_CAST, AI_QUESTIONS);
    const c = r.result;
    $("#result-category").textContent = c.hidden ? "隠し枠" : (c.rare ? "レア枠" : `${c.category}／${c.responseType}`);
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
    $("#result-text").textContent = c.resultText;
    $("#result-quote").textContent = c.catchphrase;
    $("#result-type").textContent = c.typeNote ? `類型見立て：${c.typeNote}` : "";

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

    const shareText = `AI性格診断の結果は「${displayName(c)}」でした。ドクダミ度は${r.doku}点（${r.band}）。 #AI性格診断`;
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

  $("#start-button").addEventListener("click", () => {
    answers = []; current = 0; show("quiz"); renderQuestion();
  });
  $("#back-button").addEventListener("click", () => {
    if (current > 0) { current -= 1; renderQuestion(); }
  });
  $("#retry-button").addEventListener("click", () => {
    answers = []; current = 0; show("start");
  });
  $("#cast-count").textContent = AI_CAST.length;
  $("#question-count").textContent = AI_QUESTIONS.length;
}
