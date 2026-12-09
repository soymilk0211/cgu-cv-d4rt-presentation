const pptxgen = require("pptxgenjs");
const path = require("path");
const D = require("./slides_data.js");
const FIG = path.join(__dirname, "figs");
const OUT = path.join(__dirname, "D4RT_簡報.pptx");
const FONT = "Noto Sans CJK TC";
const INK = "202124", BODY = "3C4043", GRAY = "80868B";
const SIZES = { "fig1.png":[727,725], "fig2.png":[1409,570], "fig3.png":[751,475], "fig4.png":[1435,810], "table1.png":[728,363], "table6.png":[759,357], "table2.png":[609,331], "table4.png":[1249,404] };
const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in, like Google Slides
pres.title = "Efficiently Reconstructing Dynamic Scenes One D4RT at a Time";
pres.author = "廖晢勛、林威宇";
function img(s,f,x,y,mw,mh){const [iw,ih]=SIZES[f];const ar=iw/ih;let w=mw,h=mw/ar;if(h>mh){h=mh;w=mh*ar;}s.addImage({path:path.join(FIG,f),x:x+(mw-w)/2,y,w,h});}
function title(s,t){s.addText(t,{x:0.45,y:0.28,w:9.1,h:0.6,fontFace:FONT,fontSize:24,color:INK,margin:0,valign:"top"});}
function bullets(s,items,o){ // items: string or [string, level]
  const arr=items.map(it=>{const [t,l]=Array.isArray(it)?it:[it,0];return {text:t,options:{bullet:l?{indent:14}:{indent:14},indentLevel:l,fontSize:l?12:o.fs||14,color:l?GRAY:BODY,breakLine:true,paraSpaceAfter:4}};});
  s.addText(arr,Object.assign({fontFace:FONT,margin:0,valign:"top"},o));}
function cite(s){s.addText("Zhang et al., CVPR 2026",{x:0.45,y:5.3,w:4,h:0.2,fontFace:FONT,fontSize:8,color:GRAY,margin:0});}
function slide(n){const s=pres.addSlide();const d=D[n-1];s.addNotes(`[${d.who} ${d.time}]\n`+d.say);return s;}
// Rich text helper: segments with bold
function rich(parts){return parts.map(p=>typeof p==="string"?{text:p}:{text:p[0],options:{bold:true}});}

// 1 cover
{const s=slide(1);
 s.addText("Efficiently Reconstructing Dynamic Scenes\nOne D4RT at a Time",{x:0.45,y:0.7,w:9.1,h:1.2,fontFace:FONT,fontSize:28,color:INK,margin:0,valign:"top"});
 s.addText("Chuhan Zhang, Guillaume Le Moing, Skanda Koppula, Ignacio Rocco, Liliane Momeni, Junyu Xie, Shuyang Sun, Rahul Sukthankar, Joëlle K. Barral, Raia Hadsell, Zoubin Ghahramani, Andrew Zisserman, Junlin Zhang, Mehdi S. M. Sajjadi",{x:0.45,y:2.05,w:9.1,h:0.7,fontFace:FONT,fontSize:11,color:BODY,margin:0,valign:"top"});
 s.addText("Google DeepMind, University College London, University of Oxford",{x:0.45,y:2.78,w:9.1,h:0.25,fontFace:FONT,fontSize:11,color:BODY,margin:0});
 s.addText("CVPR 2026 (Best Paper), Denver, Colorado, United States, June 2026",{x:0.45,y:3.1,w:9.1,h:0.25,fontFace:FONT,fontSize:11,color:BODY,margin:0});
 s.addText("報告人：第 17 組　廖晢勛 B1229009、林威宇 B1229010",{x:0.45,y:4.35,w:9.1,h:0.3,fontFace:FONT,fontSize:13,color:INK,margin:0});
 s.addText("Project page: https://d4rt-paper.github.io/",{x:0.45,y:4.7,w:9.1,h:0.25,fontFace:FONT,fontSize:10,color:GRAY,margin:0});}

// helpers for this deck
function head2(s,t,x,y,w){s.addText(t,{x,y,w,h:0.3,fontFace:FONT,fontSize:15,bold:true,color:INK,margin:0});}
function note(s,t,x,y,w,h){s.addText(t,{x,y,w,h:h||0.22,fontFace:FONT,fontSize:9,color:GRAY,margin:0,valign:"top"});}
function box(s,t,x,y,w,h,fs){s.addText(t,{x,y,w,h,fontFace:FONT,fontSize:fs,color:INK,margin:[0,12,0,12],valign:"middle",fill:{color:"F1F3F4"}});}
const ZHIHU="知乎專欄文章：zhuanlan.zhihu.com/p/1982152380603712066";

