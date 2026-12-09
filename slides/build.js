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
const ZHIHU="知乎專欄文章：zhuanlan.zhihu.com/p/1982152380603712066";

// 2 task
{const s=slide(2); title(s,"Task - 動態 4D 重建");
 bullets(s,["影片裡的東西會動，相機也在動","想要的不只是深度（depth），還有：",["每個點之後跑去哪（3D track）",1],["每一幀（frame）的相機姿態（pose）和內參（intrinsics）",1],
  "3D + 時間 → 4D 重建（4D reconstruction）","輸入：一般的單鏡頭影片（monocular video）",
  "應用（applications）：機器人導航（robot navigation）、自動駕駛（autonomous driving）、AR/VR"],{x:0.45,y:1.0,w:4.4,h:4.1,fs:14});
 img(s,"fig1.png",4.95,0.95,4.6,4.3); cite(s);}

// 3 motivation
{const s=slide(3); title(s,"Motivation - 以前的做法有什麼問題");
 bullets(s,["以前：把問題拆開，各用一個模型",["深度（depth）一個、相機運動（camera motion）一個、動態物體（dynamic objects）再一個",1],["例：MegaSaM 組合現成模型（off-the-shelf models），測試時（test time）還要 optimization",1],
  "流程複雜、計算量（computation）大",
  "模組（module）之間資訊不統一 → 結果破碎、有偽影（artifacts）",["例：Figure 4 天鵝（swan）重複出現",1],
  "近期 feedforward 模型（例：VGGT）",["深度、pose 各配一個 decoder head",1],["會動的區域沒有時空對應（spatio-temporal correspondence）",1],
  "SpatialTrackerV2：有處理動態，但要反覆 refine"],{x:0.45,y:1.0,w:4.75,h:4.2,fs:14});
 img(s,"table2.png",5.35,1.3,4.3,3.0);
 s.addText("Table 2：只有 D4RT 六項都有",{x:5.35,y:1.3+4.3*331/609+0.12,w:4.3,h:0.25,fontFace:FONT,fontSize:10,color:GRAY,margin:0,align:"center"});
 cite(s);}

// 4 idea
{const s=slide(4); title(s,"Idea - 從「全部解碼」到「按需查詢」");
 head2(s,"以前：全部解碼（dense decoding）",0.45,1.0,4.4);
 bullets(s,["一次回答「所有地方、所有東西的幾何」","每一幀、每個像素都要解碼（decode）","每種輸出各配一個 head"],{x:0.45,y:1.4,w:4.4,h:1.4,fs:14});
 head2(s,"D4RT：按需查詢（query on demand）",5.15,1.0,4.4);
 bullets(s,["先看完整段影片，存成場景表示（scene representation）F","像查資料庫（database）：要哪個點就問哪個點","所有輸出共用一個小 decoder"],{x:5.15,y:1.4,w:4.4,h:1.4,fs:14});
 s.addText("「影片裡的某個像素，在任意時間、從某一台相機看過去，它的 3D 位置在哪？」",{x:0.45,y:3.0,w:9.1,h:0.62,fontFace:FONT,fontSize:16,color:INK,margin:[0,14,0,14],valign:"middle",fill:{color:"F1F3F4"}});
 note(s,"原文：“Where is a given pixel from the video located in 3D space at an arbitrary time, as viewed from a chosen camera?”（Google DeepMind 部落格，2026/1/22）",0.45,3.68,9.1,0.4);
 s.addText("D4RT（唸作 dart）= Dynamic 4D Reconstruction and Tracking",{x:0.45,y:4.3,w:9.1,h:0.3,fontFace:FONT,fontSize:14,color:BODY,margin:0});
 cite(s);}

// 5 method
{const s=slide(5); title(s,"Method - 編碼全局、解碼任意");
 bullets(s,["編碼器 Encoder（ViT-g，約 1B 參數）：整段影片 → 全域場景表示（global scene representation）F，只算一次",
  "解碼器 Decoder（8 層 cross-attention，144M 參數）：每個 query 去 F 裡找答案 → 3D 點 P",
  ["query token =（u, v）的傅立葉特徵（Fourier features）+ 3 個時間嵌入（time embeddings）+ 9×9 局部影像塊（local RGB patch）",1]],{x:0.45,y:0.95,w:9.1,h:1.1,fs:13});
 img(s,"fig2.png",0.45,2.1,9.1,3.1); cite(s);}

