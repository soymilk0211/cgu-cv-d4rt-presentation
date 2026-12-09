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

const SIZES = { "fig1_nocap.png": [614, 512], "fig2_nocap.png": [1257, 307], "fig4_nocap.png": [1239, 534] };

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
  s.addImage({ path: path.join(FIG, f), x: x + (w - fw) / 2, y: y + pad, w: fw, h: fh });
  return y + bh;
}

// ───────────── 1 封面（深色） ─────────────
{
  const s = slide(1, true);
  const X = 0.8, TW = 8.9;
  T(s, "CVPR 2026 BEST PAPER · 長庚大學電腦視覺", { x: X, y: 0.75, w: TW, h: 0.3, fontSize: 14, bold: true, color: RED, charSpacing: 2 });
  T(s, "Efficiently Reconstructing Dynamic Scenes", { x: X, y: 1.25, w: TW, h: 0.45, fontSize: 24, color: ON_DARK });
  T(s, "One D4RT at a Time", { x: X, y: 1.72, w: TW, h: 0.95, fontSize: 54, bold: true, color: WHITE });
  T(s, "高效動態 4D 場景重建與追蹤", { x: X, y: 2.78, w: TW, h: 0.42, fontSize: 22, color: ON_DARK });
  T(s, "Dynamic 4D Reconstruction & Tracking", { x: X, y: 3.2, w: TW, h: 0.3, fontSize: 16, color: ON_DARK2 });
  rect(s, { x: X, y: 3.68, w: 0.8, h: 0.05, fill: { color: RED } });
  T(s, "Chuhan Zhang, Guillaume Le Moing, Skanda Koppula, Ignacio Rocco, Liliane Momeni, Junyu Xie, Shuyang Sun, Rahul Sukthankar, Joëlle K. Barral, Raia Hadsell, Zoubin Ghahramani, Andrew Zisserman, Junlin Zhang, Mehdi S. M. Sajjadi",
    { x: X, y: 3.92, w: TW, h: 0.75, fontSize: 14, color: ON_DARK2 });
  T(s, "Google DeepMind · University College London · University of Oxford", { x: X, y: 4.74, w: TW, h: 0.28, fontSize: 14, color: ON_DARK2 });
  T(s, "IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR) 2026", { x: X, y: 5.05, w: TW, h: 0.28, fontSize: 14, color: ON_DARK2 });
  T(s, "Denver, Colorado, United States · June 3–7, 2026", { x: X, y: 5.36, w: TW, h: 0.28, fontSize: 14, color: ON_DARK2 });
  T(s, "CVF Open Access pp. 7382–7392 · arXiv:2512.08924", { x: X, y: 5.67, w: TW, h: 0.28, fontSize: 14, color: ON_DARK2 });
  T(s, "第 17 組　廖晢勛 B1229009、林威宇 B1229010　｜　指導教授：陳仁暉 老師", { x: X, y: 6.3, w: TW, h: 0.35, fontSize: 15, color: ON_DARK });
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

// ───────────── 2 問題定義（左圖 58%・右文 42%） ─────────────
{
  const s = slide(2); head(s, 2, "問題定義", "單一影片推論完整 4D 場景");
  const fb = figure(s, "fig1_nocap.png", M, 1.75, 6.9, 4.6, 0.2);
  T(s, "Figure 1", { x: M, y: fb + 0.06, w: 3, h: 0.28, fontSize: 14, color: SUB });
  const X = 7.95, RW = W - M - X;
  T(s, "一次射一支飛鏢，\n按需解出三維幾何與運動。", { x: X, y: 1.8, w: RW, h: 1.0, fontSize: 22, bold: true });
  const items = [["單一輸入", "一般單目動態影片"], ["同步推論", "深度、時空對應、相機參數"], ["統一介面", "點雲、軌跡、位姿一次輸出"], ["核心應用", "即時機器人感知、擴增實境"]];
  items.forEach(([k, v], i) => {
    const y = 3.0 + i * 0.86;
    hline(s, X, y, RW);
    T(s, k, { x: X, y: y + 0.12, w: RW, h: 0.28, fontSize: 15, bold: true, color: RED });
    T(s, v, { x: X, y: y + 0.42, w: RW, h: 0.38, fontSize: 19 });
  });
}

// ───────────── 3 研究動機（全寬比較表） ─────────────
{
  const s = slide(3); head(s, 3, "研究動機", "現有方法為何卡在動態場景？");
  const hd = (t, o) => ({ text: t, options: Object.assign({ bold: true, color: SUB, fontSize: 15, fill: { color: BG }, border: [{ type: "none" }, { type: "none" }, { pt: 1.25, color: INK }, { type: "none" }] }, o) });
  const Y = "✓", N = "✕";
  const cell = (t, o) => ({ text: t, options: Object.assign({ border: [{ type: "none" }, { type: "none" }, { pt: 0.75, color: RULE }, { type: "none" }] }, o) });
  const mark = (v, o) => cell(v, Object.assign({ align: "center", bold: v === Y, color: v === Y ? INK : BAR2 }, o));
  const row = (name, a, b, c, d, note) => [cell(name, { bold: true }), mark(a), mark(b), mark(c), mark(d), cell(note, { color: SUB })];
  const dr = { fill: { color: PINK }, color: RED, bold: true };
  const rows = [
    [hd("代表方法"), hd("3D 重建", { align: "center" }), hd("動態對應", { align: "center" }), hd("稀疏解碼", { align: "center" }), hd("單一解碼器", { align: "center" }), hd("主要瓶頸")],
    row("MegaSaM", Y, N, N, N, "現成模型拼裝，測試時最佳化昂貴"),
    row("VGGT / π³", Y, N, N, N, "每項任務各一個解碼頭，無動態對應"),
    row("SpatialTrackerV2", Y, Y, Y, N, "多階段迭代修正，推論慢"),
    [cell("D4RT（本論文）", dr), mark(Y, dr), mark(Y, dr), mark(Y, dr), mark(Y, dr), cell("Table 2 六項能力全滿的統一前饋模型", dr)],
  ];
  s.addTable(rows, { x: M, y: 1.8, w: CW, colW: [2.4, 1.2, 1.2, 1.2, 1.35, 4.783], fontFace: FONT, fontSize: 17, color: INK, rowH: [0.6, 0.72, 0.72, 0.72, 0.72], valign: "middle", margin: [0.03, 0.14, 0.03, 0.14] });
  T(s, "整理自論文 Table 2", { x: M, y: 5.4, w: 5, h: 0.28, fontSize: 14, color: SUB });
  rect(s, { x: M, y: 5.88, w: 0.07, h: 0.52, fill: { color: RED } });
  s.addText([{ text: "關鍵缺口：", options: { bold: true, color: RED } }, { text: "純重建方法在動態物體會產生重影，追蹤方法又缺乏統一的單階段架構。" }],
    { x: M + 0.25, y: 5.88, w: CW - 0.25, h: 0.52, fontFace: FONT, fontSize: 20, color: INK, margin: 0, valign: "middle" });
}

// ───────────── 4 核心洞見（左右雙欄＋底部引言） ─────────────
{
  const s = slide(4); head(s, 4, "核心洞見", "從逐幀密集解碼轉向按需查詢");
  const cy = 1.85, ch = 3.5, cw = 5.4;
  const card = (x, fill, line, lab, labColor, ttl, pts) => {
    rect(s, { x, y: cy, w: cw, h: ch, fill: { color: fill }, line: line || { type: "none" } });
    T(s, lab, { x: x + 0.4, y: cy + 0.35, w: cw - 0.8, h: 0.3, fontSize: 14, bold: true, color: labColor, charSpacing: 1 });
    T(s, ttl, { x: x + 0.4, y: cy + 0.75, w: cw - 0.8, h: 0.55, fontSize: 24, bold: true });
    s.addText(pts.map(p => ({ text: p, options: { bullet: { code: "2014", indent: 22 }, breakLine: true, paraSpaceAfter: 8 } })),
      { x: x + 0.4, y: cy + 1.55, w: cw - 0.8, h: 1.7, fontFace: FONT, fontSize: 18, color: INK, margin: 0, valign: "top" });
  };
  card(M, CARD, null, "傳統典範 · Frame-Level Decoding", SUB, "試圖一次解出所有時空幾何", ["密集逐幀解碼", "多任務分支零散", "架構僵硬，難解動態"]);
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 6.27, y: cy + ch / 2 - 0.35, w: 0.8, h: 0.7, fill: { color: RED }, line: { type: "none" } });
  card(W - M - cw, WHITE, { color: RED, width: 1.25 }, "D4RT 典範 · On-Demand Querying", RED, "單次編碼，隨時查詢任意點", ["整段影片一次編碼", "獨立平行按需解碼", "單一介面統一全任務"]);
  T(s, "「預測此 2D 來源點，在目標時間點、從指定相機視角看過去的 3D 位置」", { x: M, y: 5.72, w: CW, h: 0.5, fontSize: 20, bold: true, color: BLUE, align: "center" });
  T(s, "Figure 2 對 query 的描述", { x: M, y: 6.25, w: CW, h: 0.28, fontSize: 14, color: SUB, align: "center" });
}