// 2 task
{const s=slide(2); title(s,"Task - 動態 4D 重建");
 box(s,"從一段影片，怎麼高效、完整地重建出所有東西（不管是靜止的風景，還是飛翔的天鵝）的 3D 幾何，以及它們隨時間的運動軌跡？",0.45,0.95,4.4,1.2,14);
 bullets(s,["4D 重建（4D reconstruction）= 3D 空間 + 時間","輸入：一段單鏡頭影片（monocular video）","輸出（Figure 1，同一個介面）：",["稠密點雲（dense point cloud）",1],["任意像素跨時間的 3D 軌跡（3D tracks）",1],["每一幀相機的內外參數（intrinsics / extrinsics）",1],
  "應用：機器人導航（robot navigation）、自動駕駛（autonomous driving）、AR/VR"],{x:0.45,y:2.3,w:4.4,h:2.9,fs:13});
 img(s,"fig1.png",4.95,0.95,4.6,4.3); cite(s);}

// 3 motivation
{const s=slide(3); title(s,"Motivation - 以前的做法有什麼問題");
 bullets(s,["傳統做法：把問題拆開，打「組合拳」",["一個模型估深度（depth）、一個算相機運動（camera motion）、再一個處理動態物體（dynamic objects）",1],["例：MegaSaM 組合現成模型，測試時（test time）還要 optimization",1],
  "流程複雜、計算開銷（computational cost）大",
  "模組（module）間資訊難統一 → 結果支離破碎、充滿偽影（artifacts）",["例：Figure 4 天鵝（swan）重複出現",1],
  "近期前饋模型（feedforward models，例：VGGT）",["深度、姿態（pose）各配一個獨立解碼器（decoder）",1],["動態區域建立不了時空對應（spatio-temporal correspondence）",1],
  "SpatialTrackerV2：有處理動態，但要反覆 refine"],{x:0.45,y:1.0,w:4.75,h:4.2,fs:14});
 img(s,"table2.png",5.35,1.3,4.3,3.0);
 s.addText("Table 2：只有 D4RT 六項都有",{x:5.35,y:1.3+4.3*331/609+0.12,w:4.3,h:0.25,fontFace:FONT,fontSize:10,color:GRAY,margin:0,align:"center"});
 cite(s);}

// 4 idea
{const s=slide(4); title(s,"Idea - 從「全盤解碼」到「按需查詢」");
 head2(s,"以前：全盤解碼（decode everything）",0.45,1.0,4.4);
 bullets(s,["想一次回答「所有地方、所有東西的幾何是什麼？」","密集的逐幀解碼（dense per-frame decoding）","複雜的多任務頭（multi-task heads）"],{x:0.45,y:1.4,w:4.4,h:1.45,fs:14});
 head2(s,"D4RT：按需查詢（query on demand）",5.15,1.0,4.4);
 bullets(s,["先理解整段影片的全域上下文（global context）","再像查資料庫（database）一樣，靈活、稀疏地拿需要的資訊","要哪個點，就問哪個點"],{x:5.15,y:1.4,w:4.4,h:1.45,fs:14});
 box(s,"「影片裡的某個像素，在任意時間、從某一台相機看過去，它的 3D 位置在哪？」",0.45,3.0,9.1,0.62,16);
 note(s,"原文：“Where is a given pixel from the video located in 3D space at an arbitrary time, as viewed from a chosen camera?”（Google DeepMind 部落格，2026/1/22）",0.45,3.68,9.1,0.4);
 s.addText([{text:"D4RT 唸作 dart（飛鏢）",options:{bold:true}},{text:"＝ Dynamic 4D Reconstruction and Tracking"}],{x:0.45,y:4.2,w:9.1,h:0.3,fontFace:FONT,fontSize:14,color:BODY,margin:0});
 note(s,"One D4RT at a Time：一次射一支飛鏢 = 一次問一個點（我們的理解；論文圖中的 query 都畫成飛鏢）",0.45,4.55,9.1);
 cite(s);}

// 5 method
{const s=slide(5); title(s,"Method - 編碼全局、解碼任意");
 bullets(s,["編碼器 Encoder：ViT-g（約 1B 參數），把整段影片讀成全域場景表示（global scene representation）F，只算一次",
  ["ViT（Vision Transformer）：把影片切成小塊（patch），用注意力（attention）讓所有小塊互相參考",1],
  "解碼器 Decoder：輕量的 cross-attention（8 層、144M 參數），query 去 F 裡找答案 → 3D 點 P",
  ["query token =（u, v）的傅立葉特徵（Fourier features）+ 3 個時間嵌入（time embeddings）+ 9×9 局部影像塊（local patch）",1]],{x:0.45,y:0.95,w:9.1,h:1.45,fs:13});
 img(s,"fig2.png",0.45,2.42,9.1,2.82); cite(s);}

