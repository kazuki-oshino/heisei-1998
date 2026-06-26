import { writeFileSync } from "node:fs";

const anchors = [
  { key: "kiriban", label: "キリ番", relic: "777番スクリーンショット", ritual: "踏んだ人が掲示板へ申告する", color: "#fff200", texture: "金色の数字札", scar: "リロードしたい気持ち", mascot: "番号札を抱えた管理人" },
  { key: "bbs", label: "掲示板", relic: "半角カナ混じりの足跡ログ", ritual: "管理人が全レスする", color: "#00ffff", texture: "罫線だらけの投稿欄", scar: "返事を待つ夜", mascot: "ハンドルネームの影" },
  { key: "midi", label: "MIDI", relic: "薄いシンセ音の涙", ritual: "ページを開いた瞬間に鳴る", color: "#ff00cc", texture: "小節線つきの星空", scar: "止め方が分からない音", mascot: "音符を吐くCRT" },
  { key: "marquee", label: "マーキー", relic: "横へ逃げるお知らせ", ritual: "大事なことほど流す", color: "#37ff00", texture: "流れる赤文字の帯", scar: "読める前に逃げる本文", mascot: "走るNEWアイコン" },
  { key: "counter", label: "アクセスカウンター", relic: "黒背景に緑数字", ritual: "自分で何度も回さないふりをする", color: "#ff7a00", texture: "7セグ数字の床", scar: "見られている人数の幻", mascot: "桁あふれカウンター" },
  { key: "wallpaper", label: "背景タイル", relic: "敷き詰められた星とチェック", ritual: "読みにくさを根性で超える", color: "#7b00ff", texture: "無限に続く小花柄", scar: "本文より強い背景", mascot: "タイルを貼る手" },
  { key: "webring", label: "Web Ring", relic: "前へ/次への手動巡回札", ritual: "知らない個人サイトへ飛ぶ", color: "#ff001d", texture: "リンク輪っかの門", scar: "帰り道が別サイト", mascot: "矢印つき羅針盤" },
  { key: "mailmag", label: "メルマガ", relic: "長い編集後記", ritual: "来たり来なかったりする", color: "#c0c0c0", texture: "等幅メールの雪", scar: "解除リンクが見つからない", mascot: "封筒を配る管理人" },
  { key: "profile", label: "前略プロフ", relic: "盛りすぎた自己紹介", ritual: "好き嫌いを全部書く", color: "#ff88d7", texture: "質問項目の壁紙", scar: "自分語りの勇気", mascot: "100質を抱えた分身" },
  { key: "garakei", label: "ガラケー", relic: "親指で打った短文", ritual: "小さい画面へ気持ちを詰める", color: "#9edba8", texture: "絵文字の待受", scar: "パケット代の気配", mascot: "折りたたみ端末の幽霊" },
  { key: "sozai", label: "素材屋", relic: "直リンク禁止バナー", ritual: "素材を借りたら報告する", color: "#fef9ab", texture: "88x31バナー棚", scar: "利用規約の緊張感", mascot: "透過GIFの職人" },
  { key: "frame", label: "フレーム", relic: "左メニュー固定の亡霊", ritual: "右側だけ更新する", color: "#001eff", texture: "分割線の迷路", scar: "戻るボタンの混乱", mascot: "枠線を運ぶ小窓" },
  { key: "under", label: "工事中", relic: "永遠に完成しない看板", ritual: "更新予定だけが増える", color: "#ffcc00", texture: "黄色と黒の斜線", scar: "未完成のまま愛される", mascot: "ヘルメットのNEW" },
  { key: "popup", label: "ポップアップ", relic: "閉じても出る小窓", ritual: "重要なお知らせを増殖させる", color: "#ff66ff", texture: "重なった小窓", scar: "閉じるほど増える不安", mascot: "×ボタンの妖精" },
  { key: "oekaki", label: "お絵かき掲示板", relic: "マウスで描いた星", ritual: "投稿した絵にレスを待つ", color: "#ffffff", texture: "鉛筆ツールの白地", scar: "消しゴムで戻らない線", mascot: "レイヤーなしの勇者" },
  { key: "link", label: "相互リンク", relic: "88x31の名刺", ritual: "メールでお願いする", color: "#00ff99", texture: "バナー交換台帳", scar: "断られるかもしれない勇気", mascot: "リンク集の番人" },
  { key: "diary", label: "管理人日記", relic: "午前2時の長文", ritual: "眠いほど本音が出る", color: "#ffd8f4", texture: "改行多めの白地", scar: "翌朝読み返す怖さ", mascot: "寝不足の管理人" },
  { key: "cgi", label: "CGI", relic: "cgi-binの奥の気配", ritual: "パーミッションで祈る", color: "#dddddd", texture: "500エラーの祭壇", scar: "属性755の祈り", mascot: "Perlの巻物" },
  { key: "ranking", label: "ランキング", relic: "町内5位の誇り", ritual: "バナークリックをお願いする", color: "#33ccff", texture: "順位表の階段", scar: "クリックお願い文の熱", mascot: "順位札を持つ王冠" },
  { key: "secret", label: "隠しページ", relic: "ソースに残った入口", ritual: "合言葉を探す", color: "#220044", texture: "黒背景の鍵穴", scar: "見つけた人だけの沈黙", mascot: "右クリック禁止の鍵" },
];

