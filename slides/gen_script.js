const D=require('./slides_data.js');
const sec=t=>{const [m,s]=t.split(':').map(Number);return m*60+s;};
const fmt=x=>`${Math.floor(x/60)}:${String(x%60).padStart(2,'0')}`;
// 每個人講哪幾頁、共幾分鐘，從 slides_data.js 算出來
const who=[];
D.forEach(d=>{let w=who.find(x=>x.name===d.who);if(!w)who.push(w={name:d.who,pages:[],t:0});w.pages.push(d.n);w.t+=sec(d.time);});
const total=D.reduce((a,d)=>a+sec(d.time),0);
const split=who.length===1?`全部由${who[0].name}講（大約 ${fmt(who[0].t)}）`:who.map(w=>`${w.name}講第 ${w.pages[0]}–${w.pages[w.pages.length-1]} 頁（大約 ${fmt(w.t)}）`).join('，');
let md=`# D4RT 講稿\n\n第 17 組　廖晢勛、林威宇\n\n- 講完大約 ${Math.round(total/60)} 分鐘。\n- 分工：${split}。\n- **D4RT 一律唸 dart（飛鏢）**。講稿裡寫「dart」的地方，就是投影片上的 D4RT。只在第 1 頁一開頭講唸法、全名和標題的雙關，後面直接說 dart，不用再解釋。\n- 重點用詞照論文原文（括號裡的英文就是論文的用語），被問到時也用這些詞回答。白話的比喻放在最後的「補充」，自己理解用，不上台講。\n- 不用逐字背，照意思講就好。數字照稿講，全部來自論文的圖表。\n- 簡報備註欄也放了同一份講稿。\n\n| 頁 | 標題 | 時間 | 誰講 |\n| --- | --- | --- | --- |\n`;
D.forEach(d=>md+=`| ${d.n} | ${d.title} | ${d.time} | ${d.who} |\n`);
md+=`| | 合計 | ${fmt(total)} | |\n\n---\n\n`;
D.forEach(d=>{md+=`## ${d.n}. ${d.title}（${d.time}，${d.who}）\n\n${d.say}\n\n`;});
md+=`---\n\n數字出處：Table 2（各方法有哪些功能），Figure 3（>200 FPS，是 VGGT 的 9 倍、MegaSaM 的 100 倍），Table 3（24 FPS 時 1,570／84／5；快 18–300 倍），Table 4（有真實內參的 APD3D：0.410／0.408／0.498 對 STv2 0.275／0.404／0.270；沒給真實內參時 ADT 的 AJ：STv2 0.260 對 0.240），Table 5（Sintel 點雲 L1 0.768 對 π³ 1.139；Bonn 深度 π³ 0.033 對 0.036），Table 6（Re10K AUC 83.5 對 78.7；ScanNet RPE-R 0.291 對 0.302）。參數量、query 組成、訓練設定和 Algorithm 1 的 5–15 倍都出自論文第 2 節。第 2–9、12 頁的英文用語分別出自論文的 Abstract、Introduction、Figure 1/2/4、Table 1/2、第 2–3 節和 Conclusion。\n\n參考資料（不是論文本身，台上要說出處）：\n\n- Google DeepMind 部落格〈D4RT: Teaching AI to see the world in four dimensions〉（2026 年 1 月 22 日）：第 2 頁的應用（robotics、augmented reality）、第 9 頁「一分鐘影片、一顆 TPU 約 5 秒」。https://deepmind.google/blog/d4rt-teaching-ai-to-see-the-world-in-four-dimensions/\n- 知乎專欄文章：第 3 頁的「組合拳」說法，第 11 頁的非剛性形變／長期遮擋與展望，以及最後「補充」的白話說明。文章有幾處跟論文不一致（例如外參的兩組 query 其實是同一個時間 i），講稿已照論文修正。https://zhuanlan.zhihu.com/p/1982152380603712066\n`;

