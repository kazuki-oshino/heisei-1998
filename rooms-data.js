(() => {
  if (Array.isArray(window.DENNO_AUTHORED_ROOMS) && window.DENNO_AUTHORED_ROOMS.length === 400) {
    window.DENNO_400_ROOMS = window.DENNO_AUTHORED_ROOMS;
    return;
  }

  const heiseiAnchors = [
    { key: "kiriban", label: "キリ番", relic: "777番のスクリーンショット", ritual: "踏んだ人が掲示板へ申告する", color: "#fff200" },
    { key: "bbs", label: "掲示板", relic: "半角カナ混じりの足跡ログ", ritual: "管理人が全レスする", color: "#00ffff" },
    { key: "midi", label: "MIDI", relic: "薄いシンセ音の涙", ritual: "ページを開いた瞬間に鳴る", color: "#ff00cc" },
    { key: "marquee", label: "マーキー", relic: "横へ逃げるお知らせ", ritual: "大事なことほど流す", color: "#37ff00" },
    { key: "counter", label: "アクセスカウンター", relic: "黒背景に緑数字", ritual: "自分で何度も回さないふりをする", color: "#ff7a00" },
    { key: "wallpaper", label: "背景タイル", relic: "敷き詰められた星とチェック", ritual: "読みにくさを根性で超える", color: "#7b00ff" },
    { key: "webring", label: "Web Ring", relic: "前へ/次への手動巡回札", ritual: "知らない個人サイトへ飛ぶ", color: "#ff001d" },
    { key: "mailmag", label: "メルマガ", relic: "長い編集後記", ritual: "来たり来なかったりする", color: "#c0c0c0" },
    { key: "profile", label: "前略プロフ", relic: "盛りすぎた自己紹介", ritual: "好き嫌いを全部書く", color: "#ff88d7" },
    { key: "garakei", label: "ガラケー", relic: "親指で打った短文", ritual: "小さい画面へ気持ちを詰める", color: "#9edba8" },
    { key: "sozai", label: "素材屋", relic: "直リンク禁止バナー", ritual: "素材を借りたら報告する", color: "#fef9ab" },
    { key: "frame", label: "フレーム", relic: "左メニュー固定の亡霊", ritual: "右側だけ更新する", color: "#001eff" },
    { key: "under", label: "工事中", relic: "永遠に完成しない看板", ritual: "更新予定だけが増える", color: "#ffcc00" },
    { key: "popup", label: "ポップアップ", relic: "閉じても出る小窓", ritual: "重要なお知らせを増殖させる", color: "#ff66ff" },
    { key: "oekaki", label: "お絵かき掲示板", relic: "マウスで描いた星", ritual: "投稿した絵にレスを待つ", color: "#ffffff" },
    { key: "link", label: "相互リンク", relic: "88x31の名刺", ritual: "メールでお願いする", color: "#00ff99" },
    { key: "diary", label: "管理人日記", relic: "午前2時の長文", ritual: "眠いほど本音が出る", color: "#ffd8f4" },
    { key: "cgi", label: "CGI", relic: "cgi-binの奥の気配", ritual: "パーミッションで祈る", color: "#dddddd" },
    { key: "ranking", label: "ランキング", relic: "町内5位の誇り", ritual: "バナークリックをお願いする", color: "#33ccff" },
    { key: "secret", label: "隠しページ", relic: "ソースに残った入口", ritual: "合言葉を探す", color: "#220044" },
  ];

  const mixers = [
    { key: "heisei-heisei-a", label: "平成二重露光", era: "平成x平成", device: "別の平成文化で上書きする", outcome: "懐かしさが濃すぎて文字が読みにくい", verb: "合体" },
    { key: "heisei-heisei-b", label: "深夜個人サイト化", era: "平成x平成", device: "午前2時の日記文体へ変換する", outcome: "なぜか最後に相互リンクを募集する", verb: "夜更かし化" },
    { key: "heisei-heisei-c", label: "素材屋逆輸入", era: "平成x平成", device: "全部を素材配布ページにしてしまう", outcome: "使い道の分からない罫線が増える", verb: "素材化" },
    { key: "heisei-heisei-d", label: "掲示板霊圧化", era: "平成x平成", device: "交流の痕跡を過剰に残す", outcome: "人がいた気配だけで部屋が暖かい", verb: "足跡化" },
    { key: "heisei-heisei-e", label: "キリ番儀式化", era: "平成x平成", device: "数字の節目に意味を与える", outcome: "ただの訪問が儀式になる", verb: "記念化" },
    { key: "heisei-heisei-f", label: "フレーム迷宮化", era: "平成x平成", device: "入口と出口を別フレームに分ける", outcome: "戻るボタンが精神論になる", verb: "分割" },
    { key: "heisei-heisei-g", label: "MIDI情緒化", era: "平成x平成", device: "あらゆる操作へ薄い音をつける", outcome: "説明より先に音が鳴る", verb: "着メロ化" },
    { key: "heisei-heisei-h", label: "直リンク禁止化", era: "平成x平成", device: "見るだけで注意書きが出る", outcome: "禁止の札が逆に誘導になる", verb: "禁止化" },
    { key: "heisei-heisei-i", label: "アクセス解析妄想", era: "平成x平成", device: "見えない来訪者を数える", outcome: "数字が人格を持つ", verb: "解析" },
    { key: "heisei-heisei-j", label: "工事中永久機関", era: "平成x平成", device: "未完成を完成形として展示する", outcome: "更新予定だけがすごい速度で育つ", verb: "未完成化" },
    { key: "heisei-reiwa-a", label: "AI町内会", era: "平成x令和", device: "AIっぽい診断を掲示板ノリで返す", outcome: "最新技術が管理人レスになる", verb: "診断" },
    { key: "heisei-reiwa-b", label: "通知疲れ供養", era: "平成x令和", device: "スマホ通知をキリ番に変換する", outcome: "未読数が記念番号になる", verb: "供養" },
    { key: "heisei-reiwa-c", label: "クラウド手打ち", era: "平成x令和", device: "クラウド同期を手作業の日記に戻す", outcome: "便利なのに妙に手間がかかる", verb: "手打ち化" },
    { key: "heisei-reiwa-d", label: "SNS足跡化", era: "平成x令和", device: "いいねを足跡ログへ変換する", outcome: "反応が急に人間っぽくなる", verb: "足跡変換" },
    { key: "heisei-reiwa-e", label: "サブスクお布施", era: "平成x令和", device: "月額課金を素材屋カンパに変える", outcome: "支払いが掲示板の感謝レスになる", verb: "お布施化" },
    { key: "heisei-reiwa-f", label: "生成画像素材市", era: "平成x令和", device: "AI画像を素材屋の棚に並べる", outcome: "未来の画像が直リンク禁止になる", verb: "棚卸し" },
    { key: "heisei-reiwa-g", label: "ショート動画日記", era: "平成x令和", device: "縦動画を長文日記へ展開する", outcome: "15秒が2000字になる", verb: "長文化" },
    { key: "heisei-reiwa-h", label: "位置情報Web Ring", era: "平成x令和", device: "現在地を個人サイト巡回に変える", outcome: "地図が相互リンク集になる", verb: "巡回" },
    { key: "heisei-reiwa-i", label: "ダークモード逆照射", era: "平成x令和", device: "暗いUIへ蛍光背景を貼る", outcome: "目に優しいはずが目を覚ます", verb: "発光" },
    { key: "heisei-reiwa-j", label: "生成AI管理人", era: "平成x令和", device: "管理人日記をAIが代筆して謝る", outcome: "自動なのに人間くさい言い訳をする", verb: "代筆" },
  ];

  const roomGenres = [
    "診断", "儀式", "素材棚", "地下室", "掲示板", "通販", "博物館", "ゲーム", "日記", "研究所",
    "ポータル", "供養塔", "実験室", "迷宮", "交換所", "劇場", "保管庫", "発電所", "通信室", "祈祷所",
  ];

  const moods = [
    "目が覚めるほど派手", "妙に切ない", "情報量が過剰", "手作りなのに未来", "未来なのに手打ち",
    "午前2時の湿度", "町内会くらい親密", "意味不明だが押したい", "ノイズまで懐かしい", "完成している工事中",
  ];

  const interactions = [
    "押すとシール帳に記録される", "ランダムな管理人コメントが出る", "閲覧履歴がスタンプになる",
    "掲示板へ転載できる", "キリ番風の番号が発行される", "MIDI風の短音が鳴る",
    "背景タイルが一時的に変わる", "更新履歴へ勝手に追記される", "来訪者ログが増える", "謎の称号が授与される",
  ];

  const artifacts = [
    "88x31バナー", "点滅NEWアイコン", "謎の罫線", "ガラケー待受", "アクセス解析ログ",
    "管理人レス", "素材利用規約", "午前2時のポエム", "架空注文メール", "404の地図",
  ];

  function buildRoom(anchor, mixer, index) {
    const genre = roomGenres[index % roomGenres.length];
    const mood = moods[(index + anchor.key.length) % moods.length];
    const artifact = artifacts[(index + mixer.key.length) % artifacts.length];
    const interaction = interactions[(index * 3 + anchor.label.length) % interactions.length];
    const roomNumber = String(index + 1).padStart(3, "0");
    return {
      id: `room-${roomNumber}`,
      number: roomNumber,
      title: `${anchor.label}${mixer.verb}${genre}`,
      era: mixer.era,
      anchor: anchor.label,
      mixer: mixer.label,
      genre,
      mood,
      artifact,
      interaction,
      color: anchor.color,
      copy: `${anchor.label}の「${anchor.relic}」を、${mixer.label}で${mixer.device}展示室。${mixer.outcome}。`,
      ritual: `${anchor.ritual}。そして${interaction}。`,
      slogan: `${roomNumber}: ${anchor.label} x ${mixer.label} / ${mood}`,
      tags: [anchor.label, mixer.era, genre, artifact],
    };
  }

  const rooms = [];
  heiseiAnchors.forEach((anchor) => {
    mixers.forEach((mixer) => {
      rooms.push(buildRoom(anchor, mixer, rooms.length));
    });
  });

  window.DENNO_400_ROOMS = Object.freeze(rooms);
})();