// 6 query
{const s=slide(6); title(s,"Query - 五個數字、三個好處");
 s.addText("q = (u, v, t_src, t_tgt, t_cam)　→　P = D(q, F)",{x:0.45,y:0.98,w:9.1,h:0.5,fontFace:FONT,fontSize:20,color:INK,margin:0});
 head2(s,"五元組（5-tuple）",0.45,1.75,4.4);
 bullets(s,["(u, v)：來源幀上的 2D 座標","t_src：這個點來自哪一幀（source frame）","t_tgt：想知道它在哪個時刻（target time）","t_cam：用哪一幀的相機座標表示（reference camera）"],{x:0.45,y:2.15,w:4.4,h:2.9,fs:14});
 head2(s,"三個好處",5.15,1.75,4.4);
 bullets(s,["時空解耦（disentangle space & time）",["三個時間任意指定、互不綁定",1],"獨立解碼（independent decoding）",["query 之間沒有互動 → 平行處理任意稀疏或稠密的 query",1],["訓練只要抽少量 query（2048 個）",1],"任務統一（unified tasks）",["組合不同 query 參數 → 做出所有 4D 任務",1]],{x:5.15,y:2.15,w:4.4,h:3.0,fs:14});
 cite(s);}

// 7 one interface, all tasks
{const s=slide(7); title(s,"Method - 一個介面，所有任務");
 const H={bold:true,fill:{color:"F1F3F4"},color:INK};
 const rows=[["任務 Task","源點 (u, v)","t_src 源時間","t_tgt 目標時間","t_cam 參考座標系"].map(t=>({text:t,options:H})),
  ["點軌跡 Point track","固定一點","固定一幀","走過所有幀","= t_tgt（局部座標系 local）"],
  ["點雲 Point cloud","所有像素","走過所有幀","= t_src","固定某一幀（全域座標系 global）"],
  ["深度圖 Depth map","所有像素","i","i","i（只取 Z）"],
  ["外參 Extrinsics","稀疏網格點 grid","i","i","分別設 i 和 j → Umeyama"],
  ["內參 Intrinsics","稀疏網格點 grid","i","i","i → 針孔模型反推焦距"]];
 s.addTable(rows,{x:0.45,y:0.95,w:9.1,colW:[1.75,1.75,1.2,1.3,3.1],fontFace:FONT,fontSize:11,color:BODY,border:{type:"solid",pt:0.5,color:"DADCE0"},margin:[2,5,2,5],rowH:0.3,valign:"middle"});
 bullets(s,["點雲例子：第 i 幀每個像素問 (u, v, i, i, 1) → 直接得到第 1 幀座標下的 3D 位置，不用先估相機",
  "外參（extrinsics）：同一批點、同一時刻 i，用相機 i 和相機 j 兩套座標表示 → Umeyama（一次 SVD）求剛體變換（rigid transform）",
  "內參（intrinsics）：主點在畫面中心，針孔模型（pinhole）反推焦距（focal length），取中位數（median）",
  "沒有另外的 camera head：相機參數是從 3D 點算出來的"],{x:0.45,y:3.1,w:5.95,h:2.15,fs:12});
 img(s,"table1.png",6.6,3.15,3.0,1.6);
 note(s,"論文原表：Table 1",6.6,4.72,3.0);
 cite(s);}

// 8 all pixels
{const s=slide(8); title(s,"Method - 追蹤所有像素");
 bullets(s,["所有像素（靜態 + 動態）的稠密、長期 3D 軌跡 → 沒有空洞的完整重建","樸素做法（naive）：T²HW 個 query，算不完","Algorithm 1：時空佔用網格（occupancy grid）記錄追蹤過的像素",["只從還沒拜訪的像素開始新軌跡；沿路像素標成已拜訪",1],["約 5–15 倍加速",1],
  "Figure 4：",["MegaSaM、π³：不懂運動 → 重影（ghosting）或整個不見",1],["SpatialTrackerV2：只從一幀開始追 → 被擋住（occluded）處留下空洞（holes）",1],["D4RT：從所有幀的所有像素發 query → 填滿空白",1]],{x:0.45,y:1.0,w:3.85,h:4.2,fs:13});
 img(s,"fig4.png",4.4,1.25,5.3,4.1); cite(s);}

