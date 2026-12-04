// お問い合わせページ：上の「親子／企業」ボタンで、下の内容（よくある質問／協賛のご案内）を切りかえる
(function () {
  const tabs = Array.from(document.querySelectorAll(".ct-choice[data-tab]"));
  const panels = tabs.map((t) => document.getElementById(t.dataset.tab));
  if (!tabs.length) return;
  document.body.classList.add("ct-js");

  function show(name, scroll) {
    tabs.forEach((t, i) => {
      const on = t.dataset.tab === name;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.classList.toggle("is-on", on);
      panels[i].hidden = !on;
      if (on) {
        panels[i].classList.remove("is-show");
        void panels[i].offsetWidth;
        panels[i].classList.add("is-show");
      }
    });
    if (scroll) document.getElementById(name).scrollIntoView({ behavior: "smooth", block: "start" });
  }

  tabs.forEach((t) => t.addEventListener("click", (e) => {
    e.preventDefault();
    show(t.dataset.tab, true);
    history.replaceState(null, "", "#" + t.dataset.tab);
  }));

  show(location.hash === "#company" || location.hash === "#form" ? "company" : "family", false);
})();
