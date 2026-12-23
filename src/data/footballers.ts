import type { FootballerDef, Position, Rarity, Stats } from "../types";

function s(
  spd: number,
  sht: number,
  pas: number,
  dri: number,
  def: number,
  phy: number,
  gk: number,
): Stats {
  return { spd, sht, pas, dri, def, phy, gk };
}

function p(
  id: string,
  name: string,
  nameJa: string,
  nation: string,
  nationJa: string,
  position: Position,
  rarity: Rarity,
  stats: Stats,
): FootballerDef {
  return { id, name, nameJa, nation, nationJa, position, rarity, stats };
}

/** Original ability values assigned for this game. Names, positions, and nationalities are factual. */
export const FOOTBALLERS: FootballerDef[] = [
  p("neuer", "Manuel Neuer", "マヌエル・ノイアー", "Germany", "ドイツ", "GK", "L", s(62, 28, 78, 55, 48, 80, 94)),
  p("buffon", "Gianluigi Buffon", "ジャンルイジ・ブッフォン", "Italy", "イタリア", "GK", "L", s(58, 24, 70, 48, 46, 82, 93)),
  p("casillas", "Iker Casillas", "イケル・カシージャス", "Spain", "スペイン", "GK", "S", s(64, 22, 68, 50, 44, 74, 90)),
  p("courtois", "Thibaut Courtois", "ティボー・クルトゥワ", "Belgium", "ベルギー", "GK", "S", s(55, 20, 66, 46, 50, 86, 91)),
  p("alisson", "Alisson Becker", "アリソン・ベッカー", "Brazil", "ブラジル", "GK", "S", s(60, 22, 80, 54, 48, 78, 90)),
  p("terstegen", "Marc-André ter Stegen", "マーク＝アンドレ・テア・シュテーゲン", "Germany", "ドイツ", "GK", "E", s(58, 20, 84, 52, 46, 74, 87)),
  p("oblak", "Jan Oblak", "ヤン・オブラク", "Slovenia", "スロベニア", "GK", "E", s(54, 18, 64, 44, 50, 80, 88)),
  p("ederson", "Ederson", "エデルソン", "Brazil", "ブラジル", "GK", "E", s(62, 24, 88, 56, 44, 76, 86)),
  p("donnarumma", "Gianluigi Donnarumma", "ジャンルイジ・ドンナルンマ", "Italy", "イタリア", "GK", "E", s(56, 18, 62, 42, 48, 84, 87)),
  p("lloris", "Hugo Lloris", "ウーゴ・ロリス", "France", "フランス", "GK", "R", s(60, 18, 66, 46, 44, 74, 82)),
  p("navas", "Keylor Navas", "ケイロル・ナバス", "Costa Rica", "コスタリカ", "GK", "R", s(64, 16, 60, 48, 42, 70, 83)),
  p("degea", "David de Gea", "ダビド・デ・ヘア", "Spain", "スペイン", "GK", "R", s(58, 18, 64, 46, 42, 72, 82)),
  p("pickford", "Jordan Pickford", "ジョーダン・ピックフォード", "England", "イングランド", "GK", "N", s(62, 20, 70, 48, 42, 74, 76)),
  p("sommer", "Yann Sommer", "ヤン・ゾンマー", "Switzerland", "スイス", "GK", "N", s(60, 16, 68, 46, 40, 70, 77)),
  p("martinez-emi", "Emiliano Martínez", "エミリアーノ・マルティネス", "Argentina", "アルゼンチン", "GK", "R", s(58, 18, 66, 46, 46, 80, 84)),

  p("vandijk", "Virgil van Dijk", "フィルジル・ファン・ダイク", "Netherlands", "オランダ", "CB", "L", s(74, 48, 76, 68, 93, 92, 18)),
  p("maldini", "Paolo Maldini", "パオロ・マルディーニ", "Italy", "イタリア", "CB", "L", s(78, 46, 80, 74, 94, 84, 16)),
  p("ramos", "Sergio Ramos", "セルヒオ・ラモス", "Spain", "スペイン", "CB", "S", s(76, 62, 74, 70, 88, 88, 18)),
  p("pique", "Gerard Piqué", "ジェラール・ピケ", "Spain", "スペイン", "CB", "S", s(68, 50, 82, 70, 86, 84, 16)),
  p("dias", "Rúben Dias", "ルーベン・ディアス", "Portugal", "ポルトガル", "CB", "E", s(70, 40, 74, 64, 88, 86, 14)),
  p("marquinhos", "Marquinhos", "マルキーニョス", "Brazil", "ブラジル", "CB", "E", s(76, 42, 76, 68, 86, 80, 14)),
  p("rudiger", "Antonio Rüdiger", "アントニオ・リュディガー", "Germany", "ドイツ", "CB", "E", s(80, 40, 68, 64, 86, 90, 14)),
  p("saliba", "William Saliba", "ウィリアム・サリバ", "France", "フランス", "CB", "E", s(78, 38, 72, 66, 87, 84, 14)),
  p("chiellini", "Giorgio Chiellini", "ジョルジョ・キエッリーニ", "Italy", "イタリア", "CB", "R", s(66, 40, 64, 58, 86, 88, 14)),
  p("thiago-silva", "Thiago Silva", "チアゴ・シウバ", "Brazil", "ブラジル", "CB", "R", s(68, 38, 76, 64, 86, 78, 14)),
  p("varane", "Raphaël Varane", "ラファエル・ヴァラン", "France", "フランス", "CB", "R", s(80, 36, 70, 64, 85, 82, 14)),
  p("maguire", "Harry Maguire", "ハリー・マグワイア", "England", "イングランド", "CB", "N", s(58, 42, 68, 56, 76, 86, 12)),
  p("stones", "John Stones", "ジョン・ストーンズ", "England", "イングランド", "CB", "R", s(72, 40, 80, 70, 82, 78, 14)),
  p("laporte", "Aymeric Laporte", "エメリック・ラポルテ", "Spain", "スペイン", "CB", "N", s(66, 38, 78, 64, 80, 80, 12)),

  p("roberto-carlos", "Roberto Carlos", "ロベルト・カルロス", "Brazil", "ブラジル", "LB", "L", s(90, 78, 76, 80, 78, 82, 12)),
  p("cafu", "Cafu", "カフー", "Brazil", "ブラジル", "RB", "L", s(88, 62, 78, 80, 80, 84, 12)),
  p("davies", "Alphonso Davies", "アルフォンソ・デイヴィス", "Canada", "カナダ", "LB", "S", s(94, 58, 72, 82, 74, 76, 12)),
  p("robertson", "Andrew Robertson", "アンドリュー・ロバートソン", "Scotland", "スコットランド", "LB", "E", s(84, 52, 80, 76, 78, 76, 12)),
  p("theo", "Theo Hernández", "テオ・エルナンデス", "France", "フランス", "LB", "E", s(90, 64, 72, 80, 72, 80, 12)),
  p("cancelo", "João Cancelo", "ジョアン・カンセロ", "Portugal", "ポルトガル", "RB", "E", s(82, 62, 84, 84, 72, 72, 12)),
  p("hakimi", "Achraf Hakimi", "アクラフ・ハキミ", "Morocco", "モロッコ", "RB", "S", s(92, 64, 76, 82, 74, 78, 12)),
  p("taa", "Trent Alexander-Arnold", "トレント・アレクサンダー＝アーノルド", "England", "イングランド", "RB", "S", s(78, 70, 90, 80, 72, 70, 12)),
  p("walker", "Kyle Walker", "カイル・ウォーカー", "England", "イングランド", "RB", "R", s(90, 48, 70, 72, 80, 84, 12)),
  p("alba", "Jordi Alba", "ジョルディ・アルバ", "Spain", "スペイン", "LB", "R", s(86, 54, 80, 80, 72, 68, 12)),
  p("carvajal", "Dani Carvajal", "ダニ・カルバハル", "Spain", "スペイン", "RB", "R", s(80, 52, 76, 74, 80, 76, 12)),
  p("shaw", "Luke Shaw", "ルーク・ショー", "England", "イングランド", "LB", "N", s(76, 48, 74, 72, 74, 76, 12)),
  p("james", "Reece James", "リース・ジェームズ", "England", "イングランド", "RB", "R", s(78, 64, 80, 76, 78, 80, 12)),
  p("hernandez-lucas", "Lucas Hernández", "リュカ・エルナンデス", "France", "フランス", "LB", "N", s(78, 44, 70, 68, 80, 82, 12)),

  p("rodri", "Rodri", "ロドリ", "Spain", "スペイン", "DM", "L", s(70, 72, 90, 82, 88, 86, 12)),
  p("makelele", "Claude Makélélé", "クロード・マケレレ", "France", "フランス", "DM", "S", s(72, 48, 78, 74, 90, 80, 12)),
  p("casemiro", "Casemiro", "カゼミーロ", "Brazil", "ブラジル", "DM", "E", s(68, 62, 76, 70, 88, 86, 12)),
  p("rice", "Declan Rice", "デクラン・ライス", "England", "イングランド", "DM", "E", s(74, 58, 80, 74, 86, 84, 12)),
  p("kante", "N'Golo Kanté", "ンゴロ・カンテ", "France", "フランス", "DM", "S", s(82, 54, 76, 78, 90, 78, 12)),
  p("busquets", "Sergio Busquets", "セルヒオ・ブスケツ", "Spain", "スペイン", "DM", "S", s(62, 56, 90, 82, 82, 72, 12)),
  p("fabinho", "Fabinho", "ファビーニョ", "Brazil", "ブラジル", "DM", "R", s(70, 56, 78, 72, 84, 82, 12)),
  p("partey", "Thomas Partey", "トーマス・パーティ", "Ghana", "ガーナ", "DM", "N", s(72, 58, 76, 72, 80, 82, 12)),

  p("zidane", "Zinedine Zidane", "ジネディーヌ・ジダン", "France", "フランス", "AM", "L", s(76, 82, 92, 92, 62, 80, 10)),
  p("iniesta", "Andrés Iniesta", "アンドレス・イニエスタ", "Spain", "スペイン", "CM", "L", s(78, 76, 93, 94, 64, 68, 10)),
  p("xavi", "Xavi", "シャビ", "Spain", "スペイン", "CM", "L", s(72, 70, 95, 90, 66, 66, 10)),
  p("modric", "Luka Modrić", "ルカ・モドリッチ", "Croatia", "クロアチア", "CM", "S", s(76, 74, 92, 90, 68, 70, 10)),
  p("kroos", "Toni Kroos", "トニ・クロース", "Germany", "ドイツ", "CM", "S", s(64, 76, 94, 84, 68, 72, 10)),
  p("debruyne", "Kevin De Bruyne", "ケヴィン・デ・ブライネ", "Belgium", "ベルギー", "AM", "L", s(76, 86, 94, 88, 58, 74, 10)),
  p("bellingham", "Jude Bellingham", "ジュード・ベリンガム", "England", "イングランド", "CM", "S", s(82, 80, 84, 86, 74, 82, 10)),
  p("pedri", "Pedri", "ペドリ", "Spain", "スペイン", "CM", "E", s(76, 70, 88, 90, 64, 64, 10)),
  p("gavi", "Gavi", "ガビ", "Spain", "スペイン", "CM", "E", s(78, 66, 82, 86, 74, 70, 10)),
  p("odegaard", "Martin Ødegaard", "マルティン・ウーデゴール", "Norway", "ノルウェー", "AM", "E", s(76, 76, 88, 86, 58, 66, 10)),
  p("bruno", "Bruno Fernandes", "ブルーノ・フェルナンデス", "Portugal", "ポルトガル", "AM", "E", s(74, 82, 86, 82, 60, 72, 10)),
  p("pogba", "Paul Pogba", "ポール・ポグバ", "France", "フランス", "CM", "R", s(74, 76, 82, 84, 68, 84, 10)),
  p("thiago", "Thiago Alcântara", "チアゴ・アルカンタラ", "Spain", "スペイン", "CM", "R", s(72, 70, 88, 88, 64, 66, 10)),
  p("gundogan", "İlkay Gündoğan", "イルカイ・ギュンドアン", "Germany", "ドイツ", "CM", "R", s(70, 76, 86, 84, 66, 70, 10)),
  p("valverde", "Federico Valverde", "フェデリコ・バルベルデ", "Uruguay", "ウルグアイ", "CM", "E", s(84, 78, 80, 80, 74, 82, 10)),
  p("barella", "Nicolò Barella", "ニコロ・バレッラ", "Italy", "イタリア", "CM", "R", s(80, 70, 80, 82, 74, 76, 10)),
  p("mount", "Mason Mount", "メイソン・マウント", "England", "イングランド", "AM", "N", s(76, 70, 78, 80, 60, 68, 10)),
  p("kovacic", "Mateo Kovačić", "マテオ・コヴァチッチ", "Croatia", "クロアチア", "CM", "N", s(76, 64, 82, 86, 66, 70, 10)),

  p("ronaldinho", "Ronaldinho", "ロナウジーニョ", "Brazil", "ブラジル", "LW", "L", s(84, 86, 88, 95, 42, 74, 10)),
  p("henry", "Thierry Henry", "ティエリ・アンリ", "France", "フランス", "ST", "L", s(92, 90, 80, 90, 40, 78, 10)),
  p("ronaldo-nazario", "Ronaldo Nazário", "ロナウド", "Brazil", "ブラジル", "ST", "L", s(90, 93, 76, 92, 36, 82, 10)),
  p("messi", "Lionel Messi", "リオネル・メッシ", "Argentina", "アルゼンチン", "RW", "L", s(84, 92, 92, 96, 38, 66, 10)),
  p("c-ronaldo", "Cristiano Ronaldo", "クリスティアーノ・ロナウド", "Portugal", "ポルトガル", "ST", "L", s(86, 94, 80, 88, 40, 86, 10)),
  p("neymar", "Neymar", "ネイマール", "Brazil", "ブラジル", "LW", "S", s(86, 84, 84, 94, 36, 68, 10)),
  p("mbappe", "Kylian Mbappé", "キリアン・エムバペ", "France", "フランス", "ST", "L", s(96, 90, 80, 92, 38, 78, 10)),
  p("haaland", "Erling Haaland", "アーリング・ハーランド", "Norway", "ノルウェー", "ST", "L", s(88, 94, 70, 80, 42, 92, 10)),
  p("salah", "Mohamed Salah", "モハメド・サラー", "Egypt", "エジプト", "RW", "S", s(90, 88, 80, 88, 42, 74, 10)),
  p("mane", "Sadio Mané", "サディオ・マネ", "Senegal", "セネガル", "LW", "S", s(90, 84, 76, 86, 46, 78, 10)),
  p("vinicius", "Vinícius Júnior", "ヴィニシウス・ジュニオール", "Brazil", "ブラジル", "LW", "S", s(94, 82, 76, 92, 36, 70, 10)),
  p("saka", "Bukayo Saka", "ブカヨ・サカ", "England", "イングランド", "RW", "E", s(86, 80, 82, 86, 48, 70, 10)),
  p("son", "Son Heung-min", "ソン・フンミン", "South Korea", "韓国", "LW", "S", s(88, 86, 78, 86, 44, 74, 10)),
  p("leao", "Rafael Leão", "ハファエル・レオン", "Portugal", "ポルトガル", "LW", "E", s(92, 78, 74, 88, 38, 80, 10)),
  p("dembele", "Ousmane Dembélé", "ウスマン・デンベレ", "France", "フランス", "RW", "E", s(92, 76, 78, 90, 36, 68, 10)),
  p("kane", "Harry Kane", "ハリー・ケイン", "England", "イングランド", "ST", "S", s(74, 92, 84, 80, 46, 82, 10)),
  p("lewa", "Robert Lewandowski", "ロベルト・レヴァンドフスキ", "Poland", "ポーランド", "ST", "S", s(78, 93, 76, 84, 42, 82, 10)),
  p("benzema", "Karim Benzema", "カリム・ベンゼマ", "France", "フランス", "ST", "S", s(78, 90, 84, 88, 40, 78, 10)),
  p("suarez", "Luis Suárez", "ルイス・スアレス", "Uruguay", "ウルグアイ", "ST", "S", s(76, 90, 78, 86, 44, 80, 10)),
  p("lautaro", "Lautaro Martínez", "ラウタロ・マルティネス", "Argentina", "アルゼンチン", "ST", "E", s(80, 86, 74, 82, 44, 80, 10)),
  p("osimhen", "Victor Osimhen", "ビクター・オシムヘン", "Nigeria", "ナイジェリア", "ST", "E", s(90, 86, 68, 80, 40, 84, 10)),
  p("griezmann", "Antoine Griezmann", "アントワーヌ・グリーズマン", "France", "フランス", "AM", "E", s(80, 84, 82, 86, 52, 72, 10)),
  p("hazard", "Eden Hazard", "エデン・アザール", "Belgium", "ベルギー", "LW", "S", s(84, 82, 82, 92, 36, 70, 10)),
  p("bale", "Gareth Bale", "ガレス・ベイル", "Wales", "ウェールズ", "RW", "S", s(92, 86, 76, 84, 42, 80, 10)),
  p("robben", "Arjen Robben", "アリエン・ロッベン", "Netherlands", "オランダ", "RW", "S", s(88, 86, 80, 90, 38, 68, 10)),
  p("ribery", "Franck Ribéry", "フランク・リベリー", "France", "フランス", "LW", "R", s(86, 78, 80, 88, 40, 70, 10)),
  p("sterling", "Raheem Sterling", "ラヒーム・スターリング", "England", "イングランド", "LW", "R", s(88, 76, 74, 84, 40, 68, 10)),
  p("foden", "Phil Foden", "フィル・フォーデン", "England", "イングランド", "AM", "E", s(80, 82, 84, 88, 50, 66, 10)),
  p("musiala", "Jamal Musiala", "ジャマル・ムシアラ", "Germany", "ドイツ", "AM", "E", s(82, 78, 82, 90, 48, 68, 10)),
  p("wirtz", "Florian Wirtz", "フロリアン・ヴィルツ", "Germany", "ドイツ", "AM", "E", s(80, 78, 86, 88, 46, 66, 10)),
  p("rashford", "Marcus Rashford", "マーカス・ラッシュフォード", "England", "イングランド", "LW", "R", s(90, 80, 72, 82, 38, 74, 10)),
  p("jesus", "Gabriel Jesus", "ガブリエル・ジェズス", "Brazil", "ブラジル", "ST", "R", s(84, 80, 74, 84, 42, 74, 10)),
  p("firmino", "Roberto Firmino", "ロベルト・フィルミーノ", "Brazil", "ブラジル", "ST", "R", s(76, 80, 82, 84, 50, 74, 10)),
  p("giroud", "Olivier Giroud", "オリヴィエ・ジルー", "France", "フランス", "ST", "N", s(64, 80, 70, 72, 40, 84, 10)),
  p("werner", "Timo Werner", "ティモ・ヴェルナー", "Germany", "ドイツ", "ST", "N", s(90, 76, 68, 78, 36, 70, 10)),
  p("pulisic", "Christian Pulisic", "クリスチャン・プリシッチ", "United States", "アメリカ", "RW", "R", s(86, 76, 76, 84, 40, 68, 10)),
  p("diaz", "Luis Díaz", "ルイス・ディアス", "Colombia", "コロンビア", "LW", "R", s(88, 78, 74, 86, 40, 72, 10)),
  p("martinelli", "Gabriel Martinelli", "ガブリエル・マルティネッリ", "Brazil", "ブラジル", "LW", "R", s(88, 78, 72, 84, 40, 72, 10)),
  p("kvara", "Khvicha Kvaratskhelia", "フヴィチャ・クヴァラツヘリア", "Georgia", "ジョージア", "LW", "E", s(86, 80, 80, 90, 38, 70, 10)),
  p("osimhen2", "Dusan Vlahović", "ドゥシャン・ヴラホヴィッチ", "Serbia", "セルビア", "ST", "R", s(76, 84, 68, 76, 38, 84, 10)),
  p("lukaku", "Romelu Lukaku", "ロメル・ルカク", "Belgium", "ベルギー", "ST", "R", s(80, 84, 68, 74, 36, 90, 10)),
  p("icardi", "Mauro Icardi", "マウロ・イカルディ", "Argentina", "アルゼンチン", "ST", "N", s(70, 82, 66, 74, 34, 76, 10)),
  p("morata", "Álvaro Morata", "アルバロ・モラタ", "Spain", "スペイン", "ST", "N", s(78, 78, 68, 74, 38, 78, 10)),
  p("grealish", "Jack Grealish", "ジャック・グリーリッシュ", "England", "イングランド", "LW", "R", s(76, 72, 82, 88, 42, 70, 10)),
  p("mahrez", "Riyad Mahrez", "リヤド・マフレズ", "Algeria", "アルジェリア", "RW", "R", s(80, 80, 80, 88, 38, 66, 10)),
  p("di-maria", "Ángel Di María", "アンヘル・ディ・マリア", "Argentina", "アルゼンチン", "RW", "E", s(84, 80, 84, 88, 42, 68, 10)),
  p("bernardo", "Bernardo Silva", "ベルナルド・シウバ", "Portugal", "ポルトガル", "AM", "E", s(78, 76, 86, 90, 58, 66, 10)),
  p("kimmich", "Joshua Kimmich", "ヨシュア・キミッヒ", "Germany", "ドイツ", "DM", "E", s(76, 68, 88, 82, 80, 74, 12)),
  p("alaba", "David Alaba", "ダヴィド・アラバ", "Austria", "オーストリア", "CB", "E", s(78, 58, 82, 76, 82, 76, 14)),
  p("kounde", "Jules Koundé", "ジュール・クンデ", "France", "フランス", "RB", "R", s(82, 46, 74, 72, 82, 78, 12)),
  p("dias2", "Josko Gvardiol", "ヨシュコ・グヴァルディオル", "Croatia", "クロアチア", "CB", "E", s(80, 50, 74, 70, 84, 84, 14)),
  p("bastoni", "Alessandro Bastoni", "アレッサンドロ・バストーニ", "Italy", "イタリア", "CB", "R", s(72, 44, 80, 70, 82, 80, 12)),
  p("hakimi2", "Noussair Mazraoui", "ヌサイール・マズラウィ", "Morocco", "モロッコ", "RB", "N", s(80, 50, 74, 76, 74, 70, 12)),
  p("dimarco", "Federico Dimarco", "フェデリコ・ディマルコ", "Italy", "イタリア", "LB", "N", s(78, 62, 80, 76, 70, 70, 12)),
  p("trippier", "Kieran Trippier", "キラン・トリッピアー", "England", "イングランド", "RB", "N", s(72, 58, 84, 74, 74, 70, 12)),
];