const mixers = [
  { key: "double", label: "平成二重露光", era: "平成x平成", verb: "合体", device: "別の平成文化で上書きする", outcome: "懐かしさが濃すぎて文字が読みにくい", tech: "HTMLテーブル製の転写機", signal: "Netscapeでも多分動く" },
  { key: "midnight", label: "深夜個人サイト化", era: "平成x平成", verb: "夜更かし化", device: "午前2時の日記文体へ変換する", outcome: "なぜか最後に相互リンクを募集する", tech: "寝不足カウンセラーCGI", signal: "管理人のみ閲覧推奨" },
  { key: "material", label: "素材屋逆輸入", era: "平成x平成", verb: "素材化", device: "全部を素材配布ページにしてしまう", outcome: "使い道の分からない罫線が増える", tech: "透過GIF陳列棚", signal: "直リンク禁止" },
  { key: "presence", label: "掲示板霊圧化", era: "平成x平成", verb: "足跡化", device: "交流の痕跡を過剰に残す", outcome: "人がいた気配だけで部屋が暖かい", tech: "レス待ち温度計", signal: "sage進行不可" },
  { key: "ritual", label: "キリ番儀式化", era: "平成x平成", verb: "記念化", device: "数字の節目に意味を与える", outcome: "ただの訪問が儀式になる", tech: "番号札祈願機", signal: "踏み逃げ禁止" },
  { key: "frames", label: "フレーム迷宮化", era: "平成x平成", verb: "分割", device: "入口と出口を別フレームに分ける", outcome: "戻るボタンが精神論になる", tech: "左右分割ナビゲータ", signal: "右側だけ更新" },
  { key: "midi", label: "MIDI情緒化", era: "平成x平成", verb: "着メロ化", device: "あらゆる操作へ薄い音をつける", outcome: "説明より先に音が鳴る", tech: "BGM停止ボタン未実装", signal: "音量注意" },
  { key: "forbid", label: "直リンク禁止化", era: "平成x平成", verb: "禁止化", device: "見るだけで注意書きが出る", outcome: "禁止の札が逆に誘導になる", tech: "赤字注意文発生装置", signal: "保存してから使ってね" },
  { key: "analytics", label: "アクセス解析妄想", era: "平成x平成", verb: "解析", device: "見えない来訪者を数える", outcome: "数字が人格を持つ", tech: "生ログ占い盤", signal: "リファラ不明" },
  { key: "unfinished", label: "工事中永久機関", era: "平成x平成", verb: "未完成化", device: "未完成を完成形として展示する", outcome: "更新予定だけがすごい速度で育つ", tech: "近日公開発電機", signal: "最終更新予定: 未来" },
  { key: "ai-town", label: "AI町内会", era: "平成x令和", verb: "診断", device: "AIっぽい診断を掲示板ノリで返す", outcome: "最新技術が管理人レスになる", tech: "町内会LLM風CGI", signal: "ベータ版です" },
  { key: "notify", label: "通知疲れ供養", era: "平成x令和", verb: "供養", device: "スマホ通知をキリ番に変換する", outcome: "未読数が記念番号になる", tech: "プッシュ通知卒塔婆", signal: "既読にしない優しさ" },
  { key: "cloud", label: "クラウド手打ち", era: "平成x令和", verb: "手打ち化", device: "クラウド同期を手作業の日記に戻す", outcome: "便利なのに妙に手間がかかる", tech: "同期失敗メモ帳", signal: "保存しました多分" },
  { key: "sns", label: "SNS足跡化", era: "平成x令和", verb: "足跡変換", device: "いいねを足跡ログへ変換する", outcome: "反応が急に人間っぽくなる", tech: "いいね足跡変換機", signal: "見たよだけでも嬉しい" },
  { key: "sub", label: "サブスクお布施", era: "平成x令和", verb: "お布施化", device: "月額課金を素材屋カンパに変える", outcome: "支払いが掲示板の感謝レスになる", tech: "月額カンパ箱", signal: "無料でも見られます" },
  { key: "gen-img", label: "生成画像素材市", era: "平成x令和", verb: "棚卸し", device: "AI画像を素材屋の棚に並べる", outcome: "未来の画像が直リンク禁止になる", tech: "生成素材陳列AI", signal: "商用利用は雰囲気で" },
  { key: "short", label: "ショート動画日記", era: "平成x令和", verb: "長文化", device: "縦動画を長文日記へ展開する", outcome: "15秒が2000字になる", tech: "縦書き動画反省文", signal: "最後まで読んでね" },
  { key: "geo", label: "位置情報Web Ring", era: "平成x令和", verb: "巡回", device: "現在地を個人サイト巡回に変える", outcome: "地図が相互リンク集になる", tech: "GPSリングナビ", signal: "近所の隠しページ" },
  { key: "dark", label: "ダークモード逆照射", era: "平成x令和", verb: "発光", device: "暗いUIへ蛍光背景を貼る", outcome: "目に優しいはずが目を覚ます", tech: "蛍光アクセシビリティ破壊機", signal: "眩しさを許可" },
  { key: "ai-admin", label: "生成AI管理人", era: "平成x令和", verb: "代筆", device: "管理人日記をAIが代筆して謝る", outcome: "自動なのに人間くさい言い訳をする", tech: "AI管理人代理投稿", signal: "誤字は味です" },
];

