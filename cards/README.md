# カード画像フォルダ

ここにカード画像を入れると、ゲームのガチャに自動で出ます。

## ファイル名のルール

`総合値_ポジション_タイプ_名前.png`

例:
- `102_CF_SHOWTIME_Kaito.png`
- `104_RWG_BIGTIME_Leo.png`
- `85_CMF_STANDARD_Ren.png`
- `91_LWG_FP_Sora.png`
- `97_ST_EPIC_Daichi.png`

タイプは `STANDARD` / `FP` / `SHOWTIME` / `EPIC` / `BIGTIME` のどれか。
ポジションは `GK` `CB` `LB` `RB` `DMF` `CMF` `AMF` `LMF` `RMF` `LWG` `RWG` `CF` `ST` など。
能力値は総合値とポジションから自動で決まります。

## 入れ方

1. GitHubで `efootball` リポジトリを開く
2. この `cards` フォルダを開く
3. Add file → Upload files で画像を選ぶ
4. Commit changes を押す
5. ゲームを開き直すと、そのタイプのガチャに入っています

画像は縦長 3:4（例: 900×1200）が一番きれいに出ます。
見本のSVGカードは消して、自分の画像に差し替えてOKです。

## 能力を細かく決めたい時

`cards.json` に書くと、能力値やスキルを細かく指定できます。
書かなくてもファイル名だけで動きます。
