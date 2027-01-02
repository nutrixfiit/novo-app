// Gera as 4 telas do celular 3D (public/landing/tela-N.webp) e a imagem de compartilhamento (og.jpg).
// Uso, com o site rodando: node scripts/landing/telas.mjs http://localhost:3000   (precisa de playwright e sharp)
// Os números vêm de /tmp/demo.json, gravado por tests/landing/demo.test.ts com GRAVAR_DEMO=1.
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const sharp = require("sharp");

const SITE = process.argv[2] ?? "http://localhost:3000";
const d = JSON.parse(readFileSync("/tmp/demo.json", "utf8"));
const b64 = (f) => readFileSync(f).toString("base64");
const foto = (n) => `data:image/webp;base64,${b64(`public/landing/${n}-700.webp`)}`;
const num = (n) => n.toLocaleString("pt-BR");
const [cafe, almoco, lanche, jantar] = d.refeicoes;
const A = almoco.opcoes[0];

const css = `@font-face{font-family:A;src:url(data:font/woff2;base64,${b64("src/components/ani/fontes/archivo.woff2")});font-weight:400 700;font-stretch:100% 125%}
*{margin:0;box-sizing:border-box}body{width:390px;height:844px;background:linear-gradient(180deg,#121615,#080a0a 46%);color:#e2e6e3;font:400 15px/1.35 A;font-variant-numeric:tabular-nums;padding:58px 22px 0;position:relative;overflow:hidden}
.st{position:absolute;top:17px;left:34px;right:30px;display:flex;justify-content:space-between;font-weight:600;font-size:15px}.ilha{position:absolute;top:12px;left:50%;width:112px;height:31px;margin-left:-56px;border-radius:20px;background:#000}
h1{font-size:27px;font-weight:600;font-stretch:112%;letter-spacing:-.02em;line-height:1.1;color:#fff}small,.m{color:#98a09d;font-size:13px}b{font-weight:600;color:#fff}
.c{background:linear-gradient(180deg,#1d2221,#141817);border-radius:20px;padding:18px;box-shadow:inset 0 0 0 1px #aeb5b220,inset 0 1px 0 #ffffff14}
.l{display:flex;justify-content:space-between;align-items:center}.nav{position:absolute;left:22px;right:22px;bottom:26px;height:62px;border-radius:22px;background:#1b201ff2;box-shadow:inset 0 0 0 1px #aeb5b226;display:grid;grid-template-columns:repeat(4,1fr);place-items:center;font-size:12px;color:#8b9390}.nav b{color:#a6ff3f}
.bar{height:5px;border-radius:3px;background:#aeb5b22a;margin-top:7px;overflow:hidden}.bar i{display:block;height:100%;border-radius:3px}
.li{display:flex;gap:13px;align-items:center;padding:11px 0;border-top:1px solid #aeb5b21f}.li:first-child{border:0}.li img{width:44px;height:44px;border-radius:13px;object-fit:cover}.li>div{flex:1}
.bt{background:linear-gradient(180deg,#c3ff7a,#a6ff3f 40%,#86ee2f);color:#0a1204;border-radius:15px;height:54px;display:grid;place-items:center;font-weight:650;font-size:16px}`;
const moldura = (ativo, corpo) => `<!doctype html><meta charset=utf8><style>${css}</style><div class=st><span>9:41</span><span>5G</span></div><div class=ilha></div>${corpo}<div class=nav>${["Hoje", "Semana", "Progresso", "Conta"].map((t, i) => (i === ativo ? `<b>${t}</b>` : `<span>${t}</span>`)).join("")}</div>`;

// O anel mostra como as refeições do plano dividem a energia do dia (o app não registra o que já foi comido).
const dia = ["kcal", "proteinaG", "carboidratoG", "gorduraG"].reduce((o, k) => ({ ...o, [k]: d.refeicoes.reduce((s, r) => s + r.opcoes[0].total[k], 0) }), {});
const CORES = ["#65e52e", "#a6ff3f", "#e2e6e3", "#8f9793"];
let acum = 0;
const anel = d.refeicoes.map((r, i) => {
  const f = r.opcoes[0].total.kcal / dia.kcal, c = 2 * Math.PI * 98, g = acum;
  acum += f;
  return `<circle cx=110 cy=110 r=98 fill=none stroke=${CORES[i]} stroke-width=13 stroke-dasharray="${c * f - 5} 999" transform="rotate(${g * 360 - 90} 110 110)"/>`;
}).join("");
const macro = (n, v, t, cor) => `<div style="flex:1"><small>${n}</small><div><b style="font-size:17px">${v}</b><small> / ${t} g</small></div><div class=bar><i style="width:${(v / t) * 100}%;background:${cor}"></i></div></div>`;
const m = d.metas;

