# 日韓語小教室 🇯🇵🇰🇷

給台灣人的日語・韓語入門網站。純靜態網頁，不需要安裝任何東西，打開就能用。

## 內容

| | 日語 | 韓語 |
|---|---|---|
| ① 字母 | [五十音](japanese/kana.html)：平假名、片假名、濁音、拗音、促音長音，附漢字字源 | [四十音](korean/hangul.html)：母音、子音、拼音表、拼字練習器、收尾音、發音規則 |
| ② 單字 | [日常用詞](japanese/vocab.html)：打招呼、數字、飲食、交通、購物…＋台語裡的日語 | [日常用詞](korean/vocab.html)：分類單字＋漢字詞標示＋漢字詞 × 台語對照 |
| ③ 文法 | [文法大整理](japanese/grammar.html)：助詞、形容詞、動詞三類與變化、常用句型（約 N5～N4） | [文法大整理](korean/grammar.html)：助詞、해요體變化、時態、否定、常用句型（約 TOPIK I） |

## 特色

- 🔊 **點字就能聽發音**（使用瀏覽器內建 Web Speech API）
- 🎯 **小測驗**：假名、韓文字母、單字都能四選一練習
- 🙈 **單字卡模式**：遮住中文自我測驗
- 🇹🇼 **台灣人專屬提示**：用注音、台語、漢字幫助理解發音和單字
- 📱 手機、平板、電腦都能用，支援深色模式

## 在本機打開

直接用瀏覽器打開 `index.html` 即可。

## 架構

```
index.html            首頁
japanese/             日語：kana / vocab / grammar
korean/               韓語：hangul / vocab / grammar
assets/style.css      共用樣式
assets/js/app.js      共用功能：導覽列、發音、測驗、單字卡
```

單字資料直接寫在各 `vocab.html` 裡的 `WORDS` 陣列，想新增單字照格式加一行就好。

## 授權

MIT License
