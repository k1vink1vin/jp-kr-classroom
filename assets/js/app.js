/* 日韓語小教室 — 共用功能：導覽列、發音、測驗、單字卡 */
(function () {
  const body = document.body;
  const base = body.dataset.base || ".";
  const page = body.dataset.page || "";

  /* ---------- 導覽列 ---------- */
  const NAV = [
    ["日語", "ja", [["ja-kana", "japanese/kana.html", "五十音"], ["ja-vocab", "japanese/vocab.html", "日常用詞"], ["ja-grammar", "japanese/grammar.html", "文法"]]],
    ["韓語", "ko", [["ko-hangul", "korean/hangul.html", "四十音"], ["ko-vocab", "korean/vocab.html", "日常用詞"], ["ko-grammar", "korean/grammar.html", "文法"]]],
    ["比較", "tw", [["compare", "compare.html", "日韓台發音"]]],
  ];
  const header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML =
    `<div class="wrap"><a class="brand" href="${base}/index.html"><span>日</span><span>韓</span>語小教室</a><nav class="nav">` +
    NAV.map(([label, lang, items]) =>
      `<div class="nav-group"><b>${label}</b>` +
      items.map(([id, href, text]) => `<a href="${base}/${href}" class="${id === page ? "active-" + lang : ""}">${text}</a>`).join("") +
      `</div>`).join("") +
    `</nav></div>`;
  body.prepend(header);

  const footer = document.createElement("footer");
  footer.innerHTML = `<div class="wrap">日韓語小教室 · 給台灣人的日語・韓語入門 · 發音使用瀏覽器內建語音（Web Speech API），聲音會依裝置不同而略有差異。</div>`;
  body.append(footer);

  /* ---------- 小提示 ---------- */
  const toastEl = document.createElement("div");
  toastEl.className = "toast";
  body.append(toastEl);
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  /* ---------- 發音 ---------- */
  const LANG = { ja: "ja-JP", ko: "ko-KR" };
  let voices = [];
  function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  let warned = false;
  function speak(text, lang, rate) {
    if (!window.speechSynthesis) { toast("這個瀏覽器不支援語音朗讀"); return; }
    const code = LANG[lang] || lang;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = code;
    u.rate = rate || 0.85;
    const v = voices.find(v => v.lang === code) || voices.find(v => v.lang && v.lang.startsWith(code.slice(0, 2)));
    if (v) u.voice = v;
    else if (!warned && voices.length) { warned = true; toast(`找不到${lang === "ja" ? "日語" : "韓語"}語音，請在系統設定中加入語音`); }
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  // 任何帶 data-say 的元素都可以點擊朗讀
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-say]");
    if (!el) return;
    const lang = el.dataset.lang || body.dataset.lang;
    speak(el.dataset.say, lang);
    if (el.classList.contains("cell")) {
      el.classList.add("playing");
      setTimeout(() => el.classList.remove("playing"), 600);
    }
  });

  // 範例句：.ex 內的 .t 自動加上朗讀按鈕
  function enhanceExamples(root) {
    (root || document).querySelectorAll(".ex .t").forEach(t => {
      if (t.querySelector(".say")) return;
      const text = (t.dataset.say || t.textContent).replace(/[（(].*?[)）]/g, "").trim();
      const b = document.createElement("button");
      b.className = "say"; b.title = "朗讀"; b.textContent = "🔊";
      b.dataset.say = text;
      t.prepend(b);
    });
  }

  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- 四選一測驗 ----------
     pool: [{ q: 題目, a: 答案, say: 朗讀文字 }] */
  function quiz(el, getPool, lang, hint) {
    let right = 0, total = 0, streak = 0;
    el.classList.add("quiz");
    function next() {
      const pool = getPool();
      const item = pool[Math.random() * pool.length | 0];
      const answers = [...new Set(pool.map(p => p.a))].filter(a => a !== item.a);
      const opts = shuffle([item.a, ...shuffle(answers).slice(0, 3)]);
      el.innerHTML =
        `<div class="score">答對 ${right} / ${total}${streak >= 3 ? `　🔥 連續 ${streak} 題` : ""}</div>` +
        `<div class="q" data-say="${esc(item.say || item.q)}" data-lang="${lang}" style="cursor:pointer" title="點我聽發音">${esc(item.q)}</div>` +
        `<div class="muted small">點字可以聽發音 · ${hint || "選出正確的讀音"}</div>` +
        `<div class="opts">${opts.map(o => `<button>${esc(o)}</button>`).join("")}</div>`;
      el.querySelectorAll(".opts button").forEach(b => b.onclick = () => {
        if (el.dataset.lock) return;
        el.dataset.lock = 1;
        total++;
        const ok = b.textContent === item.a;
        if (ok) { right++; streak++; b.classList.add("right"); }
        else {
          streak = 0; b.classList.add("wrong");
          el.querySelectorAll(".opts button").forEach(x => { if (x.textContent === item.a) x.classList.add("right"); });
        }
        speak(item.say || item.q, lang);
        setTimeout(() => { delete el.dataset.lock; next(); }, ok ? 700 : 1500);
      });
    }
    next();
    return { reset() { right = total = streak = 0; next(); } };
  }

  /* ---------- 單字卡頁 ----------
     words: [{ w: 單字, k: 讀音/假名, r: 羅馬拼音, z: 中文, c: 分類, n: 備註, say: 朗讀 }] */
  function vocabPage(el, words, lang) {
    const cats = [...new Set(words.map(w => w.c))];
    let cat = "全部", q = "";
    el.innerHTML =
      `<div class="controls">
         <input type="search" placeholder="搜尋（中文、拼音或${lang === "ja" ? "日文" : "韓文"}）">
         <button class="btn" data-act="hide">🙈 遮住中文練習</button>
         <button class="btn" data-act="quiz">🎯 單字測驗</button>
       </div>
       <div class="controls cats">${["全部", ...cats].map(c => `<button class="btn${c === "全部" ? " on" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("")}</div>
       <div class="vquiz card" hidden></div>
       <p class="muted small count"></p>
       <div class="vocab-grid"></div>`;
    const grid = el.querySelector(".vocab-grid");
    const count = el.querySelector(".count");
    const qbox = el.querySelector(".vquiz");
    function filtered() {
      const s = q.trim().toLowerCase();
      return words.filter(w => (cat === "全部" || w.c === cat) &&
        (!s || [w.w, w.k, w.r, w.z, w.n].some(x => x && String(x).toLowerCase().includes(s))));
    }
    function render() {
      const list = filtered();
      count.textContent = `共 ${list.length} 個單字 · 點 🔊 聽發音`;
      grid.innerHTML = list.map(w => `
        <div class="vcard">
          <button class="say" data-say="${esc(w.say || w.k || w.w)}" title="朗讀">🔊</button>
          <div class="body">
            <div class="w">${esc(w.w)}${w.tag ? `<span class="tag">${esc(w.tag)}</span>` : ""}</div>
            <div class="k">${w.k && w.k !== w.w ? esc(w.k) + " · " : ""}${esc(w.r)}</div>
            <div class="z">${esc(w.z)}</div>
            ${w.n ? `<div class="n">${esc(w.n)}</div>` : ""}
          </div>
        </div>`).join("");
    }
    el.querySelector("input").oninput = e => { q = e.target.value; render(); };
    el.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => {
      cat = b.dataset.cat;
      el.querySelectorAll("[data-cat]").forEach(x => x.classList.toggle("on", x === b));
      render();
    });
    el.querySelector('[data-act="hide"]').onclick = e => {
      el.classList.toggle("hide-zh");
      e.currentTarget.classList.toggle("on");
    };
    grid.addEventListener("click", e => {
      const c = e.target.closest(".vcard");
      if (c && !e.target.closest(".say")) c.classList.toggle("reveal");
    });
    let qz;
    el.querySelector('[data-act="quiz"]').onclick = e => {
      qbox.hidden = !qbox.hidden;
      e.currentTarget.classList.toggle("on", !qbox.hidden);
      if (!qbox.hidden) {
        const getPool = () => {
          const f = filtered();
          return (f.length >= 4 ? f : words).map(w => ({ q: w.w, a: w.z, say: w.say || w.k || w.w }));
        };
        if (!qz) qz = quiz(qbox, getPool, lang, "選出正確的中文意思"); else qz.reset();
      }
    };
    render();
  }

  window.App = { speak, toast, quiz, vocabPage, enhanceExamples, esc, shuffle };
  document.addEventListener("DOMContentLoaded", () => enhanceExamples());
})();