md+=`
---

## 補充：知乎 1.2 和第二節的白話說明（不用上台講，被問到時用）

### 1.2 模型怎麼做、怎麼訓練

**編碼器（encoder）＝ 先看完影片，做成一本筆記 F。**
- 用的是很大的 ViT-g，大約 10 億參數。
- ViT 把每一幀切成小塊（patch），再用注意力（attention）讓小塊互相參考。
- 它有兩種注意力輪流做：
  - 幀內注意力：只在同一幀裡面互相看，比較省計算。
  - 跨幀注意力：不同幀的小塊互相看，才知道東西怎麼動。
- 兩種交錯，是在「省計算」和「看得到整段影片」之間取平衡。

**解碼器（decoder）＝ 拿著問題去翻筆記的人。**
- 8 層 cross-attention，1.44 億參數，大約是編碼器的 1/7。
- 因為很小，問很多次也不貴。

**一個問題怎麼寫成網路看得懂的樣子（query token）**
- 座標 (u, v) 轉成傅立葉特徵（Fourier features）：把兩個數字變成一串 sin、cos 的值，讓網路分得出靠得很近的兩個位置。
- 三個時間各查一個學出來的向量（embedding）：像查表，第幾幀就拿第幾個向量。
- 再加上這個點附近 9×9 的小圖（local patch）：告訴 decoder「這個點長這樣」，比較容易在筆記裡找到對的地方。
  - 論文 Figure 6、Table 7：加了以後，深度圖的邊緣清楚很多。
- 這三樣加起來就是一個 token。decoder 用它去 F 裡做 cross-attention，最後用一層線性層（linear layer）轉成 3D 座標。

**問題之間不互相看。**
- 論文試過讓 query 互相做 self-attention，結果反而變差，也比較慢。
- 所以每個問題各自回答。這也是它能平行、能很快的原因。

**怎麼訓練**
- 主要目標：預測的 3D 點跟正確答案差多少（L1 誤差）。
- 比較之前，兩邊都先除以自己的平均深度。因為只有一支鏡頭，分不出「近的小車」和「遠的大車」，所以先把整體大小對齊再比。
- 接著再取 log，讓很遠的點不要主宰誤差。
- 輔助任務（auxiliary）：同一個 decoder 順便預測以下幾樣，讓主要任務學得更好（Table 9）：
  - 2D 位置
  - 表面朝哪個方向（法向量 normal）
  - 這個點在那個時間看不看得到（visibility）
  - 移動量（motion）
  - 自己有多少把握（confidence）
- 每段影片只隨機抽 2048 個問題來算誤差，不用每個像素都算，所以訓練便宜。
  - 正式模型用 64 顆 TPU，訓練兩天多。

### 第二節：怎麼從「問問題」變成完整的重建

**2.1 深度和點雲**
- 深度：問「第 i 幀這個像素，在第 i 幀、用第 i 幀的相機看，在哪？」，拿到 3D 點後只取 Z，也就是離相機多遠。
- 點雲：第 i 幀的每個像素都問 (u, v, i, i, 1)，意思是「在你自己那一刻，用第 1 幀的相機看，你在哪？」
  - 所有點都寫在第 1 幀的座標系裡，直接拼起來就是點雲。
  - 傳統做法要先估相機，再把每一幀的點轉到同一個座標系；相機估錯，點雲就歪掉。dart 直接一步問到。

**2.2 相機參數（隱式恢復，沒有相機 head）**

外參（extrinsics），也就是相機從第 i 幀到第 j 幀怎麼移動：
1. 在第 i 幀取一格一格的點（稀疏網格）。
2. 每個點問兩次：(u, v, i, i, i)「用相機 i 看在哪」和 (u, v, i, i, j)「用相機 j 看在哪」。
3. 兩次問的都是同一個時刻 i、同一批物理點，只是換了相機。
4. 比喻：同一群星星，你站在兩個地方各畫一張星圖。兩張圖上星星的位置不一樣，差別完全來自你移動了多少、轉頭了多少。把兩張圖對齊的那組「旋轉 + 平移」，就是相機的移動。
5. Umeyama 演算法就是算這個對齊的標準方法，只要做一次 3×3 的 SVD，很快。
6. 注意：知乎寫成「i 時刻和 j 時刻的位置」是錯的。兩次問的時間都是 i，只有「用哪台相機看」不同。

內參（intrinsics），也就是鏡頭焦距：
- 針孔相機（pinhole）的關係：點在畫面上離中心多遠 ＝ 焦距 ×（橫向距離 ÷ 深度）。
- 所以焦距 f_x = p_z ×（u − 0.5）÷ p_x。(u 已經縮到 0 到 1，畫面中心是 0.5。)
- 網格上每個點都算出一個焦距，取中位數，避免少數算錯的點影響結果。

**2.3 追蹤所有像素（Algorithm 1）**
- 一條軌跡：拿一個像素，問它在第 1 到第 T 幀各在哪，一共 T 個問題。
- 每一幀的每個像素都開一條軌跡：T × H × W 條，每條 T 個問題，合計 T²HW 個問題，太多。
- 大部分是重複的：第 1 幀追過的點，到第 2、3 幀還是同一個點，不用再開新的軌跡。
- Algorithm 1 用一張打勾表（occupancy grid，大小 T×H×W）：
  1. 每追完一條軌跡，就把它在每一幀「看得到」的位置都打勾。
  2. 只從還沒打勾的像素開新軌跡，例如剛進入畫面、或之前被擋住的地方。
- 依影片動得多複雜，大約快 5 到 15 倍。
- 這也是 Figure 4 裡 dart 沒有空洞的原因：被擋住後才出現的地方會自己開新軌跡。SpatialTrackerV2 只從一幀開始追，所以會留下空洞。
`;
require('fs').writeFileSync(require('path').join(__dirname,'講稿.md'),md);
