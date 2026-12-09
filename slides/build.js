// D4RT 簡報：瑞式學術編輯風（Swiss Academic Editorial），16:9（13.333 × 7.5 in）
// 執行：node build.js（需要 pptxgenjs；jszip 隨 pptxgenjs 一起安裝）
const pptxgen = require("pptxgenjs");
const JSZip = require("jszip");
const fs = require("fs");
const path = require("path");
const D = require("./slides_data.js");
const FIG = path.join(__dirname, "figs");
const OUT = path.join(__dirname, "D4RT_簡報.pptx");

// 字體：中文微軟正黑體；英文與數字在存檔後改成 Arial（見最後的 fixFonts）；公式用 Consolas
const FONT = "Microsoft JhengHei", LATIN = "Arial", MONO = "Consolas";
// 配色（僅四色＋中性色）
const BG = "FAFAF8", DARK = "111317", INK = "14161A", SUB = "4B5563", RED = "C81E3A", BLUE = "1D4ED8";
const RULE = "E2E5E9", CARD = "F1F2F4", PINK = "FFF1F2", BAR2 = "94A3B8", WHITE = "FFFFFF";
const ON_DARK = "D1D5DB", ON_DARK2 = "9CA3AF";
const W = 13.333, H = 7.5, M = 0.6, CW = W - 2 * M; // 內容寬 12.133