// ───────────── 5 方法架構（上大圖・下雙規格卡） ─────────────
{
  const s = slide(5); head(s, 5, "方法架構", "重型單次編碼搭配輕量獨立解碼");
  const fb = figure(s, "fig2_nocap.png", M, 1.7, CW, 3.2, 0.15);
  T(s, "Figure 2", { x: W - M - 3, y: fb + 0.05, w: 3, h: 0.28, fontSize: 14, color: SUB, align: "right" });
  const cy = 5.3, ch = 1.3, cw = (CW - 0.33) / 2;
  const card = (x, ttl, color, body) => {
    rect(s, { x, y: cy, w: cw, h: ch, fill: { color: CARD } });
    T(s, ttl, { x: x + 0.3, y: cy + 0.16, w: cw - 0.6, h: 0.35, fontSize: 16, bold: true, color });
    T(s, body, { x: x + 0.3, y: cy + 0.58, w: cw - 0.6, h: 0.65, fontSize: 15, color: SUB });
  };
  card(M, "全域編碼器 E（ViT-g · 40 層 · 1B 參數）", INK, "2×16×16 時空 patch，局部／全域 self-attention 交錯；F = E(V) 整段影片只算一次。");
  card(M + cw + 0.33, "輕量解碼器 D（Cross-Attn · 8 層 · 144M 參數）", RED, "座標 Fourier 特徵＋時間嵌入＋9×9 RGB patch，直接輸出 3D 位置 P。");
}

