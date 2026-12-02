// トップページ専用：メインビジュアルの帯、協賛企業のロゴ、当日の写真の矢印
(function () {
  // おしごとのイラスト（images/jobs/）。増やすときはここに足す
  const JOBS = ["insatsu", "ringyo", "zoen", "seiso", "fukushi", "gyoseishoshi", "byoin", "furugi", "fudosan", "shobo", "seiniku", "denki", "komuten", "unso", "jidosha", "suido", "zoen2"];
  // 協賛企業のロゴ（images/sponsors/）
  const LOGOS = ["kanpuri", "daiko-mokuzai", "hikari-zoen", "takajo", "sankyu", "tanaka-masato", "tanabe-iin", "smile-base", "kawamura-shoji", "iritani-shokai", "moritaya", "iwasa-denki", "inoue-komuten", "sky-corporation", "auto-masala", "oka-kenzai"];

  // 2周分並べて、半分動いたら最初に戻ることで途切れなく流れる
  function fill(id, html) {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html + html;
  }
  fill("mv-track", JOBS.map((n) => `<img src="images/jobs/${n}.webp" alt="">`).join(""));
  fill("logo-track", LOGOS.map((n) => `<img src="images/sponsors/${n}.webp" alt="" loading="lazy">`).join(""));

  const list = document.getElementById("scene-list");
  document.querySelectorAll(".scene-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const step = list.querySelector("img").offsetWidth + 16;
      list.scrollBy({ left: step * Number(btn.dataset.dir), behavior: "smooth" });
    });
  });
})();

// ---------- ページ全体をすごろくにする ----------
(function () {
  // マスの順番。id はセクションの id、label はマスの名前
  const STEPS = [
    { id: "intro", label: "あそびかた" },
    { id: "card", label: "カード" },
    { id: "jobs", label: "おしごと" },
    { id: "demo", label: "ミニゲーム" },
    { id: "stats", label: "これまで" },
    { id: "scene", label: "当日の様子" },
    { id: "partners", label: "協賛企業" },
    { id: "schedule", label: "スケジュール" },
    { id: "flow", label: "参加の流れ" },
    { id: "faq", label: "よくある質問" },
    { id: "closing", label: "GOAL" },
  ];
  const COLORS = ["red", "gold", "green", "blue"];
  const sections = STEPS.map((st) => document.getElementById(st.id)).filter(Boolean);

  // 見出しの上に「マス」のバッジを付ける
  STEPS.forEach((st, i) => {
    const sec = document.getElementById(st.id);
    if (!sec) return;
    const k = sec.querySelector(".kicker, .closing-lead");
    if (!k) return;
    const b = document.createElement("span");
    b.className = "sq-badge sq-" + COLORS[i % 4];
    b.textContent = st.id === "closing" ? "GOAL" : String(i + 1);
    k.prepend(b);
  });

  // 右側（スマホは上）の すごろくの道
  const track = document.getElementById("track");
  if (track) {
    track.innerHTML =
      '<span class="track-start">START</span>' +
      STEPS.map(
        (st, i) =>
          `<a href="#${st.id}" class="track-sq sq-${COLORS[i % 4]}" data-i="${i}" title="${st.label}"><span>${st.id === "closing" ? "G" : i + 1}</span></a>`
      ).join("") +
      '<img class="track-pawn" id="track-pawn" src="images/board/haniwa.webp" alt="">';
    const pawn = document.getElementById("track-pawn");
    const squares = [...track.querySelectorAll(".track-sq")];
    const move = (i) => {
      squares.forEach((q, j) => q.classList.toggle("is-done", j <= i));
      const q = squares[i];
      if (!q) return;
      const vertical = getComputedStyle(track).flexDirection === "column";
      pawn.style.transform = vertical
        ? `translateY(${q.offsetTop + q.offsetHeight / 2 - pawn.offsetHeight / 2}px)`
        : `translateX(${q.offsetLeft + q.offsetWidth / 2 - pawn.offsetWidth / 2}px)`;
    };
    const update = () => {
      const y = window.innerHeight * 0.45;
      let cur = -1;
      sections.forEach((sec, i) => {
        if (sec.getBoundingClientRect().top < y) cur = STEPS.findIndex((st) => st.id === sec.id);
      });
      track.classList.toggle("is-on", cur >= 0);
      if (cur >= 0) move(cur);
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }
})();

// ---------- 動き：画面に入ったらポンと出る・数字が増える ----------
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = document.querySelectorAll(
    ".how-step, .jobs-grid li, .stat, .flow-step, .realcard-text, .flip, .how-why, .scene-list img, .faq details, .closing-title"
  );
  const countUp = (el) => {
    const to = Number(el.dataset.to);
    const unit = el.querySelector("small");
    const start = performance.now();
    const tick = (t) => {
      const p = Math.min(1, (t - start) / 900);
      el.firstChild.textContent = String(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(tick);
    };
    if (unit) requestAnimationFrame(tick);
  };
  document.querySelectorAll(".stat-num").forEach((el) => {
    const n = parseInt(el.firstChild.textContent, 10);
    if (!Number.isNaN(n)) el.dataset.to = n;
  });
  if (reduce || !("IntersectionObserver" in window)) return;
  targets.forEach((el, i) => {
    el.classList.add("reveal");
    el.style.setProperty("--d", (i % 4) * 0.08 + "s");
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        const num = e.target.querySelector(".stat-num[data-to]");
        if (num) countUp(num);
        if (e.target.id === "flip") setTimeout(() => { if (!e.target.classList.contains("is-flipped")) document.getElementById("flip-btn").click(); }, 1400);
        io.unobserve(e.target);
      });
    },
    { threshold: 0.2 }
  );
  targets.forEach((el) => io.observe(el));
})();

