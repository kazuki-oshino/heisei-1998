(() => {
  const apps = {
    apology: {
      title: "謝罪会見ジェネレータ.swf",
      status: "決定を押すほど頭を下げ、謝罪文が勝手に増えます。",
      color: "#fff200",
    },
    close: {
      title: "閉じるボタン避け.swf",
      status: "増殖する小窓の×をクリック。外すと広告が増えます。",
      color: "#ff00cc",
    },
    subtitle: {
      title: "空耳字幕メーカー.swf",
      status: "投入テキストを流し込み、画面を謎字幕で埋めます。",
      color: "#00ffff",
    },
    rpg: {
      title: "相互リンクRPG.swf",
      status: "リンク切れと戦い、相互リンク申請を通してください。",
      color: "#37ff00",
    },
    beat: {
      title: "工事中音ゲー.swf",
      status: "落ちてくる工事中看板を下のラインで決定。",
      color: "#ff7a00",
    },
  };

  const state = {
    app: "apology",
    running: false,
    score: Number(localStorage.getItem("denno-flash-arcade-score") || 0),
    combo: 0,
    frame: 0,
    particles: [],
    windows: [],
    subtitles: [],
    notes: [],
    lastSpawn: 0,
    rpg: {
      enemy: "リンク切れ",
      enemyHp: 12,
      playerHp: 18,
      turn: 1,
      message: "リンク切れが あらわれた!",
    },
  };

  let elements = {};
  let audioContext;

  document.addEventListener("DOMContentLoaded", () => {
    const canvas = document.querySelector("#flashArcadeCanvas");
    if (!canvas) return;
    elements = {
      canvas,
      ctx: canvas.getContext("2d"),
      title: document.querySelector("#arcadeTitle"),
      status: document.querySelector("#arcadeStatus"),
      score: document.querySelector("#arcadeScore"),
      combo: document.querySelector("#arcadeCombo"),
      power: document.querySelector("#arcadePower"),
      text: document.querySelector("#arcadeText"),
      start: document.querySelector("#arcadeStart"),
      action: document.querySelector("#arcadeAction"),
      reset: document.querySelector("#arcadeReset"),
      log: document.querySelector("#arcadeLog"),
      tabs: [...document.querySelectorAll("[data-arcade-app]")],
    };

    elements.tabs.forEach((button) => {
      button.addEventListener("click", () => switchApp(button.dataset.arcadeApp));
    });
    elements.start.addEventListener("click", toggleRunning);
    elements.action.addEventListener("click", doAction);
    elements.reset.addEventListener("click", () => resetApp(true));
    elements.canvas.addEventListener("pointerdown", handleCanvasPointer);
    window.addEventListener("keydown", (event) => {
      if (event.code !== "Space" || event.target.matches("input, textarea, select, button")) return;
      if (!document.querySelector("#flash-arcade")?.matches(":hover")) return;
      event.preventDefault();
      doAction();
    });

    switchApp("apology");
    logLine("Flash機能館を起動しました。演目を選んでください。");
    requestAnimationFrame(draw);
  });

  function switchApp(nextApp) {
    if (!apps[nextApp]) return;
    state.app = nextApp;
    state.running = false;
    resetApp(false);
    elements.title.textContent = apps[state.app].title;
    elements.status.textContent = apps[state.app].status;
    elements.start.textContent = "起動";
    elements.tabs.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.arcadeApp === state.app));
    });
    logLine(`${apps[state.app].title} を読み込みました。`);
    updateHud();
  }

  function toggleRunning() {
    state.running = !state.running;
    elements.start.textContent = state.running ? "停止" : "起動";
    logLine(state.running ? "ムービークリップ再生開始。" : "タイムラインを停止しました。");
    beep(state.running ? 520 : 220, 0.05, "square");
  }

  function resetApp(withLog) {
    state.combo = 0;
    state.particles = [];
    state.windows = [];
    state.subtitles = [];
    state.notes = [];
    state.lastSpawn = 0;
    state.rpg = {
      enemy: "リンク切れ",
      enemyHp: 12,
      playerHp: 18,
      turn: 1,
      message: "リンク切れが あらわれた!",
    };
    if (withLog) logLine("巻き戻しました。最初のフレームに戻ります。");
    updateHud();
  }

  function doAction() {
    const power = Number(elements.power.value);
    if (state.app === "apology") apologyAction(power);
    if (state.app === "close") closeAction(power);
    if (state.app === "subtitle") subtitleAction(power);
    if (state.app === "rpg") rpgAction(power);
    if (state.app === "beat") hitBeat();
    updateHud();
  }

  function handleCanvasPointer(event) {
    const rect = elements.canvas.getBoundingClientRect();
    const point = {
      x: ((event.clientX - rect.left) / rect.width) * elements.canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * elements.canvas.height,
    };
    if (state.app === "close") hitWindow(point);
    if (state.app === "subtitle") subtitleBurst(point);
    if (state.app === "rpg") rpgAction(Number(elements.power.value));
    if (state.app === "beat") hitBeat();
    if (state.app === "apology") apologyAction(Number(elements.power.value));
    updateHud();
  }

  function draw(time = 0) {
    state.frame += 1;
    const ctx = elements.ctx;
    const canvas = elements.canvas;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground(ctx, canvas, time);

    if (state.app === "apology") drawApology(ctx, canvas, time);
    if (state.app === "close") drawCloseGame(ctx, canvas, time);
    if (state.app === "subtitle") drawSubtitle(ctx, canvas, time);
    if (state.app === "rpg") drawRpg(ctx, canvas, time);
    if (state.app === "beat") drawBeat(ctx, canvas, time);

    drawParticles(ctx, time);
    requestAnimationFrame(draw);
  }

  function drawBackground(ctx, canvas, time) {
    const app = apps[state.app];
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y += 18) {
      ctx.fillStyle = y % 36 === 0 ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.03)";
      ctx.fillRect(0, y, canvas.width, 8);
    }
    for (let i = 0; i < 22; i += 1) {
      const x = (i * 71 + time / (9 + i)) % (canvas.width + 80) - 40;
      const y = (Math.sin(time / 500 + i) * 0.5 + 0.5) * canvas.height;
      ctx.fillStyle = i % 2 ? app.color : "#fff";
      ctx.fillRect(x, y, 8 + (i % 5) * 5, 8 + (i % 3) * 6);
    }
  }

  function drawApology(ctx, canvas, time) {
    const power = Number(elements.power.value);
    const bow = state.running ? Math.abs(Math.sin(time / 190)) : 0.3;
    ctx.save();
    ctx.translate(canvas.width / 2, 218);
    ctx.rotate(-bow * 0.8);
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -80, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#001eff";
    ctx.fillRect(-48, -36, 96, 132);
    ctx.strokeRect(-48, -36, 96, 132);
    ctx.restore();

    ctx.fillStyle = "#fff200";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 6;
    ctx.font = "900 52px Courier New";
    ctx.textAlign = "center";
    ctx.strokeText("大変申し訳", canvas.width / 2, 80);
    ctx.fillText("大変申し訳", canvas.width / 2, 80);
    ctx.font = "900 28px Courier New";
    ctx.fillStyle = "#00ffff";
    ctx.fillText(`謝罪濃度 ${power * 10}% / 反省フレーム ${state.frame % 999}`, canvas.width / 2, 354);
    drawMarquee(ctx, canvas, "※この謝罪会見はフィクションです ※管理人は寝不足です ※音量注意の気持ちだけあります", time);
  }

  function apologyAction(power) {
    state.score += power * 13;
    state.combo += 1;
    addParticle("すみません!!", 170 + Math.random() * 360, 140 + Math.random() * 120, "#fff200");
    logLine(`謝罪文を${power}倍速で生成しました。`);
    beep(180 + power * 30, 0.05, "sawtooth");
  }

  function drawCloseGame(ctx, canvas, time) {
    if (state.running && time - state.lastSpawn > Math.max(280, 980 - Number(elements.power.value) * 70)) {
      spawnWindow(Number(elements.power.value), false);
      state.lastSpawn = time;
    }
    state.windows.forEach((windowItem) => {
      windowItem.x += windowItem.vx;
      windowItem.y += windowItem.vy;
      if (windowItem.x < 0 || windowItem.x + windowItem.w > canvas.width) windowItem.vx *= -1;
      if (windowItem.y < 34 || windowItem.y + windowItem.h > canvas.height - 50) windowItem.vy *= -1;
      drawAdWindow(ctx, windowItem);
    });
    ctx.fillStyle = "#fff200";
    ctx.font = "900 36px Courier New";
    ctx.fillText("×を押して閉じろ!", 24, 54);
    drawMarquee(ctx, canvas, "閉じるほど増えるかもしれない広告 / ESCキーは効きません / でもスコアは増えます", time);
  }

  function spawnWindow(power, noisy) {
    const w = 130 + Math.random() * 70;
    const h = 76 + Math.random() * 54;
    state.windows.push({
      x: 30 + Math.random() * (elements.canvas.width - w - 60),
      y: 56 + Math.random() * (elements.canvas.height - h - 110),
      w,
      h,
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.8 + power * 0.18),
      vy: (Math.random() > 0.5 ? 1 : -1) * (0.6 + power * 0.14),
      label: ["当選しました", "直リンク禁止", "更新してね", "相互リンク"][Math.floor(Math.random() * 4)],
    });
    state.windows = state.windows.slice(-24);
    if (noisy) {
      logLine("小窓を自分で増やしました。なぜ。");
      beep(720, 0.03, "square");
    }
  }

  function closeAction(power) {
    if (state.windows.length === 0) {
      spawnWindow(power, true);
      spawnWindow(power, false);
      logLine("まず小窓を発生させました。次の決定で閉じられます。");
      return;
    }
    const closed = state.windows.shift();
    state.score += 72 + state.combo * 8;
    state.combo += 1;
    addParticle("AUTO CLOSE", closed.x + closed.w / 2, closed.y + 38, "#37ff00");
    logLine("最前面っぽい小窓を決定ボタンで閉じました。");
    beep(820, 0.04, "triangle");
  }

  function drawAdWindow(ctx, item) {
    ctx.fillStyle = "#ddd";
    ctx.fillRect(item.x, item.y, item.w, item.h);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 4;
    ctx.strokeRect(item.x + 2, item.y + 2, item.w - 4, item.h - 4);
    ctx.fillStyle = "#05006a";
    ctx.fillRect(item.x, item.y, item.w, 24);
    ctx.fillStyle = "#fff";
    ctx.font = "900 14px Courier New";
    ctx.fillText("AD.EXE", item.x + 8, item.y + 17);
    ctx.fillStyle = "#ff001d";
    ctx.fillRect(item.x + item.w - 24, item.y + 4, 18, 16);
    ctx.fillStyle = "#fff";
    ctx.fillText("×", item.x + item.w - 20, item.y + 17);
    ctx.fillStyle = "#000";
    ctx.font = "900 18px Courier New";
    ctx.fillText(item.label, item.x + 10, item.y + 54);
  }

  function hitWindow(point) {
    const hitIndex = state.windows.findIndex((item) => (
      point.x >= item.x + item.w - 27 &&
      point.x <= item.x + item.w - 2 &&
      point.y >= item.y + 1 &&
      point.y <= item.y + 25
    ));
    if (hitIndex >= 0) {
      const [closed] = state.windows.splice(hitIndex, 1);
      state.score += 90 + state.combo * 7;
      state.combo += 1;
      addParticle("CLOSED!", closed.x + closed.w / 2, closed.y + 36, "#37ff00");
      logLine("小窓を閉じました。えらい。");
      beep(840, 0.04, "triangle");
    } else {
      state.combo = 0;
      spawnWindow(Number(elements.power.value), false);
      spawnWindow(Number(elements.power.value), false);
      addParticle("MISS", point.x, point.y, "#ff001d");
      logLine("外しました。小窓が増殖しました。");
      beep(120, 0.06, "sawtooth");
    }
  }

  function drawSubtitle(ctx, canvas, time) {
    if (state.running && state.frame % Math.max(18, 70 - Number(elements.power.value) * 4) === 0) {
      subtitleAction(1);
    }
    state.subtitles.forEach((line) => {
      line.x += line.vx;
      line.y += Math.sin(time / 220 + line.seed) * 0.2;
      line.life -= 1;
      ctx.save();
      ctx.translate(line.x, line.y);
      ctx.rotate(line.rot);
      ctx.font = `900 ${line.size}px "Courier New"`;
      ctx.textAlign = "center";
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 5;
      ctx.strokeText(line.text, 0, 0);
      ctx.fillStyle = line.color;
      ctx.fillText(line.text, 0, 0);
      ctx.restore();
    });
    state.subtitles = state.subtitles.filter((line) => line.life > 0 && line.x < canvas.width + 360);
    ctx.fillStyle = "#fff";
    ctx.font = "900 34px Courier New";
    ctx.fillText("空耳字幕を投入せよ", 38, 58);
    drawMarquee(ctx, canvas, "テキストを入れて決定 / クリック位置にも字幕が落ちます / 意味より勢い", time);
  }

  function subtitleAction(power) {
    const text = elements.text.value.trim() || "意味はないけど泣ける";
    state.subtitles.push({
      text,
      x: -180,
      y: 80 + Math.random() * 260,
      vx: 1.8 + power * 0.7,
      rot: (Math.random() - 0.5) * 0.24,
      size: 24 + Math.random() * 30,
      color: ["#fff200", "#00ffff", "#ff00cc", "#37ff00", "#fff"][Math.floor(Math.random() * 5)],
      life: 360,
      seed: Math.random() * 99,
    });
    state.score += 18 + power;
    state.combo += 1;
    logLine(`「${text}」を字幕として流しました。`);
    beep(480 + power * 18, 0.03, "square");
  }

  function subtitleBurst(point) {
    subtitleAction(Number(elements.power.value));
    const last = state.subtitles[state.subtitles.length - 1];
    last.x = point.x;
    last.y = point.y;
    last.vx = 0.8;
  }

  function drawRpg(ctx, canvas, time) {
    ctx.fillStyle = "#001044";
    ctx.fillRect(32, 46, canvas.width - 64, 242);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 5;
    ctx.strokeRect(32, 46, canvas.width - 64, 242);
    ctx.fillStyle = "#ff001d";
    ctx.fillRect(canvas.width / 2 - 74, 102 + Math.sin(time / 180) * 4, 148, 92);
    ctx.fillStyle = "#fff";
    ctx.font = "900 28px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(state.rpg.enemy, canvas.width / 2, 92);
    ctx.fillStyle = "#000";
    ctx.fillRect(80, 304, canvas.width - 160, 82);
    ctx.strokeStyle = "#fff";
    ctx.strokeRect(80, 304, canvas.width - 160, 82);
    ctx.fillStyle = "#37ff00";
    ctx.font = "900 22px Courier New";
    ctx.textAlign = "left";
    ctx.fillText(`TURN ${state.rpg.turn} / HP ${state.rpg.playerHp} / ENEMY ${state.rpg.enemyHp}`, 104, 334);
    ctx.fillStyle = "#fff";
    ctx.fillText(state.rpg.message, 104, 366);
    drawMarquee(ctx, canvas, "こうげき=決定 / 相互リンク申請で大ダメージ / リンク切れは何度でも蘇る", time);
  }

  function rpgAction(power) {
    const text = elements.text.value.trim() || "相互リンクお願いします";
    const damage = 2 + Math.floor(power / 2) + (text.includes("相互") ? 3 : 0);
    state.rpg.enemyHp -= damage;
    state.score += damage * 21;
    state.combo += 1;
    if (state.rpg.enemyHp <= 0) {
      addParticle("LINK OK!", 360, 160, "#fff200");
      state.rpg.turn += 1;
      state.rpg.enemy = ["404", "無断リンク禁止札", "古いブックマーク", "行方不明バナー"][state.rpg.turn % 4];
      state.rpg.enemyHp = 10 + state.rpg.turn * 3;
      state.rpg.message = `${state.rpg.enemy} が次に出てきた。`;
      logLine(`${text} が通りました。次のリンクへ。`);
      beep(660, 0.07, "triangle");
    } else {
      state.rpg.playerHp = Math.max(1, state.rpg.playerHp - 1);
      state.rpg.message = `${text} で ${damage} ダメージ。`;
      logLine(`申請文を送信。${damage} ダメージ。`);
      beep(360, 0.04, "square");
    }
  }

  function drawBeat(ctx, canvas, time) {
    const hitLine = canvas.height - 82;
    if (state.running && time - state.lastSpawn > Math.max(260, 780 - Number(elements.power.value) * 48)) {
      state.notes.push({
        x: 90 + Math.random() * (canvas.width - 180),
        y: -40,
        speed: 2.5 + Number(elements.power.value) * 0.28,
        label: ["工事中", "NEW", "UP", "近日"][Math.floor(Math.random() * 4)],
      });
      state.lastSpawn = time;
    }
    ctx.strokeStyle = "#fff200";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, hitLine);
    ctx.lineTo(canvas.width, hitLine);
    ctx.stroke();
    state.notes.forEach((note) => {
      note.y += note.speed;
      ctx.fillStyle = "#ffcc00";
      ctx.fillRect(note.x - 48, note.y - 22, 96, 44);
      ctx.strokeStyle = "#000";
      ctx.strokeRect(note.x - 48, note.y - 22, 96, 44);
      ctx.fillStyle = "#000";
      ctx.font = "900 20px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(note.label, note.x, note.y + 7);
    });
    const before = state.notes.length;
    state.notes = state.notes.filter((note) => note.y < canvas.height + 50);
    if (before !== state.notes.length) state.combo = 0;
    ctx.fillStyle = "#fff";
    ctx.font = "900 34px Courier New";
    ctx.textAlign = "left";
    ctx.fillText("ラインで決定!", 30, 56);
    drawMarquee(ctx, canvas, "スペースキーでも決定 / 工事中はリズム / 完成しないほどコンボ", time);
  }

  function hitBeat() {
    const hitLine = elements.canvas.height - 82;
    let best = -1;
    let bestDistance = Infinity;
    state.notes.forEach((note, index) => {
      const distance = Math.abs(note.y - hitLine);
      if (distance < bestDistance) {
        best = index;
        bestDistance = distance;
      }
    });
    if (best >= 0 && bestDistance < 42) {
      const [note] = state.notes.splice(best, 1);
      state.combo += 1;
      state.score += 120 + state.combo * 12;
      addParticle("PERFECT", note.x, hitLine - 32, "#37ff00");
      logLine(`${note.label} をタイミングよく叩きました。`);
      beep(760 + state.combo * 12, 0.035, "triangle");
    } else {
      state.combo = 0;
      addParticle("BAD", 360, hitLine - 36, "#ff001d");
      logLine("タイミングが平成の彼方へ流れました。");
      beep(110, 0.06, "sawtooth");
    }
  }

  function drawAdLibBadge(ctx, x, y, text, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x - 56, y - 18, 112, 36);
    ctx.strokeStyle = "#000";
    ctx.strokeRect(x - 56, y - 18, 112, 36);
    ctx.fillStyle = "#000";
    ctx.font = "900 18px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(text, x, y + 7);
  }

  function drawParticles(ctx) {
    state.particles.forEach((particle) => {
      particle.y -= particle.vy;
      particle.life -= 1;
      drawAdLibBadge(ctx, particle.x, particle.y, particle.text, particle.color);
    });
    state.particles = state.particles.filter((particle) => particle.life > 0);
  }

  function drawMarquee(ctx, canvas, text, time) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, canvas.height - 38, canvas.width, 38);
    ctx.fillStyle = apps[state.app].color;
    ctx.font = "900 20px Courier New";
    const long = `>>> ${text} <<< `;
    const offset = (time / 4) % (long.length * 12);
    ctx.fillText(long + long + long, 18 - offset, canvas.height - 13);
  }

  function addParticle(text, x, y, color) {
    state.particles.push({ text, x, y, color, vy: 1.5 + Math.random() * 1.2, life: 54 });
  }

  function logLine(text) {
    const line = document.createElement("p");
    line.textContent = `> ${text}`;
    elements.log?.prepend(line);
    while (elements.log?.children.length > 18) elements.log.lastElementChild.remove();
  }

  function updateHud() {
    localStorage.setItem("denno-flash-arcade-score", String(state.score));
    elements.score.textContent = String(state.score).padStart(4, "0").slice(-6);
    elements.combo.textContent = String(state.combo).padStart(2, "0");
  }

  function beep(frequency, duration, type) {
    try {
      audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.035, audioContext.currentTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start();
      oscillator.stop(audioContext.currentTime + duration + 0.02);
    } catch {
      // 音が出せない環境でも遊べるように無視します。
    }
  }
})();
