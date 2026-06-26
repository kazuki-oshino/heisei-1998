(() => {
  const state = {
    running: true,
    query: "",
    category: "all",
    pressure: 1,
    selectedIndex: 0,
    wall: [],
    pulse: 0,
    lastFlood: 0,
  };

  const colors = ["#fff200", "#00ffff", "#ff00cc", "#37ff00", "#ff7a00", "#ffffff"];
  let el = {};

  document.addEventListener("DOMContentLoaded", () => {
    if (!window.DENNO_VORTEX_ARCHIVE || !document.querySelector("#volume-vortex")) return;
    el = {
      canvas: document.querySelector("#vortexCanvas"),
      count: document.querySelector("#vortexCount"),
      lines: document.querySelector("#vortexLines"),
      pressure: document.querySelector("#vortexPressure"),
      visible: document.querySelector("#vortexVisible"),
      query: document.querySelector("#vortexSearch"),
      category: document.querySelector("#vortexCategory"),
      start: document.querySelector("#vortexStart"),
      amplify: document.querySelector("#vortexAmplify"),
      random: document.querySelector("#vortexRandom"),
      flood: document.querySelector("#vortexFlood"),
      reset: document.querySelector("#vortexReset"),
      detail: document.querySelector("#vortexDetail"),
      wall: document.querySelector("#vortexWall"),
      log: document.querySelector("#vortexLog"),
    };
    el.ctx = el.canvas.getContext("2d");
    buildCategoryOptions();
    bindEvents();
    seedWall(180);
    renderStats();
    renderDetail(window.DENNO_VORTEX_ARCHIVE[0]);
    renderWall();
    log("物量の渦を初期化しました。");
    requestAnimationFrame(draw);
  });

  function bindEvents() {
    el.query.addEventListener("input", () => {
      state.query = el.query.value.trim().toLowerCase();
      renderStats();
      renderFilteredWall();
    });
    el.category.addEventListener("change", () => {
      state.category = el.category.value;
      renderStats();
      renderFilteredWall();
    });
    el.start.addEventListener("click", () => {
      state.running = !state.running;
      el.start.textContent = state.running ? "渦を一時停止" : "渦を再起動";
      log(state.running ? "渦を再起動しました。" : "渦を一時停止しました。");
    });
    el.amplify.addEventListener("click", () => {
      state.pressure = Math.min(3, state.pressure + 1);
      flood(300 * state.pressure);
      state.pulse = 90;
      log(`想定${state.pressure * 100}%まで増幅しました。`);
      renderStats();
    });
    el.random.addEventListener("click", () => {
      const pool = filtered();
      const item = pool[Math.floor(Math.random() * pool.length)] || window.DENNO_VORTEX_ARCHIVE[0];
      state.selectedIndex = item.number - 1;
      renderDetail(item);
      state.wall.unshift(item);
      state.wall = state.wall.slice(0, 1200);
      renderWall();
      log(`${item.id} を吸引しました。`);
    });
    el.flood.addEventListener("click", () => {
      flood(900);
      state.pulse = 120;
      log("900件シャワーを落としました。");
    });
    el.reset.addEventListener("click", () => {
      state.query = "";
      state.category = "all";
      el.query.value = "";
      el.category.value = "all";
      seedWall(300);
      renderStats();
      renderWall();
      renderDetail(window.DENNO_VORTEX_ARCHIVE[state.selectedIndex] || window.DENNO_VORTEX_ARCHIVE[0]);
      log("絞り込みを解除し、8192件の渦へ戻しました。");
    });
    el.canvas.addEventListener("pointerdown", (event) => {
      const rect = el.canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      const index = Math.floor((x * 8192 + y * 4096 + state.selectedIndex * 17) % window.DENNO_VORTEX_ARCHIVE.length);
      const item = window.DENNO_VORTEX_ARCHIVE[index];
      state.selectedIndex = index;
      renderDetail(item);
      state.wall.unshift(item);
      state.wall = state.wall.slice(0, 1200);
      renderWall();
      log(`Canvasから ${item.id} が飛び出しました。`);
    });
  }

  function buildCategoryOptions() {
    const categories = [...new Set(window.DENNO_VORTEX_ARCHIVE.map((item) => item.category))].sort((a, b) => a.localeCompare(b, "ja"));
    categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      el.category.append(option);
    });
  }

  function filtered() {
    return window.DENNO_VORTEX_ARCHIVE.filter((item) => {
      const categoryMatch = state.category === "all" || item.category === state.category;
      if (!categoryMatch) return false;
      if (!state.query) return true;
      return [
        item.id,
        item.title,
        item.category,
        item.eraMix,
        item.trigger,
        item.action,
        item.copy,
        item.aftermath,
        item.chant,
        item.tags.join(" "),
      ].join(" ").toLowerCase().includes(state.query);
    });
  }

  function seedWall(count) {
    const archive = window.DENNO_VORTEX_ARCHIVE;
    state.wall = Array.from({ length: count }, (_, index) => archive[(index * 97) % archive.length]);
  }

  function flood(amount) {
    const archive = window.DENNO_VORTEX_ARCHIVE;
    const start = (state.lastFlood * 431 + state.selectedIndex * 17) % archive.length;
    for (let i = 0; i < amount; i += 1) {
      state.wall.unshift(archive[(start + i * 29) % archive.length]);
    }
    state.lastFlood += 1;
    state.wall = state.wall.slice(0, 1200);
    renderWall();
  }

  function renderFilteredWall() {
    const pool = filtered();
    state.wall = pool.slice(0, 420);
    if (state.wall.length === 0) seedWall(90);
    renderWall();
    renderDetail(state.wall[0]);
  }

  function renderStats() {
    const meta = window.DENNO_VORTEX_META || {};
    el.count.textContent = String(meta.records || window.DENNO_VORTEX_ARCHIVE.length);
    el.lines.textContent = String(meta.fileLineCount || "?");
    el.pressure.textContent = `${state.pressure * 100}%`;
    el.visible.textContent = String(filtered().length);
  }

  function renderWall() {
    const fragment = document.createDocumentFragment();
    state.wall.forEach((item, index) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "vortex-chip";
      chip.style.setProperty("--chip-color", colors[index % colors.length]);
      chip.textContent = `${item.glyph}${item.number} ${item.title}`;
      chip.addEventListener("click", () => {
        state.selectedIndex = item.number - 1;
        renderDetail(item);
        log(`${item.id} を壁から選択しました。`);
      });
      fragment.append(chip);
    });
    el.wall.replaceChildren(fragment);
  }

  function renderDetail(item) {
    if (!item) return;
    const color = colors[item.number % colors.length];
    el.detail.style.setProperty("--vortex-color", color);
    el.detail.innerHTML = `
      <h3>${escapeHtml(item.title)}</h3>
      <p>${escapeHtml(item.copy)}</p>
      <p><b>発火:</b> ${escapeHtml(item.trigger)} / <b>余波:</b> ${escapeHtml(item.aftermath)}</p>
      <code>${escapeHtml(item.chant)} / ${escapeHtml(item.action)}</code>
      <p><b>座標:</b> ring ${escapeHtml(item.coordinates.ring)}, spoke ${escapeHtml(item.coordinates.spoke)}, layer ${escapeHtml(item.coordinates.layer)} / <b>濃度:</b> ${escapeHtml(item.density)}</p>
    `;
  }

  function draw(time = 0) {
    const ctx = el.ctx;
    if (!ctx) return;
    const canvas = el.canvas;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const archive = window.DENNO_VORTEX_ARCHIVE;
    const samples = Math.min(900, 140 + state.pressure * 220 + Math.max(0, state.pulse));
    const spin = state.running ? time / (1100 - state.pressure * 180) : 0;
    for (let i = 0; i < samples; i += 1) {
      const item = archive[(i * 53 + state.selectedIndex * 7 + Math.floor(time / 90)) % archive.length];
      const angle = spin + i * 0.43;
      const radius = 18 + ((i * 11 + item.density) % 315);
      const wobble = Math.sin(time / 300 + i) * (state.pressure * 4);
      const x = centerX + Math.cos(angle) * (radius + wobble);
      const y = centerY + Math.sin(angle * 1.08) * (radius * 0.62 + wobble);
      ctx.fillStyle = colors[(item.number + i) % colors.length];
      ctx.font = `${10 + (item.number % 6)}px Courier New`;
      ctx.fillText(item.glyph, x, y);
      if (i % 11 === 0) ctx.fillText(String(item.number).padStart(5, "0"), x + 9, y + 5);
    }

    const selected = archive[state.selectedIndex] || archive[0];
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(state.running ? Math.sin(time / 280) * 0.12 : 0);
    ctx.fillStyle = "#fff200";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 6;
    ctx.font = "900 42px Courier New";
    ctx.textAlign = "center";
    ctx.strokeText("VOLUME VORTEX", 0, -24);
    ctx.fillText("VOLUME VORTEX", 0, -24);
    ctx.fillStyle = "#00ffff";
    ctx.font = "900 22px Courier New";
    ctx.fillText(selected.id, 0, 18);
    ctx.fillStyle = "#fff";
    ctx.font = "900 16px Courier New";
    ctx.fillText(selected.title.slice(0, 36), 0, 48);
    ctx.restore();

    ctx.fillStyle = "#000";
    ctx.fillRect(0, canvas.height - 42, canvas.width, 42);
    ctx.fillStyle = "#37ff00";
    ctx.font = "900 22px Courier New";
    const ticker = `>>> ${selected.chant} >>> ${selected.copy} >>> `;
    const offset = (time / 4) % (ticker.length * 12);
    ctx.fillText(ticker + ticker, 20 - offset, canvas.height - 15);

    if (state.pulse > 0) state.pulse -= 1;
    requestAnimationFrame(draw);
  }

  function log(text) {
    const p = document.createElement("p");
    p.textContent = `> ${text}`;
    el.log.prepend(p);
    while (el.log.children.length > 24) el.log.lastElementChild.remove();
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    }[char]));
  }
})();
