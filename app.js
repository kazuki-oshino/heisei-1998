const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const state = {
  motion: true,
  flashPlaying: false,
  scene: 0,
  glitch: 0,
  musicPlaying: false,
  ringIndex: 0,
  raf: new Set(),
  drag: null,
  heatPoints: [],
  game: {
    active: false,
    slow: false,
    score: 0,
    highScore: Number(localStorage.getItem("denno-game-hi") || 0),
    player: { x: 320, y: 310 },
    banners: [],
    lastSpawn: 0,
  },
};

const bootLines = [
  "Loading table-layout.dll ... OK",
  "Checking <marquee> support ... OK",
  "Installing blink tag polyfill ... unnecessary but spiritual",
  "Generating 88x31 banners ... OK",
  "Negotiating 56k modem feelings ... 49333bps",
  "Opening guestbook.cgi ... localStorage mapped",
  "Preparing forbidden background tile ... OK",
  "Launching omoshiro player ... please wait",
  "Warning: color taste not found",
  "Boot complete. Welcome to DENNO-HIHOUKAN.",
];

const scenes = [
  {
    title: "回る寿司ではない回転する文字",
    caption: "意味はない。勢いだけはある。これが当時の正義。",
    palette: ["#ff00cc", "#00ffff", "#fff200", "#37ff00"],
  },
  {
    title: "モデムの叫び",
    caption: "ピーガー音を聞いた気持ちで、四角形が通信しています。",
    palette: ["#001eff", "#ff001d", "#ffffff", "#ff7a00"],
  },
  {
    title: "工事中ダンス",
    caption: "永遠に工事中。でも更新履歴だけは増え続ける。",
    palette: ["#000000", "#fff200", "#ff00cc", "#00ffff"],
  },
  {
    title: "謎の謝罪文",
    caption: "『音量注意』と書く前に音が鳴る、それが古の作法。",
    palette: ["#7b00ff", "#37ff00", "#ffffff", "#ff001d"],
  },
  {
    title: "未読メール98件",
    caption: "全部『相互リンクお願いします』。でも少しうれしい。",
    palette: ["#fff200", "#001eff", "#ffffff", "#ff00cc"],
  },
  {
    title: "令和アプリをテーブル化",
    caption: "角丸カードを全部 ridge にしたら、なぜか安心しました。",
    palette: ["#c0c0c0", "#000000", "#00ffff", "#ff7a00"],
  },
  {
    title: "404盆踊り",
    caption: "消えたリンクのために、今日も小さく踊ります。",
    palette: ["#000000", "#ff001d", "#fff200", "#37ff00"],
  },
  {
    title: "AIが書いた工事中",
    caption: "未来の知性も、結局『ただいま準備中』と言います。",
    palette: ["#00ffff", "#7b00ff", "#ffffff", "#001eff"],
  },
];

const diaries = [
  {
    date: "1998/08/31",
    title: "テーブルの奥に宇宙を見た",
    mood: "眠いけど最高",
    body: "今日は朝からホームページを改造。セル幅を 33% にしたら全部が崩れたけど、逆に味が出た。相互リンクのお願いメールを書く練習もした。あと、背景画像を敷き詰めると心が強くなる。",
  },
  {
    date: "1999/01/03",
    title: "掲示板が荒らされる夢",
    mood: "やや強い",
    body: "初夢で掲示板に『はじめまして』が500件来た。全部にレスを返そうとしたところで目が覚めた。現実の書き込みはゼロ件。でもアクセスカウンターは回っている。つまり世界は見ている。",
  },
  {
    date: "2000/04/12",
    title: "CSSという未知の呪文",
    mood: "半信半疑",
    body: "スタイルシートを覚えた。font-weight: bold; と書くと強くなる。border-style: ridge; と書くと急に公式感が出る。これで日記の未来は明るい。",
  },
  {
    date: "2026/06/26",
    title: "朝のサプライズ仕込み",
    mood: "全力",
    body: "空っぽのフォルダに、昔のインターネットを詰め直した。古い見た目なのに、音も、Canvasも、掲示板も、ドラッグ窓も、隠し部屋も動く。これはもはやホームページというより小さな時代装置。",
  },
  {
    date: "1998/09/04",
    title: "相互リンクの勇気",
    mood: "緊張",
    body: "好きなサイトの管理人さんに相互リンクのお願いを書いた。送信ボタンを押すまで10分かかった。今思うと、あれはインターネットで初めて玄関のチャイムを鳴らした日だった。",
  },
  {
    date: "2002/07/19",
    title: "ガラケーから更新",
    mood: "親指が痛い",
    body: "携帯から短い日記を更新した。句読点を打つだけで冒険。画面は小さいけど、深夜の気持ちはちゃんと入った。",
  },
  {
    date: "2006/11/02",
    title: "プロフを盛りすぎる",
    mood: "自己紹介過多",
    body: "好きなもの、嫌いなもの、今欲しいもの、何でも書いた。読み返すと少し恥ずかしい。でも、あの余白にしか書けない自己紹介があった。",
  },
  {
    date: "2026/06/27",
    title: "令和のブラウザに住む平成",
    mood: "混線中",
    body: "CanvasでFlashの夢を見て、localStorageで掲示板を持ち、WebAudioでMIDIのふりをした。技術は新しいのに、部屋の匂いはなぜか古い。",
  },
];

const ringSites = [
  {
    title: "超個人的タグ打ち研究所",
    url: "http://www.ne.jp/asahi/tag/lab/",
    color: "#fff200",
    body: "HTMLタグを手で打つ喜びを記録する研究所。今日の研究テーマは『brをどこまで連打してよいか』です。",
    banner: "TAG LAB 88x31",
  },
  {
    title: "深夜二時の壁紙倉庫",
    url: "http://homepage2.nifty.com/bg-tile/",
    color: "#00ffff",
    body: "敷き詰めるほど味が出る背景画像を研究。閲覧環境によっては目が覚めます。",
    banner: "BG TILE HEAVEN",
  },
  {
    title: "キリ番保存委員会",
    url: "http://www.geocities.co.jp/kiriban/777/",
    color: "#ff00cc",
    body: "777、1000、12345、全部保存したい。踏んだ方は申告してください。証拠スクショ歓迎。",
    banner: "KIRI-BAN",
  },
  {
    title: "リンク切れ供養塔",
    url: "http://www2.odn.ne.jp/link-memorial/",
    color: "#37ff00",
    body: "かつて存在したページたちを忘れないための巡礼地。青い下線には魂があります。",
    banner: "404 MEMORIES",
  },
  {
    title: "ガラケー待受交換所",
    url: "http://i-mode.example/wallpaper/",
    color: "#ff7a00",
    body: "小さな画面に大きな気持ち。待受、着メロ、短文メールの三点セットです。",
    banner: "i DENNO",
  },
  {
    title: "前略プロフ地下街",
    url: "http://profile.example/zenryaku/",
    color: "#ff88d7",
    body: "自己紹介が長いほど、入り口のネオンが強く光ります。",
    banner: "PROFILE",
  },
  {
    title: "令和逆輸入研究会",
    url: "http://reiwa-retro.invalid/",
    color: "#00ff7a",
    body: "AI、SNS、通知疲れを平成のテーブルに流し込む実験場。",
    banner: "R x H",
  },
];

const fortunes = [
  "大吉: 今日のタグは全部閉じます。tableも崩れません。",
  "中吉: 掲示板に短い感想が届きます。返信は早めが吉。",
  "小吉: 背景画像を少し暗くすると急に見やすくなります。",
  "凶: marqueeを3本同時に走らせると心がざわつきます。",
  "超吉: 777番を踏んだ気配があります。ジュースを買ってよい日です。",
  "電脳吉: localStorageに小さな幸運が保存されました。",
  "深夜吉: 午前2時に書いた文章ほど、翌朝少しだけ光ります。",
  "相互吉: 今日はリンクを貼ると、別のリンクがあなたを見つけます。",
  "素材吉: 背景を敷き詰めるほど、部屋の湿度が上がります。",
  "令和吉: 最新機能を古い見た目で包むと、なぜか長持ちします。",
  "ペット吉: 電脳ペットがあなたのクリックを覚えています。",
  "検索吉: 探していないものほど、青い下線の先にあります。",
];

const musicPresets = {
  neon: [60, 64, 67, 72, 67, 64, 62, 65],
  modem: [76, 76, 72, 69, 72, 81, 79, 76],
  midnight: [57, 60, 64, 67, 69, 67, 64, 60],
  profile: [64, 67, 71, 72, 76, 72, 71, 67],
  kiriban: [55, 62, 67, 74, 79, 74, 67, 62],
  pet: [72, 71, 72, 76, 74, 72, 69, 67],
};

const portalIndex = [
  { title: "おもしろ劇場", href: "#flash", category: "遊び", text: "Flash風 Canvas バグ モデム 工事中" },
  { title: "おもしろFlash機能館", href: "#flash-arcade", category: "遊び", text: "Flash ミニアプリ 謝罪会見 閉じるボタン 空耳字幕 RPG 音ゲー" },
  { title: "物量の渦アーカイブ", href: "#volume-vortex", category: "圧", text: "10万行 物量 渦 300% 増殖 アーカイブ 8192 検索" },
  { title: "管理人日記", href: "#diary", category: "読み物", text: "日記 文章 テーブル 深夜 ホームページ" },
  { title: "掲示板", href: "#bbs", category: "交流", text: "BBS CGI 足跡 キリ番 相互リンク" },
  { title: "平成AI診断", href: "#heisei-ai", category: "令和混線", text: "AI 診断 平成 令和 属性" },
  { title: "素材工房", href: "#sozai", category: "素材", text: "88x31 バナー 素材 直リンク禁止" },
  { title: "ガラケー待受", href: "#keitai", category: "携帯", text: "iモード 着メロ 絵文字 待受" },
  { title: "電脳ペット", href: "#pet", category: "育成", text: "ペット 育成 HTMLタグ 電波 なつき" },
  { title: "メールマガジン", href: "#magazine", category: "交流", text: "メルマガ メール 発行 深夜" },
  { title: "前略プロフィール", href: "#profile", category: "読み物", text: "プロフ 自己紹介 すき にがて" },
  { title: "SNS平成変換機", href: "#converter", category: "令和混線", text: "SNS 投稿 日記 掲示板 ポエム 変換" },
  { title: "Web Ring", href: "#webring", category: "旅", text: "リンク 巡回 個人サイト" },
  { title: "キリ番占い", href: "#fortune", category: "占い", text: "777 カウンター 運勢" },
  { title: "MIDI部屋", href: "#midi", category: "音", text: "WebAudio MIDI 着メロ 音" },
  { title: "壁紙工房", href: "#wallpaper", category: "素材", text: "背景 タイル CSS 壁紙" },
  { title: "アクセス解析", href: "#analytics", category: "管理", text: "忍者ツールズ クリック リンク元 ログ" },
  { title: "時代混線博物館", href: "#museum", category: "令和混線", text: "平成 令和 SNS AI スマホ" },
  { title: "バナー避け", href: "#banner-game", category: "遊び", text: "ゲーム 88x31 避ける スコア" },
  { title: "シール帳", href: "#sticker", category: "収集", text: "コレクション シール 保存" },
  { title: "地下室", href: "#basement", category: "秘密", text: "隠し コマンド 1998 finale" },
];

const timelineItems = [
  { year: "1998", title: "個人ホームページ開館", text: "テーブル、壁紙、MIDI、掲示板。全部を1ページに詰めて世界を作る。" },
  { year: "2001", title: "ガラケー文化流入", text: "待受、着メロ、短いメール。小さい画面へ濃い気持ちを押し込む。" },
  { year: "2005", title: "プロフと足跡の季節", text: "自己紹介が装飾され、交流は足跡として蓄積される。" },
  { year: "2010", title: "SNSが町内会を飲み込む", text: "相互リンクの精神はフォローへ姿を変え、タイムラインが高速化する。" },
  { year: "2026", title: "令和から平成を再起動", text: "AI風診断、ローカル保存、Canvas演出で古い夢を新しいブラウザに復元する。" },
];