const SIZES = {
  "fig1_nocap.png": [614, 512], "fig2_nocap.png": [1257, 307], "fig3_nocap.png": [605, 261], "fig4_nocap.png": [1239, 534],
  "fig4_swan.png": [1235, 210], "table1_crop.png": [606, 270], "table2.png": [609, 331], "table4.png": [1249, 404],
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.title = "Efficiently Reconstructing Dynamic Scenes One D4RT at a Time";
pres.author = "廖晢勛、林威宇";

const T = (s, text, o) => s.addText(text, Object.assign({ fontFace: FONT, color: INK, margin: 0, valign: "top" }, o));
const rect = (s, o) => s.addShape(pres.shapes.RECTANGLE, Object.assign({ line: { type: "none" } }, o));
const hline = (s, x, y, w, color, pt) => s.addShape(pres.shapes.LINE, { x, y, w, h: 0, line: { color: color || RULE, width: pt || 0.75 } });

function slide(n, dark) {
  const s = pres.addSlide();
  s.background = { color: dark ? DARK : BG };
  const d = D[n - 1];
  s.addNotes(`[${d.who} ${d.time}]\n` + d.say);
  return s;
}
// 頁眉小標＋主標題＋頁尾
function head(s, n, label, title) {
  T(s, label, { x: M, y: 0.48, w: 8, h: 0.3, fontSize: 14, bold: true, color: RED, charSpacing: 2 });
  T(s, title, { x: M, y: 0.8, w: CW, h: 0.7, fontSize: 32, bold: true });
  T(s, "Zhang et al., CVPR 2026", { x: M, y: 6.82, w: 6, h: 0.28, fontSize: 14, color: SUB });
  T(s, String(n).padStart(2, "0"), { x: W - M - 1, y: 6.82, w: 1, h: 0.28, fontSize: 14, color: SUB, align: "right" });
}
// 圖：白底細灰框，圖片置中等比縮放；回傳框的底部 y
function figure(s, f, x, y, w, h, pad) {
  pad = pad == null ? 0.15 : pad;
  const [iw, ih] = SIZES[f], ar = iw / ih;
  let fw = w - 2 * pad, fh = fw / ar;
  if (fh > h - 2 * pad) { fh = h - 2 * pad; fw = fh * ar; }
  const bh = fh + 2 * pad;
  rect(s, { x, y, w, h: bh, fill: { color: WHITE }, line: { color: RULE, width: 0.75 } });
  figure.img = { x: x + (w - fw) / 2, y: y + pad, w: fw, h: fh };
  s.addImage(Object.assign({ path: path.join(FIG, f) }, figure.img));
  return y + bh;
}
// 條列：字串＝第一層（粗體黑字），[字串, 1]＝第二層（灰字、破折號）
function list(s, items, o) {
  const fs = o.fontSize || 16;
  const runs = items.map((it, i) => {
    const sub = Array.isArray(it), t = sub ? it[0] : it;
    return { text: t, options: sub
      ? { bullet: { code: "2014", indent: 18 }, indentLevel: 1, color: SUB, fontSize: fs - 1, breakLine: true, paraSpaceBefore: 3 }
      : { bold: true, color: INK, breakLine: true, paraSpaceBefore: i ? 11 : 0 } };
  });
  s.addText(runs, Object.assign({ fontFace: FONT, fontSize: fs, color: INK, margin: 0, valign: "top" }, o));
}
// 破折號條列（同一層）
function dash(s, items, o) {
  s.addText(items.map(t => ({ text: t, options: { bullet: { code: "2014", indent: 18 }, breakLine: true, paraSpaceAfter: 6 } })),
    Object.assign({ fontFace: FONT, fontSize: 16, color: INK, margin: 0, valign: "top" }, o));
}

// ───────────── 1 封面（深色） ─────────────
{
  const s = slide(1, true);
  const X = 0.8, TW = 8.9;
  T(s, "CVPR 2026 BEST PAPER · 長庚大學 電腦視覺", { x: X, y: 0.75, w: TW, h: 0.3, fontSize: 14, bold: true, color: RED, charSpacing: 2 });
  T(s, "Efficiently Reconstructing Dynamic Scenes", { x: X, y: 1.25, w: TW, h: 0.45, fontSize: 24, color: ON_DARK });
  T(s, "One D4RT at a Time", { x: X, y: 1.72, w: TW, h: 0.95, fontSize: 54, bold: true, color: WHITE });
  s.addText([{ text: "D4RT 唸作 dart（飛鏢）", options: { bold: true, color: WHITE } }, { text: "＝ Dynamic 4D Reconstruction and Tracking", options: { color: ON_DARK } }],
    { x: X, y: 2.8, w: TW, h: 0.38, fontFace: FONT, fontSize: 18, margin: 0, valign: "top" });
  T(s, "One D4RT at a Time：一次射一支飛鏢 ＝ 一次問一個點（我們的理解；論文圖中的 query 都畫成飛鏢）", { x: X, y: 3.22, w: 9.5, h: 0.3, fontSize: 14, color: ON_DARK2 });
  rect(s, { x: X, y: 3.68, w: 0.8, h: 0.05, fill: { color: RED } });
  T(s, "Chuhan Zhang, Guillaume Le Moing, Skanda Koppula, Ignacio Rocco, Liliane Momeni, Junyu Xie, Shuyang Sun, Rahul Sukthankar, Joëlle K. Barral, Raia Hadsell, Zoubin Ghahramani, Andrew Zisserman, Junlin Zhang, Mehdi S. M. Sajjadi",
    { x: X, y: 3.92, w: TW, h: 0.75, fontSize: 14, color: ON_DARK2 });
  T(s, "Google DeepMind · University College London · University of Oxford", { x: X, y: 4.74, w: TW, h: 0.28, fontSize: 14, color: ON_DARK2 });
  T(s, "IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR) 2026 · Best Paper", { x: X, y: 5.05, w: TW, h: 0.28, fontSize: 14, color: ON_DARK2 });
  T(s, "Colorado Convention Center, Denver, Colorado, United States · June 3–7, 2026", { x: X, y: 5.36, w: TW, h: 0.28, fontSize: 14, color: ON_DARK2 });
  T(s, "論文公開：CVF Open Access（pp. 7382–7392）· arXiv:2512.08924 · d4rt-paper.github.io", { x: X, y: 5.67, w: TW, h: 0.28, fontSize: 14, color: ON_DARK2 });
  T(s, "報告人：第 17 組　廖晢勛 B1229009、林威宇 B1229010　｜　指導教授：陳仁暉 老師", { x: X, y: 6.3, w: TW, h: 0.35, fontSize: 15, color: ON_DARK });
  // 右側極簡幾何：3D 座標軸＋一條點軌跡，終點是紅色查詢點
  const ox = 11.0, oy = 5.35, AX = "3A3F47";
  s.addShape(pres.shapes.LINE, { x: ox, y: 1.9, w: 0, h: oy - 1.9, line: { color: AX, width: 1 } });
  s.addShape(pres.shapes.LINE, { x: ox, y: oy, w: 1.6, h: 0.6, line: { color: AX, width: 1 } });
  s.addShape(pres.shapes.LINE, { x: ox - 0.75, y: oy, w: 0.75, h: 0.75, flipH: true, line: { color: AX, width: 1 } });
  const P0 = [10.45, 4.75], P1 = [11.0, 1.9], P2 = [12.5, 2.55], N = 10;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), u = 1 - t;
    const px = u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0];
    const py = u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1];
    const last = i === N - 1, r = last ? 0.11 : 0.035 + 0.025 * t;
    s.addShape(pres.shapes.OVAL, { x: px - r, y: py - r, w: 2 * r, h: 2 * r, fill: { color: last ? RED : "6B7280" }, line: last ? { color: DARK, width: 2 } : { type: "none" } });
    if (last) s.addShape(pres.shapes.LINE, { x: px, y: py + r, w: 0, h: 6.15 - py - r, line: { color: AX, width: 1, dashType: "dash" } });
  }
}

