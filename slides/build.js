const pptxgen = require("pptxgenjs");
const path = require("path");
const D = require("./slides_data.js");
const FIG = path.join(__dirname, "figs");
const OUT = path.join(__dirname, "D4RT_簡報.pptx");
const FONT = "Noto Sans CJK TC";
const INK = "202124", BODY = "3C4043", GRAY = "80868B";
const SIZES = { "fig1.png":[727,725], "fig2.png":[1409,570], "fig3.png":[751,475], "fig4.png":[1435,810], "table1.png":[728,363], "table6.png":[759,357], "table2.png":[609,331], "table4.png":[1249,404], "fig4_swan.png":[1235,210] };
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
 s.addText("Efficiently Reconstructing Dynamic Scenes\nOne D4RT at a Time",{x:0.45,y:0.55,w:9.1,h:1.05,fontFace:FONT,fontSize:28,color:INK,margin:0,valign:"top"});
 s.addText("Chuhan Zhang, Guillaume Le Moing, Skanda Koppula, Ignacio Rocco, Liliane Momeni, Junyu Xie, Shuyang Sun, Rahul Sukthankar, Joëlle K. Barral, Raia Hadsell, Zoubin Ghahramani, Andrew Zisserman, Junlin Zhang, Mehdi S. M. Sajjadi",{x:0.45,y:2.3,w:9.1,h:0.7,fontFace:FONT,fontSize:11,color:BODY,margin:0,valign:"top"});
 s.addText([{text:"D4RT 唸作 dart（飛鏢）",options:{bold:true}},{text:"＝ Dynamic 4D Reconstruction and Tracking"}],{x:0.45,y:1.62,w:9.1,h:0.3,fontFace:FONT,fontSize:14,color:BODY,margin:0});
 s.addText("One D4RT at a Time：一次射一支飛鏢 ＝ 一次問一個點（我們的理解；論文圖中的 query 都畫成飛鏢）",{x:0.45,y:1.95,w:9.1,h:0.22,fontFace:FONT,fontSize:9,color:GRAY,margin:0});
 s.addText("Google DeepMind, University College London, University of Oxford",{x:0.45,y:2.85,w:9.1,h:0.25,fontFace:FONT,fontSize:11,color:BODY,margin:0});
 s.addText([{text:"IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR) 2026",options:{bold:true}},{text:"　Best Paper"}],{x:0.45,y:3.15,w:9.1,h:0.25,fontFace:FONT,fontSize:11,color:INK,margin:0});
 s.addText("Colorado Convention Center, Denver, Colorado, United States, June 3–7, 2026",{x:0.45,y:3.41,w:9.1,h:0.25,fontFace:FONT,fontSize:11,color:BODY,margin:0});
 s.addText("論文公開：CVF Open Access（CVPR 2026, pp. 7382–7392）、arXiv:2512.08924　｜　Project page: https://d4rt-paper.github.io/",{x:0.45,y:3.67,w:9.1,h:0.25,fontFace:FONT,fontSize:10,color:GRAY,margin:0});
 s.addText("報告人：第 17 組　廖晢勛 B1229009、林威宇 B1229010",{x:0.45,y:4.25,w:9.1,h:0.3,fontFace:FONT,fontSize:13,color:INK,margin:0});
 s.addText("長庚大學 電腦視覺　指導教授：陳仁暉 老師",{x:0.45,y:4.6,w:9.1,h:0.25,fontFace:FONT,fontSize:11,color:BODY,margin:0});}

// helpers for this deck
function head2(s,t,x,y,w){s.addText(t,{x,y,w,h:0.3,fontFace:FONT,fontSize:15,bold:true,color:INK,margin:0});}
function note(s,t,x,y,w,h){s.addText(t,{x,y,w,h:h||0.22,fontFace:FONT,fontSize:9,color:GRAY,margin:0,valign:"top"});}
function box(s,t,x,y,w,h,fs){s.addText(t,{x,y,w,h,fontFace:FONT,fontSize:fs,color:INK,margin:[0,12,0,12],valign:"middle",fill:{color:"F1F3F4"}});}
const ZHIHU="知乎專欄文章：zhuanlan.zhihu.com/p/1982152380603712066";

// 2 task
{const s=slide(2); title(s,"Task - Dynamic 4D Reconstruction and Tracking");
 box(s,"“Understanding and reconstructing the complex geometry and motion of dynamic scenes from video remains a formidable challenge in computer vision.”",0.45,0.95,4.4,1.25,12.5);
 note(s,"（Abstract 第一句）從影片理解並重建動態場景的幾何與運動，仍是電腦視覺的一大挑戰",0.45,2.25,4.4,0.35);
 bullets(s,["輸入：a single video（單一影片）","Jointly infer（同時推論）：",["depth（深度）",1],["spatio-temporal correspondence（時空對應）",1],["full camera parameters（完整相機參數）",1],
  "Figure 1：point cloud、point tracks、camera parameters — through a single interface（同一個介面）","應用：real-time applications in robotics, augmented reality（DeepMind 部落格）"],{x:0.45,y:2.68,w:4.4,h:2.6,fs:13});
 img(s,"fig1.png",4.95,0.95,4.6,4.3); cite(s);}