// ---------- カードをうらがえす・サイコロを転がす ----------
(function () {
  const flip = document.getElementById("flip");
  const btn = document.getElementById("flip-btn");
  if (flip && btn) {
    const toggle = () => {
      const on = flip.classList.toggle("is-flipped");
      btn.textContent = on ? "おもてに もどす" : "カードを うらがえす";
    };
    btn.addEventListener("click", toggle);
    flip.addEventListener("click", toggle);
  }
  const dice = document.querySelector(".how-step:first-child .how-icon");
  if (dice) {
    dice.addEventListener("click", () => {
      dice.classList.remove("roll");
      void dice.offsetWidth;
      dice.classList.add("roll");
    });
  }
})();

// ---------- おしごとの絵をタップすると、ほんもののカードを見られる ----------
(function () {
  const modal = document.getElementById("card-modal");
  if (!modal) return;
  const flip = document.getElementById("modal-flip");
  const front = document.getElementById("modal-front");
  const back = document.getElementById("modal-back");
  const btn = document.getElementById("modal-flip-btn");
  let opener = null;
  const close = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (opener) opener.focus();
  };
  document.querySelectorAll(".job-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      const n = tile.dataset.card;
      opener = tile;
      front.src = `images/cards/${n}-front.webp`;
      back.src = `images/cards/${n}-back.webp`;
      flip.classList.remove("is-flipped");
      btn.textContent = "うらがえす";
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      btn.focus();
    });
  });
  const toggle = () => {
    const on = flip.classList.toggle("is-flipped");
    btn.textContent = on ? "おもてに もどす" : "うらがえす";
  };
  btn.addEventListener("click", toggle);
  flip.addEventListener("click", toggle);
  document.getElementById("card-modal-close").addEventListener("click", close);
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) close(); });

  // スマホでは最初は8つだけ見せて、ボタンで全部ひらく
  const grid = document.getElementById("jobs-grid");
  const more = document.getElementById("jobs-more");
  if (grid && more) {
    more.addEventListener("click", () => {
      grid.classList.add("is-open");
      more.parentElement.hidden = true;
    });
  }
})();