// ───────────── 2 Task（左圖・右文） ─────────────
{
  const s = slide(2); head(s, 2, "Task", "Dynamic 4D Reconstruction and Tracking");
  const fb = figure(s, "fig1_nocap.png", M, 1.75, 5.6, 4.6, 0.2);
  T(s, "Figure 1", { x: M, y: fb + 0.06, w: 3, h: 0.28, fontSize: 14, color: SUB });
  const X = M + 5.6 + 0.45, RW = W - M - X;
  rect(s, { x: X, y: 1.75, w: 0.07, h: 0.86, fill: { color: RED } });
  T(s, "“Understanding and reconstructing the complex geometry and motion of dynamic scenes from video remains a formidable challenge in computer vision.”",
    { x: X + 0.25, y: 1.75, w: RW - 0.25, h: 0.86, fontSize: 16, bold: true, valign: "middle" });
  T(s, "Abstract 第一句：從影片理解並重建動態場景的幾何與運動，仍是電腦視覺的一大挑戰", { x: X + 0.25, y: 2.72, w: RW - 0.25, h: 0.5, fontSize: 14, color: SUB });
  const items = [
    ["輸入", "a single video（單一影片）"],
    ["Jointly infer（同時推論）", "depth（深度）\nspatio-temporal correspondence（時空對應）\nfull camera parameters（完整相機參數）"],
    ["Figure 1", "point cloud、point tracks、camera parameters — through a single interface（同一個介面）"],
  ];
  let y = 3.42;
  items.forEach(([k, v], i) => {
    const h = [0.3, 0.84, 0.58][i];
    hline(s, X, y, RW);
    T(s, k, { x: X, y: y + 0.08, w: RW, h: 0.28, fontSize: 14, bold: true, color: RED });
    T(s, v, { x: X, y: y + 0.36, w: RW, h, fontSize: 16 });
    y += 0.36 + h + 0.12;
  });
}

// ───────────── 3 Motivation（左文・右 Table 2 與 Figure 4 節錄） ─────────────
{
  const s = slide(3); head(s, 3, "Motivation", "以前的做法有什麼問題");
  list(s, [
    "Task-specific components（拆成各自的任務元件）",
    ["MegaSaM：mosaic of off-the-shelf models（現成模型拼接）", 1],
    ["computationally expensive test-time optimization（昂貴的測試時最佳化）", 1],
    "Feedforward approaches（前饋方法，例：VGGT）",
    ["separate, specialized decoders for distinct modalities（每種輸出各一個 decoder）", 1],
    "以上兩類：cannot establish correspondences for dynamic portions of the scene（動態部分建立不了對應）",
    ["Figure 4：the swan is repeated（右下）", 1],
    "SpatialTrackerV2：incorporates dynamics（有處理動態），但",
    ["lacks a unified, single-stage formulation（不是單一階段）", 1],
    ["relies on costly iterative refinement（昂貴的迭代修正）", 1],
  ], { x: M, y: 1.8, w: 6.2, h: 4.75, fontSize: 16 });
  const X = M + 6.2 + 0.35, RW = W - M - X;
  const tb = figure(s, "table2.png", X, 1.75, RW, 2.95, 0.12);
  T(s, "Table 2：Model capabilities，只有 D4RT 六項都有", { x: X, y: tb + 0.05, w: RW, h: 0.28, fontSize: 14, color: SUB });
  const sb = figure(s, "fig4_swan.png", X, tb + 0.45, RW, 1.4, 0.12);
  const im = figure.img;
  rect(s, { x: im.x + im.w * 130 / 1235, y: im.y - 0.03, w: im.w * 280 / 1235, h: im.h + 0.06, fill: { type: "none" }, line: { color: RED, width: 1.75 } });
  T(s, "Figure 4（節錄）：the swan is repeated in MegaSaM’s reconstruction", { x: X, y: sb + 0.05, w: RW, h: 0.28, fontSize: 14, color: SUB });
}