// 3 motivation
{const s=slide(3); title(s,"Motivation - 以前的做法有什麼問題");
 bullets(s,["Task-specific components（拆成各自的任務元件）",["MegaSaM：mosaic of off-the-shelf models（現成模型拼接）",1],["computationally expensive test-time optimization（昂貴的測試時最佳化）",1],
  "Feedforward approaches（前饋方法，例：VGGT）",["separate, specialized decoders for distinct modalities（每種輸出各一個 decoder）",1],
  "以上兩類：cannot establish correspondences for dynamic portions of the scene（動態部分建立不了對應）",["Figure 4：the swan is repeated（右下）",1],
  "SpatialTrackerV2：incorporates dynamics（有處理動態），但",["lacks a unified, single-stage formulation（不是單一階段）",1],["relies on costly iterative refinement（昂貴的迭代修正）",1]],{x:0.45,y:1.0,w:4.75,h:4.25,fs:13});
 img(s,"table2.png",5.35,1.0,4.3,3.0);
 s.addText("Table 2：Model capabilities，只有 D4RT 六項都有",{x:5.35,y:1.0+4.3*331/609+0.08,w:4.3,h:0.25,fontFace:FONT,fontSize:10,color:GRAY,margin:0,align:"center"});
 {const fy=3.85,fh=4.3*210/1235; img(s,"fig4_swan.png",5.35,fy,4.3,fh);
  s.addShape(pres.shapes.RECTANGLE,{x:5.35+4.3*130/1235,y:fy-0.02,w:4.3*280/1235,h:fh+0.04,fill:{type:"none"},line:{color:"D93025",width:1.5}});
  s.addText("Figure 4（節錄）：the swan is repeated in MegaSaM’s reconstruction",{x:5.35,y:fy+fh+0.08,w:4.3,h:0.25,fontFace:FONT,fontSize:10,color:GRAY,margin:0,align:"center"});}
 cite(s);}

// 4 idea
{const s=slide(4); title(s,"Idea - 從 frame-level decoding 到 on-demand querying");
 head2(s,"以前：fragmented, frame-level decoding",0.45,1.0,4.4);
 bullets(s,["“What is the geometry of everything, everywhere, all at once?”","dense, per-frame decoding（密集逐幀解碼）","multiple, task-specific decoders（多個任務專用 decoder）","exhaustive, rigid → ill-equipped for a dynamic world"],{x:0.45,y:1.42,w:4.4,h:1.95,fs:13});
 head2(s,"D4RT：efficient, on-demand querying",5.15,1.0,4.4);
 bullets(s,["encode the input video → latent scene representation（潛在場景表示）","independently decode any number of spatio-temporal point queries（獨立解碼任意數量的時空點 query）","unifies all 4D reconstruction tasks into a single interface"],{x:5.15,y:1.42,w:4.4,h:1.95,fs:13});
 box(s,"“Predict the 3D position of this 2D source point, into this target timestep as viewed from this camera”",0.45,3.5,9.1,0.9,15);
 note(s,"Figure 2 對一個 query 的描述：預測這個 2D 來源點，在這個目標時間、從這台相機看過去的 3D 位置",0.45,4.48,9.1,0.3);
 cite(s);}

// 5 method
{const s=slide(5); title(s,"Method - Encoder 與 Decoder（Figure 2）");
 box(s,"簡略版：unified encoder-decoder Transformer — 整段影片 encode 一次 → 用 spatio-temporal point queries decode 任意點的 3D 位置",0.45,0.85,9.1,0.58,12.5);
 head2(s,"Encoder E → Global Scene Representation F",0.45,1.55,4.45);
 bullets(s,["Vision Transformer（ViT-g，40 層），1B 參數","spatio-temporal patch 2×16×16 → tokens","interleaved local frame-wise + global self-attention","F = E(V)：只算一次，之後 remains fixed"],{x:0.45,y:1.88,w:4.45,h:1.05,fs:11});
 head2(s,"Lightweight decoder D（cross-attention）",5.15,1.55,4.45);
 bullets(s,["8 層，144M 參數；P = D(q, F)","query token = Fourier feature (u, v) + discrete timestep embeddings + local 9×9 RGB patch","simple learned projection → 3D point position P"],{x:5.15,y:1.88,w:4.45,h:1.05,fs:11});
 img(s,"fig2.png",0.45,2.98,9.1,2.3); cite(s);}