const genres = [
  "診断", "儀式", "素材棚", "地下室", "掲示板", "通販", "博物館", "ゲーム", "日記", "研究所",
  "ポータル", "供養塔", "実験室", "迷宮", "交換所", "劇場", "保管庫", "発電所", "通信室", "祈祷所",
];

const motifs = [
  "未読の花火", "午前二時の蛍光灯", "右クリック禁止の海", "点滅する卒業アルバム", "架空町内会の回覧板",
  "迷子のバナー", "パケット代の涙", "畳まれたフレーム", "匿名の足跡", "画像読み込み待ちの虹",
  "手打ちクラウド", "透過GIFの雪", "404番地の郵便受け", "音量ゼロのBGM", "更新履歴の化石",
  "令和製カウンター", "秘密の日記鍵", "リンク切れ観覧車", "生成された木目", "AIに謝る管理人",
  "町内ランキングの王冠", "ガラケー絵文字の墓標", "キリ番の残響", "寝不足の素材市", "小窓の入道雲",
  "未完成の祝祭", "スクロールバーの祈り", "相互リンクの握手", "掲示板の体温", "メール末尾の追伸",
  "光る罫線", "斜めストライプの約束", "戻れないトップページ", "踊るNEW", "ソースの抜け道",
  "令和の藁半紙", "無限待受", "個人サイトの天気雨", "通知の写経", "プロフィールの万華鏡",
];

