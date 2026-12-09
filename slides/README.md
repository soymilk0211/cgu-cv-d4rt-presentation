# D4RT 報告投影片（約 11 分鐘版）

- `D4RT_簡報.pptx`、`D4RT_簡報.pdf`：12 頁投影片（16:9，13.33×7.5 吋），瑞式學術編輯風：暖白底、封面與封底深炭黑、強調色只用學術深紅 #C81E3A 和輔助藍 #1D4ED8。中文字型微軟正黑體，英文 Arial，公式 Consolas。備註欄有講稿
- `講稿.md`：每頁要講的內容和時間，全部由廖晢勛講；最後附知乎 1.2 和第二節的白話說明
- `build.js`、`slides_data.js`、`gen_script.js`：重新產生投影片和講稿用的腳本。執行 `node build.js` 和 `node gen_script.js`，需要先裝 pptxgenjs。版面只用矩形、圓點、文字和圖片，不用「線條」或「箭頭」圖形，因為 iPhone 的 PPTX 預覽會把它們畫到別的頁上
- `figs/`：論文的圖和表。目前版面用的是 `fig1_nocap.png`、`fig2_nocap.png`、`fig3_nocap.png`、`fig4_nocap.png`（Figure 1–4 去掉圖說），以及 `table1_crop.png`、`table2.png`、`table4.png`（表格本體；第 10 頁的 Table 4 另用紅框標出 D4RT 兩列）。`eq_*.png` 是第 6、7 頁的公式圖（真正的上下標；用 Chromium 排版，各種檢視器顯示都一樣）。其餘裁圖是舊版用的，留著備用

## 圖表出處

`figs/` 裡的 Figure 1–4、Table 1、Table 2、Table 4、Table 6，都是從 Zhang et al., *Efficiently Reconstructing Dynamic Scenes One D4RT at a Time*, CVPR 2026 的論文 PDF 裁下來的，只用在課堂報告引用。著作權屬於原作者和 IEEE/CVF。這裡沒有放論文 PDF。

## 參考資料

投影片和講稿以繁體中文為主，英文只留模型名稱、核心技術詞、資料集與評估指標；內容與數字一律以論文為準。以下這篇非論文的文章只用在第 11 頁展望的部分想法和講稿最後的白話補充：

- 知乎專欄文章：https://zhuanlan.zhihu.com/p/1982152380603712066