const t1 = moldura(0, `<div class=l><div><small>Quarta-feira</small><h1>Seu dia</h1></div><div style="width:42px;height:42px;border-radius:50%;background:#262c2a;display:grid;place-items:center"><b>M</b></div></div>
<div class=c style="margin-top:18px"><div style="display:flex;justify-content:center;position:relative"><svg width=190 height=190 viewBox="0 0 220 220">${anel}</svg><div style="position:absolute;inset:0;display:grid;place-content:center;text-align:center"><b style="font-size:42px;font-stretch:114%;letter-spacing:-.03em;line-height:1">${num(dia.kcal)}</b><small style="margin-top:4px">kcal no plano de hoje</small></div></div>
<div style="display:flex;gap:16px;margin-top:16px">${macro("Proteínas", dia.proteinaG, m.proteinaG, "#65e52e")}${macro("Carbo.", dia.carboidratoG, m.carboidratoG, "#e2e6e3")}${macro("Gorduras", dia.gorduraG, m.gorduraG, "#8f9793")}</div></div>
<div style="margin:20px 0 4px" class=l><b style="font-size:18px">Refeições de hoje</b><small>4 refeições</small></div>
${[cafe, almoco, lanche, jantar].map((r, i) => `<div class=li><img src="${foto(r.id)}"><div><b>${r.nome}</b><br><small>${r.hora}</small></div><span style="display:flex;align-items:center;gap:9px">${r.opcoes[0].total.kcal} kcal<i style="width:9px;height:9px;border-radius:50%;background:${CORES[i]}"></i></span></div>`).join("")}`);

const t2 = moldura(0, `<img src="${foto("almoco")}" style="position:absolute;left:0;top:0;width:390px;height:280px;object-fit:cover;z-index:-1;-webkit-mask:linear-gradient(#000 62%,transparent)"><div style="height:150px"></div>
<small style="color:#e2e6e3">${almoco.hora}</small><div class=l><h1 style="font-size:32px">Almoço</h1><div style="background:#0a0c0ccc;border-radius:11px;padding:4px;display:flex;font-size:13px"><b style="background:#333a37;border-radius:8px;padding:6px 11px">Opção A</b><span style="padding:6px 11px">Opção B</span></div></div>
<div class=c style="margin-top:16px;padding:6px 18px">${A.itens.map((i) => `<div class=li style="padding:8.5px 0"><div><b>${i.nome}</b><br><small>${i.medida}</small></div><b style="font-size:16px">${i.gramas} g</b></div>`).join("")}</div>
<div class=c style="margin-top:12px;display:flex;justify-content:space-between;padding:14px 18px">${[["Energia", `${A.total.kcal} kcal`], ["Prot.", `${A.total.proteinaG} g`], ["Carbo.", `${A.total.carboidratoG} g`], ["Gord.", `${A.total.gorduraG} g`]].map(([n, v]) => `<div><small>${n}</small><br><b style="font-size:16px">${v}</b></div>`).join("")}</div>`);

