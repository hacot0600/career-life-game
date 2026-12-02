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