// ───────────── 4 Idea（左右雙欄＋底部引言） ─────────────
{
  const s = slide(4); head(s, 4, "Idea", "從 frame-level decoding 到 on-demand querying");
  const cy = 1.7, ch = 3.4, cw = 5.6;
  const card = (x, fill, line, lab, labColor, ttl, pts) => {
    rect(s, { x, y: cy, w: cw, h: ch, fill: { color: fill }, line: line || { type: "none" } });
    T(s, lab, { x: x + 0.4, y: cy + 0.28, w: cw - 0.8, h: 0.3, fontSize: 14, bold: true, color: labColor, charSpacing: 1 });
    T(s, ttl, { x: x + 0.4, y: cy + 0.62, w: cw - 0.8, h: 0.4, fontSize: 20, bold: true });
    dash(s, pts, { x: x + 0.4, y: cy + 1.18, w: cw - 0.8, h: ch - 1.3, fontSize: 15 });
  };
  card(M, CARD, null, "以前", SUB, "fragmented, frame-level decoding",
    ["“What is the geometry of everything, everywhere, all at once?”", "dense, per-frame decoding（密集逐幀解碼）", "multiple, task-specific decoders（多個任務專用 decoder）", "exhaustive, rigid → ill-equipped for a dynamic world"]);
  s.addShape(pres.shapes.RIGHT_ARROW, { x: W / 2 - 0.3, y: cy + ch / 2 - 0.3, w: 0.6, h: 0.6, fill: { color: RED }, line: { type: "none" } });
  card(W - M - cw, WHITE, { color: RED, width: 1.25 }, "D4RT", RED, "efficient, on-demand querying",
    ["encode the input video → latent scene representation（潛在場景表示）", "independently decode any number of spatio-temporal point queries（獨立解碼任意數量的時空點 query）", "unifies all 4D reconstruction tasks into a single interface"]);
  T(s, "“Predict the 3D position of this 2D source point,\ninto this target timestep as viewed from this camera”", { x: M, y: 5.25, w: CW, h: 0.75, fontSize: 19, bold: true, color: BLUE, align: "center", valign: "middle" });
  T(s, "Figure 2 對一個 query 的描述：預測這個 2D 來源點，在這個目標時間、從這台相機看過去的 3D 位置", { x: M, y: 6.1, w: CW, h: 0.28, fontSize: 14, color: SUB, align: "center" });
}

