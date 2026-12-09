const D=require('./slides_data.js');
const sec=t=>{const [m,s]=t.split(':').map(Number);return m*60+s;};
const fmt=x=>`${Math.floor(x/60)}:${String(x%60).padStart(2,'0')}`;
// 每個人講哪幾頁、共幾分鐘，從 slides_data.js 算出來
const who=[];
D.forEach(d=>{let w=who.find(x=>x.name===d.who);if(!w)who.push(w={name:d.who,pages:[],t:0});w.pages.push(d.n);w.t+=sec(d.time);});
const total=D.reduce((a,d)=>a+sec(d.time),0);
const split=who.map(w=>`${w.name}講第 ${w.pages[0]}–${w.pages[w.pages.length-1]} 頁（大約 ${fmt(w.t)}）`).join('，');
let md=`# D4RT 講稿\n\n第 17 組　廖晢勛、林威宇\n\n- 講完大約 ${Math.round(total/60)} 分鐘。\n- 分工：${split}。\n- **D4RT 一律唸 dart（飛鏢）**。講稿裡寫「dart」的地方，就是投影片上的 D4RT。第 1 頁先講「D4RT，唸作 dart」，第 4 頁再解釋名字和標題的雙關。\n- 不用逐字背，照意思講就好。數字照稿講，全部來自論文的圖表。\n- 簡報備註欄也放了同一份講稿。\n\n| 頁 | 標題 | 時間 | 誰講 |\n| --- | --- | --- | --- |\n`;
D.forEach(d=>md+=`| ${d.n} | ${d.title} | ${d.time} | ${d.who} |\n`);
md+=`| | 合計 | ${fmt(total)} | |\n\n---\n\n`;
D.forEach(d=>{md+=`## ${d.n}. ${d.title}（${d.time}，${d.who}）\n\n${d.say}\n\n`;});
md+=`---\n\n數字出處：Table 2（各方法有哪些功能），Figure 3（>200 FPS，是 VGGT 的 9 倍、MegaSaM 的 100 倍），Table 3（24 FPS 時 1,570／84／5；快 18–300 倍），Table 4（有真實內參的 APD3D：0.410／0.408／0.498 對 STv2 0.275／0.404／0.270；沒給真實內參時 ADT 的 AJ：STv2 0.260 對 0.240），Table 5（Sintel 點雲 L1 0.768 對 π³ 1.139；Bonn 深度 π³ 0.033 對 0.036），Table 6（Re10K AUC 83.5 對 78.7；ScanNet RPE-R 0.291 對 0.302）。參數量、query 組成、訓練設定和 Algorithm 1 的 5–15 倍都出自論文第 2 節。\n\n參考資料（不是論文本身，台上要說出處）：\n\n- Google DeepMind 部落格〈D4RT: Teaching AI to see the world in four dimensions〉（2026 年 1 月 22 日）：第 4 頁的問句、第 9 頁「一分鐘影片、一顆 TPU 約 5 秒」。https://deepmind.google/blog/d4rt-teaching-ai-to-see-the-world-in-four-dimensions/\n- 知乎專欄文章：整體講法和用詞（第 2 頁的開場問句、第 3 頁的「組合拳」、第 4 頁「全盤解碼」到「按需查詢」、第 5 頁「編碼全局、解碼任意」、第 6 頁三個好處、第 7 頁的白話任務表、第 8 頁追蹤所有像素），第 11 頁的非剛性形變／長期遮擋與展望，第 12 頁的「場景理解引擎」和「讀數器」。文章有幾處跟論文不一致（例如外參的兩組 query 其實是同一個時間 i），講稿已照論文修正。https://zhuanlan.zhihu.com/p/1982152380603712066\n`;
require('fs').writeFileSync(require('path').join(__dirname,'講稿.md'),md);