// ───────────── 6 查詢機制（大公式卡＋三欄性質卡） ─────────────
{
  const s = slide(6); head(s, 6, "查詢機制", "五元組查詢解耦時間與空間");
  rect(s, { x: M, y: 1.75, w: CW, h: 1.55, fill: { color: WHITE }, line: { color: RULE, width: 0.75 } });
  s.addText([{ text: "q = (u, v, t_src, t_tgt, t_cam)", options: { color: INK } }, { text: "  →  ", options: { color: SUB } }, { text: "P = D(q, F)", options: { color: BLUE, bold: true } }],
    { x: M, y: 1.9, w: CW, h: 0.7, fontFace: MONO, fontSize: 28, align: "center", valign: "middle", margin: 0 });
  T(s, "(u, v) 歸一化 2D 座標 · t_src 來源幀 · t_tgt 目標時間 · t_cam 參考相機座標系", { x: M, y: 2.72, w: CW, h: 0.4, fontSize: 16, color: SUB, align: "center" });
  const cy = 3.6, ch = 2.2, gap = 0.3, cw = (CW - 2 * gap) / 3;
  [["01", "時空完全解耦", "各時間維度的索引無須綁定。"], ["02", "獨立平行解碼", "查詢之間無互動，每段影片訓練只解 2048 點。"], ["03", "單一統一介面", "一套架構直接涵蓋所有任務。"]].forEach(([k, t, d], i) => {
    const x = M + i * (cw + gap);
    rect(s, { x, y: cy, w: cw, h: ch, fill: { color: CARD } });
    T(s, k, { x: x + 0.35, y: cy + 0.25, w: cw - 0.7, h: 0.5, fontSize: 28, bold: true, color: RED, fontFace: LATIN });
    T(s, t, { x: x + 0.35, y: cy + 0.85, w: cw - 0.7, h: 0.42, fontSize: 20, bold: true });
    T(s, d, { x: x + 0.35, y: cy + 1.35, w: cw - 0.7, h: 0.75, fontSize: 16, color: SUB });
  });
  T(s, "訓練規模：48 幀片段 · 256×256 解析度 · 500k 步 · 64 顆 TPU 訓練兩天多", { x: M, y: 6.0, w: CW, h: 0.28, fontSize: 14, color: SUB });
}

