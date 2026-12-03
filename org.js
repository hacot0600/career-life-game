// 主催について：活動の切りかえ・続きを読む・写真の拡大・丸い写真のポップ
(function () {
  // 活動のタブ
  const tabs = document.querySelectorAll(".act-tab");
  tabs.forEach((t) => {
    t.addEventListener("click", () => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute("aria-selected", String(on));
        const panel = document.getElementById(x.getAttribute("aria-controls"));
        panel.hidden = !on;
        if (on) { panel.classList.remove("is-show"); void panel.offsetWidth; panel.classList.add("is-show"); }
      });
    });
  });

  // 続きを読む
  const moreBtn = document.querySelector(".more-btn");
  const more = document.getElementById("about-more");
  if (moreBtn && more) {
    moreBtn.addEventListener("click", () => {
      const open = more.classList.toggle("is-open");
      moreBtn.setAttribute("aria-expanded", String(open));
      moreBtn.firstChild.textContent = open ? "とじる " : "続きを読む ";
      moreBtn.querySelector("span").textContent = open ? "－" : "＋";
    });
  }

  // 写真を大きく見る
  const modal = document.getElementById("img-modal");
  const big = document.getElementById("img-modal-img");
  let opener = null;
  const close = () => { modal.hidden = true; document.body.style.overflow = ""; if (opener) opener.focus(); };
  document.querySelectorAll(".zoom").forEach((b) => {
    b.addEventListener("click", () => {
      opener = b;
      big.src = b.dataset.src;
      big.alt = b.querySelector("img").alt;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      document.getElementById("img-modal-close").focus();
    });
  });
  document.getElementById("img-modal-close").addEventListener("click", close);
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) close(); });

  // 画面に入ったらポンと出す
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  document.body.classList.add("js-pop");
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } });
  }, { threshold: 0.2 });
  document.querySelectorAll(".pops, .bridge, .nums li, .with-card, .leader").forEach((el) => io.observe(el));
})();