const oldThings = ["キリ番", "相互リンク", "前略プロフィール", "着メロ", "直リンク禁止", "掲示板レス", "アクセス解析", "工事中GIF"];
const newThings = ["AI要約", "スマホ決済", "サブスク", "通知バッジ", "クラウド同期", "ショート動画", "生成画像", "ダークモード"];

const stickerSeeds = [
  "WELCOME 1998",
  "キリ番魂",
  "MIDI泣き",
  "相互リンク",
  "令和混線",
  "工事中",
];

const shopItems = [
  { id: "counter", name: "7桁アクセスカウンター", price: 980, text: "数字が増えるだけでサイトが生きている気がします。" },
  { id: "midi", name: "泣けるMIDI風味", price: 1280, text: "薄い音ほど記憶に残る、深夜向けの情緒パーツ。" },
  { id: "bbs", name: "足跡掲示板セット", price: 1500, text: "レスを返すまでがホームページ運営です。" },
  { id: "banner", name: "88×31バナー詰め合わせ", price: 831, text: "相互リンク時代の名刺です。直リンクは心で禁止。" },
  { id: "frame", name: "フレーム分割テンプレ", price: 1998, text: "左メニュー固定、右だけ更新。戻るボタンのことは考えない。" },
  { id: "ai", name: "平成AIお告げ箱", price: 2600, text: "AIっぽい言葉を平成の余白で包みます。" },
];

const partsPool = [
  { rank: "N", name: "点滅NEWアイコン", text: "押し入れから出てきたgif気配。" },
  { rank: "N", name: "メールはこちら封筒", text: "mailtoリンクに勇気を添えます。" },
  { rank: "R", name: "無断リンク禁止札", text: "なぜかリンク文化を強くする札。" },
  { rank: "R", name: "800×600推奨看板", text: "画面サイズに信念を持つ者の証。" },
  { rank: "SR", name: "午前2時ポエム枠", text: "文章が急に青白くなります。" },
  { rank: "SR", name: "令和逆輸入CSS", text: "新しいのに古く見える禁断の部品。" },
  { rank: "SSR", name: "キリ番召喚陣", text: "777に近づくほど光ります。" },
  { rank: "SSR", name: "消えたリンクの地図", text: "404の先にある記憶を表示します。" },
];

const achievements = [
  { id: "visitor", title: "旅人", text: "入口を通過した", check: () => Number(localStorage.getItem("denno-hit-counter") || 0) > 980000 },
  { id: "collector", title: "シール収集家", text: "シールを10枚以上集めた", check: () => loadStickers().length >= 10 },
  { id: "walker", title: "全館散歩", text: "12部屋以上を巡回した", check: () => loadVisitedSections().length >= 12 },
  { id: "shopper", title: "通販常連", text: "通販カートに2品以上入れた", check: () => loadCart().length >= 2 },
  { id: "painter", title: "絵板の人", text: "お絵かき掲示板に投稿した", check: () => Number(localStorage.getItem("denno-oekaki-posts") || 0) >= 1 },
  { id: "historian", title: "更新履歴研究家", text: "更新履歴が20件を超えた", check: () => JSON.parse(localStorage.getItem("denno-updates") || "[]").length >= 20 },
  { id: "pet", title: "電脳飼育員", text: "ペットのなつきが30以上", check: () => loadPet().love >= 30 },
  { id: "morning", title: "朝儀式参加者", text: "朝専用起動儀式を行った", check: () => localStorage.getItem("denno-morning-done") === "yes" },
];

const updateSeeds = [
  { date: "1998.08.31", text: "ホームページを仮オープンしました。まだ何もありませんが全部あります。" },
  { date: "1999.01.03", text: "掲示板を設置しました。荒らしは心の中で削除します。" },
  { date: "2000.04.12", text: "CSSを導入しました。未来の匂いがします。" },
  { date: "2026.06.26", text: "平成と令和を混線させました。ブラウザが時代の圧に耐えています。" },
];

let audioContext;
let musicTimer;
let musicStep = 0;
let scopeBars = Array.from({ length: 48 }, () => 0);

document.addEventListener("DOMContentLoaded", () => {
  initClock();
  initCounter();
  initSplash();
  initHeroCrt();
  initStarfield();
  initCursorSparkle();
  initJumpButtons();
  initFlashTheater();
  initDiary();
  initGuestbook();
  initHeiseiAI();
  initPortal();
  initSozai();
  initKeitai();
  initPet();
  initMagazine();
  initProfile();
  initConverter();
  initShop();
  initThreadGenerator();
  initPurikura();
  initCapsule();
  initPartsGacha();
  initFrames();
  initWebRing();
  initFortune();
  initMusic();
  initWallpaper();
  initAnalytics();
  initMuseum();
  initBannerGame();
  initDesktop();
  initStickers();
  initRally();
  initSiteMap();
  initAdLab();
  initCredits();
  initMorning();
  initOekaki();
  initAchievements();
  initVisitors();
  initGeneratedAssets();
  initLinks();
  initChangelog();
  initSecrets();
  initMotionToggle();
});

function initClock() {
  const clock = $("#clock");
  const update = () => {
    const now = new Date();
    clock.textContent = now.toLocaleTimeString("ja-JP", { hour12: false });
  };
  update();
  setInterval(update, 1000);
  $("#lastUpdate").textContent = new Date().toISOString().slice(0, 10).replaceAll("-", ".");
}

function initCounter() {
  const key = "denno-hit-counter";
  const base = 980000;
  const current = Number(localStorage.getItem(key) || base) + 1;
  localStorage.setItem(key, String(current));
  $("#hitCounter").textContent = String(current).padStart(6, "0");
  $("#slotDisplay").textContent = String(current).padStart(6, "0");
}

function initSplash() {
  const splash = $("#splash");
  const bootLog = $("#bootLog");
  const progress = $("#bootProgress");
  let index = 0;

  const close = () => {
    splash.classList.add("is-hidden");
    setTimeout(() => splash.remove(), 220);
  };

  $("#skipSplash").addEventListener("click", close);
  const timer = setInterval(() => {
    bootLog.textContent += `${bootLines[index]}\n`;
    progress.style.width = `${Math.round(((index + 1) / bootLines.length) * 100)}%`;
    bootLog.scrollTop = bootLog.scrollHeight;
    index += 1;
    if (index >= bootLines.length) {
      clearInterval(timer);
      setTimeout(close, 950);
    }
  }, 260);
}

