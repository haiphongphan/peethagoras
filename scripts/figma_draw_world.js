// Draws one world (5 map frames) on the Figma page "Maps (20 levels)".
// Usage: run `python3 scripts/map_geometry.py`, replace __DATA__ with the content of build/figma/world<N>.json,
// then run the whole script with the Figma MCP tool `use_figma` (file key 9jROIdG2uN2M10oDOCwJRH).
// Delete the old "World N" section first if you are redrawing. Page/component ids: src/levels/figma-nodes.json.
const DATA = __DATA__;
const page = await figma.getNodeByIdAsync("7:294");
await figma.setCurrentPageAsync(page);
const F = { t: { family: "Fredoka", style: "SemiBold" }, m: { family: "JetBrains Mono", style: "Medium" } };
await Promise.all(Object.values(F).map(f => figma.loadFontAsync(f)));
const CID = { mascot: "7:351", urinal: "7:352", toilet: "7:353", bucket: "7:362", bell: "7:363", "golden-toilet": "7:364", tp: "7:370", fly: "7:377", stool: "7:385", puddle: "7:389" };
const comp = {};
for (const [k, id] of Object.entries(CID)) comp[k] = await figma.getNodeByIdAsync(id);
const W = 1280, H = 900, U = 54, OX = 150, OY = 660, TOP = 120, GND = 822;
const NAVY = "#1D3557";
const TH = {
  1: { bg: "#F2F8FC", grid: "#C9DDEA", gr: "#D6E8F2", gl: "#AFCBDC" },
  2: { bg: "#FFF3DE", grid: "#EBD5AE", gr: "#B9B2A6", gl: "#958D80" },
  3: { bg: "#EAF6F0", grid: "#CFE5D6", gr: "#7CC46A", gl: "#5DA651" },
  4: { bg: "#E9EEF9", grid: "#CBD5EA", gr: "#3FA34D", gl: "#FFFFFF" },
};
const hex = h => ({ r: parseInt(h.slice(1, 3), 16) / 255, g: parseInt(h.slice(3, 5), 16) / 255, b: parseInt(h.slice(5, 7), 16) / 255 });
const svgw = (w, h, body) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const R = (x, y, w, h, fill, rx = 0, st = true, op = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" fill-opacity="${op}"${st ? ` stroke="${NAVY}" stroke-width="3"` : ""}/>`;

function bgSvg(w) {
  const t = TH[w]; let s = R(0, 0, W, H, t.bg, 0, false);
  if (w === 2) { let p = "M0 112"; for (let x = 0; x <= W; x += 80) p += ` Q${x + 40} 140 ${x + 80} 112`; s += `<path d="${p}" stroke="#5B4636" stroke-width="2" fill="none"/>`; const cs = ["#FF6B6B", "#FFD52E", "#2EC4B6", "#FF9F43"]; for (let x = 40, k = 0; x < W; x += 80, k++) s += `<circle cx="${x}" cy="128" r="7" fill="${cs[k % 4]}" stroke="${NAVY}" stroke-width="2"/>`; }
  if (w === 3) { s += `<circle cx="1180" cy="180" r="40" fill="#FFE98A" fill-opacity="0.7"/>`; s += `<ellipse cx="980" cy="160" rx="60" ry="18" fill="#FFFFFF" fill-opacity="0.8"/><ellipse cx="420" cy="180" rx="70" ry="20" fill="#FFFFFF" fill-opacity="0.8"/>`; }
  if (w === 4) { s += `<path d="M0 90 L360 822 L120 822 Z" fill="#FFF6C9" fill-opacity="0.45"/><path d="M1280 90 L920 822 L1160 822 Z" fill="#FFF6C9" fill-opacity="0.45"/>`; }
  for (let i = 0; i <= 20; i++) s += `<path d="M${OX + i * U} ${TOP} V${GND}" stroke="${t.grid}" stroke-width="${i % 5 === 0 ? 2 : 1}"/>`;
  for (let j = -3; j <= 10; j++) s += `<path d="M${OX} ${OY - j * U} H${OX + 20 * U}" stroke="${t.grid}" stroke-width="${j % 5 === 0 ? 2 : 1}"/>`;
  s += `<path d="M${OX} ${GND} V${TOP - 14} M${OX - 6} ${TOP - 4} L${OX} ${TOP - 16} L${OX + 6} ${TOP - 4}" stroke="${NAVY}" stroke-width="3" fill="none"/>`;
  s += `<path d="M${OX} ${OY} H${OX + 20 * U + 18} M${OX + 20 * U + 8} ${OY - 6} L${OX + 20 * U + 20} ${OY} L${OX + 20 * U + 8} ${OY + 6}" stroke="${NAVY}" stroke-width="3" fill="none"/>`;
  s += R(0, GND, W, H - GND, t.gr, 0, false) + `<path d="M0 ${GND} H${W}" stroke="${NAVY}" stroke-width="4"/>`;
  if (w === 1) for (let x = 0; x < W; x += 54) s += `<path d="M${x} ${GND} V${H}" stroke="${t.gl}" stroke-width="2"/>`;
  if (w === 1) s += `<path d="M0 ${GND + 39} H${W}" stroke="${t.gl}" stroke-width="2"/>`;
  if (w === 2) s += `<path d="M200 ${GND + 20} l30 15 l-10 20 M700 ${GND + 30} l40 10 l20 -15" stroke="${t.gl}" stroke-width="2" fill="none"/>`;
  if (w === 3) for (let x = 20; x < W; x += 70) s += `<path d="M${x} ${GND} l6 -14 l6 14 l6 -10 l4 10" stroke="${t.gl}" stroke-width="3" fill="none"/>`;
  if (w === 4) s += `<path d="M0 ${GND + 40} H${W}" stroke="#FFFFFF" stroke-width="4"/>`;
  s += R(0, 0, W, 90, NAVY, 0, false);
  return svgw(W, H, s);
}

function obsSvg(o) {
  if (o[0] === "c") {
    const [, sp, cx, cy, r] = o, d = 2 * r + 8, c = d / 2; let b;
    if (sp === "lamp") b = `<circle cx="${c}" cy="${c}" r="${r + 3}" fill="#FFE98A" fill-opacity="0.5"/><circle cx="${c}" cy="${c}" r="${r}" fill="#FFD52E" stroke="${NAVY}" stroke-width="3"/>`;
    else if (sp === "uncle") b = `<circle cx="${c}" cy="${c}" r="${r}" fill="#F7C9A3" stroke="${NAVY}" stroke-width="3"/><path d="M${c - r * .5} ${c} q${r * .15} ${r * .15} ${r * .3} 0 M${c + r * .2} ${c} q${r * .15} ${r * .15} ${r * .3} 0" stroke="${NAVY}" stroke-width="3" fill="none"/><ellipse cx="${c}" cy="${c + r * .45}" rx="${r * .22}" ry="${r * .12}" fill="#8E2C3A"/><circle cx="${c - r * .6}" cy="${c + r * .25}" r="${r * .15}" fill="#FF9AA2"/><circle cx="${c + r * .6}" cy="${c + r * .25}" r="${r * .15}" fill="#FF9AA2"/>`;
    else if (sp === "lantern") b = `<ellipse cx="${c}" cy="${c}" rx="${r}" ry="${r * .85}" fill="#E5484D" stroke="${NAVY}" stroke-width="3"/><path d="M${c} ${c - r * .85} V${c + r * .85}" stroke="#8E2C3A" stroke-width="2"/><rect x="${c - r * .5}" y="${c - r - 1}" width="${r}" height="5" fill="#F2B632" stroke="${NAVY}" stroke-width="2"/><rect x="${c - r * .5}" y="${c + r * .8}" width="${r}" height="5" fill="#F2B632" stroke="${NAVY}" stroke-width="2"/>`;
    else b = `<circle cx="${c}" cy="${c}" r="${r}" fill="#CBD5E1" stroke="${NAVY}" stroke-width="3"/>`;
    return { svg: svgw(d, d, b), x: cx - c, y: cy - c, hang: sp === "lantern" || sp === "lamp", top: cy - r };
  }
  const [, sp, x, y, w, h] = o; let p = [];
  if (sp === "crates") { p.push(R(0, 0, w, h, "#E5484D", 6)); const rows = Math.max(1, Math.round(h / U)), cols = Math.max(1, Math.round(w / (1.4 * U))), cw = w / cols, ch = h / rows; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { p.push(R(c * cw + 3, r * ch + 3, cw - 6, ch - 6, "#FF6B6B", 5)); p.push(R(c * cw + cw * .28, r * ch + ch * .35, cw * .44, ch * .2, "#8E2C3A", 4, false)); } }
  else if (sp === "awning") { const n = Math.max(2, Math.floor(w / 27)), sw = w / n; for (let k = 0; k < n; k++) p.push(R(k * sw, 0, sw, h, k % 2 ? "#FFFBEE" : "#FF6B6B", 0, false)); p.push(R(0, 0, w, h, "none", 4)); }
  else if (sp === "stall") { p.push(R(0, 0, w, h, "#BFD7EA", 4)); }
  else if (sp === "glass") { p.push(R(0, 0, w, h, "#BDEBF5", 3, true, .75)); p.push(`<path d="M${w * .35} 10 V${h - 10}" stroke="#FFFFFF" stroke-width="3"/>`); }
  else if (sp === "shelf" || sp === "counter") { p.push(R(0, 0, w, h, "#B07A4A", 4)); p.push(R(0, 0, w, Math.min(h, 10), "#8A5A33", 4, false)); }
  else if (sp === "pipe") { p.push(R(0, 0, w, h, "#9AA7B5", h / 2)); }
  else if (sp === "bush") { p.push(R(0, h * .15, w, h * .85, "#5DBB63", 18)); const n = Math.max(2, Math.floor(w / 32)); for (let k = 0; k <= n; k++) p.push(`<circle cx="${k * w / n}" cy="${h * .18}" r="${w / n * .7}" fill="#6FCF6F" stroke="${NAVY}" stroke-width="3"/>`); }
  else if (sp === "branch") { p.push(R(w * .35, 0, w * .3, h, "#8A5A33", 4)); for (let k = 0; k < 3; k++) p.push(`<circle cx="${w * (.2 + .3 * k)}" cy="${h - 18}" r="${w * .28}" fill="#5DBB63" stroke="${NAVY}" stroke-width="3"/>`); }
  else if (sp === "pole") { p.push(R(0, 0, w, h, "#FFFBEE", 4)); for (let yy = 0, k = 0; yy < h; yy += 27, k++) if (k % 2 === 0) p.push(R(1.5, yy, w - 3, Math.min(27, h - yy), "#FF6B6B", 0, false)); p.push(R(0, 0, w, h, "none", 4)); }
  else if (sp === "gate") { p.push(R(0, 0, w, h, "#2EC4B6", 4)); }
  else if (sp === "wall") { p.push(R(0, 0, w, h, "#C8553D", 4)); for (let yy = 22, r = 0; yy < h; yy += 22, r++) { p.push(`<path d="M0 ${yy} H${w}" stroke="#8E3A2A" stroke-width="2"/>`); for (let xx = (r % 2 ? 32 : 0) + 65; xx < w; xx += 65) p.push(`<path d="M${xx} ${yy - 22} V${yy}" stroke="#8E3A2A" stroke-width="2"/>`); } p.push(R(0, 0, w, h, "none", 4)); }
  else if (sp === "barrier") { const n = Math.max(2, Math.floor(w / 13)); for (let k = 0; k < n; k++) p.push(R(k * w / n, 0, w / n, h, k % 2 ? NAVY : "#FFD52E", 0, false)); p.push(R(0, 0, w, h, "none", 4)); }
  else if (sp === "fan") { p.push(R(w / 2 - 4, 0, 8, h - 26, "#9AA7B5", 2)); p.push(`<ellipse cx="${w / 2}" cy="${h - 16}" rx="${w / 2}" ry="12" fill="#CBD5E1" stroke="${NAVY}" stroke-width="3"/><circle cx="${w / 2}" cy="${h - 16}" r="7" fill="${NAVY}"/>`); }
  else p.push(R(0, 0, w, h, "#CBD5E1", 4));
  return { svg: svgw(w, h, p.join("")), x, y };
}

function txt(parent, s, font, size, color, x, y, op = 1) {
  const t = figma.createText(); t.fontName = font; t.fontSize = size; t.characters = s; t.fills = [{ type: "SOLID", color: hex(color), opacity: op }];
  parent.appendChild(t); t.x = x; t.y = y; return t;
}
function chip(parent, s, x, y, bg, fg) {
  const c = figma.createAutoLayout("HORIZONTAL", { name: "Chip / " + s, paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, cornerRadius: 8 });
  c.fills = [{ type: "SOLID", color: hex(bg) }]; parent.appendChild(c); c.x = x; c.y = y;
  const t = figma.createText(); t.fontName = F.m; t.fontSize = 13; t.characters = s; t.fills = [{ type: "SOLID", color: hex(fg) }]; c.appendChild(t);
  return c;
}
function inst(key, parent, x, y, scale, name) { const n = comp[key].createInstance(); parent.appendChild(n); if (scale !== 1) n.rescale(scale); n.x = x; n.y = y; if (name) n.name = name; return n; }

const w = DATA[0].w;
const sec = figma.createSection(); sec.name = `World ${w} — ${DATA[0].wn}`; page.appendChild(sec);
sec.x = 0; sec.y = (w - 1) * 1240; sec.resizeWithoutConstraints(5 * W + 4 * 100 + 160, H + 200);
const out = { section: sec.id, frames: {} };
const T = txt(sec, `WORLD 0${w}  ·  ${DATA[0].wn}`, F.t, 44, NAVY, 80, 40);

for (let k = 0; k < DATA.length; k++) {
  const L = DATA[k];
  const fr = figma.createFrame(); fr.name = `Map ${L.id} · ${L.n}`; fr.resize(W, H); fr.clipsContent = true; fr.fills = [{ type: "SOLID", color: hex(TH[w].bg) }];
  sec.appendChild(fr); fr.x = 80 + k * (W + 100); fr.y = 140;
  const bg = figma.createNodeFromSvg(bgSvg(w)); bg.name = "Background · grid · ground"; fr.appendChild(bg); bg.x = 0; bg.y = 0; bg.locked = true;
  // axis labels
  const labels = [];
  for (let i = 0; i <= 20; i += 2) labels.push(txt(fr, String(i), F.m, 13, "#596781", OX + i * U - 4, OY + 8));
  for (let j = -3; j <= 10; j++) if (j !== 0) labels.push(txt(fr, String(j), F.m, 13, "#596781", OX - 30, OY - j * U - 9));
  const gl = figma.group(labels, fr); gl.name = "Axis labels";
  // header
  txt(fr, `${L.id}  ${L.n}`, F.t, 34, "#FFFBEE", 28, 10);
  txt(fr, `WORLD 0${w} · ${L.wn} · ${L.nv} · skill: ${L.sk}`, F.m, 13, "#BFE8DD", 30, 58);
  let cx = W - 24; const chips = [];
  for (const s of [...L.chips].reverse()) { const c = chip(fr, s, 0, 26, s.startsWith("#") ? (s.includes("BOSS") ? "#FF6B6B" : "#2EC4B6") : "#FFFBEE", NAVY); cx -= c.width; c.x = cx; cx -= 10; chips.push(c); }
  // obstacles
  const og = [];
  for (const o of L.obs) {
    const d = obsSvg(o); const n = figma.createNodeFromSvg(d.svg); n.name = "Obstacle / " + o[1]; fr.appendChild(n); n.x = d.x; n.y = d.y; og.push(n);
    if (d.hang) { const cord = figma.createRectangle(); cord.resize(2, Math.max(1, d.top - TOP)); cord.x = d.x + n.width / 2 - 1; cord.y = TOP; cord.fills = [{ type: "SOLID", color: hex(NAVY) }]; fr.appendChild(cord); og.push(cord); }
  }
  if (og.length) { const g = figma.group(og, fr); g.name = "Obstacles"; }
  // modifiers
  const mg = [];
  if (L.m.fan) { const f = L.m.fan; const col = figma.createNodeFromSvg(svgw(f.w + 40, GND - TOP, `<rect x="20" y="0" width="${f.w}" height="${GND - TOP}" fill="#9AA7B5" fill-opacity="0.35"/><path d="M${20 + f.w / 2} 0 V${GND - TOP}" stroke="${NAVY}" stroke-width="2" stroke-dasharray="6 6"/>` + [140, 330, 520].map(y => `<g transform="translate(${20 + f.w / 2} ${y})"><path d="M0 0 L-18 -36 Q0 -44 6 -30 Z M0 0 L36 -10 Q40 8 26 10 Z M0 0 L-16 34 Q-30 22 -24 14 Z" fill="#CBD5E1" stroke="${NAVY}" stroke-width="3"/><circle r="6" fill="${NAVY}"/></g>`).join("")));
    col.name = "Modifier / spinning fan"; fr.appendChild(col); col.x = f.x - 20; col.y = TOP; mg.push(col); mg.push(chip(fr, "FAN · " + f.label, f.x - 120, TOP + 8, "#FFD52E", NAVY)); }
  if (L.m.mirrorPx) { const mr = figma.createNodeFromSvg(svgw(24, GND - TOP, `<rect x="2" y="0" width="20" height="${GND - TOP}" fill="#BDEBF5" stroke="${NAVY}" stroke-width="3"/><path d="M8 20 V${GND - TOP - 20}" stroke="#FFFFFF" stroke-width="3"/>`)); mr.name = "Modifier / mirror"; fr.appendChild(mr); mr.x = L.m.mirrorPx - 2; mr.y = TOP; mg.push(mr); mg.push(chip(fr, "MIRROR · stream bounces back", L.m.mirrorPx + 30, TOP + 10, "#BDEBF5", NAVY)); }
  if (L.m.wind) { const wa = figma.createNodeFromSvg(svgw(260, 40, [0, 90, 180].map(x => `<path d="M${x + 70} 20 H${x + 10} M${x + 24} 8 L${x + 10} 20 L${x + 24} 32" stroke="#4B6FA8" stroke-width="4" fill="none" stroke-linecap="round"/>`).join(""))); wa.name = "Modifier / wind arrows"; fr.appendChild(wa); wa.x = 760; wa.y = 140; mg.push(wa); mg.push(chip(fr, "WIND  y += " + L.m.wind, 1030, 144, "#DCE6F7", NAVY)); }
  // target
  const [tt, hx, hy, hw, hh] = L.tg; const c = comp[tt]; let s, tx, ty;
  if (tt === "urinal") { s = hh * 1.9 / c.height; }
  else if (tt === "toilet") { s = hw * 1.9 / c.width; }
  else if (tt === "bucket") { s = hw * 1.5 / c.width; }
  else if (tt === "bell") { s = hh * 2.4 / c.height; }
  else { s = hw * 2.2 / c.width; }
  const aw = c.width * s, ah = c.height * s; tx = hx + hw / 2 - aw / 2;
  ty = (tt === "toilet" || tt === "bucket") ? hy + hh - ah : hy + hh / 2 - ah / 2;
  if (L.m.moveAmpPx) for (const dy of [-L.m.moveAmpPx, L.m.moveAmpPx]) { const gh = inst(tt, fr, tx, ty + dy, s, "Target ghost (moving range)"); gh.opacity = 0.22; mg.push(gh); }
  if (L.m.moveAmpPx) { const ar = figma.createNodeFromSvg(svgw(30, 2 * L.m.moveAmpPx, `<path d="M15 4 V${2 * L.m.moveAmpPx - 4} M5 16 L15 4 L25 16 M5 ${2 * L.m.moveAmpPx - 16} L15 ${2 * L.m.moveAmpPx - 4} L25 ${2 * L.m.moveAmpPx - 16}" stroke="${NAVY}" stroke-width="3" fill="none"/>`)); ar.name = "Moving target arrow"; fr.appendChild(ar); ar.x = hx + hw + 50; ar.y = hy + hh / 2 - L.m.moveAmpPx; mg.push(ar); }
  if (mg.length) { const g = figma.group(mg, fr); g.name = "Modifiers"; }
  const tgt = inst(tt, fr, tx, ty, s, "Target · " + tt);
  // collectibles
  const cg = L.col.map(([x, y]) => inst("tp", fr, x - 24, y - 24, 48 / comp.tp.width, "Collectible · toilet paper"));
  if (cg.length) { const g = figma.group(cg, fr); g.name = "Collectibles"; }
  // mascot on a plastic stool, censor centered on origin
  const ms = 0.8, stool = inst("stool", fr, OX - 146 + 40, GND - 70, 70 / comp.stool.height, "Plastic stool");
  const pud = inst("puddle", fr, OX - 140, GND - 14, 0.9, "Pee puddle");
  const mascot = inst("mascot", fr, OX - 183 * ms, OY - 185 * ms, ms, "Mascot · peeing (censored)");
  // dev overlays: hitbox + solution stream
  const pts = L.st; let d = `M${pts[0]} ${pts[1]}`; for (let i = 2; i < pts.length; i += 2) d += ` L${pts[i]} ${pts[i + 1]}`;
  const sv = figma.createNodeFromSvg(svgw(W, H, `<path d="${d}" stroke="#C8921A" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#FFD52E" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#FFF6B3" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 -2)"/>`));
  sv.name = "Solution stream (DEV · hide in game)"; fr.appendChild(sv); sv.x = 0; sv.y = 0;
  const hb = figma.createRectangle(); hb.name = "Target hitbox (DEV)"; hb.resize(hw, hh); hb.x = hx; hb.y = hy; hb.fills = []; hb.strokes = [{ type: "SOLID", color: hex("#E5484D") }]; hb.strokeWeight = 2; hb.dashPattern = [6, 4]; fr.appendChild(hb);
  const sc = chip(fr, `DEV SOLUTION  f(x) = ${L.sol}`, 20, GND + 44, "#FFD52E", NAVY); sc.name = "Dev solution chip";
  const dv = figma.group([sv, hb, sc], fr); dv.name = "DEV overlays (hide for game art)";
  fr.insertChild(fr.children.indexOf(tgt), dv);
  txt(fr, "Hint: " + L.hint, F.m, 13, NAVY, 20, GND + 14);
  out.frames[L.id] = fr.id;
}
return out;