const byId = new Map(FOOTBALLERS.map((f) => [f.id, f]));

export function getFootballer(id: string): FootballerDef {
  const found = byId.get(id);
  if (!found) throw new Error(`Unknown footballer: ${id}`);
  return found;
}

export function footballersByRarity(rarity: Rarity): FootballerDef[] {
  return FOOTBALLERS.filter((f) => f.rarity === rarity);
}

export function overallOf(stats: Stats, position: Position): number {
  if (position === "GK") {
    return Math.round(
      stats.gk * 0.5 + stats.phy * 0.15 + stats.pas * 0.12 + stats.spd * 0.13 + stats.def * 0.1,
    );
  }
  if (position === "CB" || position === "LB" || position === "RB" || position === "DM") {
    return Math.round(
      stats.def * 0.28 + stats.phy * 0.18 + stats.spd * 0.16 + stats.pas * 0.16 + stats.dri * 0.12 + stats.sht * 0.1,
    );
  }
  if (position === "ST") {
    return Math.round(
      stats.sht * 0.32 + stats.spd * 0.2 + stats.dri * 0.18 + stats.phy * 0.14 + stats.pas * 0.16,
    );
  }
  return Math.round(
    stats.pas * 0.22 + stats.dri * 0.22 + stats.spd * 0.18 + stats.sht * 0.18 + stats.def * 0.1 + stats.phy * 0.1,
  );
}
