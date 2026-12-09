const D=require('./slides_data.js');
const sec=t=>{const [m,s]=t.split(':').map(Number);return m*60+s;};
const fmt=x=>`${Math.floor(x/60)}:${String(x%60).padStart(2,'0')}`;
// 每個人講哪幾頁、共幾分鐘，從 slides_data.js 算出來
const who=[];
D.forEach(d=>{let w=who.find(x=>x.name===d.who);if(!w)who.push(w={name:d.who,pages:[],t:0});w.pages.push(d.n);w.t+=sec(d.time);});
const total=D.reduce((a,d)=>a+sec(d.time),0);
const split=who.map(w=>`${w.name}講第 ${w.pages[0]}–${w.pages[w.pages.length-1]} 頁（大約 ${fmt(w.t)}）`).join('，');
let md=`# D4RT 講稿\n\n第 17 組　廖晢勛、林威宇\n\n- 講完大約 ${Math.round(total/60)} 分鐘。\n- 分工：${split}。\n- 不用逐字背，照意思講就好。數字照稿講，全部來自論文的圖表。\n- 簡報備註欄也放了同一份講稿。\n\n| 頁 | 標題 | 時間 | 誰講 |\n| --- | --- | --- | --- |\n`;
D.forEach(d=>md+=`| ${d.n} | ${d.title} | ${d.time} | ${d.who} |\n`);
md+=`| | 合計 | ${fmt(total)} | |\n\n---\n\n`;
D.forEach(d=>{md+=`## ${d.n}. ${d.title}（${d.time}，${d.who}）\n\n${d.say}\n\n`;});
md+=`---\n\n數字出處：Table 2（各方法有哪些功能），Figure 3（>200 FPS，是 VGGT 的 9 倍、MegaSaM 的 100 倍），Table 3（24 FPS 時 1,570／84／5；快 18–300 倍），Table 6（Re10K AUC 83.5 對 78.7；ScanNet RPE-R 0.291 對 0.302）。參數量和訓練設定出自論文第 2 節。\n\n第 4 頁的那句問題改寫自 Google DeepMind 部落格〈D4RT: Teaching AI to see the world in four dimensions〉（2026 年 1 月 22 日）：https://deepmind.google/blog/d4rt-teaching-ai-to-see-the-world-in-four-dimensions/\n`;
require('fs').writeFileSync(require('path').join(__dirname,'講稿.md'),md);
