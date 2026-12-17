// ブースで読むページ（today.html）の「まちながら あそぶ」
// JOBS は game-data.js のカードデータ。絵は images/jobs/ のイラストを使う
(() => {
  const root = document.getElementById("k-play");
  if (!root || typeof JOBS === "undefined") return;

  const IMG = {
    print: "insatsu", wood: "ringyo", garden: "zoen", clean: "seiso", welfare: "fukushi",
    scrivener: "gyoseishoshi", clinic: "byoin", vintage: "furugi", estate: "fudosan", fire: "shobo",
    electric: "denki", meat: "seiniku", builder: "komuten", transport: "unso", car: "jidosha", water: "suido",
  };
  const img = (job) => `images/jobs/${IMG[job.id] || "zoen"}.webp`;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const track = (name) => { if (window.track) window.track(name); };

  function jobButton(job, onClick) {
    const b = h("button", "pl-job");
    b.type = "button";
    const im = h("img"); im.src = img(job); im.alt = ""; im.loading = "lazy";
    b.append(im, h("span", "", job.name));
    b.addEventListener("click", () => onClick(b));
    return b;
  }

  // ---------- タブ ----------
  const panels = root.querySelectorAll(".pl-panel");
  const tabs = root.querySelectorAll(".pl-tab");
  function openTab(name, quiet) {
    tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === name)));
    panels.forEach((p) => (p.hidden = p.dataset.panel !== name));
    if (name === "quiz" && !quiz.started) quiz.start();
    if (name === "seeno" && !seeno.started) seeno.start();
    if (name === "book") book.render();
    if (!quiet) track(`today_${name}`);
  }
  tabs.forEach((t) => t.addEventListener("click", () => openTab(t.dataset.tab)));
  root.addEventListener("click", (e) => {
    const go = e.target.closest("[data-go]");
    if (go) { openTab(go.dataset.go); root.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });

  // ---------- 1. だれに おねがいする？ 3択クイズ ----------
  const quiz = {
    started: false, box: root.querySelector('[data-panel="quiz"] .pl-body'),
    start() {
      this.started = true; this.n = 0; this.ok = 0;
      this.qs = shuffle(JOBS).slice(0, 3);
      this.ask();
    },
    ask() {
      const job = this.qs[this.n];
      const wish = job.helps[Math.floor(Math.random() * job.helps.length)];
      const others = shuffle(JOBS.filter((j) => j.id !== job.id)).slice(0, 2);
      const box = this.box; box.replaceChildren();
      box.append(h("p", "pl-count", `${this.n + 1} / 3もんめ`));
      const q = h("p", "pl-q"); q.append(h("span", "pl-q-who", "おねがい！"), document.createTextNode(wish.replace(/ /g, "")));
      box.append(q, h("p", "pl-hint", "だれに おねがいすると いいかな？"));
      const opts = h("div", "pl-opts");
      shuffle([job, ...others]).forEach((j) => opts.append(jobButton(j, (btn) => this.answer(j, job, btn, opts))));
      box.append(opts);
    },
    answer(picked, job, btn, opts) {
      if (opts.dataset.done) return;
      opts.dataset.done = "1";
      const right = picked.id === job.id;
      if (right) this.ok += 1;
      opts.querySelectorAll(".pl-job").forEach((b) => (b.disabled = true));
      btn.classList.add(right ? "is-right" : "is-wrong");
      const res = h("div", "pl-res " + (right ? "ok" : "ng"));
      res.append(h("p", "pl-res-head", right ? "せいかい！" : `ざんねん！ こたえは「${job.name}」`));
      res.append(h("p", "", job.desc));
      const next = h("button", "btn", this.n < 2 ? "つぎの もんだい" : "けっかを 見る");
      next.type = "button";
      next.addEventListener("click", () => { this.n += 1; this.n < 3 ? this.ask() : this.end(); });
      res.append(next);
      this.box.append(res);
    },
    end() {
      track("today_quiz_done");
      const box = this.box; box.replaceChildren();
      box.append(h("p", "pl-big", `3もん中 ${this.ok}もん せいかい！`));
      box.append(h("p", "pl-hint", this.ok === 3 ? "すごい！ おしごと はかせだね。" : "ほんばんの ボードでも 出てくるよ。"));
      const row = h("div", "pl-next");
      const again = h("button", "btn", "もう3もん"); again.type = "button"; again.addEventListener("click", () => this.start());
      const go1 = h("button", "btn btn-outline", "親子で くらべる"); go1.type = "button"; go1.dataset.go = "seeno";
      const go2 = h("button", "btn btn-outline", "手帳を つくる"); go2.type = "button"; go2.dataset.go = "book";
      row.append(again, go1, go2); box.append(row);
    },
  };

  // ---------- 2. 親子で「せーの！」くらべ ----------
  const seeno = {
    started: false, box: root.querySelector('[data-panel="seeno"] .pl-body'),
    start() { this.started = true; this.four = shuffle(JOBS).slice(0, 4); this.picks = []; this.step(0); },
    step(who) {
      const box = this.box; box.replaceChildren();
      const label = who === 0 ? "こども" : "おうちの人";
      box.append(h("p", "pl-q", `${label}が えらぶばん`));
      box.append(h("p", "pl-hint", who === 0 ? "いちばん 気になる おしごとを 1つ えらんでね。おうちの人は 見ないでね！" : "こどもが どれを えらんだか 予想しながら、おうちの人も 1つ えらんでください。"));
      const opts = h("div", "pl-opts four");
      this.four.forEach((j) => opts.append(jobButton(j, () => { this.picks[who] = j; who === 0 ? this.handoff() : this.reveal(); })));
      box.append(opts);
    },
    handoff() {
      const box = this.box; box.replaceChildren();
      box.append(h("p", "pl-big", "えらんだよ！"));
      box.append(h("p", "pl-hint", "スマホを おうちの人に わたしてね。"));
      const b = h("button", "btn", "おうちの人が えらぶ"); b.type = "button"; b.addEventListener("click", () => this.step(1));
      box.append(b);
    },
    reveal() {
      track("today_seeno_done");
      const [kid, adult] = this.picks;
      const box = this.box; box.replaceChildren();
      box.append(h("p", "pl-big", "せーの！"));
      const pair = h("div", "pl-pair");
      [["こども", kid], ["おうちの人", adult]].forEach(([who, j]) => {
        const c = h("div", "pl-pick"); const im = h("img"); im.src = img(j); im.alt = "";
        c.append(h("span", "pl-pick-who", who), im, h("b", "", j.name)); pair.append(c);
      });
      box.append(pair);
      box.append(h("p", "pl-res-head", kid.id === adult.id ? "ぴったり いっしょ！" : "ちがう おしごとを えらんだね！"));
      box.append(h("p", "pl-hint", "「どうして それを えらんだの？」と はなしてみてね。"));
      const row = h("div", "pl-next");
      const again = h("button", "btn", "べつの 4まいで"); again.type = "button"; again.addEventListener("click", () => this.start());
      const go = h("button", "btn btn-outline", "手帳に のこす"); go.type = "button"; go.dataset.go = "book";
      row.append(again, go); box.append(row);
    },
  };

  // ---------- 3. 気になる おしごと手帳（このスマホに のこる） ----------
  const KEY = "clg-techo";
  const book = {
    box: root.querySelector('[data-panel="book"] .pl-body'),
    load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } },
    save(ids) { try { localStorage.setItem(KEY, JSON.stringify(ids)); } catch {} },
    render() {
      const picked = this.load();
      const box = this.box; box.replaceChildren();
      box.append(h("p", "pl-q", `気になる おしごとを 3つ えらぼう（${picked.length}/3）`));
      box.append(h("p", "pl-hint", "えらんだ おしごとは このスマホに のこります。ほんばんで 出会えるかな？"));
      const grid = h("div", "pl-opts book");
      JOBS.forEach((j) => {
        const b = jobButton(j, () => {
          let ids = this.load();
          if (ids.includes(j.id)) ids = ids.filter((x) => x !== j.id);
          else if (ids.length < 3) ids.push(j.id);
          this.save(ids); this.render();
          if (ids.length === 3) track("today_book_done");
        });
        if (picked.includes(j.id)) b.classList.add("is-picked");
        b.setAttribute("aria-pressed", String(picked.includes(j.id)));
        grid.append(b);
      });
      box.append(grid);
      if (picked.length === 3) {
        const done = h("div", "pl-res ok");
        done.append(h("p", "pl-res-head", "手帳が できたよ！"));
        done.append(h("p", "", "ほんばんで この おしごとの カードが 出たら、おうちの人に おしえてね。"));
        box.append(done);
      }
    },
  };

  openTab("quiz", true);
})();