const T = d.troca;
const t3 = moldura(0, `<small>Almoço</small><h1>Trocar alimento</h1>
<div class=c style="margin-top:18px"><small>Sai</small><div class=l style="margin-top:4px"><b style="font-size:17px;color:#aeb5b2;text-decoration:line-through">${T.de}</b><span class=m>${T.deGramas} g</span></div></div>
<div style="margin:22px 0 10px"><b style="font-size:18px">Entra</b></div>
${T.opcoes.map((o, i) => `<div class=c style="margin-bottom:10px;${i === 0 ? "box-shadow:inset 0 0 0 2px #a6ff3f;background:linear-gradient(180deg,#222c1c,#151a14)" : ""}"><div class=l><div><b style="font-size:17px">${o.nome}</b><br><small>${o.medida}</small></div><b style="font-size:21px;${i === 0 ? "color:#a6ff3f" : ""}">${o.gramas} g</b></div></div>`).join("")}
<div class=c style="margin-top:14px"><div class=l><small>Refeição antes</small><span>${T.antes.kcal} kcal</span><span>${T.antes.proteinaG} g prot.</span></div><div class=l style="margin-top:8px"><small>Refeição depois</small><b>${T.opcoes[0].total.kcal} kcal</b><b>${T.opcoes[0].total.proteinaG} g prot.</b></div></div>
<div class=bt style="margin-top:16px">Confirmar troca</div>`);

const E = d.evolucao, P = E.pesos, X = (i) => 4 + i * 33.5, Y = (v) => 14 + (74.4 - v) * 42;
const f1 = (n) => n.toLocaleString("pt-BR", { minimumFractionDigits: 1 });
const ln = P.map((v, i) => `${i ? "L" : "M"}${X(i)},${Y(v)}`).join("");
const t4 = moldura(2, `<small>Check-in semanal</small><h1>Sua evolução</h1>
<div class=c style="margin-top:18px"><div class=l><div><small>Peso atual</small><br><b style="font-size:34px;font-stretch:114%;letter-spacing:-.03em;line-height:1.15">${f1(P.at(-1))} kg</b></div><div style="text-align:right"><small>Desde o início</small><br><b style="font-size:18px;color:#a6ff3f">−${f1(P[0] - P.at(-1))} kg</b></div></div>
<svg width=310 height=150 style="margin-top:8px;overflow:visible"><defs><linearGradient id=g x2=0 y2=1><stop stop-color=#65e52e stop-opacity=.34 /><stop offset=1 stop-color=#65e52e stop-opacity=0 /></linearGradient></defs><path d="${ln}L${X(9)},150L4,150Z" fill=url(#g) /><path d="${ln}" fill=none stroke=#a6ff3f stroke-width=3 stroke-linejoin=round /><circle cx=${X(9)} cy=${Y(P[9])} r=6 fill=#a6ff3f stroke=#151918 stroke-width=3 /></svg><div class=l><small>semana 1</small><small>semana 10</small></div></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px">${E.medidas.slice(0, 4).map((x) => `<div class=c style="padding:14px 16px"><small>${x.nome}</small><br><b style="font-size:20px">${f1(x.agora)} cm</b><br><small>${x.agora === x.antes ? "igual" : `−${f1(x.antes - x.agora)} cm`}</small></div>`).join("")}</div>
<div class=c style="margin-top:12px;padding:14px 18px"><b>Semana 7</b><br><small>Quantidades um pouco menores, mesmos alimentos.</small></div>`);

const nav = await chromium.launch();
const pg = await nav.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.2 });
let n = 0;
for (const html of [t1, t2, t3, t4]) {
  await pg.setContent(html);
  await pg.evaluate(() => document.fonts.ready);
  await sharp(await pg.screenshot()).webp({ quality: 84 }).toFile(`public/landing/tela-${++n}.webp`);
}
if (process.argv.includes("--og")) {
  const o = await nav.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await o.goto(`${SITE}/?q3d=alta`);
  await o.addStyleTag({ content: ".ani-topo nav,.ani-topo .acoes,.ani-abertura .rodape,.ani-abertura .botoes,.ani-abertura .ani-lead,.ani-abertura .leituras{display:none!important}.ani-abertura{min-height:630px!important;padding-top:40px!important}.ani-abertura h1{font-size:66px!important}" });
  await o.waitForSelector(".ani-tela[data-pronta]", { state: "attached", timeout: 60000 });
  await o.waitForTimeout(5000);
  await sharp(await o.screenshot({ timeout: 90000 })).jpeg({ quality: 86 }).toFile("public/landing/og.jpg");
  // Imagens usadas no lugar do 3D quando o aparelho não tem WebGL.
  const f = await nav.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await f.goto(`${SITE}/?q3d=alta`);
  await f.addStyleTag({ content: ".ani-topo, main > section > * { visibility: hidden !important; }" });
  await f.waitForSelector(".ani-tela[data-pronta]", { state: "attached", timeout: 60000 });
  await f.waitForTimeout(3000);
  const corte = async (nome, clip) => sharp(await f.screenshot({ clip, timeout: 90000 })).linear(1.12, -26).webp({ quality: 80 }).toFile(`public/landing/${nome}.webp`);
  await corte("nucleo", { x: 1073 - 338, y: 432 - 338, width: 676, height: 676 });
  await f.evaluate(() => { const r = document.querySelector(".ani-pilares").getBoundingClientRect(); window.scrollTo(0, r.top + window.scrollY + (r.height - window.innerHeight) / 2); });
  await f.waitForTimeout(3000);
  await corte("elos", { x: 720 - 300, y: 495 - 194, width: 600, height: 388 });
}
await nav.close();