function initHeroCrt() {
  const canvas = $("#crtCanvas");
  const ctx = canvas.getContext("2d");
  const draw = (time = 0) => {
    ctx.fillStyle = "#041d11";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (let y = 0; y < canvas.height; y += 12) {
      ctx.fillStyle = y % 24 === 0 ? "#063b20" : "#052b18";
      ctx.fillRect(0, y, canvas.width, 6);
    }

    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(Math.sin(time / 900) * 0.08);
    ctx.fillStyle = "#37ff00";
    ctx.font = "bold 34px Courier New";
    ctx.textAlign = "center";
    ctx.fillText("WELCOME", 0, -36);
    ctx.fillStyle = "#fff200";
    ctx.font = "bold 48px Courier New";
    ctx.fillText("1998", 0, 18);
    ctx.fillStyle = "#00ffff";
    ctx.font = "bold 16px Courier New";
    ctx.fillText("PRESS ANY SOUL", 0, 54);
    ctx.restore();

    ctx.strokeStyle = "#ff00cc";
    ctx.lineWidth = 3;
    for (let i = 0; i < 8; i += 1) {
      const r = 26 + i * 17 + Math.sin(time / 260 + i) * 7;
      ctx.beginPath();
      ctx.arc(canvas.width / 2, canvas.height / 2, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

function initStarfield() {
  const canvas = $("#spaceCanvas");
  const ctx = canvas.getContext("2d");
  const stars = Array.from({ length: 140 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: Math.random() * 1.8 + 0.2,
    hue: Math.random() * 360,
  }));

  const resize = () => {
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
  };
  window.addEventListener("resize", resize);
  resize();

  const draw = () => {
    if (!state.motion) {
      requestAnimationFrame(draw);
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const star of stars) {
      star.y += 0.0008 * star.z;
      if (star.y > 1) {
        star.y = 0;
        star.x = Math.random();
      }
      const x = star.x * canvas.width;
      const y = star.y * canvas.height;
      ctx.fillStyle = `hsl(${star.hue}, 100%, 70%)`;
      ctx.fillRect(x, y, 2 * star.z * devicePixelRatio, 2 * star.z * devicePixelRatio);
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

function initCursorSparkle() {
  let last = 0;
  window.addEventListener("pointermove", (event) => {
    if (!state.motion || event.timeStamp - last < 45) return;
    last = event.timeStamp;
    const sparkle = document.createElement("span");
    sparkle.className = "sparkle";
    sparkle.textContent = ["★", "☆", "※", "◆"][Math.floor(Math.random() * 4)];
    sparkle.style.left = `${event.clientX}px`;
    sparkle.style.top = `${event.clientY}px`;
    sparkle.style.setProperty("--spark-x", `${Math.random() * 48 - 24}px`);
    $("#floatingStamps").append(sparkle);
    setTimeout(() => sparkle.remove(), 850);
  }, { passive: true });
}

function initJumpButtons() {
  $$("[data-jump]").forEach((button) => {
    button.addEventListener("click", () => {
      $(button.dataset.jump)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
  $("#panicButton").addEventListener("click", () => spawnDesktopWindow("panic"));
}

function initFlashTheater() {
  const stage = $("#flashStage");
  const ctx = stage.getContext("2d");
  const play = $("#playFlash");
  const next = $("#nextScene");
  const glitch = $("#glitchScene");
  const chaos = $("#chaosRange");
  const list = $("#sceneList");

  scenes.forEach((scene, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${index + 1}. ${scene.title}`;
    button.setAttribute("aria-pressed", index === state.scene ? "true" : "false");
    button.addEventListener("click", () => {
      state.scene = index;
      updateSceneButtons();
      toast(`${scene.title} に切り替えました`);
    });
    list.append(button);
  });

  play.addEventListener("click", () => {
    state.flashPlaying = !state.flashPlaying;
    play.textContent = state.flashPlaying ? "一時停止" : "再生";
    if (state.flashPlaying) blip(440, 0.04, "square");
  });

  next.addEventListener("click", () => {
    state.scene = (state.scene + 1) % scenes.length;
    updateSceneButtons();
    blip(660, 0.04, "triangle");
  });

  glitch.addEventListener("click", () => {
    state.glitch = 38;
    toast("画面にありがたいバグを混ぜました");
    blip(120, 0.08, "sawtooth");
  });

  let lastFrame = performance.now();
  let fps = 0;

  const draw = (time = 0) => {
    const scene = scenes[state.scene];
    const intensity = Number(chaos.value);
    const dt = time - lastFrame;
    lastFrame = time;
    fps = Math.round(1000 / Math.max(dt, 1));
    $("#fpsReadout").textContent = String(Math.min(fps, 99)).padStart(2, "0");
    $("#flashCaption").textContent = scene.caption;

    if (state.flashPlaying && state.motion) {
      drawFlashFrame(ctx, stage, scene, time, intensity);
    } else {
      drawPausedFrame(ctx, stage, scene);
    }

    if (state.glitch > 0) {
      drawGlitch(ctx, stage, state.glitch);
      state.glitch -= 1;
    }
    requestAnimationFrame(draw);
  };
  draw();

  function updateSceneButtons() {
    $$(".scene-list button").forEach((button, index) => {
      button.setAttribute("aria-pressed", index === state.scene ? "true" : "false");
    });
  }
}

function drawFlashFrame(ctx, canvas, scene, time, intensity) {
  const [a, b, c, d] = scene.palette;
  ctx.fillStyle = a;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = b;
  for (let i = 0; i < 18 + intensity * 4; i += 1) {
    const x = (Math.sin(time / (260 + i * 8)) * 0.5 + 0.5) * canvas.width;
    const y = (Math.cos(time / (180 + i * 11)) * 0.5 + 0.5) * canvas.height;
    const size = 18 + ((i * 13 + time / 40) % 72);
    ctx.fillStyle = [a, b, c, d][i % 4];
    ctx.fillRect(x - size / 2, y - size / 2, size, size);
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 3;
    ctx.strokeRect(x - size / 2, y - size / 2, size, size);
  }

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(time / (800 - intensity * 40));
  ctx.fillStyle = c;
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 5;
  ctx.font = "900 54px Courier New";
  ctx.textAlign = "center";
  ctx.strokeText(scene.title, 0, -8);
  ctx.fillText(scene.title, 0, -8);
  ctx.restore();

  ctx.fillStyle = "#000";
  ctx.fillRect(0, canvas.height - 48, canvas.width, 48);
  ctx.fillStyle = d;
  ctx.font = "900 24px monospace";
  const ticker = ">>> " + scene.caption + " <<< ";
  const offset = (time / 4) % (ticker.length * 16);
  ctx.fillText(ticker + ticker + ticker, 20 - offset, canvas.height - 16);
}

function drawPausedFrame(ctx, canvas, scene) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = scene.palette[2];
  ctx.font = "900 46px Courier New";
  ctx.textAlign = "center";
  ctx.fillText("PAUSED", canvas.width / 2, canvas.height / 2 - 8);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 20px Courier New";
  ctx.fillText(scene.title, canvas.width / 2, canvas.height / 2 + 36);
}

function drawGlitch(ctx, canvas, count) {
  for (let i = 0; i < count; i += 1) {
    const y = Math.random() * canvas.height;
    const h = Math.random() * 18 + 4;
    const x = Math.random() * 60 - 30;
    ctx.drawImage(canvas, 0, y, canvas.width, h, x, y, canvas.width, h);
  }
}

function initDiary() {
  const index = $("#diaryIndex");
  const paper = $("#diaryPaper");
  diaries.forEach((entry, entryIndex) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = `${entry.date} ${entry.title}`;
    button.setAttribute("aria-current", entryIndex === 0 ? "true" : "false");
    button.addEventListener("click", () => {
      renderDiary(entryIndex);
    });
    index.append(button);
  });
  renderDiary(0);

  function renderDiary(entryIndex) {
    const entry = diaries[entryIndex];
    $$("#diaryIndex button").forEach((button, index) => {
      button.setAttribute("aria-current", index === entryIndex ? "true" : "false");
    });
    paper.innerHTML = `
      <h3>${entry.date} ${escapeHtml(entry.title)}</h3>
      <p><span class="mood">気分: ${escapeHtml(entry.mood)}</span></p>
      <p>${escapeHtml(entry.body)}</p>
      <p>レス歓迎。相互リンクも歓迎。引用するときは心でリンクしてください。</p>
    `;
  }
}

function initGuestbook() {
  const form = $("#guestbookForm");
  const list = $("#guestbookList");
  const key = "denno-guestbook";
  const seeds = [
    { name: "通りすがり98号", url: "http://example.com/", stamp: "spark", message: "背景がまぶしくて最高です。キリ番ではないですが足跡です。" },
    { name: "深夜のタグ打ち", url: "", stamp: "fire", message: "劇場のテンションが高くて元気が出ました。相互リンクお願いします。" },
  ];

  const load = () => JSON.parse(localStorage.getItem(key) || "null") || seeds;
  const save = (items) => localStorage.setItem(key, JSON.stringify(items.slice(0, 16)));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const item = {
      name: String(data.get("name") || "通りすがり").trim().slice(0, 24),
      url: String(data.get("url") || "").trim().slice(0, 80),
      message: String(data.get("message") || "足跡ぺたり").trim().slice(0, 180),
      stamp: String(data.get("stamp") || "spark"),
      at: new Date().toLocaleString("ja-JP"),
    };
    const items = [item, ...load()];
    save(items);
    form.reset();
    render();
    toast("掲示板に書き込みました");
    blip(880, 0.05, "triangle");
  });

  function render() {
    list.innerHTML = "";
    load().forEach((item, index) => {
      const article = document.createElement("article");
      article.className = "guestbook-entry";
      const stamp = { spark: "★", fire: "炎", ufo: "UFO", heart: "心" }[item.stamp] || "★";
      article.innerHTML = `
        <header>
          <span>No.${String(index + 1).padStart(3, "0")} ${stamp} ${escapeHtml(item.name)}</span>
          <time>${escapeHtml(item.at || "1998/08/31 23:59")}</time>
        </header>
        <p>${escapeHtml(item.message)}</p>
        ${item.url ? `<p><a href="${escapeAttr(item.url)}">${escapeHtml(item.url)}</a></p>` : ""}
      `;
      list.append(article);
    });
  }
  render();
}

function initHeiseiAI() {
  const form = $("#aiForm");
  const title = $("#aiTitle");
  const copy = $("#aiCopy");
  const badge = $("#aiBadge");
  let lastSticker = "DENNO TYPE";

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const handle = String(data.get("handle") || "電脳の旅人").trim().slice(0, 24);
    const mood = String(data.get("mood") || "tag");
    const speed = Number(data.get("speed") || 56);
    const traits = data.getAll("traits").map(String);
    const score = handle.length * 7 + speed + traits.join("").length + mood.length * 13;
    const types = [
      ["爆速タグ打ち職人", "HTMLを手で打つほど運気が上がるタイプ。令和の便利機能も、最終的にはメモ帳へ戻します。"],
      ["キリ番守護者", "数字の並びに意味を見出すタイプ。777を見つけると一日が少し強くなります。"],
      ["MIDI詩人", "音が薄いほど情緒を感じるタイプ。夜中の小さいスピーカーに宇宙があります。"],
      ["令和から来た相互リンク妖精", "クラウドもAIも使うのに、最後は掲示板で挨拶したいタイプです。"],
    ];
    const selected = types[score % types.length];
    const traitCopy = traits.length ? `反応タグ: ${traits.join(" / ")}` : "反応タグ: なし";
    title.textContent = selected[0];
    copy.textContent = `${handle}さんは「${selected[0]}」。${selected[1]} ${traitCopy}。回線霊圧は${speed}kbps級。`;
    lastSticker = `${selected[0]} ${speed}k`;
    badge.textContent = lastSticker;
    badge.style.filter = `hue-rotate(${score % 360}deg)`;
    addUpdate(`平成AI診断で「${selected[0]}」が出ました。`);
    toast("診断結果が出ました");
    blip(720, 0.05, "triangle");
  });

  $("#saveAiBadge").addEventListener("click", () => {
    addSticker(lastSticker, "ai");
  });
}

function initPortal() {
  const categories = [...new Set(portalIndex.map((item) => item.category))];
  const categoryBox = $("#portalCategories");
  const query = $("#portalQuery");

  categories.forEach((category) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = category;
    button.addEventListener("click", () => renderPortal(category));
    categoryBox.append(button);
  });

  $("#portalSearch").addEventListener("click", () => renderPortal(query.value));
  query.addEventListener("keydown", (event) => {
    if (event.key === "Enter") renderPortal(query.value);
  });
  $("#portalLucky").addEventListener("click", () => {
    const pick = portalIndex[Math.floor(Math.random() * portalIndex.length)];
    $(pick.href)?.scrollIntoView({ behavior: "smooth", block: "start" });
    toast(`${pick.title} へ転送しました`);
  });
  renderPortal("");
}

function renderPortal(term) {
  const results = $("#portalResults");
  const normalized = String(term || "").trim().toLowerCase();
  const hits = portalIndex.filter((item) => {
    const haystack = `${item.title} ${item.category} ${item.text}`.toLowerCase();
    return !normalized || haystack.includes(normalized) || item.category.toLowerCase() === normalized;
  });
  results.innerHTML = "";
  (hits.length ? hits : portalIndex).slice(0, 8).forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "portal-result";
    button.innerHTML = `<h4>${escapeHtml(item.title)}</h4><p>${escapeHtml(item.category)} / ${escapeHtml(item.text)}</p>`;
    button.addEventListener("click", () => {
      $(item.href)?.scrollIntoView({ behavior: "smooth", block: "start" });
      addUpdate(`電脳検索で「${item.title}」へ移動しました。`);
    });
    results.append(button);
  });
}

function initSozai() {
  const canvas = $("#badgeCanvas");
  const ctx = canvas.getContext("2d");
  const text = $("#badgeText");
  const theme = $("#badgeTheme");
  const code = $("#badgeCode");
  const draw = () => {
    drawBadge(ctx, canvas, text.value || "DENNO", theme.value, performance.now());
    code.value = `<a href="https://example.invalid/"><img alt="${escapeAttr(text.value || "DENNO")}" width="88" height="31"></a>`;
  };
  text.addEventListener("input", draw);
  theme.addEventListener("input", draw);
  $("#randomBadge").addEventListener("click", () => {
    const words = ["相互リンク", "爆速更新", "NO FRAME", "MIDI部屋", "令和禁止", "工事中"];
    text.value = words[Math.floor(Math.random() * words.length)];
    theme.value = ["rainbow", "metal", "midnight", "school"][Math.floor(Math.random() * 4)];
    draw();
    blip(500, 0.04, "square");
  });
  $("#collectBadge").addEventListener("click", () => addSticker(`88x31 ${text.value || "DENNO"}`, "badge"));

  const dividers = $("#dividerFactory");
  [
    "repeating-linear-gradient(90deg,#ff00cc 0 12px,#00ffff 12px 24px,#fff200 24px 36px)",
    "linear-gradient(90deg,#000,#fff,#000), repeating-linear-gradient(45deg,transparent 0 8px,#ff0 8px 12px)",
    "radial-gradient(circle,#fff 0 2px,transparent 3px) 0 0/18px 18px, #001eff",
  ].forEach((bg) => {
    const strip = document.createElement("div");
    strip.className = "divider-strip";
    strip.style.background = bg;
    dividers.append(strip);
  });
  draw();
}

function drawBadge(ctx, canvas, label, theme, time) {
  const themes = {
    rainbow: ["#ff00cc", "#00ffff", "#fff200", "#37ff00"],
    metal: ["#ffffff", "#777777", "#d9d9d9", "#111111"],
    midnight: ["#000000", "#001eff", "#7b00ff", "#00ffff"],
    school: ["#fff7d1", "#ff001d", "#001eff", "#37ff00"],
  };
  const colors = themes[theme] || themes.rainbow;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const stripe = canvas.width / colors.length;
  colors.forEach((color, index) => {
    ctx.fillStyle = color;
    ctx.fillRect(index * stripe, 0, stripe + 1, canvas.height);
  });
  for (let x = -40; x < canvas.width + 40; x += 28) {
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(x + (time / 40) % 28, 0, 12, canvas.height);
  }
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);
  ctx.fillStyle = theme === "midnight" ? "#fff200" : "#000";
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 5;
  ctx.font = "900 42px Courier New";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeText(label.slice(0, 18), canvas.width / 2, canvas.height / 2);
  ctx.fillText(label.slice(0, 18), canvas.width / 2, canvas.height / 2);
}

function initKeitai() {
  const render = () => drawPhoneWallpaper();
  $("#renderPhone").addEventListener("click", () => {
    render();
    addUpdate("ガラケー待受を更新しました。");
  });
  $("#ringtoneButton").addEventListener("click", () => {
    const notes = [72, 76, 79, 84, 79, 76, 72];
    notes.forEach((note, index) => {
      setTimeout(() => playNote(midiToFreq(note), 0.11, index % 2 ? "square" : "triangle"), index * 120);
    });
    toast("着メロ再生中");
  });
  render();
}

function drawPhoneWallpaper() {
  const canvas = $("#phoneCanvas");
  const ctx = canvas.getContext("2d");
  const title = $("#phoneTitle").value || "電脳秘宝館";
  const message = $("#phoneMessage").value || "キリ番踏んだらメールしてネ";
  const level = Number($("#emojiLevel").value || 5);
  const emojis = ["★", "☆", "♪", "〒", "※", "◆", "◎", "愛"];
  ctx.fillStyle = "#baffdf";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < level * 8; i += 1) {
    ctx.fillStyle = i % 2 ? "#ff00cc" : "#001eff";
    ctx.font = "18px monospace";
    ctx.fillText(emojis[i % emojis.length], (i * 37) % canvas.width, 28 + ((i * 29) % (canvas.height - 42)));
  }
  ctx.fillStyle = "rgba(255,255,255,0.86)";
  ctx.fillRect(18, 48, canvas.width - 36, 206);
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 48, canvas.width - 36, 206);
  ctx.fillStyle = "#ff00cc";
  ctx.font = "900 25px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title.slice(0, 16), canvas.width / 2, 92);
  ctx.fillStyle = "#001eff";
  ctx.font = "900 17px sans-serif";
  wrapCanvasText(ctx, message, canvas.width / 2, 132, 182, 24);
  ctx.fillStyle = "#000";
  ctx.font = "12px monospace";
  ctx.fillText("i-mode DENNO 1998/2026", canvas.width / 2, 292);
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  let line = "";
  for (const char of text) {
    const test = line + char;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      line = char;
      y += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, y);
}

function initPet() {
  const pet = loadPet();
  const commit = (message) => {
    savePet(pet);
    renderPet(pet, message);
  };
  $("#feedPet").addEventListener("click", () => {
    pet.love = clamp(pet.love + 8, 0, 99);
    pet.signal = clamp(pet.signal + 3, 0, 99);
    pet.sleep = clamp(pet.sleep + 4, 0, 99);
    pet.tags += 1;
    commit("HTMLタグを食べました。少しだけレイアウトが強くなりました。");
    addUpdate("電脳ペットにHTMLタグを与えました。");
    blip(520, 0.05, "triangle");
  });
  $("#playPet").addEventListener("click", () => {
    pet.love = clamp(pet.love + 5, 0, 99);
    pet.signal = clamp(pet.signal + 8, 0, 99);
    pet.sleep = clamp(pet.sleep + 10, 0, 99);
    pet.banners += 1;
    commit("88×31バナーを追いかけています。リンク先は不明です。");
    blip(760, 0.04, "square");
  });
  $("#sleepPet").addEventListener("click", () => {
    pet.sleep = clamp(pet.sleep - 25, 0, 99);
    pet.signal = clamp(pet.signal + 2, 0, 99);
    commit("CRTの明かりを消して昼寝しました。");
    playNote(midiToFreq(60), 0.16, "sine");
  });
  $("#petSticker").addEventListener("click", () => addSticker(`PET L${pet.love}/S${pet.signal}`, "pet"));
  renderPet(pet, "まだこちらを見ています。");
  requestAnimationFrame(() => petIdleLoop(pet));
}

function loadPet() {
  return JSON.parse(localStorage.getItem("denno-pet") || "null") || { love: 18, signal: 56, sleep: 12, tags: 0, banners: 0 };
}

function savePet(pet) {
  localStorage.setItem("denno-pet", JSON.stringify(pet));
}

function renderPet(pet, message) {
  $("#petLove").textContent = String(pet.love).padStart(2, "0");
  $("#petSignal").textContent = String(pet.signal).padStart(2, "0");
  $("#petSleep").textContent = String(pet.sleep).padStart(2, "0");
  $("#petMessage").textContent = message;
  drawPet(pet, performance.now());
}

function petIdleLoop(pet) {
  drawPet(pet, performance.now());
  requestAnimationFrame(() => petIdleLoop(pet));
}

function drawPet(pet, time) {
  const canvas = $("#petCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#9edba8";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  for (let y = 0; y < canvas.height; y += 12) ctx.fillRect(0, y, canvas.width, 2);
  ctx.fillStyle = "#1d6f39";
  ctx.fillRect(0, 260, canvas.width, 60);

  const bounce = Math.sin(time / 240) * (pet.sleep > 70 ? 2 : 8);
  const x = canvas.width / 2;
  const y = 150 + bounce;
  ctx.fillStyle = pet.sleep > 70 ? "#7b00ff" : "#fff200";
  ctx.fillRect(x - 58, y - 48, 116, 88);
  ctx.fillStyle = "#ff00cc";
  ctx.fillRect(x - 42, y - 74, 28, 26);
  ctx.fillRect(x + 14, y - 74, 28, 26);
  ctx.fillStyle = "#000";
  const eye = pet.sleep > 70 ? "-" : "■";
  ctx.font = "900 26px Courier New";
  ctx.textAlign = "center";
  ctx.fillText(eye, x - 25, y - 10);
  ctx.fillText(eye, x + 25, y - 10);
  ctx.fillText(pet.love > 60 ? "ω" : "_", x, y + 24);

  ctx.fillStyle = "#001eff";
  ctx.font = "bold 14px Courier New";
  ctx.fillText(`<tag:${pet.tags}>  [bnr:${pet.banners}]`, x, 34);
  for (let i = 0; i < Math.floor(pet.signal / 14); i += 1) {
    ctx.fillStyle = i % 2 ? "#ff00cc" : "#00ffff";
    ctx.fillRect(20 + i * 22, 20, 14, 14 + i * 5);
  }
}

function initConverter() {
  $$("[data-convert]").forEach((button) => {
    button.addEventListener("click", () => {
      const mode = button.dataset.convert;
      const source = $("#modernPost").value.trim() || "今日の作業が少し進んだ。朝に見たらうれしいものを作りたい。";
      const converted = convertPost(source, mode);
      $("#convertedPost").innerHTML = converted.html;
      addUpdate(`SNS投稿を${converted.label}へ変換しました。`);
      if (mode === "poem") addSticker("深夜ポエム", "profile");
      blip(610, 0.05, "triangle");
    });
  });
}

function convertPost(source, mode) {
  const safe = escapeHtml(source);
  const date = new Date().toLocaleDateString("ja-JP");
  if (mode === "bbs") {
    return {
      label: "掲示板",
      html: `<h3>掲示板ログ No.${String(Math.floor(Math.random() * 900) + 100)}</h3><p><b>投稿者:</b> 令和から来た人</p><p>${safe}</p><p>レス: そういう日もありますね。足跡ぺたり。</p>`,
    };
  }
  if (mode === "mag") {
    return {
      label: "メルマガ",
      html: `<h3>DENNO-MAGAZINE 臨時号</h3><p>読者のみなさまへ。</p><p>${safe}</p><p>編集後記: この短い投稿から、なぜか長い余韻が発生しました。</p>`,
    };
  }
  if (mode === "poem") {
    return {
      label: "深夜ポエム",
      html: `<h3>午前2時の青いリンク</h3><p>${safe}</p><p>カーソルの先で、まだ読み込まれていない画像が待っている。</p><p>404でも、心はNot Foundじゃない。</p>`,
    };
  }
  return {
    label: "日記",
    html: `<h3>${date} の日記</h3><p>今日はこんなことがありました。</p><p>${safe}</p><p>短く書くつもりだったのに、ホームページに載せると少しだけ大げさになります。</p>`,
  };
}

function initShop() {
  const shelf = $("#shopShelf");
  shopItems.forEach((item) => {
    const card = document.createElement("article");
    card.className = "shop-item";
    card.innerHTML = `
      <h3>${escapeHtml(item.name)}</h3>
      <p>${escapeHtml(item.text)}</p>
      <span class="shop-price">${item.price}円</span>
      <button type="button" class="chunky-button secondary" data-buy="${escapeAttr(item.id)}">かごへ</button>
    `;
    shelf.append(card);
  });
  shelf.addEventListener("click", (event) => {
    const button = event.target.closest("[data-buy]");
    if (!button) return;
    const item = shopItems.find((entry) => entry.id === button.dataset.buy);
    const cart = loadCart();
    cart.push(item.id);
    saveCart(cart);
    renderCart();
    addSticker(`SHOP ${item.name}`, "shop");
    toast(`${item.name} をかごへ入れました`);
  });
  $("#checkoutCart").addEventListener("click", () => {
    const cart = loadCart();
    const names = cart.map((id) => shopItems.find((item) => item.id === id)?.name).filter(Boolean);
    const body = names.length ? names.join("、") : "まだ何も入っていません";
    $("#magazinePaper").innerHTML = `<h3>注文メール下書き</h3><p>管理人様</p><p>${escapeHtml(body)}を注文したい気持ちです。</p><p>支払いは情緒でお願いします。</p>`;
    $("#magazine").scrollIntoView({ behavior: "smooth", block: "start" });
    addUpdate("平成通販の注文メール下書きを作りました。");
  });
  renderCart();
}

function loadCart() {
  return JSON.parse(localStorage.getItem("denno-cart") || "[]");
}

function saveCart(cart) {
  localStorage.setItem("denno-cart", JSON.stringify(cart.slice(-20)));
}

function renderCart() {
  const cart = loadCart();
  const box = $("#cartItems");
  const total = cart.reduce((sum, id) => sum + (shopItems.find((item) => item.id === id)?.price || 0), 0);
  box.innerHTML = cart.length ? cart.map((id, index) => {
    const item = shopItems.find((entry) => entry.id === id);
    return `<div>${index + 1}. ${escapeHtml(item?.name || id)}</div>`;
  }).join("") : "まだ空です。";
  $("#cartTotal").textContent = String(total);
}

function initThreadGenerator() {
  $("#threadForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get("title") || "平成のホームページを語るスレ").trim().slice(0, 40);
    const topic = String(data.get("topic") || "懐かしいけど新しいものについて").trim().slice(0, 160);
    const replies = makeThreadReplies(topic);
    $("#threadBoard").innerHTML = `
      <article class="thread-post"><header>1 名前: 管理人 ★ 投稿日: 2026/06/26</header><p><b>${escapeHtml(title)}</b></p><p>${escapeHtml(topic)}</p></article>
      ${replies.map((reply, index) => `<article class="thread-post"><header>${index + 2} 名前: 名無しさん@電脳いっぱい 投稿日: 1998/08/${String(10 + index).padStart(2, "0")}</header><p>${escapeHtml(reply)}</p></article>`).join("")}
    `;
    addUpdate(`匿名スレ「${title}」を立てました。`);
  });
  $("#threadForm").dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
}

function makeThreadReplies(topic) {
  const bits = [
    "それは背景画像を敷き詰めればだいたい解決する。",
    "まず掲示板を置こう。話はそれからだ。",
    "令和っぽいけど、テーブルで囲めば平成になると思う。",
    "キリ番踏んだので記念カキコ。",
    "MIDIが鳴った瞬間に理解した。",
    `>>1 ${topic.slice(0, 24)} って言い方がもう良い。`,
    "無断リンク禁止って書いてあるサイトほどリンクしたくなる現象。",
    "このスレ、なぜか朝に読み返したくなる。",
  ];
  return Array.from({ length: 7 }, (_, index) => bits[(index + topic.length) % bits.length]);
}

function initPurikura() {
  const render = () => drawPurikura();
  $("#renderPurikura").addEventListener("click", () => {
    render();
    addUpdate("プリクラ風フォトシールを撮影しました。");
    blip(900, 0.05, "triangle");
  });
  $("#collectPurikura").addEventListener("click", () => addSticker(`プリ ${$("#purikuraName").value || "DENNO"}`, "purikura"));
  render();
}

function drawPurikura() {
  const canvas = $("#purikuraCanvas");
  const ctx = canvas.getContext("2d");
  const name = $("#purikuraName").value || "DENNO";
  const scribble = $("#purikuraScribble").value || "ズッ友リンク";
  const level = Number($("#purikuraLevel").value || 7);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "#ffb7ec");
  gradient.addColorStop(0.5, "#fff200");
  gradient.addColorStop(1, "#00ffff");
  ctx.fillStyle = gradient;
  ctx.fillRect(10, 10, canvas.width - 20, canvas.height - 20);
  ctx.fillStyle = "rgba(255,255,255,0.78)";
  ctx.fillRect(55, 48, canvas.width - 110, canvas.height - 96);
  ctx.strokeStyle = "#ff00cc";
  ctx.lineWidth = 7;
  ctx.strokeRect(55, 48, canvas.width - 110, canvas.height - 96);
  ctx.fillStyle = "#ffe0b8";
  ctx.beginPath();
  ctx.arc(canvas.width / 2, 150, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#001eff";
  ctx.fillRect(canvas.width / 2 - 82, 210, 164, 76);
  ctx.fillStyle = "#000";
  ctx.font = "900 34px Courier New";
  ctx.textAlign = "center";
  ctx.fillText("＾", canvas.width / 2 - 28, 148);
  ctx.fillText("＾", canvas.width / 2 + 28, 148);
  ctx.fillText("▽", canvas.width / 2, 184);
  const stamps = ["★", "☆", "愛", "神", "友", "※", "♪"];
  for (let i = 0; i < level * 8; i += 1) {
    ctx.fillStyle = i % 2 ? "#ff00cc" : "#001eff";
    ctx.font = `${18 + (i % 4) * 5}px sans-serif`;
    ctx.fillText(stamps[i % stamps.length], (i * 61) % canvas.width, 30 + ((i * 43) % (canvas.height - 56)));
  }
  ctx.fillStyle = "#ff001d";
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 5;
  ctx.font = "900 42px sans-serif";
  ctx.strokeText(name, canvas.width / 2, 52);
  ctx.fillText(name, canvas.width / 2, 52);
  ctx.fillStyle = "#7b00ff";
  ctx.font = "900 32px sans-serif";
  ctx.strokeText(scribble, canvas.width / 2, 330);
  ctx.fillText(scribble, canvas.width / 2, 330);
}

function initCapsule() {
  $("#capsuleForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const message = String(data.get("message") || "未来の朝へ。ここまで作ったことを忘れないで。").trim().slice(0, 220);
    const delay = Number(data.get("delay") || 0);
    const capsules = loadCapsules();
    capsules.unshift({ message, openAt: Date.now() + delay * 1000, createdAt: Date.now() });
    localStorage.setItem("denno-capsules", JSON.stringify(capsules.slice(0, 12)));
    renderCapsules();
    addUpdate("タイムカプセルを封印しました。");
  });
  renderCapsules();
  setInterval(renderCapsules, 30000);
}

function loadCapsules() {
  return JSON.parse(localStorage.getItem("denno-capsules") || "[]");
}

function renderCapsules() {
  const list = $("#capsuleList");
  const capsules = loadCapsules();
  list.innerHTML = capsules.length ? "" : "<p>まだ何も封印されていません。</p>";
  capsules.forEach((capsule, index) => {
    const locked = Date.now() < capsule.openAt;
    const remain = Math.max(0, Math.ceil((capsule.openAt - Date.now()) / 1000));
    const entry = document.createElement("article");
    entry.className = `capsule-entry ${locked ? "is-locked" : ""}`;
    entry.innerHTML = locked
      ? `<h3>封印中 No.${index + 1}</h3><p>あと ${remain} 秒で開きます。</p>`
      : `<h3>開封 No.${index + 1}</h3><p>${escapeHtml(capsule.message)}</p>`;
    list.append(entry);
  });
}

function initPartsGacha() {
  const collection = JSON.parse(localStorage.getItem("denno-parts") || "[]");
  renderPartsCollection(collection);
  $("#drawPart").addEventListener("click", () => {
    const ball = $("#partsBall");
    ball.classList.remove("is-spinning");
    void ball.offsetWidth;
    ball.classList.add("is-spinning");
    const part = weightedPart();
    setTimeout(() => {
      ball.textContent = part.rank;
      $("#partsResult").innerHTML = `<h3>${escapeHtml(part.rank)}: ${escapeHtml(part.name)}</h3><p>${escapeHtml(part.text)}</p><button type="button" class="chunky-button secondary" id="collectPartNow">シール帳へ貼る</button>`;
      const parts = JSON.parse(localStorage.getItem("denno-parts") || "[]");
      parts.unshift(part);
      localStorage.setItem("denno-parts", JSON.stringify(parts.slice(0, 30)));
      renderPartsCollection(parts);
      $("#collectPartNow").addEventListener("click", () => addSticker(`${part.rank} ${part.name}`, "parts"));
      addUpdate(`部品ガチャで ${part.name} を引きました。`);
      blip(part.rank === "SSR" ? 980 : 620, 0.08, "square");
    }, 520);
  });
}

function weightedPart() {
  const roll = Math.random();
  const rank = roll > 0.9 ? "SSR" : roll > 0.62 ? "SR" : roll > 0.28 ? "R" : "N";
  const candidates = partsPool.filter((part) => part.rank === rank);
  return randomChoice(candidates);
}

function renderPartsCollection(parts) {
  const box = $("#partsCollection");
  if (!box) return;
  box.innerHTML = parts.length ? "" : "<span class=\"parts-chip\">未所持</span>";
  parts.forEach((part) => {
    const chip = document.createElement("span");
    chip.className = "parts-chip";
    chip.textContent = `${part.rank} ${part.name}`;
    box.append(chip);
  });
}

function initFrames() {
  const pages = {
    home: "<h3>HOME</h3><p>ここはフレームの右側です。左側はずっと残ります。安心と不安が同時にあります。</p>",
    diary: "<h3>DIARY</h3><p>今日も右フレームだけ更新しました。URLは変わらないけど、心は変わります。</p>",
    secret: "<h3>SECRET</h3><p>秘密ページを見つけました。合言葉は 1998 です。</p>",
    exit: "<h3>EXIT?</h3><p>出口を押したはずなのに、フレームの中に別の入口ができました。</p>",
  };
  $$(".frame-menu [data-frame]").forEach((button) => {
    button.addEventListener("click", () => {
      $("#frameMain").innerHTML = pages[button.dataset.frame] || pages.home;
      $("#frameBanner").textContent = randomChoice(["NO FRAME NO LIFE", "LEFT MENU FOREVER", "右だけ更新中", "戻るボタン注意"]);
      addUpdate(`フレーム迷宮で ${button.dataset.frame} を開きました。`);
    });
  });
}

function initMagazine() {
  $("#magForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const reader = String(data.get("reader") || "購読者001").trim().slice(0, 24);
    const topic = String(data.get("topic") || "update");
    const topicText = {
      update: "更新履歴はサイトの心拍です。増えるほど管理人がそこにいた証拠になります。",
      poem: "午前2時、青いリンクをクリックすると、まだ見ぬ誰かの部屋に着く気がします。",
      secret: "隠しページは地図にない押し入れです。知っている人だけが少し誇らしい。",
      reiwa: "令和の速さを平成の余白に流し込むと、便利なのに少し不便で落ち着きます。",
    }[topic];
    const issue = Number(localStorage.getItem("denno-mag-issue") || 0) + 1;
    localStorage.setItem("denno-mag-issue", String(issue));
    $("#magazinePaper").innerHTML = `
      <h3>DENNO-MAGAZINE Vol.${String(issue).padStart(3, "0")}</h3>
      <p>${escapeHtml(reader)} 様</p>
      <p>${escapeHtml(topicText)}</p>
      <p>今週の合言葉: <b>${escapeHtml(randomChoice(["nazo", "kiriban", "finale", "1998"]))}</b></p>
      <p>編集後記: 相互リンクはいつでも心の中で募集中です。</p>
    `;
    addUpdate(`メールマガジン Vol.${String(issue).padStart(3, "0")} を発行しました。`);
    addSticker(`MAG ${String(issue).padStart(3, "0")}`, "mag");
  });
}

function initProfile() {
  $("#profileForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "管理人").trim().slice(0, 18);
    const like = String(data.get("like") || "タグ打ち").trim().slice(0, 24);
    const weak = String(data.get("weak") || "横幅固定").trim().slice(0, 24);
    const modern = String(data.get("modern") || "スマートウォッチ").trim().slice(0, 24);
    const attrs = ["夜型", "相互リンク派", "直書き派", "令和逆輸入", "壁紙過多", "掲示板常駐"];
    const attr = attrs[(name.length + like.length + modern.length) % attrs.length];
    $("#profileCard").innerHTML = `
      <h3>${escapeHtml(name)}の前略プロフィール</h3>
      <dl>
        <dt>HN</dt><dd>${escapeHtml(name)}</dd>
        <dt>属性</dt><dd>${escapeHtml(attr)}</dd>
        <dt>すき</dt><dd>${escapeHtml(like)}</dd>
        <dt>にがて</dt><dd>${escapeHtml(weak)}</dd>
        <dt>装備</dt><dd>${escapeHtml(modern)}を持って平成へ帰る</dd>
        <dt>一言</dt><dd>足跡残してくれたらレスします。たぶん。</dd>
      </dl>
    `;
    addSticker(`PROF ${name}`, "profile");
    addUpdate(`${name}の前略プロフィールを生成しました。`);
  });
}

function initWebRing() {
  const render = () => {
    const site = ringSites[state.ringIndex];
    $("#ringUrl").textContent = site.url;
    $("#ringSite").innerHTML = `
      <h3 style="color:${site.color}; text-shadow:2px 2px #000;">${escapeHtml(site.title)}</h3>
      <span class="mini-banner">${escapeHtml(site.banner)}</span>
      <p>${escapeHtml(site.body)}</p>
      <p><a href="#links">入口</a> | <a href="#bbs">掲示板</a> | <a href="#fortune">キリ番</a></p>
      <marquee scrollamount="6">相互リンク募集中 / バナーは直リンク禁止 / 最終更新: 昨日かもしれない</marquee>
    `;
  };
  $("#ringPrev").addEventListener("click", () => {
    state.ringIndex = (state.ringIndex + ringSites.length - 1) % ringSites.length;
    render();
  });
  $("#ringNext").addEventListener("click", () => {
    state.ringIndex = (state.ringIndex + 1) % ringSites.length;
    render();
  });
  $("#ringRandom").addEventListener("click", () => {
    state.ringIndex = Math.floor(Math.random() * ringSites.length);
    render();
    blip(520, 0.04, "square");
  });
  render();
}

function initFortune() {
  $("#drawFortune").addEventListener("click", () => {
    const slot = $("#slotDisplay");
    const result = $("#fortuneResult");
    let ticks = 0;
    result.textContent = "測定中...";
    const timer = setInterval(() => {
      slot.textContent = String(Math.floor(Math.random() * 999999)).padStart(6, "0");
      ticks += 1;
      blip(240 + ticks * 18, 0.015, "square", 0.025);
      if (ticks >= 24) {
        clearInterval(timer);
        const hit = Number(localStorage.getItem("denno-hit-counter") || 980000);
        slot.textContent = String(hit).padStart(6, "0");
        result.textContent = fortunes[(hit + new Date().getDate()) % fortunes.length];
      }
    }, 55);
  });
}

function initMusic() {
  const scope = $("#midiScope");
  const ctx = scope.getContext("2d");

  $("#playMusic").addEventListener("click", () => {
    startMusic();
  });
  $("#stopMusic").addEventListener("click", () => {
    stopMusic();
  });

  const draw = () => {
    ctx.fillStyle = "#050505";
    ctx.fillRect(0, 0, scope.width, scope.height);
    scopeBars = scopeBars.map((bar) => Math.max(0, bar - 0.025));
    scopeBars.forEach((bar, index) => {
      const w = scope.width / scopeBars.length;
      const h = bar * scope.height;
      const hue = (index * 23 + performance.now() / 30) % 360;
      ctx.fillStyle = `hsl(${hue}, 100%, 55%)`;
      ctx.fillRect(index * w + 2, scope.height - h, w - 4, h);
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.fillRect(index * w + 2, scope.height - h, w - 4, 3);
    });
    requestAnimationFrame(draw);
  };
  draw();
}

function startMusic() {
  if (state.musicPlaying) return;
  audioContext = audioContext || new AudioContext();
  state.musicPlaying = true;
  musicStep = 0;
  scheduleStep();
  toast("ジュークボックス再生中");
}

function stopMusic() {
  state.musicPlaying = false;
  clearTimeout(musicTimer);
  toast("ジュークボックス停止");
}

function scheduleStep() {
  if (!state.musicPlaying) return;
  const preset = $("#musicPreset").value;
  const notes = musicPresets[preset];
  const tempo = Number($("#tempoRange").value);
  const note = notes[musicStep % notes.length];
  playNote(midiToFreq(note), 60 / tempo * 0.72, musicStep % 4 === 0 ? "square" : "triangle");
  scopeBars[musicStep % scopeBars.length] = 0.92;
  scopeBars[(musicStep * 5) % scopeBars.length] = 0.62;
  musicStep += 1;
  musicTimer = setTimeout(scheduleStep, 60000 / tempo);
}

function playNote(freq, duration, type = "square") {
  audioContext = audioContext || new AudioContext();
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.08, audioContext.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
  osc.connect(gain).connect(audioContext.destination);
  osc.start();
  osc.stop(audioContext.currentTime + duration + 0.02);
}

function blip(freq, duration, type = "square", volume = 0.04) {
  try {
    audioContext = audioContext || new AudioContext();
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    osc.connect(gain).connect(audioContext.destination);
    osc.start();
    osc.stop(audioContext.currentTime + duration + 0.02);
  } catch {
    // Browsers require a user gesture before audio. Silence is acceptable here.
  }
}

function midiToFreq(note) {
  return 440 * (2 ** ((note - 69) / 12));
}

function initWallpaper() {
  const preview = $("#wallPreview");
  const code = $("#wallpaperCode");
  const inputs = ["#patternSelect", "#wallColorA", "#wallColorB"].map((selector) => $(selector));

  const build = () => {
    const pattern = $("#patternSelect").value;
    const a = $("#wallColorA").value;
    const b = $("#wallColorB").value;
    const css = makePattern(pattern, a, b);
    preview.style.background = css;
    code.value = `background: ${css};`;
    return css;
  };

  inputs.forEach((input) => input.addEventListener("input", build));
  $("#applyWallpaper").addEventListener("click", () => {
    document.body.classList.add("wallpaper-active");
    document.body.style.setProperty("--custom-wallpaper", build());
    document.body.style.setProperty("--wall-bg", $("#wallColorB").value);
    toast("壁紙をbodyに貼りました");
  });
  $("#copyWallpaper").addEventListener("click", async () => {
    build();
    try {
      await navigator.clipboard.writeText(code.value);
      toast("CSSをクリップボードにコピーしました");
    } catch {
      code.select();
      toast("コピーできない環境なので選択しました");
    }
  });
  build();
}

function makePattern(pattern, a, b) {
  if (pattern === "stars") {
    return `radial-gradient(circle at 8px 8px, ${a} 0 2px, transparent 3px), radial-gradient(circle at 22px 22px, #fff 0 1px, transparent 2px), ${b}`;
  }
  if (pattern === "circuit") {
    return `linear-gradient(90deg, transparent 0 14px, ${a} 14px 17px, transparent 17px 32px), linear-gradient(0deg, transparent 0 14px, ${a} 14px 17px, transparent 17px 32px), ${b}`;
  }
  if (pattern === "hearts") {
    return `radial-gradient(circle at 10px 9px, ${a} 0 6px, transparent 7px), radial-gradient(circle at 20px 9px, ${a} 0 6px, transparent 7px), linear-gradient(45deg, transparent 0 18px, ${a} 18px 27px, transparent 28px), ${b}`;
  }
  return `repeating-conic-gradient(${a} 0 25%, ${b} 0 50%) 0 / 32px 32px`;
}

function initAnalytics() {
  state.heatPoints = JSON.parse(localStorage.getItem("denno-heat") || "[]").slice(-80);
  document.addEventListener("click", (event) => {
    const clicks = Number(localStorage.getItem("denno-clicks") || 0) + 1;
    localStorage.setItem("denno-clicks", String(clicks));
    state.heatPoints.push({ x: event.clientX / Math.max(window.innerWidth, 1), y: event.clientY / Math.max(window.innerHeight, 1), t: Date.now() });
    state.heatPoints = state.heatPoints.slice(-120);
    localStorage.setItem("denno-heat", JSON.stringify(state.heatPoints));
    renderAnalytics();
  }, { passive: true });

  $("#fakeRefreshStats").addEventListener("click", () => {
    localStorage.setItem("denno-stat-bonus", String(Number(localStorage.getItem("denno-stat-bonus") || 0) + Math.floor(Math.random() * 9 + 3)));
    renderAnalytics();
    toast("解析ログを更新しました");
  });
  renderAnalytics();
  requestAnimationFrame(drawHeatMap);
}

function renderAnalytics() {
  const hit = Number(localStorage.getItem("denno-hit-counter") || 980000);
  const clicks = Number(localStorage.getItem("denno-clicks") || 0);
  const bonus = Number(localStorage.getItem("denno-stat-bonus") || 0);
  $("#statToday").textContent = String((hit % 300) + bonus).padStart(3, "0");
  $("#statYesterday").textContent = String(((hit + 97) % 240) + 12).padStart(3, "0");
  $("#statPeak").textContent = String(Math.max(3, (clicks % 29) + 1)).padStart(3, "0");
  $("#statClicks").textContent = String(clicks).padStart(3, "0");
  const refs = [
    "search.yahoo.co.jp / 平成 ホームページ",
    "geocities.example / 相互リンク",
    "bookmark.html / お気に入り",
    "reiwa-sns.invalid / なぜか流入",
    "direct / 手打ちURL",
  ];
  $("#referrerList").innerHTML = refs.map((ref, index) => `<li>${escapeHtml(ref)} <b>${String((hit + clicks + index * 17) % 98 + 1)}</b></li>`).join("");
}

function drawHeatMap() {
  const canvas = $("#heatCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#003b20";
  for (let x = 0; x < canvas.width; x += 20) ctx.fillRect(x, 0, 1, canvas.height);
  for (let y = 0; y < canvas.height; y += 20) ctx.fillRect(0, y, canvas.width, 1);
  state.heatPoints.forEach((point, index) => {
    const age = index / Math.max(state.heatPoints.length, 1);
    const x = point.x * canvas.width;
    const y = point.y * canvas.height;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, 32 + age * 28);
    gradient.addColorStop(0, `rgba(255, 242, 0, ${0.65 + age * 0.25})`);
    gradient.addColorStop(0.45, `rgba(255, 0, 204, ${0.32 + age * 0.2})`);
    gradient.addColorStop(1, "rgba(0, 255, 255, 0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(x - 70, y - 70, 140, 140);
  });
  ctx.fillStyle = "#37ff00";
  ctx.font = "bold 14px Courier New";
  ctx.fillText("CLICK HEAT MAP / DENNO ANALYZER", 12, 22);
  requestAnimationFrame(drawHeatMap);
}

function initMuseum() {
  const rail = $("#timelineRail");
  timelineItems.forEach((item) => {
    const card = document.createElement("article");
    card.className = "timeline-card";
    card.innerHTML = `<time>${escapeHtml(item.year)}</time><div><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.text)}</p></div>`;
    rail.append(card);
  });
  $("#mixButton").addEventListener("click", () => {
    const mix = makeMix();
    $("#mixResult").textContent = mix;
    addUpdate(`時代混線ガチャで「${mix}」が出ました。`);
    blip(640, 0.05, "triangle");
  });
  $("#collectMix").addEventListener("click", () => addSticker($("#mixResult").textContent, "mix"));
}

function makeMix() {
  const oldThing = randomChoice(oldThings);
  const newThing = randomChoice(newThings);
  const verbs = [
    `${newThing}を${oldThing}のバナーで告知`,
    `${oldThing}を${newThing}で自動化`,
    `${newThing}時代の${oldThing}保存委員会`,
    `${oldThing}しか信じない${newThing}入門`,
  ];
  return randomChoice(verbs);
}

function initBannerGame() {
  const canvas = $("#gameCanvas");
  const ctx = canvas.getContext("2d");
  $("#gameHighScore").textContent = String(state.game.highScore).padStart(5, "0");
  $("#startGame").addEventListener("click", () => {
    state.game.active = true;
    state.game.score = 0;
    state.game.banners = [];
    state.game.lastSpawn = 0;
    addUpdate("バナー避けを開始しました。");
  });
  $("#gameSlow").addEventListener("click", (event) => {
    state.game.slow = !state.game.slow;
    event.currentTarget.textContent = state.game.slow ? "通常速度" : "低速モード";
  });
  canvas.addEventListener("pointermove", (event) => {
    const rect = canvas.getBoundingClientRect();
    state.game.player.x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    state.game.player.y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  }, { passive: true });

  const loop = (time = 0) => {
    drawGame(ctx, canvas, time);
    requestAnimationFrame(loop);
  };
  loop();
}

function drawGame(ctx, canvas, time) {
  ctx.fillStyle = "#001818";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(255,255,255,0.08)";
  for (let x = 0; x < canvas.width; x += 32) ctx.fillRect(x, 0, 2, canvas.height);
  for (let y = 0; y < canvas.height; y += 32) ctx.fillRect(0, y, canvas.width, 2);

  if (state.game.active) {
    const spawnDelay = state.game.slow ? 760 : 520;
    if (time - state.game.lastSpawn > spawnDelay) {
      state.game.banners.push({
        x: Math.random() * (canvas.width - 96),
        y: -36,
        w: 88 + Math.random() * 40,
        h: 31,
        speed: (state.game.slow ? 1.3 : 2.2) + Math.random() * 2,
        hue: Math.random() * 360,
        text: randomChoice(["CLICK", "HOT", "MIDI", "BBS", "AI", "LINK"]),
      });
      state.game.lastSpawn = time;
    }

    state.game.score += state.game.slow ? 1 : 2;
    state.game.banners.forEach((banner) => {
      banner.y += banner.speed;
    });
    state.game.banners = state.game.banners.filter((banner) => banner.y < canvas.height + 40);

    const p = state.game.player;
    for (const banner of state.game.banners) {
      if (p.x > banner.x - 10 && p.x < banner.x + banner.w + 10 && p.y > banner.y - 10 && p.y < banner.y + banner.h + 10) {
        state.game.active = false;
        state.game.highScore = Math.max(state.game.highScore, state.game.score);
        localStorage.setItem("denno-game-hi", String(state.game.highScore));
        addSticker(`SCORE ${state.game.score}`, "game");
        addUpdate(`バナー避けで ${state.game.score} 点を記録しました。`);
        toast("バナーに当たりました");
        blip(90, 0.12, "sawtooth");
      }
    }
  }

  state.game.banners.forEach((banner) => drawFallingBanner(ctx, banner));
  const p = state.game.player;
  ctx.fillStyle = "#fff";
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 16);
  ctx.lineTo(p.x + 13, p.y + 18);
  ctx.lineTo(p.x + 2, p.y + 12);
  ctx.lineTo(p.x - 7, p.y + 22);
  ctx.lineTo(p.x - 13, p.y + 17);
  ctx.lineTo(p.x - 3, p.y + 8);
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
  ctx.fillStyle = "#fff200";
  ctx.font = "bold 18px Courier New";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(state.game.active ? "AVOID THE BANNERS" : "PRESS START", 16, 28);
  $("#gameScore").textContent = String(state.game.score).padStart(5, "0");
  $("#gameHighScore").textContent = String(state.game.highScore).padStart(5, "0");
}

function drawFallingBanner(ctx, banner) {
  ctx.fillStyle = `hsl(${banner.hue}, 100%, 55%)`;
  ctx.fillRect(banner.x, banner.y, banner.w, banner.h);
  ctx.fillStyle = `hsl(${(banner.hue + 120) % 360}, 100%, 52%)`;
  ctx.fillRect(banner.x + 6, banner.y + 5, banner.w - 12, banner.h - 10);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2;
  ctx.strokeRect(banner.x, banner.y, banner.w, banner.h);
  ctx.fillStyle = "#000";
  ctx.font = "900 16px Courier New";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(banner.text, banner.x + banner.w / 2, banner.y + banner.h / 2 + 1);
}

function initStickers() {
  if (!localStorage.getItem("denno-stickers")) {
    localStorage.setItem("denno-stickers", JSON.stringify(stickerSeeds.map((label, index) => ({ label, type: "seed", id: `seed-${index}` }))));
  }
  $("#dailySticker").addEventListener("click", () => addSticker(randomChoice(stickerSeeds.concat(oldThings, newThings)), "daily"));
  $("#sortStickers").addEventListener("click", () => {
    const stickers = loadStickers().sort((a, b) => a.label.localeCompare(b.label, "ja"));
    saveStickers(stickers);
    renderStickers();
  });
  $("#clearStickers").addEventListener("click", () => {
    saveStickers([]);
    renderStickers();
    addUpdate("シール帳を白紙に戻しました。");
  });
  renderStickers();
}

function loadStickers() {
  return JSON.parse(localStorage.getItem("denno-stickers") || "[]");
}

function saveStickers(stickers) {
  localStorage.setItem("denno-stickers", JSON.stringify(stickers.slice(-80)));
}

function addSticker(label, type = "misc") {
  const stickers = loadStickers();
  stickers.push({ label: String(label).slice(0, 36), type, id: `${Date.now()}-${Math.random().toString(16).slice(2)}` });
  saveStickers(stickers);
  renderStickers();
  toast("シール帳に貼りました");
}

function renderStickers() {
  const album = $("#stickerAlbum");
  if (!album) return;
  const stickers = loadStickers();
  album.innerHTML = stickers.length ? "" : "<p>まだ白紙です。</p>";
  stickers.forEach((sticker, index) => {
    const el = document.createElement("span");
    el.className = "sticker";
    el.textContent = sticker.label;
    el.style.setProperty("--tilt", `${(index % 7) - 3}deg`);
    el.style.background = stickerColor(sticker.type, index);
    album.append(el);
  });
}

function initRally() {
  const observer = new IntersectionObserver((entries) => {
    const visited = loadVisitedSections();
    let changed = false;
    entries.forEach((entry) => {
      if (entry.isIntersecting && entry.target.id && !visited.includes(entry.target.id)) {
        visited.push(entry.target.id);
        changed = true;
      }
    });
    if (changed) {
      localStorage.setItem("denno-visited", JSON.stringify(visited));
      renderRally();
    }
  }, { threshold: 0.42 });
  $$("main section[id]").forEach((section) => observer.observe(section));
  $("#claimRallyReward").addEventListener("click", () => {
    const visited = loadVisitedSections();
    if (visited.length >= 12) {
      addSticker(`全館${visited.length}部屋`, "rally");
      $("#rallyMessage").textContent = "景品として全館シールを渡しました。まだ先があります。";
      launchFinale();
    } else {
      $("#rallyMessage").textContent = `あと ${12 - visited.length} 部屋ほど歩くと景品です。`;
    }
  });
  renderRally();
}

function loadVisitedSections() {
  return JSON.parse(localStorage.getItem("denno-visited") || "[]");
}

function renderRally() {
  const grid = $("#rallyGrid");
  if (!grid) return;
  const sections = $$("main section[id]").map((section) => ({ id: section.id, label: section.querySelector("h2")?.textContent || section.id }));
  const visited = loadVisitedSections();
  grid.innerHTML = "";
  sections.forEach((section, index) => {
    const stamp = document.createElement("span");
    stamp.className = `rally-stamp ${visited.includes(section.id) ? "is-visited" : ""}`;
    stamp.style.setProperty("--tilt", `${(index % 5) - 2}deg`);
    stamp.textContent = visited.includes(section.id) ? `${section.label} 済` : section.label;
    grid.append(stamp);
  });
  const percent = Math.round((visited.length / Math.max(sections.length, 1)) * 100);
  $("#rallyMeter").style.width = `${percent}%`;
  $("#rallyMessage").textContent = `${visited.length}/${sections.length} 部屋を巡回済み。`;
}

function initSiteMap() {
  let seed = Math.random() * 1000;
  $("#shuffleMap").addEventListener("click", () => {
    seed = Math.random() * 1000;
    drawSiteMap(seed);
    addUpdate("サイトマップ迷路を組み替えました。");
  });
  $("#mapToRandom").addEventListener("click", () => {
    const links = $$(".nav-box a").map((link) => link.getAttribute("href")).filter(Boolean);
    const href = randomChoice(links);
    $(href)?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  drawSiteMap(seed);
}

function drawSiteMap(seed) {
  const canvas = $("#mapCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const nodes = $$(".nav-box a").slice(0, 28).map((link, index) => {
    const angle = (index / 28) * Math.PI * 2 + seed;
    const radius = 115 + (index % 5) * 23;
    return {
      label: link.textContent.slice(0, 6),
      x: canvas.width / 2 + Math.cos(angle) * radius,
      y: canvas.height / 2 + Math.sin(angle * 1.17) * radius * 0.72,
    };
  });
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = "rgba(0,255,255,0.38)";
  ctx.lineWidth = 2;
  nodes.forEach((node, index) => {
    const next = nodes[(index * 7 + 3) % nodes.length];
    ctx.beginPath();
    ctx.moveTo(node.x, node.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
  });
  nodes.forEach((node, index) => {
    ctx.fillStyle = index % 2 ? "#ff00cc" : "#fff200";
    ctx.fillRect(node.x - 22, node.y - 14, 44, 28);
    ctx.strokeStyle = "#fff";
    ctx.strokeRect(node.x - 22, node.y - 14, 44, 28);
    ctx.fillStyle = "#000";
    ctx.font = "900 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(node.label, node.x, node.y);
  });
}

function initAdLab() {
  const form = $("#adForm");
  const render = () => {
    const data = new FormData(form);
    const product = String(data.get("product") || "電脳秘宝館").slice(0, 24);
    const pitch = String(data.get("pitch") || "朝のテンションを強制起動").slice(0, 40);
    const pressure = Number(data.get("pressure") || 7);
    const ad = $("#adPreview");
    ad.innerHTML = `<div>${escapeHtml(product)}</div><small>${escapeHtml(pitch)}</small><marquee scrollamount="${pressure + 2}">今すぐクリック / 登録無料っぽい / 相互リンク歓迎</marquee>`;
    ad.classList.toggle("pressure", pressure > 6);
    ad.style.filter = `saturate(${1 + pressure / 5}) contrast(${1 + pressure / 18})`;
  };
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    render();
    addUpdate("平成広告を生成しました。");
  });
  form.addEventListener("input", render);
  $("#adToSticker").addEventListener("click", () => addSticker(`AD ${new FormData(form).get("product") || "広告"}`, "ad"));
  render();
}

function initCredits() {
  renderCredits();
  $("#rerollCredits").addEventListener("click", () => {
    const count = Number(localStorage.getItem("denno-credit-extra") || 0) + 1;
    localStorage.setItem("denno-credit-extra", String(count));
    renderCredits();
  });
  $("#creditsFinale").addEventListener("click", () => {
    launchFinale();
    addUpdate("スタッフロールに拍手しました。");
  });
}

function renderCredits() {
  const base = [
    ["総監督", "朝に驚いてほしい気持ち"],
    ["美術", "ridge border 職人会"],
    ["音楽", "WebAudioなのにMIDIと言い張る部"],
    ["脚本", "午前2時の管理人日記"],
    ["特殊効果", "Canvasと謎の勢い"],
    ["提供", "相互リンク募集中"],
  ];
  const extras = Number(localStorage.getItem("denno-credit-extra") || 0);
  for (let i = 0; i < extras; i += 1) {
    base.push([randomChoice(["リンク監修", "キリ番顧問", "背景画像師", "令和混線係", "掲示板保守"]), randomChoice(oldThings.concat(newThings))]);
  }
  $("#creditsRoll").innerHTML = `<h3>DENNO HIHOUKAN 1998</h3>${base.map(([role, name]) => `<p>${escapeHtml(role)}<br>${escapeHtml(name)}</p>`).join("")}<h3>THANK YOU FOR VISITING</h3>`;
}

function initMorning() {
  $("#runMorning").addEventListener("click", () => {
    const visited = loadVisitedSections().length;
    const stickers = loadStickers().length;
    const hit = Number(localStorage.getItem("denno-hit-counter") || 980000);
    const density = (visited * 7 + stickers * 5 + hit) % 100;
    $("#morningMessage").textContent = `本日の電脳濃度は ${density}% です。${density > 66 ? "かなり濃い朝です。" : density > 33 ? "ほどよく平成です。" : "まだ余白があります。"}`;
    localStorage.setItem("denno-morning-done", "yes");
    addSticker(`朝濃度${density}%`, "morning");
    addUpdate(`朝専用起動儀式で電脳濃度 ${density}% を観測しました。`);
    launchFinale();
  });
  $("#morningBookmark").addEventListener("click", () => {
    const word = randomChoice(["nazo", "1998", "kiriban", "finale", "frame", "morning"]);
    $("#morningMessage").textContent = `今日の合言葉は「${word}」。地下室や端末で試すと何か起きるかもしれません。`;
  });
}

function initOekaki() {
  const canvas = $("#oekakiCanvas");
  const ctx = canvas.getContext("2d");
  let drawing = false;
  let last = null;
  const reset = () => {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "rgba(0,30,255,0.05)";
    for (let x = 0; x < canvas.width; x += 32) ctx.fillRect(x, 0, 1, canvas.height);
    for (let y = 0; y < canvas.height; y += 32) ctx.fillRect(0, y, canvas.width, 1);
    ctx.fillStyle = "#aaa";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText("OEKAKI BBS", 18, 30);
  };
  const point = (event) => {
    const rect = canvas.getBoundingClientRect();
    return { x: ((event.clientX - rect.left) / rect.width) * canvas.width, y: ((event.clientY - rect.top) / rect.height) * canvas.height };
  };
  canvas.addEventListener("pointerdown", (event) => {
    drawing = true;
    last = point(event);
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!drawing) return;
    const p = point(event);
    ctx.strokeStyle = $("#drawColor").value;
    ctx.lineWidth = Number($("#drawSize").value);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last = p;
  });
  window.addEventListener("pointerup", () => {
    drawing = false;
    last = null;
  });
  $("#clearOekaki").addEventListener("click", reset);
  $("#stampOekaki").addEventListener("click", () => {
    const stamps = ["祝", "神", "愛", "NEW", "BBS", "98"];
    ctx.fillStyle = $("#drawColor").value;
    ctx.font = `900 ${Number($("#drawSize").value) * 5}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(randomChoice(stamps), Math.random() * canvas.width, 60 + Math.random() * (canvas.height - 90));
  });
  $("#saveOekaki").addEventListener("click", () => {
    const count = Number(localStorage.getItem("denno-oekaki-posts") || 0) + 1;
    localStorage.setItem("denno-oekaki-posts", String(count));
    addSticker(`絵板投稿${count}`, "oekaki");
    addVisitorLine("お絵かき掲示板に新作が投稿されました。");
    addUpdate(`お絵かき掲示板に投稿 No.${count} が追加されました。`);
  });
  reset();
}

function initAchievements() {
  $("#refreshAchievements").addEventListener("click", renderAchievements);
  $("#awardAchievementSticker").addEventListener("click", () => {
    const unlocked = achievements.filter((achievement) => achievement.check());
    addSticker(`称号${unlocked.length}/${achievements.length}`, "achievement");
  });
  renderAchievements();
}

function renderAchievements() {
  const list = $("#achievementList");
  if (!list) return;
  const unlocked = achievements.filter((achievement) => achievement.check());
  list.innerHTML = "";
  achievements.forEach((achievement) => {
    const ok = achievement.check();
    const card = document.createElement("article");
    card.className = `achievement-card ${ok ? "is-unlocked" : ""}`;
    card.innerHTML = `<h3>${ok ? "授与" : "未授与"}: ${escapeHtml(achievement.title)}</h3><p>${escapeHtml(achievement.text)}</p>`;
    list.append(card);
  });
  $("#achievementSummary").textContent = `${unlocked.length}/${achievements.length} 個の称号を取得済み。`;
}

function initVisitors() {
  if (!localStorage.getItem("denno-visitors")) {
    localStorage.setItem("denno-visitors", JSON.stringify([
      { at: Date.now(), name: "通りすがり98号", text: "入口の色で目が覚めました。" },
      { at: Date.now(), name: "午前二時", text: "MIDI部屋に住みたいです。" },
    ]));
  }
  $("#summonVisitor").addEventListener("click", () => {
    addVisitorLine(randomVisitorText());
  });
  $("#visitorToBbs").addEventListener("click", () => {
    const visitors = loadVisitors();
    const latest = visitors[0];
    if (!latest) return;
    const key = "denno-guestbook";
    const items = JSON.parse(localStorage.getItem(key) || "[]");
    items.unshift({ name: latest.name, url: "", stamp: "spark", message: latest.text, at: new Date(latest.at).toLocaleString("ja-JP") });
    localStorage.setItem(key, JSON.stringify(items.slice(0, 16)));
    initGuestbookRefresh();
    addUpdate("来訪者ログを掲示板へ転載しました。");
  });
  renderVisitors();
  setInterval(() => {
    const noise = Number($("#visitorNoise")?.value || 5);
    if (Math.random() * 12 < noise) addVisitorLine(randomVisitorText(), false);
  }, 12000);
}

function initGuestbookRefresh() {
  const list = $("#guestbookList");
  if (!list) return;
  const items = JSON.parse(localStorage.getItem("denno-guestbook") || "[]");
  list.innerHTML = "";
  items.forEach((item, index) => {
    const article = document.createElement("article");
    article.className = "guestbook-entry";
    article.innerHTML = `<header><span>No.${String(index + 1).padStart(3, "0")} ★ ${escapeHtml(item.name)}</span><time>${escapeHtml(item.at || "")}</time></header><p>${escapeHtml(item.message)}</p>`;
    list.append(article);
  });
}

function loadVisitors() {
  return JSON.parse(localStorage.getItem("denno-visitors") || "[]");
}

function addVisitorLine(text, loud = true) {
  const names = ["通りすがり", "深夜の人", "相互リンク希望", "令和迷子", "キリ番待機中", "素材屋見習い"];
  const visitors = loadVisitors();
  visitors.unshift({ at: Date.now(), name: randomChoice(names), text });
  localStorage.setItem("denno-visitors", JSON.stringify(visitors.slice(0, 30)));
  renderVisitors();
  if (loud) toast("来訪者ログが増えました");
}

function randomVisitorText() {
  return randomChoice([
    "キリ番ではないですが足跡です。",
    "背景が強くて朝に効きます。",
    "このバナー、なぜか保存したい。",
    "令和なのに左メニューがあって安心しました。",
    "電脳ペットがこっちを見ていました。",
    "隠しコマンドを探しに来ました。",
  ]);
}

function renderVisitors() {
  const log = $("#visitorLog");
  if (!log) return;
  const visitors = loadVisitors();
  log.innerHTML = visitors.map((visitor) => `<div class="visitor-line"><b>${escapeHtml(visitor.name)}</b> ${escapeHtml(new Date(visitor.at).toLocaleTimeString("ja-JP"))}<br>${escapeHtml(visitor.text)}</div>`).join("");
}

function initGeneratedAssets() {
  $("#applyGeneratedTile").addEventListener("click", () => {
    document.body.classList.add("wallpaper-active");
    document.body.style.setProperty("--custom-wallpaper", "url('./assets/retro-tile-sheet.png')");
    document.body.style.setProperty("--wall-bg", "#050018");
    addUpdate("AI生成背景タイルを全体に貼りました。");
    toast("生成タイルを貼りました");
  });
  $("#collectGeneratedMascot").addEventListener("click", () => {
    addSticker("AI電脳マスコット", "generated");
    addVisitorLine("生成マスコットがシール帳に住み始めました。");
  });
}

function stickerColor(type, index) {
  const map = {
    ai: "linear-gradient(135deg,#00ffff,#ff00cc)",
    badge: "linear-gradient(90deg,#fff200,#ff7a00)",
    mag: "linear-gradient(135deg,#fff,#c5e5ff)",
    profile: "linear-gradient(135deg,#ffe4fb,#fff200)",
    pet: "linear-gradient(135deg,#9edba8,#fff200)",
    shop: "linear-gradient(135deg,#fff7d1,#ff7a00)",
    purikura: "linear-gradient(135deg,#ffb7ec,#00ffff)",
    parts: "linear-gradient(135deg,#fff200,#37ff00)",
    rally: "linear-gradient(135deg,#fff,#37ff00)",
    ad: "linear-gradient(135deg,#f00,#fff200)",
    morning: "linear-gradient(135deg,#ff7a00,#fff200)",
    oekaki: "linear-gradient(135deg,#fff,#ffb7ec)",
    achievement: "linear-gradient(135deg,#fff7d1,#fff200)",
    generated: "linear-gradient(135deg,#00ffff,#ff00cc,#fff200)",
    mix: "linear-gradient(135deg,#001eff,#37ff00)",
    game: "linear-gradient(135deg,#000,#ff001d)",
    daily: "linear-gradient(135deg,#37ff00,#fff200)",
  };
  return map[type] || (index % 2 ? "#fff200" : "#00ffff");
}

function initChangelog() {
  if (!localStorage.getItem("denno-updates")) {
    localStorage.setItem("denno-updates", JSON.stringify(updateSeeds));
  }
  $("#addFakeUpdate").addEventListener("click", () => {
    const texts = [
      "隠しページの奥にさらに隠し気配を追加しました。",
      "バナーを1pxだけ強くしました。",
      "メルマガのテンションを平成寄りに調整しました。",
      "アクセス解析にそれっぽい数字を増やしました。",
      "令和の概念を少しだけテーブルレイアウトへ流しました。",
    ];
    addUpdate(randomChoice(texts));
  });
  $("#rewindUpdates").addEventListener("click", () => {
    localStorage.setItem("denno-updates", JSON.stringify(updateSeeds));
    renderUpdates();
    toast("更新履歴を1998へ巻き戻しました");
  });
  renderUpdates();
}

function addUpdate(text) {
  const list = JSON.parse(localStorage.getItem("denno-updates") || JSON.stringify(updateSeeds));
  const now = new Date();
  const date = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, "0")}.${String(now.getDate()).padStart(2, "0")}`;
  list.unshift({ date, text });
  localStorage.setItem("denno-updates", JSON.stringify(list.slice(0, 40)));
  renderUpdates();
}

function renderUpdates() {
  const log = $("#updateLog");
  if (!log) return;
  const list = JSON.parse(localStorage.getItem("denno-updates") || JSON.stringify(updateSeeds));
  log.innerHTML = list.map((item) => `<article><time>${escapeHtml(item.date)}</time><p>${escapeHtml(item.text)}</p></article>`).join("");
}

function initDesktop() {
  const area = $("#desktopArea");
  area.addEventListener("pointerdown", (event) => {
    const handle = event.target.closest(".drag-handle");
    if (!handle) return;
    const win = handle.closest(".win-window");
    const rect = win.getBoundingClientRect();
    const areaRect = area.getBoundingClientRect();
    state.drag = {
      win,
      area,
      dx: event.clientX - rect.left,
      dy: event.clientY - rect.top,
      areaLeft: areaRect.left,
      areaTop: areaRect.top,
    };
    win.classList.add("is-dragging");
    win.style.zIndex = String(Date.now()).slice(-6);
    handle.setPointerCapture(event.pointerId);
  });

  area.addEventListener("pointermove", (event) => {
    if (!state.drag) return;
    const { win, dx, dy, areaLeft, areaTop } = state.drag;
    const x = Math.max(0, Math.min(area.clientWidth - win.offsetWidth, event.clientX - areaLeft - dx));
    const y = Math.max(0, Math.min(area.clientHeight - win.offsetHeight, event.clientY - areaTop - dy));
    win.style.left = `${x}px`;
    win.style.top = `${y}px`;
  });

  window.addEventListener("pointerup", () => {
    if (!state.drag) return;
    state.drag.win.classList.remove("is-dragging");
    state.drag = null;
  });

  area.addEventListener("click", (event) => {
    if (event.target.closest(".titlebar-button")) {
      const win = event.target.closest(".win-window");
      win.remove();
      if (Math.random() > 0.48) spawnDesktopWindow("error");
    }
    const icon = event.target.closest(".desktop-icon");
    if (icon) spawnDesktopWindow(icon.dataset.window);
    if (event.target.closest(".spawn-error")) spawnDesktopWindow("error");
  });
}

function spawnDesktopWindow(type = "error") {
  const area = $("#desktopArea") || document.body;
  const win = document.createElement("div");
  win.className = "win-window";
  const left = 20 + Math.random() * Math.max(80, area.clientWidth - 380);
  const top = 20 + Math.random() * Math.max(80, area.clientHeight - 180);
  win.style.left = `${left}px`;
  win.style.top = `${top}px`;
  win.innerHTML = windowMarkup(type);
  area.append(win);
  toast("窓が増えました");
  blip(180, 0.05, "sawtooth");
}

function windowMarkup(type) {
  const content = {
    panic: ["重要なお知らせ", "びっくりボタンが押されました。これは仕様です。落ち着いて掲示板に記録してください。"],
    memo: ["memo.txt", "やること: 1. 背景を派手にする 2. キリ番を祝う 3. 朝に驚いてもらう"],
    rank: ["rank.exe", "本日の町内ランキング: 1位 電脳秘宝館 / 2位 工事中ページ / 3位 無限リンク集"],
    mail: ["mailbox", "新着メール: 『相互リンクのお願い』が98件あります。返信は心の中でOKです。"],
    error: ["SYSTEM ERROR", "例外 0x1998: ダサさが許容量を超えました。再起動しても直りません。"],
  }[type] || ["WINDOW", "何かの窓です。"];
  return `
    <div class="titlebar drag-handle"><span>${escapeHtml(content[0])}</span><button type="button" class="titlebar-button">×</button></div>
    <div class="win-body">
      <p>${escapeHtml(content[1])}</p>
      <button type="button" class="chunky-button secondary spawn-error">さらに開く</button>
    </div>
  `;
}

function initLinks() {
  const labels = [
    "DENNO", "KIRIBAN", "NO JS? YES JS", "BBS", "TABLE MASTER", "HTML手打ち",
    "UNDER CONSTRUCTION", "WELCOME", "HOME PAGE", "MIDI ROOM", "WEB RING", "LAST UPDATE",
  ];
  const factory = $("#badgeFactory");
  labels.forEach((label, index) => {
    const badge = document.createElement("span");
    badge.className = `badge badge-${["hot", "best", "ie", "mail", "no"][index % 5]}`;
    badge.textContent = label;
    factory.append(badge);
  });
}

function initSecrets() {
  const input = $("#secretCommand");
  const output = $("#secretOutput");
  const vault = $("#secretVault");
  const history = [];

  input.addEventListener("keydown", (event) => {
    if (event.key !== "Enter") return;
    const command = input.value.trim().toLowerCase();
    input.value = "";
    history.push(`DENNO> ${command}`);
    if (["nazo", "secret", "1998", "地下"].includes(command)) {
      vault.hidden = false;
      history.push("地下室の鍵が開きました。");
      toast("秘密の地下室が開きました");
    } else if (command === "kiriban") {
      history.push(`現在の番号: ${$("#hitCounter").textContent}`);
    } else if (command === "flash") {
      $("#flash").scrollIntoView({ behavior: "smooth" });
      history.push("劇場へ転送しました。");
    } else if (command === "help") {
      history.push("commands: nazo / 1998 / kiriban / flash / finale");
    } else if (command === "finale") {
      launchFinale();
      history.push("最終演出を起動しました。");
    } else {
      history.push("そんなコマンドはないが、雰囲気はあります。helpで少しだけ見えます。");
    }
    output.textContent = history.slice(-12).join("\n");
  });

  $("#summonFinale").addEventListener("click", launchFinale);

  const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let pointer = 0;
  window.addEventListener("keydown", (event) => {
    pointer = event.key === konami[pointer] ? pointer + 1 : 0;
    if (pointer >= konami.length) {
      vault.hidden = false;
      launchFinale();
      pointer = 0;
    }
  });
}

function initMotionToggle() {
  $("#motionToggle").addEventListener("click", (event) => {
    state.motion = !state.motion;
    document.body.classList.toggle("motion-off", !state.motion);
    event.currentTarget.textContent = state.motion ? "停止" : "再開";
    event.currentTarget.setAttribute("aria-pressed", String(!state.motion));
    toast(state.motion ? "動きを再開しました" : "動きを停止しました");
  });
}

function launchFinale() {
  const words = ["祝", "電脳", "秘宝", "1998", "更新", "キリ番", "相互", "リンク"];
  for (let i = 0; i < 44; i += 1) {
    setTimeout(() => {
      const stamp = document.createElement("span");
      stamp.className = "finale-stamp";
      stamp.textContent = words[i % words.length];
      stamp.style.left = `${Math.random() * 92}vw`;
      stamp.style.top = `${Math.random() * 82}vh`;
      stamp.style.setProperty("--spark-x", `${Math.random() * 220 - 110}px`);
      $("#floatingStamps").append(stamp);
      setTimeout(() => stamp.remove(), 1500);
      blip(240 + (i % 12) * 60, 0.035, i % 2 ? "square" : "triangle", 0.03);
    }, i * 42);
  }
}

function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("is-visible");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => {
    el.classList.remove("is-visible");
  }, 1900);
}

function randomChoice(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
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

function escapeAttr(value) {
  return escapeHtml(value).replace(/`/g, "&#096;");
}