// ───────────── 7 統一解碼（五任務查詢矩陣） ─────────────
{
  const s = slide(7); head(s, 7, "統一解碼", "調整查詢組合即解鎖五大任務");
  const bd = c => [{ type: "none" }, { type: "none" }, { pt: c === INK ? 1.25 : 0.75, color: c }, { type: "none" }];
  const hd = (t, color) => ({ text: t, options: { bold: true, color: color || SUB, fontSize: 15, border: bd(INK) } });
  const c = (t, o) => ({ text: t, options: Object.assign({ border: bd(RULE) }, o) });
  const mono = (t, color) => c(t, { fontFace: MONO, color: color || INK });
  const rows = [
    [hd("下游任務"), hd("(u, v)"), hd("t_src"), hd("t_tgt", RED), hd("t_cam", BLUE), hd("核心幾何推導")],
    [c("3D 點追蹤", { bold: true }), c("固定點"), c("固定幀"), mono("1 … T", RED), mono("= t_tgt", BLUE), c("直接輸出跨時間 3D 軌跡", { color: SUB })],
    [c("全局點雲", { bold: true }), c("全像素"), mono("1 … T"), mono("= t_src", RED), c("固定參考幀", { color: BLUE }), c("免去用含噪相機位姿做座標轉換", { color: SUB })],
    [c("深度圖", { bold: true }), c("全像素"), mono("i"), mono("i", RED), mono("i", BLUE), c("保留輸出座標的 Z 分量", { color: SUB })],
    [c("相機外參", { bold: true }), c("稀疏網格"), mono("i"), mono("i", RED), mono("i 與 j", BLUE), c("Umeyama（3×3 SVD）求剛體變換", { color: SUB })],
    [c("相機內參", { bold: true }), c("稀疏網格"), mono("i"), mono("i", RED), mono("i", BLUE), c("針孔模型反推焦距，取中位數", { color: SUB })],
  ];
  s.addTable(rows, { x: M, y: 1.75, w: CW, colW: [1.85, 1.45, 1.1, 1.4, 1.6, 4.733], fontFace: FONT, fontSize: 17, color: INK, rowH: [0.55, 0.62, 0.62, 0.62, 0.62, 0.62], valign: "middle", margin: [0.03, 0.14, 0.03, 0.14] });
  T(s, "整理自論文 Table 1", { x: M, y: 5.5, w: 5, h: 0.28, fontSize: 14, color: SUB });
  rect(s, { x: M, y: 5.95, w: 0.07, h: 0.5, fill: { color: BLUE } });
  T(s, "設計亮點：完全不需獨立的 Camera Head，由純粹幾何關係直接反推內外參。", { x: M + 0.25, y: 5.95, w: CW - 0.25, h: 0.5, fontSize: 20, bold: true, color: BLUE, valign: "middle" });
}

// ───────────── 8 全像素密集追蹤（左文 35%・右圖 65%） ─────────────
{
  const s = slide(8); head(s, 8, "全像素密集追蹤", "佔用網格加速 5–15 倍且無空洞");
  const LW = 4.0;
  [["STEP 01 · 消除冗餘", "避開暴力 O(T²HW) 的全點對查詢。"], ["STEP 02 · 佔用網格 G", "只從未造訪像素發起新軌跡，沿途標記已造訪。"], ["STEP 03 · 視覺完勝", "克服天鵝重影、花朵崩壞與遮擋缺口。"]].forEach(([k, v], i) => {
    const y = 1.85 + i * 1.55;
    if (i) hline(s, M, y - 0.12, LW);
    T(s, k, { x: M, y, w: LW, h: 0.3, fontSize: 14, bold: true, color: RED, charSpacing: 1 });
    T(s, v, { x: M, y: y + 0.38, w: LW, h: 0.95, fontSize: 18 });
  });
  const fx = M + LW + 0.4, fw = W - M - fx;
  const fb = figure(s, "fig4_nocap.png", fx, 2.0, fw, 4.3, 0.15);
  T(s, "Figure 4", { x: fx, y: fb + 0.06, w: 3, h: 0.28, fontSize: 14, color: SUB });
}