// ───────────── 5 Method（一句話概述・Figure 2・雙規格卡） ─────────────
{
  const s = slide(5); head(s, 5, "Method", "Encoder 與 Decoder（Figure 2）");
  rect(s, { x: M, y: 1.62, w: 0.07, h: 0.6, fill: { color: RED } });
  s.addText([{ text: "簡略版：", options: { bold: true, color: RED } }, { text: "unified encoder-decoder Transformer", options: { bold: true, breakLine: true } },
    { text: "整段影片 encode 一次 → 用 spatio-temporal point queries decode 任意點的 3D 位置" }],
    { x: M + 0.25, y: 1.62, w: CW - 0.25, h: 0.6, fontFace: FONT, fontSize: 16, color: INK, margin: 0, valign: "middle" });
  const fb = figure(s, "fig2_nocap.png", M, 2.38, CW, 2.15, 0.15);
  T(s, "Figure 2", { x: W - M - 3, y: fb + 0.04, w: 3, h: 0.28, fontSize: 14, color: SUB, align: "right" });
  const cy = 4.92, ch = 1.78, cw = (CW - 0.33) / 2;
  const card = (x, ttl, color, pts) => {
    rect(s, { x, y: cy, w: cw, h: ch, fill: { color: CARD } });
    T(s, ttl, { x: x + 0.3, y: cy + 0.14, w: cw - 0.6, h: 0.32, fontSize: 16, bold: true, color });
    dash(s, pts, { x: x + 0.3, y: cy + 0.52, w: cw - 0.6, h: ch - 0.6, fontSize: 14 });
  };
  card(M, "Encoder E → Global Scene Representation F", INK,
    ["Vision Transformer（ViT-g，40 層），1B 參數", "spatio-temporal patch 2×16×16 → tokens", "interleaved local frame-wise + global self-attention", "F = E(V)：只算一次，之後 remains fixed"]);
  card(M + cw + 0.33, "Lightweight decoder D（cross-attention）", RED,
    ["8 層，144M 參數；P = D(q, F)", "query token = Fourier feature (u, v) + discrete timestep embeddings + local 9×9 RGB patch", "simple learned projection → 3D point position P"]);
}

// ───────────── 6 Query（公式卡＋左參數・右三個性質） ─────────────
{
  const s = slide(6); head(s, 6, "Query", "五元組（5-tuple）與三個性質");
  rect(s, { x: M, y: 1.62, w: CW, h: 0.8, fill: { color: WHITE }, line: { color: RULE, width: 0.75 } });
  s.addText([{ text: "q = (u, v, t_src, t_tgt, t_cam)", options: { color: INK } }, { text: "  →  ", options: { color: SUB } }, { text: "P = D(q, F)", options: { color: BLUE, bold: true } }],
    { x: M, y: 1.62, w: CW, h: 0.8, fontFace: MONO, fontSize: 28, align: "center", valign: "middle", margin: 0 });
  // 左：五個參數
  const LW = 5.3;
  T(s, "Query 的五個參數", { x: M, y: 2.62, w: LW, h: 0.32, fontSize: 17, bold: true });
  hline(s, M, 3.0, LW, INK, 1);
  const params = [["(u, v) ∈ [0, 1]²", INK, "normalized 2D coordinates"], ["t_src", INK, "source frame（來源幀）"], ["t_tgt", RED, "target timestep（目標時間）"], ["t_cam", BLUE, "reference camera coordinate system（參考相機座標系）"]];
  let y = 3.08;
  params.forEach(([k, col, d], i) => {
    const h = i === 3 ? 0.62 : 0.36;
    T(s, k, { x: M, y, w: 2.2, h: 0.36, fontFace: MONO, fontSize: 15, color: col, bold: true, valign: "middle" });
    T(s, d, { x: M + 2.3, y, w: LW - 2.3, h, fontSize: 15, valign: "middle" });
    y += h + 0.08;
    hline(s, M, y - 0.04, LW);
  });
  T(s, "(u, v, t_src) = source parameters；(t_tgt, t_cam) = target parameters", { x: M, y: y + 0.08, w: LW, h: 0.55, fontSize: 14, color: SUB });
  // 右：Three desirable properties
  const X = M + LW + 0.55, RW = W - M - X;
  T(s, "Three desirable properties", { x: X, y: 2.62, w: RW, h: 0.32, fontSize: 17, bold: true });
  hline(s, X, 3.0, RW, INK, 1);
  list(s, [
    "01　Disentanglement of space and time（時空解耦）",
    ["the indices need not coincide", 1],
    "02　Independent decoding（獨立解碼）",
    ["queries do not interact → efficient training（2048 queries）& inference", 1],
    ["flexible decoding：sparse and dense", 1],
    ["self-attention between queries → major performance drops", 1],
    "03　Unified interface（統一介面）",
    ["a suite of downstream applications（Table 1）", 1],
  ], { x: X, y: 3.12, w: RW, h: 2.9, fontSize: 15 });
  rect(s, { x: M, y: 6.12, w: CW, h: 0.46, fill: { color: CARD } });
  T(s, "Training（§2.3）：48-frame clips · 256×256 · 2048 queries / clip · 500k steps · 64 TPU chips · just over 2 days", { x: M + 0.25, y: 6.12, w: CW - 0.5, h: 0.46, fontSize: 15, valign: "middle" });
}

