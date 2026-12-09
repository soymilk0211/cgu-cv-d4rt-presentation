// 重新產生 figs/eq_*.png：NODE_PATH 指到 playwright 後執行 node eq_render.js "$PWD/figs"
// 用 Chromium 把公式排成透明背景 PNG（4 倍解析度：384 px = 1 吋）
const { chromium } = require("playwright");
const OUT = process.argv[2];
const RED = "#C81E3A", BLUE = "#1D4ED8", INK = "#14161A";
const t = (s, c) => `<span style="color:${c || "inherit"}"><i>t</i><sub>${s}</sub></span>`;
const items = {
  eq_query: { pt: 34, html: `<i>q</i> = (<i>u</i>, <i>v</i>, ${t("src")}, ${t("tgt", RED)}, ${t("cam", BLUE)})<span style="color:#4B5563">&ensp;&rarr;&ensp;</span><span style="color:${BLUE};font-weight:bold"><i>P</i> = <i>D</i>(<i>q</i>, <i>F</i>)</span>` },
  eq_uv: { pt: 22, html: `(<i>u</i>, <i>v</i>)` },
  eq_tsrc: { pt: 22, html: t("src") },
  eq_ttgt: { pt: 22, html: t("tgt", RED) },
  eq_tcam: { pt: 22, html: t("cam", BLUE) },
  eq_fx: { pt: 22, html: `<i>f<sub>x</sub></i> = <i>p<sub>z</sub></i> (<i>u</i> &minus; 0.5) / <i>p<sub>x</sub></i>` },
};
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 4 });
  for (const [name, { pt, html }] of Object.entries(items)) {
    await p.setContent(`<html><body style="margin:0;background:transparent">
      <span id="e" style="display:inline-block;padding:2px 3px 4px;font-family:'Liberation Serif','Times New Roman',serif;font-size:${pt * 4 / 3}px;color:${INK};white-space:nowrap;line-height:1.25">
      <style>sub{font-size:0.6em;vertical-align:-0.32em;line-height:0;font-style:normal}i sub{font-style:italic}</style>${html}</span></body></html>`);
    await p.locator("#e").screenshot({ path: `${OUT}/${name}.png`, omitBackground: true });
    console.log(name);
  }
  await b.close();
})();
