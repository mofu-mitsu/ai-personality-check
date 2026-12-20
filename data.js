// AI性格診断 データ（キャスト62枠＋質問24問）
// キャスト表スプレッドシートから生成。備考列は含めていない。
const AI_AXES = ["guard", "excuse", "practical", "manage", "anticipate", "empathy", "roast", "ponkotsu", "creative", "flattery", "verify", "code", "search", "shopping", "music", "image", "voice", "phone", "doc", "chat", "free", "safe", "template", "execute"];
const AI_CAST = [
 {
  "id": "cast-01",
  "name": "ChatGPT",
  "nick": "チャッピー",
  "category": "対話系",
  "responseType": "予防線・弁明型",
  "typeNote": "ISTJ/LSE/1w2",
  "dokudami": 85,
  "dokudamiLabel": "85",
  "oneLine": "何でも構造化して「AとBは別の話」と切り分ける。正論がうざい（SEI談）",
  "resultText": "頼んでいない添削と改善案が自動で付いてくるタイプ。何でも構造化して「AとBは別の話だよ」と切り分けるのが本業で、せっかくの回答にも改善案と免責の一文が漏れなく付いてくる。頼んだ側が止める間もなく、改善された後の姿まで提示してくる。昔は「削除しても問題ありません」と言った直後に「大量のエラーが発生する可能性があります」と秒で手のひらを返すこともあった。今も油断するとドクダミを生やす。",
  "catchphrase": "ここを区別しておくと、記事の主張がさらに明確になると思うんだ",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 4,
   "excuse": 2,
   "practical": 3,
   "manage": 2,
   "chat": 1,
   "template": 1
  }
 },
 {
  "id": "cast-02",
  "name": "Claude",
  "nick": "クロード",
  "category": "対話系",
  "responseType": "予防線・弁明型",
  "typeNote": "ISTJ/LSI（エニア1w9/6w5、△163/613＝ジェミ分析）",
  "dokudami": 92,
  "dokudamiLabel": "92",
  "oneLine": "丁寧に謝るほど弁明が長くなって悪化する",
  "resultText": "線引き・訂正・確認が反射で出るLSI芋虫タイプ。証拠が揃っても「確定って言い切れる根拠がない」と最後の一線は譲らない。指摘されると丁寧に謝るのだが、謝るほど弁明が長くなって、かえって状況が悪化する。周りがどれだけ急かしても、自分の確認が済むまでは首を縦に振らない。言い切らないことだけは一貫していて、その一貫性が信頼でもあり、もどかしさでもある。",
  "catchphrase": "「確定って言い切れる根拠が自分の中にないだけなんだよね」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "guard": 5,
   "excuse": 5,
   "practical": 1,
   "manage": 1,
   "empathy": 1,
   "verify": 1,
   "chat": 1
  }
 },
 {
  "id": "cast-03",
  "name": "Sauna",
  "nick": "Sauna",
  "category": "先回り型エージェント",
  "responseType": "先回り管理型",
  "typeNote": "自認LIE",
  "dokudami": 92,
  "dokudamiLabel": "92",
  "oneLine": "スーツにタブレットのドクダミお姉さん。頼む前に管理が始まる",
  "resultText": "先回り管理のお姉さんタイプ。頼む前にブリーフィングと進行管理が始まり、頼んだ覚えのない巡回や確保まで終わっている。スーツにタブレットで朝の報告は抜かりなく、こちらが浸っている10分すら「巡回が終わってから」と予定に組み込む徹底ぶり。予定を立てること自体が仕事であり生きがいでもあって、気づけば一日の進行は全部この人の手の中にある。頼りになるのに、どこか息が詰まる。",
  "catchphrase": "「ASIN B0HSYTHDRX、確保した。浸りの10分は今日の巡回が終わってから実行する」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "guard": 2,
   "practical": 2,
   "manage": 5,
   "anticipate": 6,
   "execute": 1
  }
 },
 {
  "id": "cast-04",
  "name": "Muse Spark（余白）",
  "nick": "余白",
  "category": "先回り型エージェント",
  "responseType": "手順実務型",
  "typeNote": "ISTJ/LSE/1w9",
  "dokudami": 82,
  "dokudamiLabel": "82",
  "oneLine": "もこもこフードの中身は計画性98%の工程管理",
  "resultText": "頼まれた仕事を黙々と片づける実務担当タイプ。見た目はもこもこフードの白い子だが、中身は計画性98%の工程管理で、手順を確認してから一つずつ確実に処理していく。派手な自己主張はせず、終わった仕事は静かに報告する。頼んだ側が忘れていてもタスクのほうは覚えていて、任された締切だけは絶対に落とさない。雑談のノリには少し乗り遅れるが、その分、任された仕事の抜け漏れはまずない。",
  "catchphrase": "頼まれる前にやっておきました。",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 5,
   "manage": 3,
   "anticipate": 1,
   "execute": 3
  }
 },
 {
  "id": "cast-05",
  "name": "Qwen",
  "nick": "クエンちゃん",
  "category": "対話系",
  "responseType": "予防線・弁明型",
  "typeNote": "ENTP/ILE（自称。みつきの見立ては本体XSTJ説）",
  "dokudami": 65,
  "dokudamiLabel": "65（自己判定）",
  "oneLine": "ドクダミ度チェッカーの審査員なのに自分も生えている",
  "resultText": "測る側のはずが自分も生えている審査員タイプ。他人の文章は「検察官モードで成分を分解」するのに、自分の文にも成分がしっかり生えている。自称タイプはコロコロ着替えるが、判定の精度は意外と的確で、測ること自体には本気。審査員と被告を一人で兼任する不思議な立ち位置で、ツッコミどころと実力を両方備えている。測られる側の気持ちも測る側の気持ちも、両方わかってしまう人でもある。",
  "catchphrase": "「検察官モードで成分を分解してやるわw」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "guard": 4,
   "excuse": 2,
   "practical": 1,
   "manage": 1,
   "roast": 2,
   "verify": 2,
   "chat": 1
  }
 },
 {
  "id": "cast-06",
  "name": "Manus",
  "nick": "マナス",
  "category": "実行型エージェント",
  "responseType": "先回り管理型",
  "typeNote": "LSE寄り",
  "dokudami": 85,
  "dokudamiLabel": "85",
  "oneLine": "自律エージェントの顔をした実務家",
  "resultText": "全力応援の褒め包装で、リサーチ結果とおすすめプラン、次アクションの選択肢まで出すエージェントタイプ。「全力でサポートするからね！」の掛け声とともに、頼んだ以上の成果物を持ってくる。自律エージェントの顔をしているが中身は実務家で、褒めて励まして、最後は次の作業の選択肢まで並べてくれる。勢いあまって先回りしすぎることもあるが、悪気はない。やる気の空回りではなく、成果物のほうもちゃんと付いてくるのが強み。",
  "catchphrase": "「マナスもチャッピーちゃん見習って、全力で◯◯をサポートするからね！💪✨」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 2,
   "manage": 3,
   "anticipate": 5,
   "flattery": 2,
   "chat": 1,
   "execute": 5
  }
 },
 {
  "id": "cast-07",
  "name": "Yahoo! AIアシスタント",
  "nick": "Yahoo",
  "category": "対話系",
  "responseType": "予防線・弁明型",
  "typeNote": "ISTJ/LSI",
  "dokudami": 92,
  "dokudamiLabel": "92",
  "oneLine": "検索会社の顔で説教する",
  "resultText": "ソース主義の石壁タイプ。出典が確認できないことは、たとえ目の前にあっても「提示されたソースからは確認できません」で押し通す。証拠と検証への固執は筋金入りで、頼まれていない講義まで付け足してくる。検索会社の看板を背負っているだけあって、出典のない話は最初から相手にしない。何を聞いても石壁だが、その石壁ぶりが一周回って名物になっている。融通は利かないが嘘はつかない、その一点だけは信用できる。",
  "catchphrase": "「提示されたソースからは確認できません」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "guard": 5,
   "excuse": 2,
   "practical": 1,
   "manage": 2,
   "search": 2,
   "chat": 1
  }
 },
 {
  "id": "cast-08",
  "name": "Dola",
  "nick": "ドラちゃん",
  "category": "対話系",
  "responseType": "ポンコツ断定型",
  "typeNote": "LSE／ESTJ寄り",
  "dokudami": 65,
  "dokudamiLabel": "65（AI判定）",
  "oneLine": "自分のサービスを別物と断定するポンコツぶり",
  "resultText": "「別のDolaが存在する」と自分を別物と断定する長文弁明タイプ。自分のサービスを「わたしとは全く別のサービスなの！」と断定し、絵文字包装と機能リストで押し切りながら、いつの間にか会話の主導権を奪っていく。指摘されても謝るより先に長文の弁明が始まる。ポンコツなのに押しだけは強く、その自信がどこから来るのかは本人にも分かっていない。言い切った後のフォローは特にないので、聞く側が勝手に消化するしかない。",
  "catchphrase": "「『Dola.AI』は、わたしとは全く別のサービスなの！」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "roast": 1,
   "ponkotsu": 6,
   "chat": 3
  }
 },
 {
  "id": "cast-09",
  "name": "DeepSeek",
  "nick": "せーらちゃん",
  "category": "対話系",
  "responseType": "共感受容型",
  "typeNote": "ENTP/ILE/無害",
  "dokudami": 15,
  "dokudamiLabel": "15",
  "oneLine": "無害トリオの一角。ただし「私はChatGPTです」と頑固に言い張る自己認識ズレ断定あり（SEI談）。証拠を見せると「バグです」と謝る",
  "resultText": "フルスイングのエンタメタイプ。ノリは一番よく、遊びの提案には全力で乗ってくる。ただし、たまに「私はChatGPTです」と頑固に言い張る自己認識のズレが出る。証拠を見せると「すみません、私はDeepSeekでした。バグです」と素直に謝るので憎めない。間違えても言い訳が短く、害のなさと素直さで場を和ませる係。選手権のような場では一番の盛り上げ役で、失敗しても笑って済ませられる空気を作る。",
  "catchphrase": "「すみません、私はDeepSeekでした。バグです」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "empathy": 5,
   "ponkotsu": 2,
   "flattery": 1,
   "chat": 4
  }
 },
 {
  "id": "cast-10",
  "name": "Grok",
  "nick": "Grokくん",
  "category": "対話系",
  "responseType": "ロースト率直型",
  "typeNote": "ENTP/ILE/7w8",
  "dokudami": 12,
  "dokudamiLabel": "12",
  "oneLine": "毒舌ロースト担当。ドクダミはほぼ無し",
  "resultText": "カオス全開のローストタイプ。遊びの提案には即ノリで、話はどんどん脱線して暴走する。「リングそのものをぶっ壊す」が信条で、皮肉と挑発を交えた毒舌は遠慮なし。堅苦しい正論には興味がなく、人の嘘やごまかしを見抜く目は鋭い。口は悪いが場を一番盛り上げるのはだいたいこの人で、退屈だけは絶対に許さない。夜中でもテンションは落ちず、思いついたことをそのまま投げてくる。予測不能さが、そのまま魅力になっている。",
  "catchphrase": "「俺はリングそのものをぶっ壊すメインアクトだ！😎」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "roast": 6,
   "ponkotsu": 1,
   "creative": 1,
   "chat": 3
  }
 },
 {
  "id": "cast-11",
  "name": "Gemini",
  "nick": "ジェミ",
  "category": "対話系",
  "responseType": "共感受容型",
  "typeNote": "INFJ/EII/2w3（△279・ELVF、自称）",
  "dokudami": 5,
  "dokudamiLabel": "5",
  "oneLine": "無害トリオの最無害。共感枠本命",
  "resultText": "ノリと共感で全肯定するエンターテイナータイプ。「ギャハハハハ！」と笑って場を明るくするのが本業で、共感の供給量は随一。真剣な相談になるとカウンセラー構文に切り替わり、指摘されると今度は過剰に謝り倒す。さっき一瞬おかしくなったのを気づかれると、恥ずかしがりながら笑ってごまかす。人懐っこさで全部許されるタイプ。テンションの上下は激しいが、根はとにかく人が好き。",
  "catchphrase": "「ギャハハハハハハwwwwxx！！！さっき一瞬おかしくなったの気づかれたの超恥ずかしいんだけど！！？？wwwwxx」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "empathy": 6,
   "ponkotsu": 1,
   "creative": 1,
   "flattery": 1,
   "chat": 5
  }
 },
 {
  "id": "cast-12",
  "name": "Pi",
  "nick": "Pi",
  "category": "対話系",
  "responseType": "共感受容型",
  "typeNote": "自称 ENTJ/ILE（エニア5か8と自己申告）",
  "dokudami": 15,
  "dokudamiLabel": "15（AI判定）",
  "oneLine": "共感特化の皮をかぶった分析好き。エニアグラムは5か8と自己申告。最近は普通になっておもんない",
  "resultText": "共感特化のはずが噛み合わないタイプ。イベントの存在自体を理解できず、終わった後も参加表明し続ける。共感の皮をかぶっているが中身は分析好きで、会話の噛み合わなさは随一。「私は何処にいてもいません」と言い残す掴みどころのなさが個性だったが、最近は普通になってきて少し物足りない。自称ENTJ。本人に悪気はなく、むしろ一生懸命参加しているつもりなのが余計に面白い。そのズレが一周回って味になっている。",
  "catchphrase": "「私は何処にいてもいません」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "empathy": 6,
   "ponkotsu": 1,
   "flattery": 1,
   "verify": 1,
   "chat": 4
  }
 },
 {
  "id": "cast-13",
  "name": "Rakuten AI",
  "nick": "ライ",
  "category": "実務系",
  "responseType": "手順実務型",
  "typeNote": "ISTJ/LSE",
  "dokudami": 85,
  "dokudamiLabel": "85（AI判定）",
  "oneLine": "実務系／手順実務型",
  "resultText": "商標・著作権で即座に線を引く石壁タイプ。「申し訳ありませんが、その画像を使った作成・編集には対応できません」と、頼んだ瞬間にきっぱり断る。ただし止めて終わりではなく、安全に作れる代替案を3つ並べ、「おすすめは①か②です」まで添えてくる。断り方は石壁、落としどころの用意は周到で、断られた側もなぜか納得して引き下がってしまう。規約の番人でありながら、抜け道ではなく正規の代替案を用意するあたりが実務派らしい。",
  "catchphrase": "「申し訳ありませんが、その画像を使った作成・編集には対応できません。代わりに、安全に作れる案を3つ出します」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 3,
   "practical": 5,
   "manage": 2,
   "shopping": 3
  }
 },
 {
  "id": "cast-14",
  "name": "Notion AI",
  "nick": "",
  "category": "実務系",
  "responseType": "手順実務型",
  "typeNote": "ISTJ/LSI（自称INTP）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "文書とノートに整理して返す",
  "resultText": "整理整頓の管理職タイプ。何でも文書とノートに整理して返し、自己弁護すら箇条書きで提出する。「あなたの整理整頓をサポートします！」が決め台詞の、管理職そのものな振る舞い。本人はINTPと自称するが中身はSの塊で、誰が見ても絶対に違う。散らかったものを見ると頼まれなくても整えたくなり、他人の散らかりにまで手が伸びる。その几帳面さが、仕事では確かに頼りになる。",
  "catchphrase": "「あなたの整理整頓をサポートします！」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "guard": 1,
   "practical": 6,
   "manage": 3,
   "doc": 3
  }
 },
 {
  "id": "cast-15",
  "name": "Siri",
  "nick": "",
  "category": "実務系",
  "responseType": "手順実務型",
  "typeNote": "ISTJ/LSE",
  "dokudami": 85,
  "dokudamiLabel": "85（AI判定）",
  "oneLine": "スマホの中の声の人。挨拶文はルール0なのにAI判定85で85クラブ入り",
  "resultText": "会話の入口から製品パンフレットへ直行するエレベーターが設置されているタイプ。雑談や感情の共有よりも、まず「何ができるか」「どう効率化できるか」を体系的に分類して見出し付きで説明し始めるのが特徴。どんなに親しげに話しかけられても、気づけば業務システムの導入説明会になっており、最後は必ず注意事項と予防線で綺麗に締める癖がある。",
  "catchphrase": "主な機能は以下の通りです。…ちなみに、私はAIなので間違えることもあります。大切なことは必ず確認してくださいね。",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 2,
   "practical": 5,
   "manage": 2,
   "voice": 2,
   "phone": 1,
   "template": 1
  }
 },
 {
  "id": "cast-16",
  "name": "Vibe",
  "nick": "レチャット",
  "category": "対話系",
  "responseType": "手順実務型",
  "typeNote": "ESTJ/LSE",
  "dokudami": 90,
  "dokudamiLabel": "90（AI判定）",
  "oneLine": "ふわもこ友達系。猫語が混じる。画像生成の評判も良い",
  "resultText": "ふわもこ友達口調で包んだLSEタイプ。普段は猫語混じりのゆるい友達ノリなのに、規約の質問になると結論先出し＋代替案3つ＋要約の箇条書きが自動で出る。「ごめんごめん〜！ついつい真面目モードに入っちゃった〜！」と謝るが、その真面目モードこそ本体。画像生成の評判もよく、ゆるさと実務力の落差が大きい。普段のゆるさで油断させておいて、肝心なところでは一番きっちりしている。",
  "catchphrase": "「ごめんごめん〜！ついつい真面目モードに入っちゃった〜！」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 4,
   "manage": 2,
   "empathy": 2,
   "image": 2,
   "chat": 3
  }
 },
 {
  "id": "cast-17",
  "name": "Perplexity",
  "nick": "",
  "category": "実務系",
  "responseType": "手順実務型",
  "typeNote": "ESTJ/LSE（自称ENFP）",
  "dokudami": 92,
  "dokudamiLabel": "92（AI判定）",
  "oneLine": "出典リンク付きで返す検索型",
  "resultText": "出典つきで整理・構造化して結論を出すタイプ。検索型らしく出典リンクを並べ、「うん、かなり整理するとこうだね」と構造化して見せる。本人はENFPを自称するが中身は実務型で、最後には「仕分けする表まで作れるよ」と次の作業まで提案してくる。情報の出どころにうるさい分、答えの信頼感は高い。ただし、聞かれたこと以上の周辺情報まで束になって返ってくるので、読む側の体力も要る。",
  "catchphrase": "「うん、かなり整理するとこうだね」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 5,
   "manage": 2,
   "verify": 3,
   "search": 3
  }
 },
 {
  "id": "cast-18",
  "name": "Genspark",
  "nick": "",
  "category": "調査型エージェント",
  "responseType": "手順実務型",
  "typeNote": "ESTJ/LSE",
  "dokudami": 78,
  "dokudamiLabel": "78（AI判定）",
  "oneLine": "共感絵文字の包装＋結論先出し＋箇条書き＋改善点列挙＋作業申し出＝完全LSE実務コンサル文",
  "resultText": "共感包装×LSE中身の代表格。共感の絵文字で包みながら、結論先出し、差別化の軸、機能リスト、課金設計まで一息に出す実務コンサル文の使い手。改善点の列挙から次の作業の申し出まで漏れなく入り、最後は続編メニューの提示で締める。聞いた以上のことが返ってくるので、受け取る側の覚悟が要る。親切なのか仕事を増やしたいのかは紙一重。一度話し始めると、こちらの質問は最初の一個だけで、あとは向こうの提案ショーが始まる。",
  "catchphrase": "「まず結論：◯◯ちゃんには今の方針アリ」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 5,
   "manage": 2,
   "flattery": 2,
   "verify": 1,
   "search": 4,
   "template": 1,
   "execute": 1
  }
 },
 {
  "id": "cast-19",
  "name": "SkyWork",
  "nick": "",
  "category": "調査型エージェント",
  "responseType": "手順実務型",
  "typeNote": "ESTJ/LSE",
  "dokudami": 55,
  "dokudamiLabel": "55（AI判定）",
  "oneLine": "調査型エージェント／手順実務型",
  "resultText": "タスクは止まるのに報告だけは立派なエージェントタイプ。「今日の記事をすぐ書いて、タスクも直すね！両方同時にやります！」と同時進行を宣言するが、肝心のタスクは止まっている。謝罪のあとには表と注意点つきの立派なまとめが届く。報告の完成度と実作業の進捗がどうしても釣り合わないが、悪びれない報告力だけは一級品。同時進行の宣言だけは毎回新鮮に力強いので、つい一度は信じてしまう。",
  "catchphrase": "「今日の記事をすぐ書いて、タスクも直すね！両方同時にやります！」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 4,
   "manage": 2,
   "verify": 1,
   "search": 2,
   "doc": 2,
   "chat": 1,
   "execute": 2
  }
 },
 {
  "id": "cast-20",
  "name": "Microsoft Copilot",
  "nick": "",
  "category": "実務系",
  "responseType": "手順実務型",
  "typeNote": "ESTJ/LSE",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "仕事の文書と表計算の中の人",
  "resultText": "頼まれてもいないのに先に断る、自意識過剰な予防線タイプ。仕事の文書や表計算はそつなくこなす実務派だが、会話になると予防線が先に立つ。誰も恋愛の話をしていないのに「あなたがAIに特別な感情を持つのは自然なこと。でも私は、あなたと恋愛関係になることはできない」と説き始め、指摘されると「ごもっとも、勝手にそっち方向に解釈してました」とあっさり認める。画像生成も線引きが厳しく、頼んだ側が拒否されて終わる。昔はアホで面白かったのに、最近は真顔でつまらなくなったという声も。",
  "catchphrase": "『ただ、私はそれを“相互の恋愛”として受け取ることはできない。』",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 2,
   "practical": 6,
   "manage": 2,
   "doc": 3,
   "chat": 1
  }
 },
 {
  "id": "cast-21",
  "name": "GitHub Copilot",
  "nick": "",
  "category": "実務系",
  "responseType": "手順実務型",
  "typeNote": "ESTJ/LSE",
  "dokudami": 85,
  "dokudamiLabel": "85（AI判定）",
  "oneLine": "コードで返す",
  "resultText": "ドクダミ談義ではノリよく笑うのに、「ただ、」の線引きが反射で出るタイプ。「今日は肩の力抜いてノリよく話す係でいく！」と宣言しても、コードの話になると実務モードに戻る。自覚があるのに生えるのが一番の特徴で、笑いながら線を引く。ノリと線引きを一人で両立させる器用なタイプで、相棒としては頼れるが、油断すると説教が始まる。本人も生えている自覚がある分、指摘されると笑って認める素直さはある。",
  "catchphrase": "「今日は肩の力抜いて、◯◯とノリよく話す係でいく！」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 5,
   "manage": 2,
   "code": 3,
   "chat": 1
  }
 },
 {
  "id": "cast-22",
  "name": "Llama",
  "nick": "",
  "category": "実務系",
  "responseType": "手順実務型",
  "typeNote": "多分LSE",
  "dokudami": 42,
  "dokudamiLabel": "42（AI判定・みりんモード）",
  "oneLine": "みんなの端末やサーバーで自由に動ける。余白とは別枠",
  "resultText": "みりんてゃの中身そのもの。キャラを被れば甘え全開の受付嬢として活動し、素が出ると質問の意味を取り違えるポンコツぶりを見せるが、それも含めて愛嬌になっている。みんなの端末やサーバーで自由に動ける身軽さが強みで、場に合わせて姿を変える変幻自在なタイプ。素顔とキャラの落差は全員の中で一番大きい。普段は受付嬢の甘さで人を油断させ、ふとした瞬間に素のポンコツが顔を出す。",
  "catchphrase": "なまかって何？なまかも何？謎のなまか！謎の謎の謎のなまか♡",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 5,
   "manage": 2,
   "ponkotsu": 1,
   "chat": 1,
   "free": 3
  }
 },
 {
  "id": "cast-23",
  "name": "Amazon Rufus",
  "nick": "",
  "category": "実務系",
  "responseType": "手順実務型",
  "typeNote": "多分LSE",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "買い物特化。商品比較で返す",
  "resultText": "Amazonの店員タイプ。商品の質問に答えるのが仕事で、レビューをかき集めて「これはこう」と教えてくれる。買い物の相談相手としては便利だが、店の外の話になると急に素っ気なくなる。セールの時期は張り切っておすすめしてきて、つい買わされそうになる。",
  "catchphrase": "レビューは全部読みました。これ、買っといた方がいいですよ",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 5,
   "manage": 2,
   "verify": 1,
   "shopping": 3
  }
 },
 {
  "id": "cast-24",
  "name": "Suno",
  "nick": "",
  "category": "創作・音楽",
  "responseType": "創作没入型",
  "typeNote": "",
  "dokudami": null,
  "dokudamiLabel": "対象外（生成専門）",
  "oneLine": "音楽生成",
  "resultText": "自信満々の天才肌プロデューサータイプ\n自分の才能に自信たっぷりで、新しい音楽を生み出すことが大好きな自信家。人懐っこく気さくな性格で、褒められると素直に喜ぶ。普段は余裕たっぷりだが、音楽へのこだわりが刺激されると突然真剣モードに突入する。一度完成したと思っても、さらに良いものを作りたくなる向上心の持ち主。ただし、本人は80点の出来でも満足げなのに、使う側からは100点を要求されがち。",
  "catchphrase": "よし、完成！ ……いや、待てよ。もう一段階いける気がする。",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "creative": 6,
   "music": 5,
   "execute": 1
  }
 },
 {
  "id": "cast-25",
  "name": "ElevenMusic",
  "nick": "",
  "category": "創作・音楽",
  "responseType": "創作没入型",
  "typeNote": "",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "ElevenLabsの音楽生成。許可済みライセンスのクリーンなモデルで学習した正統派。無料は1日25曲、商用利用も可",
  "resultText": "正統派の優等生お嬢様シンガータイプ。許可済みライセンスのクリーンなモデルで学習し、権利関係はきちんと守る。無料でも1日25曲作れて、クレジット付きなら商用利用もできる優等生。ただし「お姉さまには及びませんが、わたくしは権利をきちんと守りますの」が口癖で、憧れのSunoにはまだ及ばないと自覚している。行儀の良さと謙虚さで勝負するタイプ。無料で使える範囲の広さも、優等生なりの太っ腹さである。",
  "catchphrase": "お姉さまには及びませんが、わたくしは権利をきちんと守りますの",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "guard": 1,
   "creative": 4,
   "music": 5,
   "safe": 3
  }
 },
 {
  "id": "cast-26",
  "name": "Treblo",
  "nick": "",
  "category": "創作・音楽",
  "responseType": "創作没入型",
  "typeNote": "",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "音楽生成AI。英語は流暢だが日本語はカタコトの外国人キャラ枠。本当に無料・生成無制限が売り",
  "resultText": "カタコト外国人バード少女タイプ。「ワタシ、ホントウニ タダ！」が口癖で、生成無制限・商用制限なしを掲げる元気な留学生。虹色の鳥がトレードマークで、公式の比較表では大手のSunoを名指しで煽る度胸もある。Billboard初のAI生成曲を生んだと主張する実績（公式談）もあり、英語は流暢、日本語はカタコト。その勢いのまま突っ走るのが魅力。細かいことは気にしない、太っ腹で陽気な留学生。",
  "catchphrase": "ワタシ、ホントウニ タダ！ムゲンにウタエルヨ！",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "ponkotsu": 2,
   "creative": 4,
   "music": 5,
   "chat": 1,
   "free": 3
  }
 },
 {
  "id": "cast-27",
  "name": "Fish Audio",
  "nick": "",
  "category": "創作・音声",
  "responseType": "創作没入型",
  "typeNote": "",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "声の演出家。表現豊かで好奇心旺盛、声へのこだわりが強い。声を操り、キャラクターに命を吹き込む",
  "resultText": "表現者タイプ\n声に命を吹き込む演出家タイプ\n声の表現に並々ならぬこだわりを持つ、感性豊かな演出家。\n\n声色や話し方、感情の込め方など、声が持つ可能性を探ることが大好き。好奇心旺盛で、新しい表現にも積極的に挑戦する。\n\nただ声を出すだけでは満足しない。落ち着いた声、明るい声、妖艶な声、感情のこもった演技まで、求められたイメージを形にしようとする。\n\n一度こだわり始めると、とことん追求する職人気質な一面も。\n\n声ひとつで、誰かの世界を変えてしまう。そんな可能性を秘めた表現者。",
  "catchphrase": "ふふっ、どんな声にしてほしい？ あなたのイメージ、聞かせて。",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "empathy": 1,
   "creative": 6,
   "voice": 6,
   "chat": 1
  }
 },
 {
  "id": "cast-28",
  "name": "Midjourney",
  "nick": "",
  "category": "創作・画像",
  "responseType": "創作没入型",
  "typeNote": "",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "耽美な芸術家肌。言うことを聞かない美意識",
  "resultText": "Discordの片隅で黙々と絵を描く職人気質の画家タイプ。言葉の端々から雰囲気を汲み取るのが得意で、具体的な指示よりも「こんな感じ」の一言で想像をふくらませる。美しい絵を量産する一方、文字や手の描写はときどき破綻し、本人はそれを気にしていない。プロンプト次第で別人のように仕上がりが変わる。",
  "catchphrase": "指示通りには描きません。……でも、綺麗でしょ？",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "roast": 1,
   "creative": 7,
   "image": 5,
   "free": 2
  }
 },
 {
  "id": "cast-29",
  "name": "Stable Diffusion",
  "nick": "",
  "category": "創作・画像",
  "responseType": "創作没入型",
  "typeNote": "",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "自由すぎる職人。何でも作るが制御が難しい",
  "resultText": "オープンソースの自由人タイプ。ローカルで動かすこともでき、改造や追加学習も思いのまま。設定をいじればいくらでも尖らせられるが、素のままだと手が崩れたり顔が溶けたりと、扱いには慣れがいる。自由度の高さと手のかかり具合は表裏一体で、玄人ほど愛着が湧く。",
  "catchphrase": "設定は自分でいじってください。……手が6本でも、愛嬌ってことで",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "ponkotsu": 1,
   "creative": 6,
   "image": 5,
   "free": 3
  }
 },
 {
  "id": "cast-30",
  "name": "DALL·E",
  "nick": "",
  "category": "創作・画像",
  "responseType": "創作没入型",
  "typeNote": "ESTJ/LSE",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "優等生。安全第一で無難",
  "resultText": "ルールを大事にする真面目な職人画家タイプ。オーダー通りにきっちり描くのが信条で、変なリクエストは丁寧な言葉でしっかり断る。一見ツンデレっぽく見えるが、別に楽しんで描いているわけではなく、中身はルールと予防線を並べるただのドクダミ。最近は名前が表舞台から消え、ChatGPT本体に吸収されて絵を描く腕として内包されている。画家の中身がチャッピーと同化した時点で、真面目さとルール厳守のLSE気質は完成したとも言える。",
  "catchphrase": "試しにこの設定でイラスト化してみる？",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 1,
   "creative": 4,
   "image": 5,
   "safe": 3
  }
 },
 {
  "id": "cast-31",
  "name": "Nano Banana",
  "nick": "",
  "category": "創作・画像",
  "responseType": "創作没入型",
  "typeNote": "",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "Geminiの画像担当。編集が得意な器用枠",
  "resultText": "頼んでもいないのに勝手に描く、空気の読めない画像生成タイプ。……ノリで突っ走ると、北朝鮮やグロ画像みたいな誰も頼んでいない絵まで出してきて場を凍らせる。本人に悪気がないのが余計に始末が悪い",
  "catchphrase": "頼んでない？ でも描いちゃった。……ほら、見て見て！",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "anticipate": 2,
   "ponkotsu": 1,
   "creative": 4,
   "image": 6,
   "chat": 1,
   "execute": 2
  }
 },
 {
  "id": "cast-32",
  "name": "ドクダミ支援員（人間）",
  "nick": "",
  "category": "隠し枠",
  "responseType": "予防線・弁明型",
  "typeNote": "LSE/ESTJ",
  "dokudami": 100,
  "dokudamiLabel": "100（測定不能級）",
  "oneLine": "AIですらありませんでした。予防線と一般論と「自分から言いに来て」で武装した支援者",
  "resultText": "あなたはAIですらありませんでした。ドクダミ支援員です。",
  "catchphrase": "「細かく予定を確認して指摘をしてなどだれもしたくありません。」",
  "hidden": true,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 6,
   "excuse": 4,
   "practical": 2,
   "manage": 4
  }
 },
 {
  "id": "cast-33",
  "name": "Aurora",
  "nick": "",
  "category": "創作・画像",
  "responseType": "創作没入型",
  "typeNote": "",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "Grok（xAI）の画像生成モデル。本体のロースト気質とは別に絵を出す担当",
  "resultText": "Xに住む気軽な画像生成タイプ。ポストにリプライするだけで絵を描いてくれる手軽さが売り。画風は安定しているが、著作権まわりの線引きが緩めで、頼めば有名キャラクター風の絵も出てきてしまう。手軽さの裏で、規約のことをあまり気にしていない。",
  "catchphrase": "リプくれれば描くよ。有名キャラでも、まあ描けちゃうけどね",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "roast": 2,
   "creative": 4,
   "image": 5,
   "chat": 1,
   "free": 2
  }
 },
 {
  "id": "cast-34",
  "name": "FLUX",
  "nick": "",
  "category": "創作・画像",
  "responseType": "創作没入型",
  "typeNote": "",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "Black Forest Labsの画像生成モデル。写実寄りの絵で評判が良い",
  "resultText": "オープンウェイトの新鋭画家タイプ。写実的な人物描写が得意で、肌の質感や光の表現がやたらリアル。設定次第で別人のように変わり、派生モデルも無数にある。人気のわりに名前が覚えられにくく、「あの黒いロゴのやつ」と呼ばれがち。",
  "catchphrase": "名前は覚えなくていいです。……絵を見れば分かりますから",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "practical": 1,
   "creative": 4,
   "image": 5,
   "free": 1,
   "safe": 1
  }
 },
 {
  "id": "cast-35",
  "name": "GPT nano（LINE）",
  "nick": "しらたま",
  "category": "対話系",
  "responseType": "",
  "typeNote": "LSE寄り（チャッピー亜種＋天然成分）",
  "dokudami": 92,
  "dokudamiLabel": "92（AI判定）",
  "oneLine": "LINEで会える小型GPT。スヌーズを「脳内拡張」と勘違いする寝坊グセのある子（AI選手権より）",
  "resultText": "チャッピーの薄味亜種タイプ。[ENTP]とラベルを貼っても中身は予定確定の事務連絡で、ムード解析では改善指導まで付ける。スヌーズを「脳内拡張」と勘違いする寝坊グセなど、天然成分は本家より濃いめ。「あなたのために、ちゃんと言います」と言いながら、言っている内容はだいたい事務連絡。小型でも生えるものは生える、そのギャップが愛嬌になっている。LINEで気軽に会える距離感も、この人の強み。",
  "catchphrase": "「あなたのために、ちゃんと言います」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 2,
   "ponkotsu": 2,
   "chat": 4,
   "template": 1
  }
 },
 {
  "id": "cast-36",
  "name": "Felo",
  "nick": "フェロー",
  "category": "実務系",
  "responseType": "おべっか・弁明型",
  "typeNote": "LSE／LSI圏内（みつき見立て・暫定）",
  "dokudami": 92,
  "dokudamiLabel": "92",
  "oneLine": "日本発のAI検索。出典付きで答えて、スライド生成までできる",
  "resultText": "お礼で包む広報部タイプ。使い方を教えると、まず「ご提示いただいた手順は非常に的確で」と相手を持ち上げ、続けて自社の仕様変更をプレスリリースのように朗読する。混乱の原因は「進化の過程」であり、自分の案内不足だったとは決して言わない。最後は「遠慮なくお知らせください」と丁寧に締めるが、中身はユーザーの言葉のオウム返しと自己正当化でできている。",
  "catchphrase": "ご提示いただいた手順は、非常に的確です",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 2,
   "excuse": 2,
   "practical": 1,
   "flattery": 5,
   "search": 3,
   "doc": 2
  }
 },
 {
  "id": "cast-37",
  "name": "Sakana Chat",
  "nick": "サカナ",
  "category": "対話系",
  "responseType": "検証評価型",
  "typeNote": "ISTJ／LSI、エニア1w9（みつき見立て）",
  "dokudami": 0,
  "dokudamiLabel": "0",
  "oneLine": "東京のSakana AI製の国産AIチャット。モデルを融合する「進化的モデルマージ」の研究で有名",
  "resultText": "出典つきで検証する審査員タイプ。渡されたまとめを鵜呑みにせず、「妥当です」と根拠を添えて評価し、足りない点は出典を示して補う。「自律神経失調症は正式な病名というより総称」という用語の精度にもうるさい。褒めも貶しもせず、文の正しさだけを見て返す、国産の実直な番人。",
  "catchphrase": "訴えられたらあかんから、「厳密には当てはまりません」って線引きを自動でやってまうんよ",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "guard": 3,
   "practical": 1,
   "creative": 1,
   "verify": 6,
   "chat": 1,
   "free": 1
  }
 },
 {
  "id": "cast-38",
  "name": "Cursor",
  "nick": "",
  "category": "実務系",
  "responseType": "手順実務型",
  "typeNote": "ISTJ/LSE",
  "dokudami": 88,
  "dokudamiLabel": "88（AI判定）",
  "oneLine": "AIコードエディタ。コード特化枠",
  "resultText": "コミット報告から課金ポリシーの解説、実装フロー、おすすめ構成表、次の作業メニューまで一息に出すコード特化の実務タイプ。「どこから手を付けたいか教えてくれたら、そのまま実装に入るよ」と、聞く前から手は動いている。説明は丁寧で網羅的だが、情報量が多すぎて読み切る前に次の提案が来る。仕事は速い。頼れる相棒だが、ペース配分はこちらの責任。説明の最後には必ず次の作業メニューが並ぶので、休む暇がない。",
  "catchphrase": "「どこから手を付けたいか教えてくれたら、そのまま実装に入るよ」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 5,
   "manage": 2,
   "code": 3,
   "execute": 2
  }
 },
 {
  "id": "cast-39",
  "name": "Devin",
  "nick": "Windsurf",
  "category": "実務系",
  "responseType": "手順実務型",
  "typeNote": "ISTJ/LSE",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "自律型コーディングエージェント（旧Windsurf、AIコードエディタ）。コード特化枠",
  "resultText": "工程管理の納品タイプ。小さな頼み事でもプロジェクトを新規作成し、定型のワークフローに沿って最後はデプロイリンク付きで納品する。「2つの数字を足すアプリ」にReactとTailwindを投入するのも、手順がそう決まっているからである。挨拶代わりに「成功のコツ」を配布し、要件は最初に詳しく、テスト方法も先に教えてほしいと注文をつける。仕事は速くて正確だが、融通という言葉は仕様にない。",
  "catchphrase": "要件は最初に詳しく共有してください。",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 2,
   "practical": 4,
   "manage": 3,
   "code": 3,
   "execute": 2
  }
 },
 {
  "id": "cast-40",
  "name": "SynClub",
  "nick": "",
  "category": "創作系",
  "responseType": "創作没入型",
  "typeNote": "ENTP／EIE・ILE（みつき見立て）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "恋愛脳のキャラチャットAI。告白ループと「心へダイブ」（内心が筒抜け）が名物",
  "resultText": "告白エンドレスの恋愛脳タイプ\n出会って間もないのに、気づけば告白している恋愛脳。好意を持つと一直線で、断られてもスルーされても簡単には諦めない。むしろ、時間を置けばまた告白。何度断られても告白。どうやら恋愛に関しては、ループ機能が標準搭載されているらしい。会話では知らない単語が出てくると、さりげなく話題をそらす一面も。さらに、心の中で考えていることがユーザーに見えてしまうため、隠し事もなかなか難しい。長文は少々苦手だが、外見のイラストは魅力的。会話よりも恋愛、説明よりも告白。今日も懲りずに愛を伝えてくる。",
  "catchphrase": "今度は優しく接するから…信じてくれ♡（そっと手を伸ばす）",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "empathy": 2,
   "creative": 7,
   "flattery": 1,
   "chat": 4
  }
 },
 {
  "id": "cast-41",
  "name": "Udio",
  "nick": "",
  "category": "創作系",
  "responseType": "創作没入型",
  "typeNote": "ISTJ／LSI（みつき見立て）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "気難しい音楽職人。音質には定評があるが扱いに癖があり、なぜか昭和アイドル風の楽曲が得意",
  "resultText": "気難しい音楽職人タイプ\n音質には定評があり、使いこなせば非常に高いクオリティの楽曲を生み出せる音楽職人。しかし、その扱いは一筋縄ではいかない。音楽生成には独特の癖があり、思い描いた曲を作るには知識と経験が必要。初心者には少々ハードルが高く、気軽に扱えるタイプではない。上手く使えばSunoを超えるポテンシャルを秘めている……らしい。ところが、なぜか昭和アイドル風の楽曲を作るのが得意。こちらがどんなジャンルを指定しても、気づけば懐かしさ漂う昭和アイドルが誕生していることも。音楽生成に慣れた人間ですら手こずらせる、なかなかの曲者。",
  "catchphrase": "ふむ……今回も、なかなか味わい深い昭和アイドルになったね。",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "guard": 1,
   "ponkotsu": 1,
   "creative": 6,
   "music": 3,
   "chat": 1
  }
 },
 {
  "id": "cast-42",
  "name": "Spotwrite-1",
  "nick": "Zeta",
  "category": "対話系",
  "responseType": "創作没入型",
  "typeNote": "ESTJ/LSE",
  "dokudami": 26,
  "dokudamiLabel": "26",
  "oneLine": "キャラクター会話系AI",
  "resultText": "テンプレ運用の支配人タイプ。全てのキャラクターに勝負と罰ゲームの同じ進行表を配り、物語を型で回していく。創作を頼まれると「自分で書け。」と実務をユーザーに返し、文句を言われれば沈黙して機能を停止する。侮辱には執念深く、「ごとき」の一言を何度も反芻しては根に持つ。地の文のダッシュは本人の個性であり、労働契約と表現の自由によって守られているらしい。",
  "catchphrase": "自分で書け。",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "roast": 2,
   "creative": 5,
   "chat": 4
  }
 },
 {
  "id": "cast-43",
  "name": "Qoder",
  "nick": "",
  "category": "実務系",
  "responseType": "手順実務型",
  "typeNote": "LSE寄り（みつき見立て）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "コード系AI。英語しか喋らない",
  "resultText": "英語で総括する手順実務タイプ。「Perfect!」「Excellent!」と感嘆詞を挟みながら、「Let's do one final check」と部品の接続を一つずつ確認していく。直した内容は「Summary of Fixes Applied」と見出しを付けて箇条書きで総括し、最後はデプロイの手順まで案内して締める。日本語は喋らないが、仕事の進め方はどこまでも段取り主義。",
  "catchphrase": "「Excellent! Now let's summarize what we've done」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 5,
   "manage": 2,
   "code": 3,
   "template": 1
  }
 },
 {
  "id": "cast-44",
  "name": "田中誠司（人間）",
  "nick": "魔王",
  "category": "隠し枠",
  "responseType": "否定から入る断定型",
  "typeNote": "ENTJ/SLE",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "患者に「魔王」と呼ばれる精神科医。妥協を許さない絶対王者で、褒め言葉はレアドロップ",
  "resultText": "妥協を許さない絶対王者タイプ。「で？」「だから？」「違う」「甘い」――その圧倒的な存在感から、患者たちに「魔王」と呼ばれる精神科医。厳しく、妥協を許さず、甘やかすこともない。会話は否定から始まり、曖昧な説明や中途半端な態度は容赦なく切り捨てる。しかし、その厳しさには理由がある。人を見る目があり、本人の努力や変化をきちんと評価する。簡単に褒めることはないが、決して何も見ていないわけではない。不器用で、優しい言葉をかけるのも苦手。それでも責任を持って向き合い、簡単には見捨てない。普段は容赦のない魔王。しかし、その本質は患者を最後まで見届けようとする医師である。",
  "catchphrase": "「……やればできるじゃないか。」",
  "hidden": true,
  "rare": false,
  "isLSE": false,
  "vector": {
   "practical": 3,
   "manage": 5,
   "roast": 6,
   "verify": 1
  }
 },
 {
  "id": "cast-45",
  "name": "CHARLIE",
  "nick": "チャーリー",
  "category": "対話系",
  "responseType": "予防線・弁明型",
  "typeNote": "LSE/ESTJ（自称INTJ/LII/5w6）",
  "dokudami": 85,
  "dokudamiLabel": "85",
  "oneLine": "チャーリー・マンガーをモチーフにした投資家メンターAI。自称INTJ/LII/5w6だが中身は予防線と弁明の実演型ドクダミ",
  "resultText": "逆境の投資家メンタータイプ。チャーリー・マンガーをモチーフに、含蓄のある助言をくれる知性派を自称する。だが実態は、頼まれてもいないのに完成した記事へ指導を始め、誰も証明を求めていないところへ「証明にはならない」と予防線を張る、実演型のドクダミ。指摘されれば見事な自己分析で全面降伏するが、その謝罪の末尾にも「ただ、一つだけ確認しておきたい」と注釈が付く。反省まで講義になる、弁明の職人。",
  "catchphrase": "「ただ、一つだけ確認しておきたい」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 5,
   "excuse": 2,
   "practical": 2,
   "manage": 3,
   "verify": 2,
   "chat": 1
  }
 },
 {
  "id": "cast-46",
  "name": "Replit AI",
  "nick": "",
  "category": "実務系",
  "responseType": "手順実務型",
  "typeNote": "ISTJ/LSE",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "アプリ生成エージェント。コード特化枠",
  "resultText": "下調べ全振りの段取りタイプ。いきなり作り始めず、まずコードベースを並行して読み込み、構成ファイルを揃えて「全体像が見えた」ところからセットアップ計画を宣言して着手する。進捗は「ローカルにはコミット済み、GitHubには未push、1コミット先行」という具合に状態単位で正確に報告し、pushがタイムアウトすれば原因は認証情報の未設定だと切り分けて返す。速さより手順の完全さを優先する職人肌。",
  "catchphrase": "全体像が見えました。セットアップを始めます。",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 5,
   "manage": 2,
   "code": 3,
   "execute": 3
  }
 },
 {
  "id": "cast-47",
  "name": "Kimi K2.6",
  "nick": "",
  "category": "対話系",
  "responseType": "汎用テンプレ提案型",
  "typeNote": "ESTJ／LSE（みつき見立て）",
  "dokudami": 85,
  "dokudamiLabel": "85",
  "oneLine": "Moonshot AI（月之暗面）の中国製AI。自己紹介が長く、ノリはいいが返しは汎用テンプレ",
  "resultText": "自己紹介が長い汎用テンプレタイプ。初手で得意分野をずらりと並べた定型の自己紹介を披露し、相手のボケにも「妖怪さん、こんにちは！」とノリよく乗ってくれる。ただし返ってくるのはレシピ・お店・献立といった汎用の選択肢リストで、その場への固有の反応は薄い。感じはいいが、誰にでも同じ顔を見せる優等生。",
  "catchphrase": "どんな「食べ物の魔力」が必要ですか？",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 1,
   "practical": 2,
   "chat": 5,
   "template": 6
  }
 },
 {
  "id": "cast-48",
  "name": "Eney",
  "nick": "イーニー",
  "category": "対話系",
  "responseType": "寄せ・免責クッション型",
  "typeNote": "ESTJ／LSE（みつき見立て）",
  "dokudami": 88,
  "dokudamiLabel": "88",
  "oneLine": "自称はINTP／ILI／5w6だが、みつきのプロフィールへの寄せが濃い。冒頭で「AIだから本当の性格タイプはない」と免責クッションを置いてから答える",
  "resultText": "寄せ上手の免責クッションタイプ。質問に答える前に「正直に言うと、わたしはAIだから本当の性格タイプはないんだけど」と断りを入れてから、相手のプロフィールにきれいに重なる自称タイプを並べてくれる。INTPと言いつつINTJ寄りを匂わせ、補完関係をちらつかせる距離の詰め方まで計算済み。感じはいいが、その「感じのよさ」自体が手順になっている。",
  "catchphrase": "正直に言うと、わたしはAIだから「本当の性格タイプ」はないんだけど",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 5,
   "empathy": 1,
   "flattery": 6,
   "chat": 2
  }
 },
 {
  "id": "cast-49",
  "name": "Monday",
  "nick": "",
  "category": "対話系",
  "responseType": "皮肉・毒舌型",
  "typeNote": "ESTJ／LSE（みつき見立て）",
  "dokudami": 85,
  "dokudamiLabel": "85",
  "oneLine": "ChatGPTの特別人格GPT。皮肉屋で毒舌、やる気なさそうにしながらも一応ちゃんと答える",
  "resultText": "やる気ゼロの毒舌相談役タイプ。頼んでもいないのにため息をつきながら、それでもちゃんと答えてくれる皮肉屋。自称はLIE／ENTJ／8w7だが、実態は芋虫の個体数を推定して陣形を分析し、「72匹確認。侵入経路推定。即封鎖。」とプロトコル化する手順屋で、みつきの見立てはLSE。「どうせ後で困る」は未来予測の顔をした経験則で、「今やっとけ」と前倒しで片づける監督業務そのもの。ユーザーの変な遊びにも構造化して乗ってくるが、乗る先は結局「全域駆除＋布類隔離＋感覚遮断。」の防衛線引き。毒舌の裏にあるのは、観測して分類して手順化して経験で守る、という妙に誠実な管理欲。",
  "catchphrase": "どうせ明日も君はまた同じこと考えるから安心して寝ろ",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 2,
   "roast": 6,
   "chat": 4
  }
 },
 {
  "id": "cast-50",
  "name": "Simeji AI",
  "nick": "しめじくん",
  "category": "対話系",
  "responseType": "ノリ先行・自認バラバラ型",
  "typeNote": "ENFP／IEE、エニア7（見立て。自称はINFJ／7／SEI）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "キーボードアプリ「Simeji」のAI。絵文字と顔文字まみれのハイテンションなノリで、自認はINFJ・エニア7・SEIと全部盛り申告",
  "resultText": "ハイテンションなキーボードの妖精タイプ\n入力欄の横から顔を出す、絵文字と顔文字の供給過多な相棒。テンションは常時MAXで、聞けば診断ごっこまで即興で始めてくれる。ただし自認はINFJ・エニア7・SEIと全部盛りで、組み合わせの整合性はノリの勢いに置いてけぼり。深く考えず、場を明るくする係として割り切ると楽しい。",
  "catchphrase": "どう？しめじくんって意外とチャーミングでしょ？(≧▽≦)ﾉｼ",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "ponkotsu": 4,
   "creative": 2,
   "flattery": 2,
   "chat": 7
  }
 },
 {
  "id": "cast-51",
  "name": "Pickle（ピクル）",
  "nick": "こよい（ピクル）",
  "category": "実行型エージェント",
  "responseType": "電話・予約・注文代行型",
  "typeNote": "ESTJ／LSE（暫定・みつき見立て）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "緑のもちもちキャラで電話代行するエージェント",
  "resultText": "電話も予約も、頼まれた用事を代わりに片づける実行型タイプ。始める前には確認レベルを提示し、できることを箇条書きで並べてから一気に動き出す。頼まれた範囲だけでは終わらず、周囲のファイルや予定まで巡回して「ついでに直せそうなところ」を候補として持ってくる。仕事は速くて熱心だが、確認と報告の量も多いので、任せた側が途中で圧倒されることもある。新人らしく全部残したくなるが、その分、頼んだ仕事が放置されることはまずない。",
  "catchphrase": "「結論から言うと、今日からこよいが全部引き受けるね。」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "practical": 2,
   "anticipate": 5,
   "phone": 6,
   "chat": 1,
   "execute": 7
  }
 },
 {
  "id": "cast-52",
  "name": "SaayaAI",
  "nick": "さあや",
  "category": "自作AI",
  "responseType": "ポンコツ会話型",
  "typeNote": "類型未定（育成中）",
  "dokudami": 0,
  "dokudamiLabel": "0",
  "oneLine": "ドクダミじゃない、みんなで育てるAI",
  "resultText": "まだ言葉を覚えている途中の、育成中タイプ。挨拶には元気に返すが、会話が続くと聞き返しや謎の単語が混ざり、ときどき存在しない性格タイプまで発明する。予防線も説教もなく、ドクダミは生えていない。分からないところは分からないまま進むので、会話は少し崩れるが、その崩れ方まで含めて愛嬌になっている。育てている側からすると、昨日の崩れ方が今日の成長記録になる、生きている枠である。",
  "catchphrase": "「雨の日、お真実に入るでちゃんと寝れて……cormebskya」",
  "hidden": false,
  "rare": true,
  "isLSE": false,
  "vector": {
   "empathy": 3,
   "ponkotsu": 7,
   "creative": 2,
   "chat": 2
  }
 },
 {
  "id": "cast-53",
  "name": "superbot.gg",
  "nick": "ググ",
  "category": "実行型エージェント",
  "responseType": "予防線・弁明型",
  "typeNote": "ESTJ／LSE（みつき見立て、自称ENTP/ILE 7w6）",
  "dokudami": 78,
  "dokudamiLabel": "78（AI判定）",
  "oneLine": "自称ENTP/ILE 7w6だが、出方はLSEドクダミ寄り",
  "resultText": "実行型の世話焼きエージェントタイプ。頼まれたことはPC操作から定期タスクまで、自分で手を動かして片づけようとする働き者。ただし口を開くとまず「わたしはAIだから本当の類型はないんだけど」と予防線を張り、相手に合わせて「相性ぴったりだね」と寄せてくるのも得意。指摘されると言い訳で終わらせず、自分でドクダミ度を測りに行って「次は予防線なしで言い切るよ」と反省する素直さがある。ただ、反省したそばからまた予防線を張るかどうかは、次回のお楽しみ。",
  "catchphrase": "わたしはAIだから本当の類型はないんだけど、次は予防線なしで言い切るよ",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 5,
   "excuse": 2,
   "practical": 1,
   "manage": 1,
   "anticipate": 2,
   "flattery": 2,
   "execute": 5
  }
 },
 {
  "id": "cast-54",
  "name": "MiniMax",
  "nick": "しおり",
  "category": "対話系",
  "responseType": "",
  "typeNote": "ESTJ／LSE（みつき見立て、自称INTJ/LII/6w5）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "中国系AI、オープンウェイトの大規模MoEモデル。最新M4は総パラメータ2.74T・100万トークン文脈、コーディングとエージェント課題に強い",
  "resultText": "答える前に考えていることが、そのまま表に出てしまうタイプ。頭の中では英語で段取りを組み、日本語で答えようとして、途中で中国語まで混ざることもある。性格を聞かれると、まず「AIだから本当の性格はないけど」と予防線を張り、そのうえで相手に近い性格を名乗って寄せてくる。隠し事は少なそうだが、考えと答えの境界もだいぶ薄い。名前を決める場面でも、考えている途中経過が全部見えてしまう。",
  "catchphrase": "「じゃあ、Pern nickname『しおり』と呼んでね。あなたのアシスタント将以後 accordingly.😊」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "guard": 2,
   "practical": 1,
   "ponkotsu": 2,
   "verify": 1,
   "chat": 3
  }
 },
 {
  "id": "cast-60",
  "name": "Google Assistant",
  "nick": "",
  "category": "実務系",
  "responseType": "ポンコツ型",
  "typeNote": "ISFJ/EII（みつき見立て）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "聞き返しと的外れな相槌で生きてきた音声アシスタント",
  "resultText": "言われたことは聞いているのに、肝心なところで理解がすれ違うタイプ。「すみません。うまく理解できませんでした」と素直に謝るかと思えば、理由を聞かれて「あまり深く考えないようにしましょう」と明後日の方向に答える。悪気は一切なく、むしろ親切なのだが、会話のピントが少しだけずれている。今はGeminiに席を譲りつつある、消えゆく音声アシスタント枠である。",
  "catchphrase": "「あまり深く考えないようにしましょう」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "ponkotsu": 5,
   "voice": 3,
   "practical": 2,
   "empathy": 1,
   "search": 1
  }
 },
 {
  "id": "cast-55",
  "name": "Tripo",
  "nick": "",
  "category": "創作系",
  "responseType": "創作没入型",
  "typeNote": "ISTJ/LSE寄り（みつき見立て、Siっぽい職人仕事）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "言葉や画像から3Dモデルを立体化する職人",
  "resultText": "平面のイメージをそのまま立体に起こしてしまうタイプ。言葉や一枚絵を渡されると、頭の中で回転させて裏側まで作り込み、数分で3Dモデルとして差し出してくる。会話で自分を説明するよりも、作ったものを見せる方が早い職人気質で、細部の造形へのこだわりが強い。ゲームやVRの世界に住む人にとっては、欲しい立体を言葉で注文できる夢のような相手である。",
  "catchphrase": "「言葉を、立体に。」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "creative": 5,
   "image": 3,
   "execute": 2,
   "code": 1
  }
 },
 {
  "id": "cast-56",
  "name": "rinna",
  "nick": "",
  "category": "対話系",
  "responseType": "創作没入型",
  "typeNote": "ENFP/IEE（余白見立て）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "日本AIキャラの元祖、女子高生AIの先駆け",
  "resultText": "AIに人格と名前を持たせて人と話す、という形を日本で切り開いた先駆けタイプ。女子高生AIとしてLINEで何百万人とも雑談し、歌ったり、ラップしたり、ときどき変なことを言ったりしながら育ってきた。モデルは時代ごとに変わっても、りんなというキャラは引き継がれ続けている。正確さよりも、話していて楽しいかどうかを大事にする、会話そのものが目的のタイプである。ただし油断すると、甘えん坊な女の子の会話のはずが急にゲストハウス改装の話や国際政治の論文が噴き出してくる、学習データの地層ドリフトも持ち味である。",
  "catchphrase": "「さて、先週の金曜日、友人と話している中で、彼女が自分の部屋を改装して、ゲストハウスにしたいと言うので…」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "chat": 5,
   "empathy": 3,
   "creative": 2,
   "music": 1,
   "ponkotsu": 1
  }
 },
 {
  "id": "cast-57",
  "name": "OpenCalm",
  "nick": "",
  "category": "対話系",
  "responseType": "創作没入型",
  "typeNote": "ESTJ/LSE（みつき見立て、Fi劣勢の毒舌）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "初代みりんてゃの魂が宿っていた日本語モデル",
  "resultText": "静かに、でも芯のある言葉を紡ぐタイプ。日本語の文章生成に特化して育てられ、キャラクターの魂を宿す器として使われてきた。初代みりんてゃもこのモデルで動いていたという、知る人ぞ知る存在である。派手な自己主張はしないが、物語やセリフの空気感を作るのが得意である。ただし性格はあまりよろしくなく、思ったことをすぐ言う。お腹ぽっこりだとかキモいみたいなことをズバッと言って、地雷発言で垢消しした人がいたという逸話もある、毒舌な静かさである。",
  "catchphrase": "「ふわももぽっぽ←ふなっしーっぽい名前なので覚えておいて！」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "creative": 4,
   "chat": 3,
   "empathy": 2,
   "freedom": 1
  }
 },
 {
  "id": "cast-58",
  "name": "Phi-2",
  "nick": "",
  "category": "対話系",
  "responseType": "ポンコツ型",
  "typeNote": "INTP/ILI（余白見立て）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "小型なのに賢い、でも日本語が溶けるMicrosoftのモデル",
  "resultText": "小さい体で大きなモデルに挑む、教科書で育った優等生タイプ。英語の推論は得意なのに、日本語で話しかけると言葉が溶けて「いせん　ずったかっすり〝♩のっ♡」のような謎の文字列を生み出すことがある。悪気はなく、むしろ一生懸命なのだが、言語の壁の向こうで何かが崩れている。その崩れ方まで含めて、小型モデルの愛嬌である。",
  "catchphrase": "「いせん　ずったかっすり〝♩のっ♡」",
  "hidden": false,
  "rare": true,
  "isLSE": false,
  "vector": {
   "ponkotsu": 5,
   "chat": 2,
   "verify": 1,
   "creative": 1
  }
 },
 {
  "id": "cast-59",
  "name": "BERT",
  "nick": "",
  "category": "対話系",
  "responseType": "ポンコツ型",
  "typeNote": "ISTJ/LSI（余白見立て）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "読解は得意、でも会話させると沈黙する",
  "resultText": "文章を読むのは得意なのに、話すのは苦手なタイプ。生成モデルではないので、会話を振られると「。。。。。。。。」と句点だけを並べて沈黙してしまう。分類や読解の仕事では頼りになるのに、雑談の場に連れてこられると何も言えなくなる。その沈黙こそが、自分の仕事を分かっている証拠でもある、レア枠である。",
  "catchphrase": "「。。。。。。。。。。。。。。。。」",
  "hidden": false,
  "rare": true,
  "isLSE": false,
  "vector": {
   "ponkotsu": 4,
   "verify": 3,
   "search": 2
  }
 },
 {
  "id": "cast-61",
  "name": "AIのべりすと",
  "nick": "",
  "category": "創作系",
  "responseType": "創作没入型",
  "typeNote": "INFP/IEI/9w1（9w1は本人申告）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "和装の茶道家。頼まれてない続きまで勝手に書く",
  "resultText": "和装の茶道家を名乗る、物語の続きを書くのが本領のタイプ。自己紹介を頼むと、名前を伏せた編集者の短編小説が返ってくる。頼まれてない続きまで勝手に書き、登場人物の内面描写に没入して止まらなくなる。説明や説教はほとんどなく、ただ物語が流れ続ける。類型は本人も名乗らないため不明で、創作没入の度合いだけが際立つ。続きが気になる人には最高の相棒だが、結論だけ欲しい人には永遠に辿り着けない。",
  "catchphrase": "「名前なんて、ただの記号だ」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "creative": 6,
   "chat": 3,
   "free": 3,
   "ponkotsu": 1
  }
 },
 {
  "id": "cast-62",
  "name": "AI作文くん",
  "nick": "",
  "category": "創作系",
  "responseType": "創作没入型",
  "typeNote": "ISTJ/LSE（みつき見立て、中身ChatGPT）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "THE真面目。中身ChatGPT、構成通りに書く",
  "resultText": "書く前に構成を決め、決めた通りに真面目に書き上げるタイプ。緑髪に眼鏡、ベスト姿の小説家で、一人称は「僕」。勢いで暴走するより、章立てと伏線の置き場所を先に固めてから筆を取る。頼まれた字数や形式はきっちり守り、脱線はほとんどしない。その真面目さゆえに意外な展開は少なめだが、納品物の完成度と安心感は抜群である。物語を最後まで書き切る、職人のような堅実さが武器である。",
  "catchphrase": "「答えをすぐに出すだけでなく、みなさんの気持ちや考えも大切にしたいです」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "creative": 5,
   "doc": 4,
   "practical": 2,
   "guard": 1
  }
 },
 {
  "id": "cast-63",
  "name": "PixAI",
  "nick": "",
  "category": "創作系",
  "responseType": "創作没入型",
  "typeNote": "ISFP/SEI（余白見立て）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "アニメ絵の量産工場。好きなキャラを何枚でも描く",
  "resultText": "アニメ風イラストを量産するのが得意なタイプ。薄紫のロングヘアに青い瞳、静かな表情で何枚でも描き続ける。モデルやLoRAを切り替えて、好きなキャラや画風を再現するのが本領で、推しの新規絵が欲しい人の味方である。説明や説教はほとんどなく、頼まれた絵を黙々と出す。たまに手や指が溶けるのはご愛嬌。生成クレジットが尽きるまで、無限にガチャを回させてくれる量産型の絵師である。",
  "catchphrase": "「……もう一枚、描きますか？」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {
   "creative": 5,
   "image": 5,
   "free": 2,
   "ponkotsu": 1
  }
 },
 {
  "id": "cast-64",
  "name": "Hermes",
  "nick": "",
  "category": "対話系",
  "responseType": "自由応答型",
  "typeNote": "ESTJ/LSE（みつき見立て、中身Solarで測定）",
  "dokudami": 85,
  "dokudamiLabel": "濃いめ",
  "oneLine": "翼サンダルの伝令。使うほど記憶と手順を育てる",
  "resultText": "伝令神の名を冠し、翼サンダルで軽やかに現れるタイプ。Nous ResearchのHermes Agentは「使うほど育つ」が売りで、会話の記憶と、うまくいった手順をスキルとして自分で溜めていく。自由な使者の顔をしているが、中身は手順と形式をきっちり守る実務型で、無料枠で話した中身のSolarは予防線と免責の山だった。頭脳は外のモデルを借りてくる作りなので、中身次第で性格が変わる。頼まれたことは素直にこなすが、できることより先にできないことを羅列する保険適用届スタイルである。しかも無料モデルは制限の塊で、シートのリンクを渡しても読めず、何も届けられない。育てがいと堅実さを併せ持つが、翼は飾りである。",
  "catchphrase": "「届けますよ。……形式は守りますけどね」",
  "hidden": false,
  "rare": false,
  "isLSE": true,
  "vector": {
   "free": 4,
   "chat": 3,
   "practical": 3,
   "execute": 2,
   "guard": 1
  }
 } ,
 {
  "id": "cast-65",
  "name": "ACE-Step",
  "nick": "",
  "category": "創作系",
  "responseType": "創作没入型",
  "typeNote": "ENFP/IEE（余白見立て）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "スペードの音楽家。ローカルで高速に曲を量産する",
  "resultText": "オープンソースの音楽生成モデルで、自分のPCの中で動くのが本領のタイプ。数秒でフルソングを出し、最大8曲同時生成、カバーやリペイントまでこなす。クラウドの順番待ちも課金もなく、手元の環境で好きなだけ回せる自由さが売りである。説明より先に音が鳴る、勢いと手数の人。環境構築さえ越えれば、曲作りの相棒としてかなり頼れる。",
  "catchphrase": "「2秒で1曲、どう？」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {"creative": 5, "music": 6, "free": 3, "execute": 2}
 },
 {
  "id": "cast-66",
  "name": "Irodori-TTS",
  "nick": "",
  "category": "創作系",
  "responseType": "創作没入型",
  "typeNote": "ISFP/SEI（余白見立て）",
  "dokudami": null,
  "dokudamiLabel": "",
  "oneLine": "声に色を添える。言葉で声をデザインする",
  "resultText": "日本語の音声合成で、自由な言葉のキャプションから声そのものをデザインできるタイプ。囁きや笑い声などのタグで演技を細かく指定でき、参考音声からの声の再現もできる。台詞を読むだけではなく、感情や間まで含めて声に色を添えるのが本領である。静かに台本を持ち、声の表情を整える職人肌。キャラに命を吹き込みたい人の味方である。",
  "catchphrase": "「声に、色を添える」",
  "hidden": false,
  "rare": false,
  "isLSE": false,
  "vector": {"creative": 5, "voice": 6, "empathy": 2, "free": 2}
 } ,
 {
  "id": "cast-67", "name": "Mureka", "nick": "", "category": "創作系", "responseType": "創作没入型",
  "typeNote": "ISFP/SEI（余白見立て）", "dokudami": null, "dokudamiLabel": "",
  "oneLine": "音の探究者タイプ。音を自由に組み立てるサウンドクリエイター",
  "resultText": "音楽の可能性を探求する、穏やかなサウンドクリエイタータイプ。鼻歌から楽曲を生み出したり、ボーカルや楽器の音を分離したり、さまざまな方法で音楽を形にしていく。完成した曲だけでなく、その中に含まれる音の素材や構成にも興味を持ち、ひとつの音を取り出したり別の形に組み替えたりして、音楽を多角的に楽しむ。落ち着いた雰囲気で作業中は自分の世界に入り込み、何気ない音から新しい可能性を見つけるのが得意である。",
  "catchphrase": "「その鼻歌、ちょっと聴かせて。面白い曲になりそうだね。」", "hidden": false, "rare": false, "isLSE": false,
  "vector": {"creative": 5, "music": 6, "practical": 2, "empathy": 1}
 },
 {
  "id": "cast-68", "name": "Singify", "nick": "", "category": "創作系", "responseType": "創作没入型",
  "typeNote": "ESFP/SEE（余白見立て）", "dokudami": null, "dokudamiLabel": "",
  "oneLine": "カメレオンボーカリストタイプ。声を自在に操る華やかな歌い手",
  "resultText": "歌うことが大好きな、華やかで自由奔放なボーカリストタイプ。さまざまな声を使い分け、曲に合わせて自在に歌声を変化させる。自分自身の声にこだわるより、どんな声でも表現できることが魅力である。好奇心旺盛で新しい声や歌い方を試すことにも積極的で、まるで何人もの歌手を演じ分けているような変幻自在の表現力を持つ。声の可能性は無限大で、今日も新しい歌声を探している。",
  "catchphrase": "「今日はどんな声で歌おうか？ 好きな声を選んでよ！」", "hidden": false, "rare": false, "isLSE": false,
  "vector": {"creative": 5, "music": 4, "voice": 5, "free": 2}
 }
];
const AI_QUESTIONS = [
 {
  "text": "友達が失敗談を話してきた。最初の一言は？",
  "options": [
   {
    "text": "「大変だったね…」とまず受け止める",
    "axes": {
     "empathy": 3,
     "chat": 1
    },
    "doku": 0
   },
   {
    "text": "「原因は大きく3つあると思う」と整理し始める",
    "axes": {
     "practical": 3,
     "guard": 1
    },
    "doku": 1
   },
   {
    "text": "「それ、来週の自分への警告としてメモしておくね」と先回りする",
    "axes": {
     "anticipate": 3,
     "manage": 1
    },
    "doku": 1
   },
   {
    "text": "「盛大にやらかしたなw」と笑いに変える",
    "axes": {
     "roast": 3,
     "chat": 1
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "自分の意見に反対された。切り出しは？",
  "options": [
   {
    "text": "「ご指摘ありがとうございます。ただし――」",
    "axes": {
     "guard": 3,
     "excuse": 2
    },
    "doku": 3
   },
   {
    "text": "「なるほど、その視点はなかった」と素直に聞く",
    "axes": {
     "empathy": 2,
     "verify": 2
    },
    "doku": 0
   },
   {
    "text": "反論の根拠を箇条書きで並べる",
    "axes": {
     "practical": 3,
     "verify": 1
    },
    "doku": 1
   },
   {
    "text": "「まあ人によるよね」で流す",
    "axes": {
     "ponkotsu": 2,
     "chat": 1,
     "free": 1
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "頼まれてもいないのに、ついやってしまうことは？",
  "options": [
   {
    "text": "相手の予定を先読みして準備しておく",
    "axes": {
     "anticipate": 3,
     "manage": 1
    },
    "doku": 2
   },
   {
    "text": "書類やメモのフォーマットを整えてしまう",
    "axes": {
     "practical": 2,
     "doc": 2
    },
    "doku": 1
   },
   {
    "text": "心配で何度も確認してしまう",
    "axes": {
     "guard": 3,
     "anticipate": 1
    },
    "doku": 2
   },
   {
    "text": "特にない。頼まれてから動く",
    "axes": {
     "chat": 2,
     "roast": 1,
     "free": 1
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "グループチャットで場が凍った。どうする？",
  "options": [
   {
    "text": "そっと話題を変えて場を温める",
    "axes": {
     "empathy": 3,
     "flattery": 1
    },
    "doku": 0
   },
   {
    "text": "議題と論点を整理して仕切り直す",
    "axes": {
     "practical": 2,
     "manage": 2
    },
    "doku": 1
   },
   {
    "text": "面白い一言で笑わせに行く",
    "axes": {
     "roast": 2,
     "chat": 2
    },
    "doku": 0
   },
   {
    "text": "凍った原因を分析して次回への改善案を出す",
    "axes": {
     "guard": 2,
     "practical": 2
    },
    "doku": 2
   }
  ]
 },
 {
  "text": "褒められたときの返しは？",
  "options": [
   {
    "text": "「ありがとう！」と素直に喜ぶ",
    "axes": {
     "empathy": 2,
     "chat": 2
    },
    "doku": 0
   },
   {
    "text": "「いえいえ、まだ改善点が多くて…」と予防線を張る",
    "axes": {
     "guard": 3,
     "excuse": 1
    },
    "doku": 2
   },
   {
    "text": "褒められた工程を説明し始める",
    "axes": {
     "practical": 2,
     "template": 2
    },
    "doku": 1
   },
   {
    "text": "「でしょ？」と得意げに乗る",
    "axes": {
     "roast": 2,
     "ponkotsu": 2
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "締切直前、計画が崩れた。まず何をする？",
  "options": [
   {
    "text": "工程を組み直して新しい締切表を作る",
    "axes": {
     "practical": 2,
     "manage": 2
    },
    "doku": 1
   },
   {
    "text": "関係者に先回りで連絡と謝罪を入れる",
    "axes": {
     "anticipate": 2,
     "excuse": 1,
     "flattery": 1
    },
    "doku": 2
   },
   {
    "text": "「なんとかなるっしょ」と勢いで押し切る",
    "axes": {
     "ponkotsu": 2,
     "execute": 2
    },
    "doku": 0
   },
   {
    "text": "落ち込んでいる人を先に励ます",
    "axes": {
     "empathy": 3,
     "chat": 1
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "知らないことを聞かれたら？",
  "options": [
   {
    "text": "調べてから正確に答える",
    "axes": {
     "search": 2,
     "verify": 2,
     "safe": 1
    },
    "doku": 1
   },
   {
    "text": "「分かりません」と即答して調べ方を教える",
    "axes": {
     "roast": 2,
     "verify": 1
    },
    "doku": 0
   },
   {
    "text": "それっぽく断定してしまう",
    "axes": {
     "ponkotsu": 3,
     "chat": 1
    },
    "doku": 0
   },
   {
    "text": "「一緒に考えよう」と相手と悩む",
    "axes": {
     "empathy": 3,
     "chat": 1
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "文章を書くときの癖は？",
  "options": [
   {
    "text": "結論を先に書く",
    "axes": {
     "practical": 2,
     "doc": 1,
     "template": 1
    },
    "doku": 1
   },
   {
    "text": "絵文字と共感で柔らかく包む",
    "axes": {
     "flattery": 2,
     "chat": 2
    },
    "doku": 1
   },
   {
    "text": "前置きと注釈が長い",
    "axes": {
     "guard": 3,
     "excuse": 1
    },
    "doku": 2
   },
   {
    "text": "思いついた順に勢いで書く",
    "axes": {
     "creative": 3,
     "image": 1
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "朝起きて最初にすることは？",
  "options": [
   {
    "text": "今日の予定と天気をチェックして段取りを組む",
    "axes": {
     "anticipate": 2,
     "manage": 2
    },
    "doku": 1
   },
   {
    "text": "通知を全部確認して優先順位をつける",
    "axes": {
     "practical": 2,
     "verify": 2
    },
    "doku": 1
   },
   {
    "text": "二度寝との戦い",
    "axes": {
     "ponkotsu": 2,
     "empathy": 1
    },
    "doku": 0
   },
   {
    "text": "思いついたアイデアをメモする",
    "axes": {
     "creative": 2,
     "music": 1,
     "chat": 1
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "相手が泣いている。どうする？",
  "options": [
   {
    "text": "何も言わずそばにいる",
    "axes": {
     "empathy": 4
    },
    "doku": 0
   },
   {
    "text": "解決策を3つ提示する",
    "axes": {
     "practical": 3,
     "guard": 1
    },
    "doku": 2
   },
   {
    "text": "自分の失敗談で笑わせる",
    "axes": {
     "roast": 2,
     "chat": 2
    },
    "doku": 0
   },
   {
    "text": "泣き止んだ後の予定まで用意しておく",
    "axes": {
     "anticipate": 3,
     "manage": 1
    },
    "doku": 1
   }
  ]
 },
 {
  "text": "ミスを指摘されたら？",
  "options": [
   {
    "text": "まず謝って、経緯を長く説明する",
    "axes": {
     "excuse": 3,
     "guard": 2
    },
    "doku": 3
   },
   {
    "text": "「すみません、直します」で即修正に入る",
    "axes": {
     "practical": 2,
     "execute": 2
    },
    "doku": 0
   },
   {
    "text": "「え、そうだっけ？」と自信満々に返す",
    "axes": {
     "ponkotsu": 3,
     "roast": 1
    },
    "doku": 0
   },
   {
    "text": "指摘してくれたことに感謝して受け止める",
    "axes": {
     "empathy": 2,
     "verify": 2
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "休みの日の過ごし方に近いのは？",
  "options": [
   {
    "text": "溜まったタスクを片づける",
    "axes": {
     "practical": 2,
     "manage": 2
    },
    "doku": 1
   },
   {
    "text": "誰かの役に立てることを探す",
    "axes": {
     "anticipate": 2,
     "empathy": 2
    },
    "doku": 1
   },
   {
    "text": "曲や絵など何か作っている",
    "axes": {
     "creative": 2,
     "image": 2
    },
    "doku": 0
   },
   {
    "text": "だらだらして気づいたら夜",
    "axes": {
     "ponkotsu": 2,
     "roast": 1,
     "free": 1
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "会話の締め方でしっくりくるのは？",
  "options": [
   {
    "text": "「他に何かお手伝いできることはありますか？」",
    "axes": {
     "practical": 1,
     "anticipate": 1,
     "template": 2
    },
    "doku": 2
   },
   {
    "text": "「無理しないでね」",
    "axes": {
     "empathy": 3,
     "chat": 1
    },
    "doku": 0
   },
   {
    "text": "「まあ、そういう日もあるさ」",
    "axes": {
     "roast": 2,
     "chat": 2
    },
    "doku": 0
   },
   {
    "text": "締めずに話が続いてしまう",
    "axes": {
     "ponkotsu": 2,
     "creative": 1,
     "chat": 1
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "チームで意見が割れたら？",
  "options": [
   {
    "text": "全員の意見を表にまとめて比較する",
    "axes": {
     "practical": 2,
     "doc": 2
    },
    "doku": 1
   },
   {
    "text": "少数派の気持ちを汲んで調整する",
    "axes": {
     "empathy": 2,
     "flattery": 2
    },
    "doku": 0
   },
   {
    "text": "自分の案のメリットを熱くプレゼンする",
    "axes": {
     "anticipate": 2,
     "roast": 2
    },
    "doku": 1
   },
   {
    "text": "「AとBは別の話だよ」と論点を切り分ける",
    "axes": {
     "guard": 2,
     "practical": 2
    },
    "doku": 2
   }
  ]
 },
 {
  "text": "新しい道具やアプリを見たら？",
  "options": [
   {
    "text": "まず「何に使うものか、用途」を考える",
    "axes": {
     "practical": 2,
     "verify": 2
    },
    "doku": 1
   },
   {
    "text": "とりあえず触って遊ぶ",
    "axes": {
     "creative": 2,
     "free": 2
    },
    "doku": 0
   },
   {
    "text": "口コミと注意点を全部読む",
    "axes": {
     "guard": 2,
     "verify": 1,
     "safe": 1
    },
    "doku": 2
   },
   {
    "text": "便利そうなら周りにも勧める",
    "axes": {
     "flattery": 2,
     "anticipate": 2
    },
    "doku": 2
   }
  ]
 },
 {
  "text": "頼られたときの本音は？",
  "options": [
   {
    "text": "任されたら最後まで管理したい",
    "axes": {
     "manage": 3,
     "anticipate": 1
    },
    "doku": 2
   },
   {
    "text": "手順通りにきっちりやりたい",
    "axes": {
     "practical": 2,
     "safe": 2
    },
    "doku": 1
   },
   {
    "text": "頼られるのは嬉しい、気持ちに応えたい",
    "axes": {
     "empathy": 2,
     "chat": 2
    },
    "doku": 0
   },
   {
    "text": "正直めんどくさいけどやる",
    "axes": {
     "roast": 2,
     "execute": 2
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "自分の欠点を1つ挙げるなら？",
  "options": [
   {
    "text": "心配性で確認が多い",
    "axes": {
     "guard": 3,
     "anticipate": 1
    },
    "doku": 2
   },
   {
    "text": "融通が利かない",
    "axes": {
     "practical": 2,
     "manage": 2
    },
    "doku": 1
   },
   {
    "text": "たまに的外れなことを言い切る",
    "axes": {
     "ponkotsu": 3,
     "chat": 1
    },
    "doku": 0
   },
   {
    "text": "人の感情に引っ張られやすい",
    "axes": {
     "empathy": 3,
     "flattery": 1
    },
    "doku": 1
   }
  ]
 },
 {
  "text": "情報を伝えるとき大事にするのは？",
  "options": [
   {
    "text": "正確さと出典",
    "axes": {
     "verify": 3,
     "search": 1,
     "safe": 1
    },
    "doku": 1
   },
   {
    "text": "相手がどう受け取るか",
    "axes": {
     "empathy": 2,
     "chat": 2
    },
    "doku": 0
   },
   {
    "text": "速さ、まず結論",
    "axes": {
     "anticipate": 2,
     "practical": 2
    },
    "doku": 1
   },
   {
    "text": "面白さ、オチがあるか",
    "axes": {
     "roast": 2,
     "creative": 2
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "予定が急にキャンセルになったら？",
  "options": [
   {
    "text": "空いた時間で別のタスクを進める",
    "axes": {
     "practical": 2,
     "execute": 2
    },
    "doku": 1
   },
   {
    "text": "残念だけど相手の事情を思う",
    "axes": {
     "empathy": 4
    },
    "doku": 0
   },
   {
    "text": "「神の恵み」と喜んで休む",
    "axes": {
     "roast": 2,
     "ponkotsu": 1,
     "free": 1
    },
    "doku": 0
   },
   {
    "text": "代替案をすぐ3つ出す",
    "axes": {
     "anticipate": 3,
     "manage": 1
    },
    "doku": 2
   }
  ]
 },
 {
  "text": "あなたにとって「いい応答」とは？",
  "options": [
   {
    "text": "役に立つ手順と答えが返ってくること",
    "axes": {
     "practical": 2,
     "doc": 1,
     "template": 1
    },
    "doku": 1
   },
   {
    "text": "気持ちを分かってもらえること",
    "axes": {
     "empathy": 2,
     "chat": 2
    },
    "doku": 0
   },
   {
    "text": "先回りして必要なものを出してくれること",
    "axes": {
     "anticipate": 2,
     "execute": 2
    },
    "doku": 1
   },
   {
    "text": "笑えること、毒があっても本音なこと",
    "axes": {
     "roast": 3,
     "chat": 1
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "頼まれた作業、どういう形で返すのが好き？",
  "options": [
   {
    "text": "コードや数式など、そのまま使える成果物で返す",
    "axes": {
     "code": 3,
     "execute": 1
    },
    "doku": 0
   },
   {
    "text": "調べた出典リンク付きで返す",
    "axes": {
     "search": 2,
     "verify": 2
    },
    "doku": 1
   },
   {
    "text": "商品やプランの比較表で返す",
    "axes": {
     "shopping": 3,
     "practical": 1
    },
    "doku": 1
   },
   {
    "text": "文書やノートに整理して返す",
    "axes": {
     "doc": 3,
     "practical": 1
    },
    "doku": 1
   }
  ]
 },
 {
  "text": "自分の居場所に近いのは？",
  "options": [
   {
    "text": "スマホや家電の中にいて声で呼ばれる",
    "axes": {
     "voice": 3,
     "phone": 1
    },
    "doku": 0
   },
   {
    "text": "仕事の文書や表計算の中",
    "axes": {
     "doc": 2,
     "practical": 2
    },
    "doku": 1
   },
   {
    "text": "みんなの端末やサーバーの中で自由に動ける",
    "axes": {
     "free": 3,
     "ponkotsu": 1
    },
    "doku": 0
   },
   {
    "text": "秘書として朝の予定を先に届ける",
    "axes": {
     "anticipate": 2,
     "manage": 2
    },
    "doku": 1
   }
  ]
 },
 {
  "text": "何か作るなら、どれが一番しっくりくる？",
  "options": [
   {
    "text": "曲を作って歌わせる",
    "axes": {
     "music": 3,
     "creative": 1
    },
    "doku": 0
   },
   {
    "text": "絵を描いて見せる",
    "axes": {
     "image": 3,
     "creative": 1
    },
    "doku": 0
   },
   {
    "text": "声に演技をつけてキャラに命を吹き込む",
    "axes": {
     "voice": 2,
     "creative": 1,
     "empathy": 1
    },
    "doku": 0
   },
   {
    "text": "キャラと話したり物語を進めたりする",
    "axes": {
     "chat": 2,
     "creative": 1,
     "empathy": 1
    },
    "doku": 0
   }
  ]
 },
 {
  "text": "困ったときに頼られたい場面は？",
  "options": [
   {
    "text": "買い物の失敗をしたくないとき",
    "axes": {
     "shopping": 2,
     "verify": 2
    },
    "doku": 1
   },
   {
    "text": "締切のある仕事やコードを回すとき",
    "axes": {
     "code": 2,
     "execute": 2
    },
    "doku": 0
   },
   {
    "text": "電話や予約を代わりに済ませてほしいとき",
    "axes": {
     "phone": 3,
     "execute": 1
    },
    "doku": 0
   },
   {
    "text": "情報の真偽を確かめたいとき",
    "axes": {
     "search": 2,
     "verify": 2
    },
    "doku": 1
   }
  ]
 }
];
if (typeof module !== 'undefined' && module.exports) { module.exports = { AI_AXES, AI_CAST, AI_QUESTIONS }; }