// ───────────── 7 Unified decoding（Table 1 原表・右側五個任務） ─────────────
{
  const s = slide(7); head(s, 7, "Method", "Unified decoding（Table 1）");
  const fw = 5.9;
  const fb = figure(s, "table1_crop.png", M, 1.75, fw, 3.2, 0.15);
  T(s, "論文原表：Table 1", { x: M, y: fb + 0.05, w: fw, h: 0.28, fontSize: 14, color: SUB });
  rect(s, { x: M, y: fb + 0.6, w: 0.07, h: 0.68, fill: { color: BLUE } });
  T(s, "→ 沒有獨立的 camera head（single interface）", { x: M + 0.25, y: fb + 0.6, w: fw - 0.25, h: 0.68, fontSize: 18, bold: true, color: BLUE, valign: "middle" });
  const X = M + fw + 0.45, RW = W - M - X;
  const items = [
    ["Point Track", "u, v、t_src Fixed；t_tgt = t_cam = 1…T", 1],
    ["Point Cloud", "all pixels in a shared reference frame → 不需要 explicit, potentially noisy camera estimates 做座標轉換", 2],
    ["Depth Map", "t_src = t_tgt = t_cam = i，keep Z", 1],
    ["Extrinsics", "(u, v, i, i, i) 與 (u, v, i, i, j) → same 3D points in different reference frames → Umeyama（3×3 SVD）求 rigid transformation", 3],
    ["Intrinsics", "pinhole camera model，f_x = p_z(u − 0.5) / p_x，取 median", 1],
  ];
  let y = 1.75;
  items.forEach(([k, v, n], i) => {
    if (i) hline(s, X, y - 0.08, RW);
    T(s, k, { x: X, y, w: RW, h: 0.28, fontSize: 14, bold: true, color: RED });
    T(s, v, { x: X, y: y + 0.3, w: RW, h: 0.27 * n, fontSize: 15 });
    y += 0.3 + 0.27 * n + 0.2;
  });
}

// ───────────── 8 Efficient Dense Tracking（左文・右 Figure 4） ─────────────
{
  const s = slide(8); head(s, 8, "Method", "Efficient Dense Tracking of All Pixels");
  const LW = 4.75;
  list(s, [
    "Efficient dense dynamic correspondence：所有像素，static and dynamic",
    "Naive approach：O(T²HW) queries，the majority are not required",
    "Algorithm 1：occupancy grid G",
    ["only initiates new tracks from unvisited pixels", 1],
    ["each full-video track marks the pixels it visibly passes through as visited", 1],
    ["adaptive speedup 5–15×", 1],
    "Figure 4：",
    ["MegaSaM、π³：pure reconstruction → swan repeated、flower fails", 1],
    ["SpatialTrackerV2：tracks from one frame → gaps", 1],
    ["D4RT：full 4D representation, all pixels", 1],
  ], { x: M, y: 1.75, w: LW, h: 4.85, fontSize: 15 });
  const fx = M + LW + 0.35, fw = W - M - fx;
  const fb = figure(s, "fig4_nocap.png", fx, 2.15, fw, 4.0, 0.15);
  T(s, "Figure 4", { x: fx, y: fb + 0.06, w: 3, h: 0.28, fontSize: 14, color: SUB });
}

