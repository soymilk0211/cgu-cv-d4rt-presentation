# D4RT 報告投影片（12 分鐘版）

- `D4RT_簡報.pptx`、`D4RT_簡報.pdf`：12 頁投影片，備註欄有講稿
- `講稿.md`：每頁要講的內容和時間，全部由廖晢勛講；最後附知乎 1.2 和第二節的白話說明
- `build.js`、`slides_data.js`、`gen_script.js`：重新產生投影片和講稿用的腳本。執行 `node build.js` 和 `node gen_script.js`，需要先裝 pptxgenjs
- `figs/`：論文的圖和表（Table 2、Table 4 只裁表格本體，沒有圖說；`fig4_swan.png` 是 Figure 4 的天鵝那一列，放在第 3 頁）

## 圖表出處

`figs/` 裡的 Figure 1–4、Table 1、Table 2、Table 4、Table 6，都是從 Zhang et al., *Efficiently Reconstructing Dynamic Scenes One D4RT at a Time*, CVPR 2026 的 CVF Open Access 官方版本裁下來的，只用在課堂報告引用。著作權屬於原作者和 IEEE/CVF。這裡沒有放論文 PDF。

## 參考資料

投影片和講稿的重點用詞照論文原文（英文，括號附中文）；以下兩篇非論文的文章只用在少數地方（第 2、9 頁的部落格內容，第 3 頁「組合拳」、第 11 頁和講稿最後的白話補充），數字一律以論文表格為準：

- Google DeepMind 部落格〈D4RT: Teaching AI to see the world in four dimensions〉（2026/1/22）：https://deepmind.google/blog/d4rt-teaching-ai-to-see-the-world-in-four-dimensions/
- 知乎專欄文章：https://zhuanlan.zhihu.com/p/1982152380603712066
