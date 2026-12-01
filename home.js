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
  fill("mv-track", JOBS.map((n) => `<img src="images/jobs/${n}.jpg" alt="">`).join(""));
  fill("logo-track", LOGOS.map((n) => `<img src="images/sponsors/${n}.png" alt="" loading="lazy">`).join(""));

  const list = document.getElementById("scene-list");
  document.querySelectorAll(".scene-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const step = list.querySelector("img").offsetWidth + 16;
      list.scrollBy({ left: step * Number(btn.dataset.dir), behavior: "smooth" });
    });
  });
})();