// ───────────── 9 速度（Figure 3＋數字） ─────────────
{
  const s = slide(9); head(s, 9, "Experiments", "速度");
  const fw = 6.3;
  const fb = figure(s, "fig3_nocap.png", M, 1.75, fw, 3.0, 0.15);
  T(s, "Figure 3：Pose accuracy vs. speed", { x: M, y: fb + 0.05, w: fw, h: 0.28, fontSize: 14, color: SUB });
  const X = M + fw + 0.45, RW = W - M - X;
  T(s, "200+ FPS", { x: X, y: 1.65, w: RW, h: 0.95, fontSize: 60, bold: true, color: RED, valign: "middle" });
  T(s, "Figure 3：pose estimation（A100），accuracy 也最高", { x: X, y: 2.65, w: RW, h: 0.6, fontSize: 16, bold: true });
  hline(s, X, 3.38, RW);
  dash(s, ["lightweight decoder + trivial parallelism → inference scales linearly with the number of points",
    "Table 3（24 FPS）：D4RT 1,570，STv2 84，DELTA 5"], { x: X, y: 3.52, w: RW, h: 1.4, fontSize: 15 });
  hline(s, M, 5.08, CW);
  const cw = CW / 4;
  [["9×", "faster than VGGT", INK], ["100×", "faster than MegaSaM", INK], ["550", "3D tracks @ 60 FPS\nSTv2 29 · DELTA 0（Table 3）", BLUE], ["18–300×", "faster than others\n（Table 3）", INK]].forEach(([n, l, col], i) => {
    const x = M + i * cw;
    T(s, n, { x, y: 5.2, w: cw, h: 0.7, fontSize: 40, bold: true, color: col, align: "center", valign: "middle" });
    T(s, l, { x: x + 0.05, y: 5.92, w: cw - 0.1, h: 0.56, fontSize: 14, color: SUB, align: "center" });
  });
}

// ───────────── 10 準確度（Table 4＋贏與沒贏） ─────────────
{
  const s = slide(10); head(s, 10, "Experiments", "準確度");
  const fw = 8.7;
  figure(s, "table4.png", M, 1.7, fw, 3.0, 0.12);
  const X = M + fw + 0.35, RW = W - M - X;
  T(s, "Table 4", { x: X, y: 1.75, w: RW, h: 0.3, fontSize: 16, bold: true });
  T(s, "TAPVid-3D 3D 追蹤", { x: X, y: 2.08, w: RW, h: 0.3, fontSize: 15 });
  hline(s, X, 2.5, RW);
  T(s, "✗ 上半：沒給真實內參\n✓ 下半：w/ GT intrinsics\n↑ 越高越好，↓ 越低越好", { x: X, y: 2.62, w: RW, h: 1.0, fontSize: 14, color: SUB, lineSpacingMultiple: 1.3 });
  const cw = (CW - 0.5) / 2;
  const col = (x, lab, c, pts) => {
    T(s, lab, { x, y: 4.9, w: cw, h: 0.3, fontSize: 16, bold: true, color: c });
    hline(s, x, 5.26, cw, c === RED ? RED : INK, 1);
    dash(s, pts, { x, y: 5.38, w: cw, h: 1.2, fontSize: 15 });
  };
  col(M, "比較好的地方", RED, ["3D 追蹤（Table 4，有真實內參，APD3D↑）：D4RT 0.410 / 0.408 / 0.498，STv2 0.275 / 0.404 / 0.270", "點雲（Table 5，Sintel L1↓）：0.768，π³ 1.139", "相機（Table 6，Re10K AUC↑）：83.5，π³ 78.7"]);
  col(M + cw + 0.5, "沒贏的地方", INK, ["ADT、沒給真實內參：STv2 AJ 0.260 > D4RT 0.240", "Bonn 深度（AbsRel↓）：π³ 0.033 < D4RT 0.036", "ScanNet 旋轉誤差（RPE-R↓）：π³ 0.291 < D4RT 0.302"]);
}