// 6 query
{const s=slide(6); title(s,"Query - 五個數字、三個好處");
 s.addText("q = (u, v, t_src, t_tgt, t_cam)　→　P = D(q, F)",{x:0.45,y:0.98,w:9.1,h:0.5,fontFace:FONT,fontSize:20,color:INK,margin:0});
 head2(s,"五個數字",0.45,1.75,4.4);
 bullets(s,["(u, v)：畫面上的位置（pixel coordinates）","t_src：在哪一幀被看到（source frame）","t_tgt：想知道哪個時間的位置（target time）","t_cam：用哪一幀的相機座標表示（camera coordinates）"],{x:0.45,y:2.15,w:4.4,h:2.9,fs:14});
 head2(s,"三個好處",5.15,1.75,4.4);
 bullets(s,["時空解耦（disentangle space & time）",["三個時間各自設，物體在動也問得到",1],"獨立解碼（independent decoding）",["query 之間不互相看 → 可平行（parallel）計算",1],["訓練時每段影片只抽 2048 個 query",1],"任務統一（unified tasks）",["換一種問法 = 換一個任務（下一頁）",1]],{x:5.15,y:2.15,w:4.4,h:3.0,fs:14});
 cite(s);}

// 7 one decoder
{const s=slide(7); title(s,"Method - 一個 decoder 做所有任務");
 img(s,"table1.png",0.3,1.1,4.75,3.4);
 bullets(s,["3D 軌跡（point track）：固定一點，t_tgt = t_cam 走過每一幀","點雲（point cloud）：所有像素，t_src = t_tgt 走過每一幀，t_cam 固定","深度（depth）：三個時間都 = i，取 Z",
  "外參（extrinsics）：同一批點、同一時間 i，分別用相機 i 和相機 j 的座標問 → Umeyama（一次 SVD）解剛體變換（rigid transform）",
  "內參（intrinsics）：針孔模型（pinhole）反推焦距（focal length），取中位數（median）","沒有另外的 camera head"],{x:5.2,y:1.0,w:4.45,h:4.2,fs:12.5});
 cite(s);}

// 8 all pixels
{const s=slide(8); title(s,"Method - 追蹤所有像素");
 bullets(s,["笨方法：每個像素 × 每一對時間都問 → O(T²HW) 個 query","Algorithm 1：佔用格（occupancy grid）記住追蹤過的像素","只從還沒走過的像素開始新軌跡","約快 5–15 倍",
  "Figure 4：",["MegaSaM：天鵝（swan）重複",1],["π³：花（flower）沒重建出來",1],["SpatialTrackerV2：只從一幀追 → 被擋住（occluded）的地方有洞（holes）",1],["D4RT：所有像素都重建，沒有洞",1]],{x:0.45,y:1.0,w:3.8,h:4.2,fs:13});
 img(s,"fig4.png",4.35,1.25,5.35,4.1); cite(s);}

// 9 speed
{const s=slide(9); title(s,"Experiments - 速度");
 img(s,"fig3.png",0.25,0.95,5.7,4.2);
 bullets(s,["姿態估計（pose estimation）> 200 FPS（一張 A100）","VGGT 的 9 倍、MegaSaM 的 100 倍","Table 3：維持 24 FPS 時能算的完整 3D 軌跡數",["D4RT 1,570",1],["STv2 84、DELTA 5",1],
  "論文說快 18–300 倍（18–300× faster）","部落格：1 分鐘影片，一顆 TPU 約 5 秒","為什麼快：decoder 小 + 只算有問的點"],{x:6.05,y:1.0,w:3.65,h:4.2,fs:13});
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
  "只訓練 48 幀（frames）、256×256；長影片、高解析度（resolution）沒分析","劇烈的非剛性形變（non-rigid deformation）、長時間遮擋（long-term occlusion）還有進步空間（知乎文章作者的看法）"],{x:0.45,y:1.62,w:5.3,h:3.6,fs:13});
 head2(s,"展望（Outlook）",6.05,1.0,3.6);
 note(s,"知乎文章作者的看法",6.05,1.32,3.6);
 bullets(s,["夠快 → 即時（real-time）機器人感知、手機 AR","結合語言（language）查詢：「紅色盒子第 3 秒在哪？」","結合語意理解（semantics）、物體分割（instance segmentation）"],{x:6.05,y:1.62,w:3.6,h:3.6,fs:13});
 note(s,ZHIHU,5.2,5.3,4.4);}

// 12 summary
{const s=slide(12); title(s,"Summary");
 bullets(s,["編碼全局、解碼任意（encode globally, decode anything）","從「全部解碼」到「按需查詢」（query on demand）","深度、點雲、3D 軌跡、相機：同一個 query 介面（interface）",
  "速度快很多：pose > 200 FPS，追蹤快 18–300 倍","準確度（accuracy）大部分最好，但不是每一格都贏","query 之間獨立反而比較好 → decoder 像「讀數器」（reader）"],{x:0.45,y:1.05,w:9.1,h:4.0,fs:17});
 note(s,"「讀數器」的說法出自"+ZHIHU,0.45,5.3,9.1);}

pres.writeFile({fileName:OUT}).then(()=>console.log("wrote",OUT));
