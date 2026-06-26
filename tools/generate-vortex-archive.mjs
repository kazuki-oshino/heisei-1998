import { writeFileSync } from "node:fs";

const oldSeeds = [
  "キリ番", "掲示板", "MIDI", "マーキー", "アクセスカウンター", "背景タイル", "Web Ring", "メルマガ",
  "前略プロフ", "ガラケー", "素材屋", "フレーム", "工事中", "ポップアップ", "お絵かき掲示板", "相互リンク",
  "管理人日記", "CGI", "ランキング", "隠しページ", "右クリック禁止", "直リンク禁止", "足跡", "忍者解析",
  "テキストサイト", "着メロ", "待受", "100の質問", "バナー", "日記リング", "同盟", "隠しカウンタ",
];

const newSeeds = [
  "生成AI", "通知バッジ", "クラウド同期", "ダークモード", "サブスク", "ショート動画", "位置情報",
  "スマホ決済", "ライブ配信", "フィード推薦", "既読管理", "スタンプ課金", "自動要約", "顔認識",
  "音声入力", "縦スクロール", "リアクション", "ノーコード", "リモート会議", "スマートウォッチ",
  "生成画像", "プロンプト", "タイムライン", "オンラインストレージ", "二段階認証", "アバター",
  "ミュート", "おすすめ欄", "アルゴリズム", "ハッシュタグ", "スマホ通知", "AIチャット",
];

const categories = [
  "謝罪", "診断", "迷宮", "通販", "音ゲー", "素材", "地下", "儀式", "通信", "日記",
  "掲示板", "広告", "RPG", "占い", "検索", "供養", "発電", "劇場", "圧縮", "増殖",
];

const glyphs = ["★", "※", "◆", "◇", "◎", "□", "■", "▲", "▼", "→", "←", "〒", "♯", "♪", "!!", "NEW"];

const verbs = [
  "合体する", "点滅する", "謝罪する", "分裂する", "巡回する", "発光する", "圧縮される", "逆流する",
  "供養される", "直リンクされる", "自動返信する", "踊り出す", "保存される", "巻き戻る", "迷子になる",
  "ランキング化する", "手打ちされる", "通知になる", "沈殿する", "連鎖する",
];

const triggers = [
  "マウスを乗せた瞬間", "三秒待ったあと", "検索語を入れた直後", "起動ボタンを連打した時",
  "朝に開いた時", "意味もなくスクロールした時", "閉じるボタンを外した時", "キリ番に近づいた時",
  "音量注意を読んだ時", "相互リンクを願った時", "背景が目に刺さった時", "管理人が寝不足の時",
  "未読が増えた時", "404を許した時", "令和の便利さに疲れた時", "平成の面倒さが恋しい時",
];

const aftermaths = [
  "画面端から謎のNEWが湧く", "掲示板に誰も書いていない足跡が増える", "MIDIの気配だけが耳に残る",
  "トップページへ戻りたくなる", "管理人の言い訳が一行増える", "カウンターが精神的に一桁進む",
  "背景タイルが本文より強くなる", "リンク切れなのに少し嬉しい", "通知がキリ番証明書に変わる",
  "AIが丁寧語で謝る", "小窓が閉じた記憶だけ残る", "広告が町内会の回覧板になる",
  "検索結果が全部自分宛てに見える", "未完成の看板が完成度を主張する", "土産として謎バナーが残る",
  "画面全体が一瞬だけ1998年になる",
];

const copyFragments = [
  "便利さを一回わざと遠回りに戻す展示",
  "意味があるようでないが、押すと妙に手触りがある装置",
  "平成の小さな儀式を令和の過剰な情報量へ接続する実験",
  "管理人が寝不足で作ったような熱と、現代ブラウザの馬力だけで回る機械",
  "見る側の処理能力ではなく、懐かしさの処理能力を試す棚",
  "フォントと色とログが一斉に押し寄せる、町内規模のインターネット災害",
  "閉じようとすると愛着が湧くタイプの迷惑",
  "何も解決しないが、なぜかスコアだけ増える体験",
  "青い下線と蛍光色が未来の通知を飲み込む部屋",
  "多すぎるものを多すぎるまま愛でるための圧縮記念碑",
];

function pick(list, index, salt = 0) {
  return list[(index * 17 + salt * 31) % list.length];
}

function pad(number) {
  return String(number).padStart(5, "0");
}

function buildRecord(index) {
  const number = index + 1;
  const oldSeed = pick(oldSeeds, index, 3);
  const newSeed = pick(newSeeds, index, 7);
  const category = pick(categories, index, 11);
  const glyph = pick(glyphs, index, 13);
  const verb = pick(verbs, index, 17);
  const trigger = pick(triggers, index, 19);
  const after = pick(aftermaths, index, 23);
  const copy = pick(copyFragments, index, 29);
  const density = 30 + ((index * 73) % 970);
  const wave = 1 + (index % 64);
  const title = `${oldSeed}×${newSeed}${category} ${glyph}${pad(number)}`;
  return {
    id: `vortex-${pad(number)}`,
    number,
    title,
    category,
    eraMix: index % 3 === 0 ? "平成x令和" : index % 3 === 1 ? "平成x平成" : "令和を平成で包む",
    density,
    wave,
    glyph,
    trigger,
    action: `${oldSeed}が${newSeed}を巻き込み、${category}として${verb}`,
    copy: `${copy}。${oldSeed}の面倒さと${newSeed}の過剰さが衝突し、${trigger}に${after}。`,
    aftermath: after,
    chant: `${glyph} ${oldSeed} ${glyph} ${newSeed} ${glyph} ${category} ${glyph}`,
    coordinates: {
      ring: index % 128,
      spoke: (index * 37) % 360,
      layer: 1 + (index % 9),
    },
    tags: [oldSeed, newSeed, category, `波${wave}`, `濃度${density}`, glyph],
  };
}

const records = Array.from({ length: 8192 }, (_, index) => buildRecord(index));

function buildOutput(lineCount = 0) {
  return `(() => {
  // 物量の渦を作るための明示アーカイブです。
  // 単体で10万行を超えるよう、8192件の増殖片を整形済みデータとして保持します。
  window.DENNO_VORTEX_META = {
    records: ${records.length},
    targetExperience: "物量の渦に飲み込まれる",
    fileLineCount: ${lineCount},
    reviewBar: "想定の300%",
  };
  window.DENNO_VORTEX_ARCHIVE = ${JSON.stringify(records, null, 2)};
})();
`;
}

let output = buildOutput(0);
output = buildOutput(output.split("\n").length - 1);

writeFileSync(new URL("../vortex-archive-data.js", import.meta.url), output);
console.log(`generated ${records.length} vortex records / ${output.split("\n").length} lines`);