// ───────────── 11 Limitations & Outlook（雙卡） ─────────────
{
  const s = slide(11); head(s, 11, "Limitations & Outlook", "限制與展望");
  const cy = 1.7, ch = 4.55, gap = 0.35, lw = 6.6, rw = CW - lw - gap;
  const card = (x, w, fill, line, ttl, col, note, pts) => {
    rect(s, { x, y: cy, w, h: ch, fill: { color: fill }, line: line || { type: "none" } });
    T(s, ttl, { x: x + 0.35, y: cy + 0.25, w: w - 0.7, h: 0.4, fontSize: 20, bold: true, color: col });
    T(s, note, { x: x + 0.35, y: cy + 0.7, w: w - 0.7, h: 0.3, fontSize: 14, color: SUB });
    dash(s, pts, { x: x + 0.35, y: cy + 1.15, w: w - 0.7, h: ch - 1.3, fontSize: 15 });
  };
  card(M, lw, CARD, null, "限制（Limitations）", INK, "論文正文沒有獨立的 limitation 章節，以下是我們整理的", [
    "不是每一項都第一（ADT、Bonn、ScanNet RPE-R）",
    "重建（reconstruction）不是生成（generation）：沒拍到的地方給不出來（我們的推論）",
    "沒有官方 code / model；訓練用了內部資料（internal datasets）",
    "只訓練 48 幀（frames）、256×256；長影片、高解析度（resolution）沒分析",
    "極度劇烈的非剛性形變（non-rigid deformation）、長期遮擋（long-term occlusion）還有進步空間（知乎文章作者的看法）",
  ]);
  card(M + lw + gap, rw, WHITE, { color: RULE, width: 0.75 }, "展望（Outlook）", RED, "知乎文章作者的看法", [
    "很有效率 → 貼近實際落地：即時（real-time）機器人感知、手機 AR",
    "跨模態（cross-modal）：用語言查詢，例如「那個紅色盒子在第 3 秒的位置」",
    "大量多任務影片資料 → 學到通用的 4D 場景先驗（4D scene priors）",
    "下一步：結合語意理解（semantics）、物體實例分割（instance segmentation）",
  ]);
  T(s, "知乎專欄文章：zhuanlan.zhihu.com/p/1982152380603712066", { x: W - M - 7, y: 6.38, w: 7, h: 0.28, fontSize: 14, color: SUB, align: "right" });
}

// ───────────── 12 Summary（深色） ─────────────
{
  const s = slide(12, true);
  const X = 0.8, TW = W - 1.6;
  T(s, "SUMMARY · 整理自論文 Conclusion", { x: X, y: 0.7, w: TW, h: 0.3, fontSize: 14, bold: true, color: RED, charSpacing: 2 });
  s.addText([
    "Paradigm shift：fragmented, frame-level decoding → efficient, on-demand querying",
    "A simple yet highly scalable feedforward network：dynamic 4D scenes with temporal correspondence",
    "Efficient, query-based decoder：independent prediction of any point’s 3D position in space and time",
    "Avoids the bottlenecks of dense per-frame decoders → inference scales linearly with the number of points",
    "State of the art：depth、point cloud、3D point tracking（但不是每一格都贏）",
  ].map(t => ({ text: t, options: { bullet: { code: "2014", indent: 20 }, breakLine: true, paraSpaceAfter: 9 } })),
    { x: X, y: 1.2, w: TW, h: 3.0, fontFace: FONT, fontSize: 18, color: ON_DARK, margin: 0, valign: "top" });
  rect(s, { x: X, y: 4.2, w: 0.8, h: 0.05, fill: { color: RED } });
  T(s, "“A unified framework for the next generation of 4D perception”", { x: X, y: 4.4, w: TW, h: 0.6, fontSize: 28, bold: true, color: WHITE });
  T(s, "感謝聆聽", { x: X, y: 5.35, w: TW, h: 0.45, fontSize: 22, color: WHITE });
  T(s, "Zhang et al., CVPR 2026 Best Paper · arXiv:2512.08924 · d4rt-paper.github.io", { x: X, y: 6.5, w: TW, h: 0.3, fontSize: 14, color: ON_DARK2 });
}

// 存檔後把英文字型（a:latin）從微軟正黑體改成 Arial，中文（a:ea）維持微軟正黑體
async function fixFonts(buf) {
  const zip = await JSZip.loadAsync(buf);
  for (const name of Object.keys(zip.files).filter(n => /^ppt\/slides\/slide\d+\.xml$/.test(n))) {
    const xml = await zip.file(name).async("string");
    zip.file(name, xml.replace(/<a:latin typeface="Microsoft JhengHei"/g, `<a:latin typeface="${LATIN}"`));
  }
  return zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
}
pres.write({ outputType: "nodebuffer" }).then(fixFonts).then(b => { fs.writeFileSync(OUT, b); console.log("wrote", OUT); });