// 9 speed
{const s=slide(9); title(s,"Experiments - 速度");
 img(s,"fig3.png",0.25,0.95,5.7,4.2);
 bullets(s,["姿態估計（pose estimation）：精度更高，同時 > 200 FPS（一張 A100）","比 VGGT 快 9 倍、比 MegaSaM 快 100 倍","Table 3：在目標 FPS 下能同時處理幾條 3D 軌跡",["60 FPS：D4RT 550，STv2 29，DELTA 0",1],["24 FPS：D4RT 1,570，STv2 84，DELTA 5",1],
  "論文說快 18–300 倍（18–300× faster）","部落格：1 分鐘影片，一顆 TPU 約 5 秒","為什麼快：decoder 小 + 只算有問的點"],{x:6.05,y:1.0,w:3.65,h:4.2,fs:12.5});
 cite(s);}

// 10 accuracy
{const s=slide(10); title(s,"Experiments - 準確度");
 img(s,"table4.png",0.45,0.92,9.1,2.3);
 note(s,"Table 4：TAPVid-3D 3D 追蹤；上半沒給真實內參，下半有給（w/ GT intrinsics）",0.45,3.25,9.1);
 head2(s,"比較好的地方",0.45,3.55,4.4);
 bullets(s,["3D 追蹤（Table 4，有真實內參，APD3D↑）：D4RT 0.410 / 0.408 / 0.498，STv2 0.275 / 0.404 / 0.270","點雲（Table 5，Sintel L1↓）：0.768，π³ 1.139","相機（Table 6，Re10K AUC↑）：83.5，π³ 78.7"],{x:0.45,y:3.88,w:4.45,h:1.4,fs:11});
 head2(s,"沒贏的地方",5.15,3.55,4.4);
 bullets(s,["ADT、沒給真實內參：STv2 AJ 0.260 > D4RT 0.240","Bonn 深度（AbsRel↓）：π³ 0.033 < D4RT 0.036","ScanNet 旋轉誤差（RPE-R↓）：π³ 0.291 < D4RT 0.302"],{x:5.15,y:3.88,w:4.45,h:1.4,fs:11});
 cite(s);}

// 11 limitations & outlook
{const s=slide(11); title(s,"Limitations & Outlook");
 head2(s,"限制（Limitations）",0.45,1.0,5.3);
 note(s,"論文正文沒有獨立的 limitation 章節，以下是我們整理的",0.45,1.32,5.3);
 bullets(s,["不是每一項都第一（ADT、Bonn、ScanNet RPE-R）","重建（reconstruction）不是生成（generation）：沒拍到的地方給不出來（我們的推論）","沒有官方 code / model；訓練用了內部資料（internal datasets）",
  "只訓練 48 幀（frames）、256×256；長影片、高解析度（resolution）沒分析","極度劇烈的非剛性形變（non-rigid deformation）、長期遮擋（long-term occlusion）還有進步空間（知乎文章作者的看法）"],{x:0.45,y:1.62,w:5.3,h:3.6,fs:13});
 head2(s,"展望（Outlook）",6.05,1.0,3.6);
 note(s,"知乎文章作者的看法",6.05,1.32,3.6);
 bullets(s,["很有效率 → 貼近實際落地：即時（real-time）機器人感知、手機 AR","跨模態（cross-modal）：用語言查詢，例如「那個紅色盒子在第 3 秒的位置」","大量多任務影片資料 → 學到通用的 4D 場景先驗（4D scene priors）","下一步：結合語意理解（semantics）、物體實例分割（instance segmentation）"],{x:6.05,y:1.62,w:3.6,h:3.6,fs:12.5});
 note(s,ZHIHU,5.2,5.3,4.4);}

// 12 summary
{const s=slide(12); title(s,"Summary");
 bullets(s,["範式轉變（paradigm shift）：從複雜管線（pipeline）、多頭模型 → 統一、可查詢的「場景理解引擎」","編碼全局、解碼任意（encode globally, decode anything）","深度、點雲、3D 軌跡、相機：同一個 query 介面（interface）",
  "速度：pose > 200 FPS，追蹤快 18–300 倍","精度：大部分 benchmark 最先進，但不是每一格都贏","query 之間完全獨立 → 核心都在 F 裡，decoder 像精準的「讀數器」（reader）"],{x:0.45,y:1.05,w:9.1,h:4.0,fs:16});
 note(s,"「場景理解引擎」「讀數器」的說法出自"+ZHIHU,0.45,5.3,9.1);}

pres.writeFile({fileName:OUT}).then(()=>console.log("wrote",OUT));