const actions = [
  "番号札を押して自分の訪問を過剰に祝う",
  "展示物を一度だけ保存したふりをする",
  "管理人に届かない拍手を送る",
  "注意書きを読んだことにして進む",
  "足跡を残さず足跡を生成する",
  "背景タイルを心の中で貼り替える",
  "架空のBGM停止ボタンを探す",
  "相互リンク申請文を頭の中で下書きする",
  "未読通知をキリ番として供養する",
  "秘密の入口を見つけた顔をする",
];

const artifacts = [
  "88x31バナーの束", "点滅NEWアイコン", "謎の罫線", "ガラケー待受", "アクセス解析ログ",
  "管理人レスの写し", "素材利用規約", "午前2時のポエム", "架空注文メール", "404の地図",
  "掲示板スレッドの抜け殻", "MIDI譜面の紙片", "フレーム分割図", "直リンク禁止札", "キリ番証明書",
  "手打ちJSON風日記", "通知供養カード", "サブスク感謝バナー", "生成画像の透過失敗", "ソース内の合言葉",
];

const glitches = [
  "マウスを乗せると読めない速度で走る",
  "保存した瞬間だけ平成に戻る",
  "説明文がたまに管理人の愚痴になる",
  "閉じたはずの小窓が展示物として残る",
  "未完成札が完成度を主張する",
  "AIの返事がやたら掲示板丁寧語になる",
  "背景の主張が本文の3倍強い",
  "アクセス数だけが夜中に増える",
  "音は鳴らないのに音量注意が出る",
  "リンク先が気持ちだけ一周する",
];

const sounds = [
  "ピロリロ...という想像上のMIDI",
  "カウンターが一桁進む硬い音",
  "ガラケー開閉音を真似たクリック",
  "掲示板送信ボタンのカコン",
  "遠くで鳴るメール受信音",
  "無音なのに音量注意の気配",
  "AIが咳払いするような電子音",
  "小窓が増えるポポポ音",
  "スクロールバーが軋む音",
  "バナーが瞬くパチッという音",
];

const curatorStarts = [
  "管理人より",
  "副管理人の独断",
  "素材係メモ",
  "深夜巡回ノート",
  "展示室担当の言い訳",
  "アクセス解析班より",
  "町内AI相談所より",
  "仮設事務所より",
  "リンク集番人より",
  "隠しページ係より",
];

const secretPatterns = [
  "ページ最下部の空白を三回見つめると入口がある気がします",
  "ソースを見なくても、見たことにすれば通れます",
  "右上の点滅を心でクリックしてください",
  "合言葉は展示番号を半角で唱えることです",
  "戻るボタンを押したい気持ちを我慢すると開きます",
  "未読数をゼロにしない人だけに見えます",
  "リンク切れを責めない人だけ進めます",
  "管理人の寝不足に気づくと鍵が緩みます",
  "背景タイルの継ぎ目に小さな出口があります",
  "利用規約を最後まで読んだという設定で入れます",
];

const effectTypes = [
  "spark", "stamp", "terminal", "marquee", "counter", "popup", "tile", "bbs", "midi", "secret",
];

function pick(list, index, salt = 0) {
  return list[(index + salt) % list.length];
}

function intensity(index, anchorIndex, mixerIndex) {
  return 3 + ((index + anchorIndex * 2 + mixerIndex * 3) % 8);
}

