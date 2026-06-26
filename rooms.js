(() => {
  const state = {
    query: "",
    era: "all",
    genre: "all",
    selectedId: "room-001",
    visibleLimit: 400,
  };

  document.addEventListener("DOMContentLoaded", () => {
    const root = document.querySelector("#rooms400");
    if (!root || !window.DENNO_400_ROOMS) return;
    buildGenreOptions();
    bindRoomControls();
    renderRooms();
    selectRoom("room-001");
  });

  function bindRoomControls() {
    document.querySelector("#roomsSearch").addEventListener("input", (event) => {
      state.query = event.target.value.trim().toLowerCase();
      renderRooms();
    });
    document.querySelector("#roomsEra").addEventListener("change", (event) => {
      state.era = event.target.value;
      renderRooms();
    });
    document.querySelector("#roomsGenre").addEventListener("change", (event) => {
      state.genre = event.target.value;
      renderRooms();
    });
    document.querySelector("#roomsRandom").addEventListener("click", () => {
      const room = randomChoice(filteredRooms());
      if (room) selectRoom(room.id, true);
    });
    document.querySelector("#roomsReset").addEventListener("click", () => {
      state.query = "";
      state.era = "all";
      state.genre = "all";
      document.querySelector("#roomsSearch").value = "";
      document.querySelector("#roomsEra").value = "all";
      document.querySelector("#roomsGenre").value = "all";
      renderRooms();
      selectRoom("room-001", true);
      showRoomToast("400室表示へ戻しました");
    });
    document.querySelector("#roomsFavorite").addEventListener("click", () => {
      const room = roomById(state.selectedId);
      if (!room) return;
      toggleFavorite(room.id);
      addSticker(`400室 ${room.number}`, "room400");
      addUpdate(`400室棟で「${room.title}」をお気に入りにしました。`);
      renderRooms();
      renderRoomDetail(room);
    });
    document.querySelector("#roomsCopy").addEventListener("click", async () => {
      const room = roomById(state.selectedId);
      if (!room) return;
      const text = [
        `${room.number} ${room.title}`,
        room.capsule || room.copy,
        room.concept,
        room.exhibit,
        room.visitorAction || room.ritual,
        room.curatorNote,
        `土産: ${room.souvenir || room.artifact}`,
      ].filter(Boolean).join("\n");
      try {
        await navigator.clipboard.writeText(text);
        showRoomToast("展示室メモをコピーしました");
      } catch {
        showRoomToast("コピーできないので詳細欄を選択してください");
      }
    });
    document.querySelector("#roomsGrid").addEventListener("click", (event) => {
      const card = event.target.closest("[data-room-id]");
      if (!card) return;
      selectRoom(card.dataset.roomId, true);
    });
    document.querySelector("#roomsDetail").addEventListener("click", (event) => {
      const button = event.target.closest("[data-room-activate]");
      if (!button) return;
      const room = roomById(state.selectedId);
      if (room) activateRoom(room);
    });
  }

  function buildGenreOptions() {
    const select = document.querySelector("#roomsGenre");
    const genres = [...new Set(window.DENNO_400_ROOMS.map((room) => room.genre))].sort((a, b) => a.localeCompare(b, "ja"));
    genres.forEach((genre) => {
      const option = document.createElement("option");
      option.value = genre;
      option.textContent = genre;
      select.append(option);
    });
  }

  function filteredRooms() {
    return window.DENNO_400_ROOMS.filter((room) => {
      const haystack = roomSearchText(room);
      const matchesQuery = !state.query || haystack.includes(state.query);
      const matchesEra = state.era === "all" || room.era === state.era;
      const matchesGenre = state.genre === "all" || room.genre === state.genre;
      return matchesQuery && matchesEra && matchesGenre;
    });
  }

  function renderRooms() {
    const rooms = filteredRooms();
    const favorites = loadFavorites();
    const grid = document.querySelector("#roomsGrid");
    grid.innerHTML = "";
    rooms.slice(0, state.visibleLimit).forEach((room) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `room400-card ${room.id === state.selectedId ? "is-selected" : ""}`;
      button.dataset.roomId = room.id;
      button.style.setProperty("--room-color", room.color);
      button.innerHTML = `
        <span class="room400-number">${escapeHtml(room.number)}</span>
        <strong>${escapeHtml(room.title)}</strong>
        <small>${escapeHtml(room.era)} / ${escapeHtml(room.genre)} / 濃度${escapeHtml(room.intensity || "?")}</small>
        <em>${favorites.includes(room.id) ? "★ 保存済み" : escapeHtml(room.capsule || room.mood)}</em>
      `;
      grid.append(button);
    });
    document.querySelector("#roomsVisibleCount").textContent = String(rooms.length);
    document.querySelector("#roomsTotalCount").textContent = String(window.DENNO_400_ROOMS.length);
    document.querySelector("#roomsFavoriteCount").textContent = String(favorites.length);
  }

  function selectRoom(id, scrollDetail = false) {
    const room = roomById(id);
    if (!room) return;
    state.selectedId = room.id;
    markVisited(room.id);
    renderRooms();
    renderRoomDetail(room);
    if (scrollDetail) {
      document.querySelector("#roomsDetail").scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  function renderRoomDetail(room) {
    const favorites = loadFavorites();
    const detail = document.querySelector("#roomsDetail");
    detail.style.setProperty("--room-color", room.color);
    detail.dataset.effect = room.effectType || "spark";
    detail.innerHTML = `
      <div class="room400-detail-head">
        <span>${escapeHtml(room.number)}</span>
        <b>${escapeHtml(room.era)} / 濃度${escapeHtml(room.intensity || "?")}</b>
      </div>
      <h3>${escapeHtml(room.title)}</h3>
      <p class="room400-entrance">${escapeHtml(room.entrance || room.slogan)}</p>
      <p class="room400-copy">${escapeHtml(room.concept || room.copy)}</p>
      <div class="room400-visual">
        <div class="room400-symbol">${escapeHtml(room.visual?.symbol || room.anchor)}</div>
        <div>
          <strong>${escapeHtml(room.capsule || room.mood)}</strong>
          <span>${escapeHtml(room.visual?.border || room.warning || "Netscapeでも多分動く")}</span>
        </div>
      </div>
      <div class="room400-idea-stack">
        <section>
          <h4>展示装置</h4>
          <p>${escapeHtml(room.exhibit || room.artifact)}</p>
        </section>
        <section>
          <h4>来場者操作</h4>
          <p>${escapeHtml(room.visitorAction || room.ritual)}</p>
        </section>
        <section>
          <h4>管理人メモ</h4>
          <p>${escapeHtml(room.curatorNote || room.mood)}</p>
        </section>
        <section>
          <h4>異常演出</h4>
          <p>${escapeHtml(room.glitch || room.interaction)} / ${escapeHtml(room.sound || "無音")}</p>
        </section>
      </div>
      <dl>
        <dt>核</dt><dd>${escapeHtml(room.anchor)}</dd>
        <dt>混線</dt><dd>${escapeHtml(room.mixer)}</dd>
        <dt>展示物</dt><dd>${escapeHtml(room.artifact)}</dd>
        <dt>土産</dt><dd>${escapeHtml(room.souvenir || room.ritual)}</dd>
        <dt>秘密</dt><dd>${escapeHtml(room.secret || room.slogan)}</dd>
      </dl>
      <div class="room400-live-stage">
        <button type="button" class="chunky-button room400-activate" data-room-activate>${escapeHtml(room.buttonLabel || "展示を起動")}</button>
        <div class="room400-terminal" data-room-output>${renderTerminal(room.terminal || [room.slogan])}</div>
      </div>
      <div class="room400-tags">${room.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
      <marquee scrollamount="${3 + (Number(room.number) % 8)}">${escapeHtml(room.slogan)} ★ ${escapeHtml(room.exit || "巡回者募集中")} ★ ${favorites.includes(room.id) ? "お気に入り保存済み" : "保存するとシール帳へ"}</marquee>
    `;
    document.querySelector("#roomsFavorite").textContent = favorites.includes(room.id) ? "お気に入り解除" : "お気に入り";
  }

  function activateRoom(room) {
    const detail = document.querySelector("#roomsDetail");
    const output = detail.querySelector("[data-room-output]");
    const effectWords = {
      spark: "蛍光火花",
      stamp: "記念スタンプ",
      terminal: "CGIログ",
      marquee: "高速マーキー",
      counter: "桁あふれ",
      popup: "小窓増殖",
      tile: "背景侵食",
      bbs: "足跡返信",
      midi: "想像MIDI",
      secret: "隠し入口",
    };
    const effect = room.effectType || "spark";
    detail.classList.remove("is-activated");
    void detail.offsetWidth;
    detail.classList.add("is-activated");
    output.innerHTML = renderTerminal([
      ...(room.terminal || []),
      `> ACTIVATE: ${effectWords[effect] || effect}`,
      `> STAMP: ${room.stamp || room.number}`,
      `> WARNING: ${room.warning || room.glitch}`,
    ]);
    addSticker(`${room.number} ${room.stamp || room.title}`, effect);
    addUpdate(`400室棟 ${room.number}号室で「${room.souvenir || room.title}」を起動しました。`);
    showRoomToast(`${room.number}号室を起動しました`);
  }

  function renderTerminal(lines) {
    return lines.map((line) => `<code>${escapeHtml(line)}</code>`).join("");
  }

  function roomSearchText(room) {
    return [
      room.number,
      room.title,
      room.era,
      room.anchor,
      room.mixer,
      room.genre,
      room.mood,
      room.motif,
      room.capsule,
      room.concept,
      room.exhibit,
      room.visitorAction,
      room.artifact,
      room.curatorNote,
      room.glitch,
      room.sound,
      room.secret,
      room.souvenir,
      room.tags?.join(" "),
    ].filter(Boolean).join(" ").toLowerCase();
  }

  function roomById(id) {
    return window.DENNO_400_ROOMS.find((room) => room.id === id);
  }

  function loadFavorites() {
    return JSON.parse(localStorage.getItem("denno-400-favorites") || "[]");
  }

  function saveFavorites(favorites) {
    localStorage.setItem("denno-400-favorites", JSON.stringify([...new Set(favorites)].slice(-400)));
  }

  function toggleFavorite(id) {
    const favorites = loadFavorites();
    saveFavorites(favorites.includes(id) ? favorites.filter((item) => item !== id) : favorites.concat(id));
  }

  function markVisited(id) {
    const visited = JSON.parse(localStorage.getItem("denno-400-visited") || "[]");
    if (!visited.includes(id)) {
      visited.push(id);
      localStorage.setItem("denno-400-visited", JSON.stringify(visited.slice(-400)));
    }
  }

  function addSticker(label, type) {
    const stickers = JSON.parse(localStorage.getItem("denno-stickers") || "[]");
    stickers.push({ label, type, id: `${Date.now()}-${Math.random().toString(16).slice(2)}` });
    localStorage.setItem("denno-stickers", JSON.stringify(stickers.slice(-120)));
  }

  function addUpdate(text) {
    const updates = JSON.parse(localStorage.getItem("denno-updates") || "[]");
    const now = new Date();
    const date = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")}`;
    updates.unshift({ date, text });
    localStorage.setItem("denno-updates", JSON.stringify(updates.slice(0, 60)));
  }

  function showRoomToast(message) {
    const toast = document.querySelector("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    setTimeout(() => toast.classList.remove("is-visible"), 1800);
  }

  function randomChoice(items) {
    return items[Math.floor(Math.random() * items.length)];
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