// ───────────── 9 速度（KPI） ─────────────
{
  const s = slide(9); head(s, 9, "實驗結果：速度", "A100 突破 200 FPS，最高快上兩個量級");
  T(s, "200+ FPS", { x: M, y: 1.6, w: CW, h: 1.45, fontSize: 96, bold: true, color: RED, align: "center", valign: "middle" });
  T(s, "單張 A100 相機姿態估計速度，精度同時位居第一", { x: M, y: 3.1, w: CW, h: 0.45, fontSize: 20, align: "center" });
  hline(s, 2.4, 3.85, W - 4.8);
  const cw = CW / 4;
  [["100×", "快於 MegaSaM", INK], ["9×", "快於 VGGT", INK], ["550 條", "60 FPS 下的 3D 軌跡\nSTv2 僅 29", BLUE], ["5 秒", "單顆 TPU 處理 1 分鐘影片", INK]].forEach(([n, l, col], i) => {
    const x = M + i * cw;
    T(s, n, { x, y: 4.15, w: cw, h: 0.8, fontSize: 44, bold: true, color: col, align: "center", valign: "middle" });
    T(s, l, { x: x + 0.05, y: 5.0, w: cw - 0.1, h: 0.6, fontSize: 15, color: SUB, align: "center" });
  });
  T(s, "出處：Figure 3、Table 3；「5 秒」出自 DeepMind 部落格", { x: M, y: 6.1, w: CW, h: 0.28, fontSize: 14, color: SUB, align: "center" });
}

// ───────────── 10 準確度（橫向長條） ─────────────
{
  const s = slide(10); head(s, 10, "實驗結果：準確度", "多項基準刷新紀錄，並客觀檢視弱項");
  // 圖例
  const lg = (x, col, t) => { rect(s, { x, y: 1.72, w: 0.2, h: 0.2, fill: { color: col } }); T(s, t, { x: x + 0.3, y: 1.66, w: 2.6, h: 0.3, fontSize: 14, color: SUB }); };
  lg(8.1, RED, "D4RT"); rect(s, { x: 9.3, y: 1.72, w: 0.2, h: 0.2, fill: { color: BAR2 } }); T(s, "該項最強對照方法", { x: 9.6, y: 1.66, w: 3.1, h: 0.3, fontSize: 14, color: SUB });
  const X0 = 3.75, BW = 6.9, bh = 0.3;
  const groups = [
    ["TAPVid-3D PStudio 追蹤 · APD3D ↑ · Table 4（GT 內參）", 0.6, [["D4RT", 0.498, "0.498"], ["CoTracker3 + VGGT", 0.318, "0.318"]], null],
    ["TAPVid-3D DriveTrack 追蹤 · APD3D ↑ · Table 4（GT 內參）", 0.6, [["D4RT", 0.410, "0.410"], ["CoTracker3 + VGGT", 0.342, "0.342"]], null],
    ["Re10K 相機姿態 · AUC ↑ · Table 6", 100, [["D4RT", 83.5, "83.5"], ["π³", 78.7, "78.7"]], "另：Sintel 點雲 L1 ↓ 0.768 vs π³ 1.139（Table 5）"],
  ];
  groups.forEach(([lab, max, bars, side], g) => {
    const y = 2.1 + g * 1.3;
    T(s, lab, { x: M, y, w: 7.5, h: 0.32, fontSize: 17, bold: true });
    if (side) T(s, side, { x: 7.4, y: y + 0.02, w: W - M - 7.4, h: 0.3, fontSize: 14, color: SUB, align: "right" });
    s.addShape(pres.shapes.LINE, { x: X0, y: y + 0.42, w: 0, h: 2 * bh + 0.12, line: { color: SUB, width: 1 } });
    bars.forEach(([name, v, txt], k) => {
      const by = y + 0.45 + k * (bh + 0.06), bw = BW * v / max, d4 = k === 0;
      T(s, name, { x: M, y: by - 0.02, w: X0 - M - 0.2, h: bh + 0.04, fontSize: 16, color: d4 ? INK : SUB, bold: d4, valign: "middle" });
      rect(s, { x: X0, y: by, w: bw, h: bh, fill: { color: d4 ? RED : BAR2 } });
      T(s, txt, { x: X0 + bw + 0.12, y: by - 0.04, w: 1.2, h: bh + 0.08, fontSize: d4 ? 18 : 16, bold: d4, color: d4 ? INK : SUB, valign: "middle", fontFace: LATIN });
    });
  });
  hline(s, M, 6.05, CW);
  T(s, "未領先細項：ADT 無內參 AJ 0.240 vs STv2 0.260 · Bonn 深度 AbsRel 0.036 vs π³ 0.033 · ScanNet 旋轉誤差 0.302 vs π³ 0.291",
    { x: M, y: 6.13, w: CW, h: 0.55, fontSize: 15, color: SUB });
}