// ---------- おとな向け：カードをタップすると おもて・うら ----------
(() => {
  const modal = document.getElementById("card-modal");
  if (!modal) return;
  const flip = document.getElementById("modal-flip");
  const front = document.getElementById("modal-front");
  const back = document.getElementById("modal-back");
  const btn = document.getElementById("modal-flip-btn");
  const hp = document.getElementById("modal-hp");
  let opener = null;
  const close = () => { modal.hidden = true; document.body.style.overflow = ""; if (opener) opener.focus(); };
  document.querySelectorAll(".job-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      const n = tile.dataset.card;
      opener = tile;
      front.src = `images/cards/${n}-front.webp`;
      back.src = `images/cards/${n}-back.webp`;
      hp.hidden = !tile.dataset.url;
      if (tile.dataset.url) hp.href = tile.dataset.url;
      flip.classList.remove("is-flipped");
      btn.textContent = "うらがえす";
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      btn.focus();
      if (window.track) window.track("today_card_open");
    });
  });
  const toggle = () => { const on = flip.classList.toggle("is-flipped"); btn.textContent = on ? "おもてに もどす" : "うらがえす"; };
  btn.addEventListener("click", toggle);
  flip.addEventListener("click", toggle);
  document.getElementById("card-modal-close").addEventListener("click", close);
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) close(); });
})();

// ---------- こども向け：ほんものの ボードで さがそう ----------
(() => {
  const items = document.querySelectorAll(".bs-item");
  const done = document.querySelector(".bs-done");
  items.forEach((b) => b.addEventListener("click", () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", String(on));
    const all = [...items].every((x) => x.getAttribute("aria-pressed") === "true");
    if (done) done.hidden = !all;
    if (all && window.track) window.track("today_board_done");
  }));
})();

/* こども／おとな を ボタンで切り替える */
(function () {
  var lanes = { kids: document.getElementById("kids"), adults: document.getElementById("adults") };
  if (!lanes.kids || !lanes.adults) return;
  function show(name, scroll) {
    Object.keys(lanes).forEach(function (k) { lanes[k].hidden = k !== name; });
    document.querySelectorAll(".today-split a[data-lane]").forEach(function (a) {
      var on = a.getAttribute("data-lane") === name;
      a.classList.toggle("is-on", on);
      a.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (scroll) lanes[name].scrollIntoView({ behavior: "smooth", block: "start" });
    if (window.track) window.track("today_lane_" + name);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-lane]");
    if (!a) return;
    e.preventDefault();
    show(a.getAttribute("data-lane"), true);
    history.replaceState(null, "", "#" + a.getAttribute("data-lane"));
  });
  if (location.hash === "#adults" || /^#a-/.test(location.hash)) show("adults", true);
})();
