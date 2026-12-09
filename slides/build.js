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
const FONT = "Microsoft JhengHei", LATIN = "Arial", MONO = "Consolas", MATH = "Times New Roman";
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
// 方塊條列（同一層）
function dash(s, items, o) {
  s.addText(items.map(t => ({ text: t, options: { bullet: { code: "25AA", indent: 20 }, breakLine: true, paraSpaceAfter: 6 } })),
    Object.assign({ fontFace: FONT, fontSize: 16, color: INK, margin: 0, valign: "top" }, o));
}

// 數學符號：字串照打；[文字, "i"] 斜體、[文字, "b"] 下標、[文字, "a"] 上標，可組合（如 "ib"）
function mrun(parts, base) {
  return parts.map(p => {
    const [t, k] = Array.isArray(p) ? p : [p, ""];
    const o = Object.assign({ fontFace: MATH }, base || {});
    if (k.includes("i")) o.italic = true;
    if (k.includes("b")) o.subscript = true;
    if (k.includes("a")) o.superscript = true;
    return { text: t, options: o };
  });
}
const tsub = (s) => [["t", "i"], [s, "b"]];

// ───────────── 1 封面（深色） ─────────────
{
  const s = slide(1, true);
  const X = 0.8, TW = 8.9;
  T(s, "CVPR 2026 BEST PAPER", { x: X, y: 0.95, w: TW, h: 0.3, fontSize: 14, bold: true, color: RED, charSpacing: 3 });
  T(s, "Efficiently Reconstructing Dynamic Scenes", { x: X, y: 1.45, w: TW, h: 0.45, fontSize: 24, color: ON_DARK });
  T(s, "One D4RT at a Time", { x: X, y: 1.92, w: TW, h: 0.95, fontSize: 54, bold: true, color: WHITE });
  T(s, "動態 4D 場景重建與追蹤 — 一次射一支飛鏢，一次查詢一個點", { x: X, y: 3.05, w: TW, h: 0.45, fontSize: 22, color: ON_DARK });
  rect(s, { x: X, y: 3.82, w: 0.8, h: 0.05, fill: { color: RED } });
  T(s, "Chuhan Zhang et al.｜Google DeepMind · UCL · Oxford", { x: X, y: 4.1, w: TW, h: 0.35, fontSize: 16, color: ON_DARK2 });
  T(s, "報告人：第 17 組　廖晢勛 B1229009、林威宇 B1229010", { x: X, y: 5.55, w: TW, h: 0.35, fontSize: 16, color: ON_DARK });
  T(s, "指導教授：陳仁暉 老師　｜　長庚大學 電腦視覺", { x: X, y: 5.95, w: TW, h: 0.35, fontSize: 16, color: ON_DARK });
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

// ───────────── 2 任務定義（左圖・右文） ─────────────
{
  const s = slide(2); head(s, 2, "背景", "任務定義：單一影片重建 4D 動態場景");
  const fb = figure(s, "fig1_nocap.png", M, 1.75, 5.6, 4.6, 0.2);
  T(s, "Figure 1", { x: M, y: fb + 0.06, w: 3, h: 0.28, fontSize: 14, color: SUB });
  const X = M + 5.6 + 0.5, RW = W - M - X;
  rect(s, { x: X, y: 1.8, w: 0.07, h: 0.95, fill: { color: RED } });
  T(s, "從影片重建動態場景的幾何與運動，\n至今仍是電腦視覺的一大難題。", { x: X + 0.28, y: 1.8, w: RW - 0.28, h: 0.95, fontSize: 22, bold: true, valign: "middle" });
  hline(s, X, 3.15, RW);
  T(s, "輸入", { x: X, y: 3.27, w: RW, h: 0.3, fontSize: 15, bold: true, color: RED });
  T(s, "單一動態影片", { x: X, y: 3.6, w: RW, h: 0.45, fontSize: 22 });
  hline(s, X, 4.3, RW);
  T(s, "單一介面同時輸出", { x: X, y: 4.42, w: RW, h: 0.3, fontSize: 15, bold: true, color: RED });
  [["深度", "時空對應"], ["3D 點雲與軌跡", "完整相機參數"]].forEach((row, r) => row.forEach((t, c) => {
    const x = X + c * (RW / 2), y = 4.8 + r * 0.6;
    rect(s, { x, y: y + 0.13, w: 0.1, h: 0.1, fill: { color: INK } });
    T(s, t, { x: x + 0.25, y, w: RW / 2 - 0.3, h: 0.38, fontSize: 21, valign: "middle" });
  }));
}

// ───────────── 3 研究動機（左三類痛點・右 Table 2） ─────────────
{
  const s = slide(3); head(s, 3, "背景", "研究動機：現有方法的瓶頸");
  const LW = 5.3;
  const rows = [
    ["MegaSaM", "拼接多個現成模型，測試時最佳化計算昂貴", INK],
    ["VGGT / π³", "每種輸出需專用解碼頭，無法建立動態對應", INK],
    ["SpatialTrackerV2", "非單一階段架構，依賴昂貴的迭代修正", INK],
    ["D4RT", "單一前饋模型，Table 2 六項能力全部具備", RED],
  ];
  rows.forEach(([k, v, col], i) => {
    const y = 1.85 + i * 1.12;
    hline(s, M, y, LW, i === 3 ? RED : RULE, i === 3 ? 1.25 : 0.75);
    T(s, k, { x: M, y: y + 0.14, w: LW, h: 0.4, fontSize: 20, bold: true, color: col });
    T(s, v, { x: M, y: y + 0.56, w: LW, h: 0.4, fontSize: 17, color: i === 3 ? INK : SUB });
  });
  const X = M + LW + 0.45, RW = W - M - X;
  const fb = figure(s, "table2.png", X, 1.95, RW, 4.2, 0.18);
  T(s, "Table 2", { x: X, y: fb + 0.06, w: 3, h: 0.28, fontSize: 14, color: SUB });
}

// ───────────── 4 核心概念（左右對比＋底部焦點框） ─────────────
{
  const s = slide(4); head(s, 4, "方法", "核心概念：從逐幀密集解碼轉向按需查詢");
  const cy = 1.75, ch = 3.25, cw = 5.6;
  const card = (x, fill, line, lab, labColor, ttl, pts) => {
    rect(s, { x, y: cy, w: cw, h: ch, fill: { color: fill }, line: line || { type: "none" } });
    T(s, lab, { x: x + 0.45, y: cy + 0.32, w: cw - 0.9, h: 0.3, fontSize: 15, bold: true, color: labColor, charSpacing: 1 });
    T(s, ttl, { x: x + 0.45, y: cy + 0.7, w: cw - 0.9, h: 0.55, fontSize: 28, bold: true });
    dash(s, pts, { x: x + 0.45, y: cy + 1.5, w: cw - 0.9, h: 1.6, fontSize: 19 });
  };
  card(M, CARD, null, "傳統做法", SUB, "逐幀密集解碼", ["一次解出所有時空的完整幾何", "每項任務各接一個解碼頭", "架構僵硬，難以處理動態"]);
  s.addShape(pres.shapes.RIGHT_ARROW, { x: W / 2 - 0.3, y: cy + ch / 2 - 0.3, w: 0.6, h: 0.6, fill: { color: RED }, line: { type: "none" } });
  card(W - M - cw, WHITE, { color: RED, width: 1.25 }, "D4RT", RED, "按需查詢", ["整段影片只編碼一次", "每個 Query 獨立平行解碼", "單一介面統一所有任務"]);
  rect(s, { x: M, y: 5.35, w: CW, h: 1.05, fill: { color: WHITE }, line: { color: RULE, width: 0.75 } });
  rect(s, { x: M, y: 5.35, w: 0.08, h: 1.05, fill: { color: BLUE } });
  T(s, "一個 Query", { x: M + 0.4, y: 5.47, w: 4, h: 0.3, fontSize: 15, bold: true, color: BLUE });
  T(s, "預測某個 2D 來源點，在指定目標時間、從指定相機視角看過去的 3D 位置", { x: M + 0.4, y: 5.8, w: CW - 0.7, h: 0.45, fontSize: 21, bold: true, valign: "middle" });
}

// ───────────── 5 方法架構（Figure 2＋雙規格卡） ─────────────
{
  const s = slide(5); head(s, 5, "方法", "方法架構：重型單次編碼＋輕量獨立解碼");
  const fb = figure(s, "fig2_nocap.png", M, 1.7, CW, 2.85, 0.15);
  T(s, "Figure 2", { x: W - M - 3, y: fb + 0.04, w: 3, h: 0.28, fontSize: 14, color: SUB, align: "right" });
  const cy = 4.95, ch = 1.72, cw = (CW - 0.33) / 2;
  const card = (x, ttl, sub, color, pts) => {
    rect(s, { x, y: cy, w: cw, h: ch, fill: { color: CARD } });
    s.addText([{ text: ttl, options: { bold: true, color } }, { text: "　" + sub, options: { color: SUB } }],
      { x: x + 0.3, y: cy + 0.16, w: cw - 0.6, h: 0.36, fontFace: FONT, fontSize: 16, margin: 0, valign: "middle" });
    dash(s, pts, { x: x + 0.3, y: cy + 0.64, w: cw - 0.6, h: ch - 0.7, fontSize: 15 });
  };
  card(M, "Encoder E", "40 層 ViT-g · 1B 參數", INK, ["2×16×16 時空 patch，交錯局部與全域注意力", "整段影片只算一次，得到全域場景表示 F"]);
  card(M + cw + 0.33, "Decoder D", "8 層 Cross-Attention · 144M 參數", RED, ["Query＝Fourier 座標＋時間嵌入＋9×9 RGB patch", "對 F 做 Cross-Attention，直接輸出 3D 座標 P"]);
}

// ───────────── 6 查詢機制（公式卡＋三大優勢） ─────────────
{
  const s = slide(6); head(s, 6, "方法", "查詢機制：五元組設計與三大優勢");
  rect(s, { x: M, y: 1.65, w: CW, h: 2.05, fill: { color: WHITE }, line: { color: RULE, width: 0.75 } });
  s.addText([].concat(
    mrun([["q", "i"], " = (", ["u", "i"], ", ", ["v", "i"], ", "]), mrun(tsub("src")), mrun([", "]), mrun(tsub("tgt"), { color: RED }), mrun([", "]), mrun(tsub("cam"), { color: BLUE }), mrun([")"]),
    mrun(["　→　"], { color: SUB }),
    mrun([["P", "i"], " = ", ["D", "i"], "(", ["q", "i"], ", ", ["F", "i"], ")"], { color: BLUE, bold: true })),
    { x: M, y: 1.75, w: CW, h: 0.85, fontSize: 34, color: INK, align: "center", valign: "middle", margin: 0 });
  const pw = (CW - 0.6) / 4;
  [[mrun(["(", ["u", "i"], ", ", ["v", "i"], ")"]), "來源幀上的 2D 座標"], [mrun(tsub("src")), "來源幀"], [mrun(tsub("tgt"), { color: RED }), "目標時間"], [mrun(tsub("cam"), { color: BLUE }), "參考相機座標系"]].forEach(([sym, d], i) => {
    const x = M + 0.3 + i * pw;
    s.addText(sym, { x, y: 2.75, w: pw, h: 0.4, fontSize: 22, color: INK, align: "center", valign: "middle", margin: 0 });
    T(s, d, { x, y: 3.17, w: pw, h: 0.32, fontSize: 16, color: SUB, align: "center" });
  });
  const cy = 3.95, ch = 1.95, gap = 0.3, cw = (CW - 2 * gap) / 3;
  [["01", "時空解耦", "三個時間索引不必相同，\n可自由組合"], ["02", "獨立解碼", "Query 間不互動，\n加 Self-Attention 反而掉點；\n稀疏、稠密皆可平行"], ["03", "統一介面", "同一個 Decoder\n涵蓋所有下游任務"]].forEach(([k, t, d], i) => {
    const x = M + i * (cw + gap);
    rect(s, { x, y: cy, w: cw, h: ch, fill: { color: CARD } });
    s.addText([{ text: k + "　", options: { color: RED, fontFace: LATIN } }, { text: t, options: { color: INK } }],
      { x: x + 0.32, y: cy + 0.22, w: cw - 0.64, h: 0.45, fontFace: FONT, fontSize: 22, bold: true, margin: 0, valign: "middle" });
    T(s, d, { x: x + 0.32, y: cy + 0.8, w: cw - 0.64, h: 1.05, fontSize: 16, color: SUB });
  });
  rect(s, { x: M, y: 6.1, w: CW, h: 0.46, fill: { color: CARD } });
  s.addText([{ text: "訓練", options: { bold: true, color: RED } }, { text: "　48 幀、256×256 片段 · 每段 2048 個 Query · 50 萬步 · 64 顆 TPU 約兩天", options: {} }],
    { x: M + 0.3, y: 6.1, w: CW - 0.6, h: 0.46, fontFace: FONT, fontSize: 16, color: INK, margin: 0, valign: "middle" });
}

// ───────────── 7 統一解碼（Table 1＋三個技術亮點） ─────────────
{
  const s = slide(7); head(s, 7, "方法", "統一解碼：改變查詢組合解鎖五大任務");
  const fw = 6.0;
  const fb = figure(s, "table1_crop.png", M, 1.75, fw, 3.2, 0.15);
  T(s, "Table 1", { x: M, y: fb + 0.05, w: fw, h: 0.28, fontSize: 14, color: SUB });
  rect(s, { x: M, y: fb + 0.65, w: 0.07, h: 0.85, fill: { color: BLUE } });
  T(s, "五種任務共用同一個 Decoder，\n只差在 Query 怎麼組合", { x: M + 0.28, y: fb + 0.65, w: fw - 0.28, h: 0.85, fontSize: 20, bold: true, color: BLUE, valign: "middle" });
  const X = M + fw + 0.5, RW = W - M - X;
  const items = [
    ["01", "點雲", [{ text: "所有點直接預測在同一參考座標系，\n不必用有誤差的相機估計轉換座標", options: {} }]],
    ["02", "相機外參", [{ text: "同一組點查詢兩個相機座標系，\n以 Umeyama 3×3 SVD 求剛體變換", options: {} }]],
    ["03", "相機內參", [{ text: "由針孔模型反推焦距、取中位數，\n無需獨立 Camera Head", options: { breakLine: true } }].concat(
      mrun([["f", "i"], ["x", "ib"], " = ", ["p", "i"], ["z", "ib"], " (", ["u", "i"], " − 0.5) / ", ["p", "i"], ["x", "ib"]], { color: INK, fontSize: 19 }))],
  ];
  items.forEach(([k, t, body], i) => {
    const y = 1.75 + i * 1.6;
    if (i) hline(s, X, y - 0.18, RW);
    s.addText([{ text: k + "　", options: { color: RED, fontFace: LATIN } }, { text: t, options: {} }], { x: X, y, w: RW, h: 0.4, fontFace: FONT, fontSize: 20, bold: true, color: INK, margin: 0, valign: "middle" });
    s.addText(body, { x: X, y: y + 0.48, w: RW, h: 1.0, fontFace: FONT, fontSize: 17, color: SUB, margin: 0, valign: "top", paraSpaceAfter: 4 });
  });
}

// ───────────── 8 全像素密集追蹤（左文・右 Figure 4） ─────────────
{
  const s = slide(8); head(s, 8, "方法", "全像素密集追蹤與視覺對比");
  const LW = 4.75;
  T(s, "問題", { x: M, y: 1.8, w: LW, h: 0.3, fontSize: 15, bold: true, color: RED });
  s.addText([{ text: "暴力查詢需 ", options: {} }].concat(mrun([["O", "i"], "(", ["T", "i"], ["2", "a"], ["HW", "i"], ")"]), [{ text: "，過於浪費", options: {} }]),
    { x: M, y: 2.12, w: LW, h: 0.4, fontFace: FONT, fontSize: 18, color: INK, margin: 0, valign: "top" });
  hline(s, M, 2.7, LW);
  T(s, "Algorithm 1", { x: M, y: 2.82, w: LW, h: 0.3, fontSize: 15, bold: true, color: RED });
  s.addText([{ text: "以 Occupancy Grid ", options: {} }].concat(mrun([["G", "i"]]), [{ text: " 標記已通過的像素，只從未造訪像素發起新軌跡，加速 5–15×", options: {} }]),
    { x: M, y: 3.14, w: LW, h: 0.95, fontFace: FONT, fontSize: 18, color: INK, margin: 0, valign: "top" });
  hline(s, M, 4.2, LW);
  T(s, "Figure 4 對照", { x: M, y: 4.32, w: LW, h: 0.3, fontSize: 15, bold: true, color: RED });
  s.addText([["MegaSaM", "黑天鵝重複出現"], ["π³", "花朵重建崩壞"], ["SpatialTrackerV2", "只追單幀，留下缺口"], ["D4RT", "唯一完整重建所有像素"]].flatMap(([m, d], i) => [
    { text: m + "　", options: { bold: true, color: i === 3 ? RED : INK } }, { text: d, options: { color: i === 3 ? INK : SUB, breakLine: true } }]),
    { x: M, y: 4.66, w: LW, h: 1.75, fontFace: FONT, fontSize: 17, margin: 0, valign: "top", paraSpaceAfter: 5 });
  const fx = M + LW + 0.4, fw = W - M - fx;
  const fb = figure(s, "fig4_nocap.png", fx, 2.15, fw, 4.0, 0.15);
  T(s, "Figure 4", { x: fx, y: fb + 0.06, w: 3, h: 0.28, fontSize: 14, color: SUB });
}

// ───────────── 9 推論速度（Figure 3＋KPI） ─────────────
{
  const s = slide(9); head(s, 9, "實驗", "實驗結果：推論速度");
  const fw = 6.3;
  const fb = figure(s, "fig3_nocap.png", M, 1.7, fw, 3.0, 0.15);
  T(s, "Figure 3", { x: M, y: fb + 0.05, w: fw, h: 0.28, fontSize: 14, color: SUB });
  const X = M + fw + 0.5, RW = W - M - X;
  T(s, "200+ FPS", { x: X, y: 1.65, w: RW, h: 1.0, fontSize: 66, bold: true, color: RED, valign: "middle" });
  T(s, "單張 A100 相機姿態估計，準確度同時最高", { x: X, y: 2.75, w: RW, h: 0.4, fontSize: 19, bold: true });
  hline(s, X, 3.4, RW);
  T(s, "輕量解碼＋高度平行化，\n推論時間隨點數線性成長", { x: X, y: 3.55, w: RW, h: 0.8, fontSize: 19, color: SUB });
  hline(s, M, 5.02, CW);
  const cw = CW / 4;
  [["9×", "比 VGGT 快", INK], ["100×", "比 MegaSaM 快", INK], ["550", "60 FPS 下可跑的 3D 軌跡\nSpatialTrackerV2 僅 29", BLUE], ["18–300×", "3D 追蹤整體加速", INK]].forEach(([n, l, col], i) => {
    const x = M + i * cw;
    T(s, n, { x, y: 5.12, w: cw, h: 0.72, fontSize: 42, bold: true, color: col, align: "center", valign: "middle", fontFace: LATIN });
    T(s, l, { x: x + 0.05, y: 5.88, w: cw - 0.1, h: 0.6, fontSize: 15, color: SUB, align: "center" });
  });
}

// ───────────── 10 跨任務準確度（Table 4 紅框＋領先／落後） ─────────────
{
  const s = slide(10); head(s, 10, "實驗", "實驗結果：跨任務準確度");
  const fw = 8.2;
  figure(s, "table4.png", M, 1.7, fw, 3.0, 0.12);
  const im = figure.img, sc = im.w / 1249;
  [[229, 264], [361, 396]].forEach(([y0, y1]) => rect(s, { x: im.x + 64 * sc, y: im.y + y0 * sc, w: (1244 - 64) * sc, h: (y1 - y0) * sc, fill: { type: "none" }, line: { color: RED, width: 2 } }));
  const X = M + fw + 0.4, RW = W - M - X;
  T(s, "Table 4 · TAPVid-3D", { x: X, y: 1.75, w: RW, h: 0.3, fontSize: 16, bold: true });
  hline(s, X, 2.18, RW);
  T(s, "上半：無真實內參\n下半：有真實內參", { x: X, y: 2.32, w: RW, h: 0.7, fontSize: 15, color: SUB, lineSpacingMultiple: 1.2 });
  rect(s, { x: X, y: 3.22, w: 0.32, h: 0.2, fill: { type: "none" }, line: { color: RED, width: 2 } });
  T(s, "D4RT", { x: X + 0.45, y: 3.15, w: RW - 0.45, h: 0.32, fontSize: 15, bold: true, color: RED, valign: "middle" });
  const cw = (CW - 0.5) / 2;
  const col = (x, lab, c, rows) => {
    T(s, lab, { x, y: 4.72, w: cw, h: 0.32, fontSize: 18, bold: true, color: c });
    hline(s, x, 5.1, cw, c, 1.25);
    rows.forEach(([k, v, b], i) => {
      const y = 5.18 + i * 0.37;
      const kr = k.split("APD3D").flatMap((part, j) => j ? [{ text: "APD", options: {} }, { text: "3D", options: { subscript: true } }, { text: part, options: {} }] : [{ text: part, options: {} }]);
      s.addText(kr, { x, y, w: cw * 0.6, h: 0.36, fontFace: FONT, fontSize: 16, color: INK, margin: 0, valign: "middle" });
      s.addText([{ text: v, options: { bold: true, color: c === RED ? RED : INK } }, { text: "　" + b, options: { color: SUB } }],
        { x: x + cw * 0.6, y, w: cw * 0.4, h: 0.36, fontFace: FONT, fontSize: 16, margin: 0, valign: "middle", align: "right" });
    });
  };
  col(M, "領先項目", RED, [["3D 追蹤 DriveTrack APD3D ↑", "0.410", "次佳 0.342"], ["3D 追蹤 PStudio APD3D ↑", "0.498", "次佳 0.318"], ["Sintel 點雲 L1 ↓", "0.768", "π³ 1.139"], ["Re10K 相機 AUC ↑", "83.5", "π³ 78.7"]]);
  col(M + cw + 0.5, "小幅落後項目", INK, [["ADT 無真實內參 AJ ↑", "0.240", "STv2 0.260"], ["Bonn 深度 AbsRel ↓", "0.036", "π³ 0.033"], ["ScanNet 旋轉誤差 RPE-R ↓", "0.302", "π³ 0.291"]]);
}

// ───────────── 11 技術限制與未來展望（雙卡） ─────────────
{
  const s = slide(11); head(s, 11, "討論", "技術限制與未來展望");
  const cy = 1.75, ch = 4.7, gap = 0.4, cw = (CW - gap) / 2;
  const card = (x, fill, line, ttl, col, pts) => {
    rect(s, { x, y: cy, w: cw, h: ch, fill: { color: fill }, line: line || { type: "none" } });
    T(s, ttl, { x: x + 0.45, y: cy + 0.32, w: cw - 0.9, h: 0.45, fontSize: 24, bold: true, color: col });
    pts.forEach(([t, d], i) => {
      const y = cy + 1.1 + i * 1.15;
      hline(s, x + 0.45, y - 0.12, cw - 0.9, RULE);
      s.addText([{ text: `0${i + 1}　`, options: { color: col === RED ? RED : SUB, fontFace: LATIN } }, { text: t, options: {} }], { x: x + 0.45, y, w: cw - 0.9, h: 0.4, fontFace: FONT, fontSize: 19, bold: true, color: INK, margin: 0, valign: "middle" });
      T(s, d, { x: x + 0.45, y: y + 0.45, w: cw - 0.9, h: 0.4, fontSize: 16, color: SUB });
    });
  };
  card(M, CARD, null, "技術限制", INK, [["短片段訓練", "僅 48 幀、256×256；長影片與高解析度未驗證"], ["並非全面領先", "ADT 無內參、Bonn 深度、ScanNet 旋轉略遜"], ["不易重現", "訓練含內部資料集，未公開程式碼與權重"]]);
  card(M + cw + gap, WHITE, { color: RED, width: 1.25 }, "未來展望", RED, [["更長、更高解析度", "延伸到長影片與高解析度輸入"], ["即時 4D 感知", "推論隨點數線性成長，適合機器人與擴增實境"], ["結合語意理解", "以語言查詢特定物體在某一時刻的位置"]]);
}

// ───────────── 12 總結（深色） ─────────────
{
  const s = slide(12, true);
  const X = 0.8, TW = W - 1.6;
  T(s, "總結", { x: X, y: 0.75, w: TW, h: 0.7, fontSize: 36, bold: true, color: WHITE });
  [["01", "典範轉移", "從逐幀密集解碼，轉向按需查詢"], ["02", "單一極速架構", "一個 Encoder＋輕量 Decoder，推論隨點數線性成長，姿態估計 200+ FPS"], ["03", "跨任務 SOTA", "深度、點雲、3D 點追蹤皆達最先進水準"]].forEach(([k, t, d], i) => {
    const y = 1.75 + i * 0.85;
    s.addShape(pres.shapes.LINE, { x: X, y: y - 0.1, w: TW, h: 0, line: { color: "2A2E35", width: 0.75 } });
    s.addText([{ text: k + "　", options: { color: RED, fontFace: LATIN, bold: true } }, { text: t + "　", options: { color: WHITE, bold: true } }, { text: d, options: { color: ON_DARK, fontSize: 19 } }],
      { x: X, y, w: TW, h: 0.6, fontFace: FONT, fontSize: 21, margin: 0, valign: "middle" });
  });
  rect(s, { x: X, y: 4.55, w: 0.8, h: 0.05, fill: { color: RED } });
  T(s, "“A unified framework for the next generation of 4D perception”", { x: X, y: 4.78, w: TW, h: 0.6, fontSize: 28, bold: true, color: WHITE, fontFace: LATIN });
  T(s, "感謝聆聽", { x: X, y: 5.75, w: TW, h: 0.45, fontSize: 22, color: ON_DARK });
  T(s, "Zhang et al., CVPR 2026 Best Paper · arXiv:2512.08924", { x: X, y: 6.55, w: TW, h: 0.3, fontSize: 14, color: ON_DARK2 });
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