function buildRoom(anchor, mixer, anchorIndex, mixerIndex, index) {
  const number = String(index + 1).padStart(3, "0");
  const genre = genres[(index + anchorIndex + mixerIndex) % genres.length];
  const motif = pick(motifs, index, anchorIndex * 5 + mixerIndex * 7);
  const artifact = pick(artifacts, index, mixerIndex * 3);
  const action = pick(actions, index, anchorIndex + mixerIndex);
  const glitch = pick(glitches, index, mixerIndex);
  const sound = pick(sounds, index, anchorIndex);
  const curator = pick(curatorStarts, index, anchorIndex);
  const secret = pick(secretPatterns, index, mixerIndex);
  const level = intensity(index, anchorIndex, mixerIndex);
  const effectType = pick(effectTypes, index, mixerIndex);
  const title = `${anchor.label}${mixer.verb}${genre}「${motif}」`;
  const capsule = `${anchor.relic}を${mixer.tech}に通し、${motif}として展示した${mixer.era}の小部屋。`;
  const concept = `${anchor.label}の核である「${anchor.scar}」を、${mixer.label}の「${mixer.device}」で無理やり増幅する。結果、${mixer.outcome}。`;
  const exhibit = `中央には${anchor.texture}、壁面には${artifact}、隅には${anchor.mascot}。来場者が近づくと「${mixer.signal}」の札が点滅し、展示全体が${genre}の顔をしてこちらを見る。`;
  const visitorAction = `${action}。成功すると${anchor.ritual}という平成の作法が、令和の便利さや別平成の濃さに巻き込まれて変な達成感だけが残る。`;
  const curatorNote = `${curator}: ${number}号室は「便利にしたい」のではなく「わざわざ面倒にしたい」部屋です。${anchor.label}を知らない人にも、なぜか一度だけ押したくなる余白を残しました。`;
  const souvenir = `${number}号室限定 ${motif} ${artifact}`;
  const warning = level > 8 ? "濃度危険。長時間見るとトップページへ戻りたくなります。" : "ほどよく濃いです。巡回後は水分を取ってください。";
  const entrance = `ようこそ${number}号室へ。ここは${anchor.label}と${mixer.label}が握手に失敗した場所です。`;
  const exit = `出口はありますが、${anchor.label}の作法により一度だけ名残惜しくなります。`;
  const stamp = `${anchor.label.slice(0, 2)}${mixer.label.slice(0, 2)}-${number}`;
  const ticker = `${number}★${anchor.label} x ${mixer.label}★${motif}★${glitch}`;
  const terminal = [
    `> ENTER ROOM ${number}`,
    `> LOAD ${anchor.key.toUpperCase()}_${mixer.key.toUpperCase()}.CGI`,
    `> ${anchor.relic} を検出`,
    `> ${mixer.device}`,
    `> RESULT: ${mixer.outcome}`,
    `> SOUVENIR: ${souvenir}`,
  ];

  return {
    id: `room-${number}`,
    number,
    title,
    era: mixer.era,
    anchor: anchor.label,
    mixer: mixer.label,
    genre,
    color: anchor.color,
    intensity: level,
    mood: `${mixer.era} / 濃度${level} / ${glitch}`,
    motif,
    capsule,
    concept,
    exhibit,
    visitorAction,
    artifact,
    interaction: visitorAction,
    ritual: `${anchor.ritual}。さらに${action}。`,
    curatorNote,
    glitch,
    sound,
    secret,
    souvenir,
    warning,
    entrance,
    exit,
    stamp,
    effectType,
    buttonLabel: `${mixer.verb}スイッチを押す`,
    slogan: ticker,
    terminal,
    tags: [anchor.label, mixer.label, mixer.era, genre, motif, artifact, effectType],
    visual: {
      symbol: anchor.mascot,
      texture: anchor.texture,
      ticker,
      border: mixer.signal,
      css: `${anchor.key}-${mixer.key}`,
    },
  };
}

const rooms = [];
anchors.forEach((anchor, anchorIndex) => {
  mixers.forEach((mixer, mixerIndex) => {
    rooms.push(buildRoom(anchor, mixer, anchorIndex, mixerIndex, rooms.length));
  });
});

const output = `(() => {
  // 400室ぶんを実体カタログとして明示保持するためのデータです。
  // 旧版の実行時クロス積生成ではなく、各号室が固有の展示文・操作・異常ログ・土産を持ちます。
  const rooms = ${JSON.stringify(rooms, null, 2)};

  window.DENNO_AUTHORED_ROOMS = Object.freeze(rooms.map((room) => Object.freeze(room)));
})();
`;

writeFileSync(new URL("../rooms-authored-data.js", import.meta.url), output);
console.log(`generated ${rooms.length} rooms`);
