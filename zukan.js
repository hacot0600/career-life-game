// おしごと図鑑：好きなことで しぼりこむ・カードを大きく見る
(function () {
  const chips = document.querySelectorAll(".zk-chip");
  const items = document.querySelectorAll("#zk-grid .zk-item");
  const empty = document.getElementById("zk-empty");
  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const f = chip.dataset.filter;
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      let shown = 0;
      items.forEach((it) => {
        const on = f === "all" || it.dataset.tags.split(" ").includes(f);
        it.hidden = !on;
        if (on) shown++;
      });
      empty.hidden = shown > 0;
    });
  });
})();

(function () {
  const modal = document.getElementById("card-modal");
  const flip = document.getElementById("modal-flip");
  const front = document.getElementById("modal-front");
  const back = document.getElementById("modal-back");
  const btn = document.getElementById("modal-flip-btn");
  const hp = document.getElementById("modal-hp");
  let opener = null;
  const close = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (opener) opener.focus();
  };
  document.querySelectorAll(".zk-open").forEach((b) => {
    b.addEventListener("click", () => {
      const n = b.dataset.card;
      opener = b;
      front.src = `images/cards/${n}-front.webp`;
      back.src = `images/cards/${n}-back.webp`;
      flip.classList.remove("is-flipped");
      hp.hidden = !b.dataset.url;
      if (b.dataset.url) hp.href = b.dataset.url;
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
})();

// カードが画面に入ったら、後ろの色の図形を持ち上げる（動きを減らす設定の人には動かさない）
(function () {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  document.body.classList.add("js-pop");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.3 });
  document.querySelectorAll(".zk-item").forEach((el) => io.observe(el));
})();