// ───────────── 11 限制與展望（2×2） ─────────────
{
  const s = slide(11); head(s, 11, "限制與展望", "現有技術邊界與下世代 4D 應用");
  const gap = 0.4, cw = (CW - gap) / 2, ch = 2.1;
  const cards = [
    ["限制 01", SUB, "訓練限短片段", "訓練只用 48 幀、256×256；只能重建看得到的區域，不是生成模型。", true],
    ["限制 02", SUB, "模型尚未公開", "專案頁未提供程式碼與權重，訓練含內部資料集；極端形變與長期遮擋待突破。", true],
    ["展望 01", RED, "貼近即時落地", "高效率架構支援即時機器人空間感知與手機 AR。", false],
    ["展望 02", BLUE, "跨模態語意演進", "未來可結合語意分割與自然語言點查詢。", false],
  ];
  cards.forEach(([k, col, t, d, lim], i) => {
    const x = M + (i % 2) * (cw + gap), y = 1.8 + Math.floor(i / 2) * (ch + 0.3);
    rect(s, { x, y, w: cw, h: ch, fill: { color: lim ? CARD : WHITE }, line: lim ? { type: "none" } : { color: RULE, width: 0.75 } });
    T(s, k, { x: x + 0.35, y: y + 0.28, w: cw - 0.7, h: 0.3, fontSize: 14, bold: true, color: col, charSpacing: 1 });
    T(s, t, { x: x + 0.35, y: y + 0.62, w: cw - 0.7, h: 0.45, fontSize: 22, bold: true });
    T(s, d, { x: x + 0.35, y: y + 1.17, w: cw - 0.7, h: 0.8, fontSize: 16, color: SUB });
  });
}

// ───────────── 12 總結與提問（深色） ─────────────
{
  const s = slide(12, true);
  T(s, "總結", { x: M, y: 1.5, w: CW, h: 0.35, fontSize: 16, bold: true, color: RED, align: "center", charSpacing: 4 });
  T(s, "以單一按需查詢介面，\n開啟下世代 4D 感知架構", { x: 1.2, y: 2.0, w: W - 2.4, h: 1.3, fontSize: 38, bold: true, color: WHITE, align: "center", valign: "middle" });
  T(s, "單次全域編碼 · 線性擴展解碼 · 速度精度雙領先", { x: M, y: 3.45, w: CW, h: 0.45, fontSize: 20, color: ON_DARK, align: "center" });
  rect(s, { x: W / 2 - 0.4, y: 4.2, w: 0.8, h: 0.05, fill: { color: RED } });
  T(s, "感謝聆聽 · 歡迎提問", { x: M, y: 4.5, w: CW, h: 0.5, fontSize: 24, color: WHITE, align: "center" });
  T(s, "Zhang et al., CVPR 2026 Best Paper · arXiv:2512.08924 · d4rt-paper.github.io", { x: M, y: 6.4, w: CW, h: 0.3, fontSize: 14, color: ON_DARK2, align: "center" });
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
