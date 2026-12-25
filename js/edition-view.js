// One list supplies both views. Without JavaScript the grid remains visible.
(() => {
  const controls = document.querySelector(".view-switch");
  const list = document.getElementById("edition-list");
  const items = Array.from(list.children);
  const buttons = controls.querySelectorAll("button");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  let frame = 0;
  let previousTime = 0;
  let progress = 0;

  function draw(time) {
    frame = 0;
    const bounds = list.getBoundingClientRect();
    const end = bounds.height - parseFloat(getComputedStyle(list, "::before").bottom) - 10;
    if (end <= 0) return;

    const visible = (window.innerHeight * 0.94 - bounds.top - 10) / end;
    const target = Math.min(1, Math.max(progress, visible));
    const elapsed = Math.min(60, time - previousTime);
    previousTime = time;
    progress = Math.min(target, progress + elapsed / (items.length * 280));
    list.style.setProperty("--progress", progress);

    for (const item of items) {
      if (item.offsetTop + item.offsetHeight / 2 <= progress * end + 11) {
        item.classList.add("shown");
      }
    }
    if (progress < target) requestDraw();
  }

  function requestDraw() {
    if (!frame && list.classList.contains("drawing") && progress < 1) {
      frame = requestAnimationFrame(draw);
    }
  }

  function finish() {
    cancelAnimationFrame(frame);
    frame = 0;
    list.classList.remove("drawing");
    list.style.removeProperty("--progress");
  }

  function select(view) {
    finish();
    const timeline = view === "timeline";
    buttons.forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.view === view));
    });
    list.className = timeline ? "timeline" : "gallery";
    items.forEach(item => {
      item.classList.remove("shown");
      item.querySelector("a").classList.toggle("edition", !timeline);
    });

    if (timeline && !reduced.matches) {
      progress = 0;
      previousTime = performance.now();
      list.classList.add("drawing");
      requestDraw();
    }
  }

  buttons.forEach(button => {
    button.addEventListener("click", () => select(button.dataset.view));
  });
  window.addEventListener("scroll", requestDraw, { passive: true });
  window.addEventListener("resize", requestDraw);
  list.addEventListener("focusin", finish);
  reduced.addEventListener("change", finish);
  controls.hidden = false;
})();