// 6 query
{const s=slide(6); title(s,"Query - 五元組（5-tuple）與三個性質");
 s.addText("q = (u, v, t_src, t_tgt, t_cam)　→　P = D(q, F)",{x:0.45,y:0.98,w:9.1,h:0.5,fontFace:FONT,fontSize:20,color:INK,margin:0});
 head2(s,"Query 的五個參數",0.45,1.7,4.4);
 bullets(s,["(u, v) ∈ [0, 1]²：normalized 2D coordinates","t_src：source frame（來源幀）","t_tgt：target timestep（目標時間）","t_cam：reference camera coordinate system（參考相機座標系）",["(u, v, t_src) = source parameters；(t_tgt, t_cam) = target parameters",1]],{x:0.45,y:2.1,w:4.4,h:3.0,fs:13});
 head2(s,"Three desirable properties",5.15,1.7,4.4);
 bullets(s,["Disentanglement of space and time（時空解耦）",["the indices need not coincide",1],"Independent decoding（獨立解碼）",["queries do not interact → efficient training（2048 queries）& inference",1],["flexible decoding：sparse and dense",1],["self-attention between queries → major performance drops",1],"Unified interface（統一介面）",["a suite of downstream applications（Table 1）",1]],{x:5.15,y:2.1,w:4.4,h:2.55,fs:13});
 box(s,"Training（§2.3）：48-frame clips、256×256、2048 queries / clip、500k steps、64 TPU chips、just over 2 days",0.45,4.62,9.1,0.4,11);
 cite(s);}

// 7 unified decoding
{const s=slide(7); title(s,"Method - Unified decoding（Table 1）");
 const H={bold:true,fill:{color:"F1F3F4"},color:INK};
 const rows=[["Task","u, v","t_src","t_tgt","t_cam"].map(t=>({text:t,options:H})),
  ["Point Track","Fixed","Fixed","1…T","= t_tgt"],
  ["Point Cloud","all pixels","1…T","= t_src","Fixed（shared reference frame）"],
  ["Depth Map","all pixels","i","i","i（keep Z）"],
  ["Extrinsics","coarse (h, w) grid","i","i","i 與 j → Umeyama"],
  ["Intrinsics","coarse (h, w) grid","i","i","i → pinhole model"]];
 s.addTable(rows,{x:0.45,y:0.95,w:9.1,colW:[1.6,1.9,1.2,1.3,3.1],fontFace:FONT,fontSize:11,color:BODY,border:{type:"solid",pt:0.5,color:"DADCE0"},margin:[2,5,2,5],rowH:0.3,valign:"middle"});
 bullets(s,["Point cloud：all pixels in a shared reference frame → 不需要 explicit, potentially noisy camera estimates 做座標轉換",
  "Extrinsics：(u, v, i, i, i) 與 (u, v, i, i, j) → same 3D points in different reference frames → Umeyama（3×3 SVD）求 rigid transformation",
  "Intrinsics：pinhole camera model，f_x = p_z(u − 0.5) / p_x，取 median",
  "→ 沒有獨立的 camera head（single interface）"],{x:0.45,y:3.1,w:5.95,h:2.15,fs:12});
 img(s,"table1.png",6.6,3.15,3.0,1.6);
 note(s,"論文原表：Table 1",6.6,4.72,3.0);
 cite(s);}

// 8 all pixels
{const s=slide(8); title(s,"Method - Efficient Dense Tracking of All Pixels");
 bullets(s,["Efficient dense dynamic correspondence：所有像素，static and dynamic","Naive approach：O(T²HW) queries，the majority are not required",
  "Algorithm 1：occupancy grid G",["only initiates new tracks from unvisited pixels",1],["each full-video track marks the pixels it visibly passes through as visited",1],["adaptive speedup 5–15×",1],
  "Figure 4：",["MegaSaM、π³：pure reconstruction → swan repeated、flower fails",1],["SpatialTrackerV2：tracks from one frame → gaps",1],["D4RT：full 4D representation, all pixels",1]],{x:0.45,y:1.0,w:3.85,h:4.25,fs:12.5});
 img(s,"fig4.png",4.4,1.25,5.3,4.1); cite(s);}

// 9 speed
{const s=slide(9); title(s,"Experiments - 速度");
 img(s,"fig3.png",0.25,0.95,5.7,4.2);
 bullets(s,["Figure 3：200+ FPS pose estimation（A100），accuracy 也最高","9× faster than VGGT、100× faster than MegaSaM","Table 3：Max. track count @ target FPS",["60 FPS：D4RT 550，STv2 29，DELTA 0",1],["24 FPS：D4RT 1,570，STv2 84，DELTA 5",1],
  "論文：18–300× faster than others","部落格：1 分鐘影片，一顆 TPU 約 5 秒","lightweight decoder + trivial parallelism → inference scales linearly with the number of points"],{x:5.95,y:1.0,w:3.8,h:4.25,fs:12});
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
 bullets(s,["Paradigm shift：fragmented, frame-level decoding → efficient, on-demand querying",
  "A simple yet highly scalable feedforward network：dynamic 4D scenes with temporal correspondence",
  "Efficient, query-based decoder：independent prediction of any point’s 3D position in space and time",
  "Avoids the bottlenecks of dense per-frame decoders → inference scales linearly with the number of points",
  "State of the art：depth、point cloud、3D point tracking（但不是每一格都贏）",
  "“A unified framework for the next generation of 4D perception”"],{x:0.45,y:1.05,w:9.1,h:4.1,fs:15});
 note(s,"整理自論文 Conclusion",0.45,5.3,9.1);}

pres.writeFile({fileName:OUT}).then(()=>console.log("wrote",OUT));
