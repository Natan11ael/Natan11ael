/**
 * Desenhos do site, em SVG embutido no HTML: a cidade, o gato, o planeta, os
 * objetos dos serviços e o selo do formulário.
 *
 * Nos templates: {% drawing "city-near" %}, {% drawing "service", "jogo" %}.
 *
 * As cores são variáveis do CSS (tokens.css), então tudo muda com o tema. O gato
 * é lido de src/assets/img/marca, o mesmo arquivo da logo: mudou lá, muda aqui.
 */
const fs = require("node:fs");
const path = require("node:path");

const BRAND = path.join(__dirname, "..", "src", "assets", "img", "marca");

/** Caminhos (atributo d) de um dos SVGs da marca. */
const brandPaths = (name) =>
  [...fs.readFileSync(path.join(BRAND, `${name}.svg`), "utf8").matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);

/** Sorteio que dá sempre a mesma sequência: a cidade não muda a cada build. */
function random(seed) {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

const svg = (viewBox, body, attrs = "") => `<svg viewBox="${viewBox}" aria-hidden="true" focusable="false"${attrs}>${body}</svg>`;
const n = (value) => Number(value.toFixed(1));

/* Estrelas ------------------------------------------------------------------
   Três camadas: cada uma respira no seu ritmo, só na abertura (home.css). */
function stars(layers = 3, perLayer = 30) {
  const next = random(20261222);
  for (let i = 0; i < 9; i++) next();
  // Um desenho só: várias camadas do tamanho da tela pesam em cada quadro da rolagem.
  // As grandes (data-glow) mudam de brilho uma por vez, em sky.js.
  let dots = "";
  for (let i = 0; i < layers * perLayer; i++) {
    const x = n(next() * 100), y = n(next() * 100), big = i % perLayer % 8 === 0;
    dots += `<circle cx="${x}%" cy="${y}%" r="${big ? 1.8 : 1}"${big ? " data-glow" : ""}/>`;
  }
  return `<svg class="stars" aria-hidden="true" focusable="false">${dots}</svg>`;
}

/* Cidade ao fundo ----------------------------------------------------------- */
function city(seed, height, windows) {
  const next = random(seed);
  let x = -20;
  let walls = "";
  let lights = "";
  while (x < 1640) {
    const width = 54 + next() * 88;
    const top = 400 - height * (0.4 + next() * 0.6);
    const roof = next();
    walls += `M${n(x)} 400V${n(top)}`;
    if (roof > 0.72) walls += `L${n(x + width / 2)} ${n(top - 34)}L${n(x + width)} ${n(top)}`;
    else if (roof > 0.5) walls += `h${n(width * 0.3)}v-22h${n(width * 0.4)}v22h${n(width * 0.3)}`;
    else walls += `H${n(x + width)}`;
    walls += "V400Z";
    for (let col = 0; windows && col < Math.floor((width - 20) / 20); col++) {
      for (let row = 0; row < (400 - top - 30) / 30; row++) {
        if (next() > 0.66) lights += `M${n(x + 14 + col * 20)} ${n(top + 18 + row * 30)}h8v13h-8z`;
      }
    }
    x += width;
  }
  return svg("0 0 1600 400", `<path d="${walls}"/>${lights ? `<path class="lights" d="${lights}"/>` : ""}`,
    ' preserveAspectRatio="xMidYMax slice"');
}

/* Prédios da frente ---------------------------------------------------------
   Cada um com o seu telhado, do chão até o céu. As janelas acendem quando o
   ponteiro passa. [largura, altura, telhado] */
const FRONT = [
  [96, 74, "flat"], [118, 128, "tank"], [70, 52, "gable"], [132, 96, "saw"], [88, 150, "antenna"], [120, 66, "hut"],
  [74, 112, "flat"], [104, 48, "gable"], [92, 138, "hut"], [126, 82, "flat"], [80, 118, "tank"], [110, 58, "saw"],
  [84, 132, "gable"], [122, 76, "antenna"], [94, 104, "flat"], [110, 62, "hut"],
];
const ROOFS = {
  flat: (x, y, w) => `M${x - 4} ${y}h${w + 8}v9h${-(w + 8)}z`,
  hut: (x, y, w) => `M${x + w * 0.22} ${y}v-20h${w * 0.36}v20z`,
  gable: (x, y, w) => `M${x - 6} ${y}L${x + w / 2} ${y - 34}L${x + w + 6} ${y}z`,
  saw: (x, y, w) => [0, 1, 2].map((i) => `M${n(x + (w / 3) * i)} ${y}v-24l${n(w / 3)} 24z`).join(""),
  tank: (x, y, w) => `M${x + w * 0.5} ${y}v-14h5v14zM${x + w * 0.78} ${y}v-14h5v14zM${x + w * 0.44} ${y - 14}v-28l${w * 0.22} -11l${w * 0.22} 11v28z`,
  antenna: (x, y, w) => `M${x + w * 0.4} ${y}v-58h4v58zM${x + w * 0.4 - 14} ${y - 50}h32v4h-32zM${x + w * 0.4 - 9} ${y - 38}h22v4h-22z`,
};
function windowsOf(x, y, width, bottom, next, size = [11, 16, 24, 32]) {
  const [w, h, stepX, stepY] = size;
  const cols = Math.floor((width - 22) / stepX);
  const start = x + (width - (cols * stepX - (stepX - w))) / 2;
  let out = "";
  for (let top = y + 24; top + h < bottom; top += stepY) {
    for (let col = 0; col < cols; col++) {
      const chance = next();
      if (chance > 0.4) out += `<rect class="window${chance > 0.86 ? " window--on" : ""}" x="${n(start + col * stepX)}" y="${n(top)}" width="${w}" height="${h}"/>`;
    }
  }
  return out;
}
function rooftops(seed = 5) {
  const next = random(seed);
  let x = -10;
  let walls = "";
  let windows = "";
  for (const [width, height, roof] of FRONT) {
    const top = 220 - height;
    walls += `M${x} 222V${top}h${width + 1}V222z${ROOFS[roof](x, top, width)}`;
    windows += windowsOf(x, top, width, 214, next);
    x += width;
  }
  return svg("0 0 1600 220", `<path d="${walls}"/>${windows}`, ' preserveAspectRatio="xMidYMax slice"');
}

/* Gato ---------------------------------------------------------------------- */

/** Gato sentado de costas, em partes que se mexem (assets/js/cat.js e home.css).
 *  Cabeça e corpo são os da marca. O quadril alarga a base e entra 7 unidades na
 *  beirada: não sobra vão entre o gato e o telhado. Os bigodes são fixos na cabeça e
 *  aparecem sempre, dos dois lados. */
function sittingCat() {
  const [body, head] = brandPaths("gato-sentado");
  const whiskers = [-1, 1].map((side) => `M${side * 58} -207L${side * 96} -216M${side * 58} -203L${side * 99} -203M${side * 58} -199L${side * 95} -189`).join("");
  return `<defs>
<clipPath id="cat-face"><path d="M-80 -150H80V-240L24 -280H-24L-80 -240Z"/></clipPath>
<clipPath id="cat-ear-l"><path d="M-80 -310H-20V-262L-34 -236H-80Z"/></clipPath>
<clipPath id="cat-ear-r"><path d="M20 -310H80V-236H34L20 -262Z"/></clipPath>
</defs>
<g class="cat" data-cat><g class="cat__body"><path d="${body}"/><path d="M-79 -104C-89 -68 -98 -36 -97 0C-97 5 -95 7 -91 7H91C95 7 97 5 97 0C98 -36 89 -68 79 -104Z"/>
<path class="cat__line" d="M0 -142C-3 -118 3 -98 0 -76M-66 2C-86 -20 -82 -58 -56 -72M8 2C2 -20 14 -36 40 -36C56 -36 68 -35 80 -34"/></g>
<g class="cat__breath"><g data-cat-head>
<path class="cat__whiskers" d="${whiskers}"/>
<g class="cat__ear cat__ear--left"><path clip-path="url(#cat-ear-l)" d="${head}"/></g>
<g class="cat__ear cat__ear--right"><path clip-path="url(#cat-ear-r)" d="${head}"/></g>
<path clip-path="url(#cat-face)" d="${head}"/>
</g></g></g>`;
}

/** Rabo do gato sentado: um SVG à parte, para girar sem redesenhar o resto. */
const catTail = () => svg("40 -122 156 132", `<path transform="translate(0 4)" d="${brandPaths("gato-sentado")[2]}"/>`, ' class="cat cat__tail" data-cat-tail');

/** Prédio com o gato no telhado. O telhado é a linha y = 0, onde o gato pisa. */
function perch(cat = "sitting") {
  const [left, right, top] = cat === "sitting" ? [-150, 240, -310] : [-285, 285, -270];
  const next = random(cat === "sitting" ? 17 : 43);
  const animal = cat === "sitting" ? sittingCat() : `<g class="cat cat--asleep" transform="translate(0 5)"><path class="cat__body" d="${brandPaths("gato-dormindo")[0]}"/></g>`;
  const width = right - left;
  return svg(`${left - 20} ${top} ${width + 40} ${250 - top}`,
    `<path class="perch__wall" d="M${left} 252V6h${width}V252z"/>${windowsOf(left, 16, width, 246, next, [24, 34, 52, 58])}` +
    `<path class="perch__ledge" d="M${left - 14} 0h${width + 28}v16h${-(width + 28)}z"/>${animal}`, ' class="perch__svg"');
}

/* Planeta (vitrine de feitos) ------------------------------------------------ */
function planet() {
  const ring = (d) => `<path class="planet__ring" d="${d}" transform="rotate(-6)"/>`;
  return svg("-200 -150 400 300",
    ring("M-172 46C-196 18 -110 -26 0 -44") + ring("M0 -44C112 -62 190 -56 180 -22") +
    '<clipPath id="planet-disc"><circle r="98"/></clipPath><circle class="planet__disc" r="98"/>' +
    '<g clip-path="url(#planet-disc)"><g class="planet__bands">' +
    [0, 240].map((x) => `<g transform="translate(${x})"><path d="M-140 -34C-90 -14 -50 -14 -20 -26C20 -42 60 -46 101 -34V-6C60 -18 20 -14 -20 2C-50 14 -90 14 -140 -6Z"/><path d="M-140 58C-90 74 -40 78 0 68C40 58 70 48 101 58V84C70 74 40 84 0 92C-40 100 -90 100 -140 84Z"/></g>`).join("") +
    "</g></g>" + ring("M-172 46C-158 72 -70 66 24 44C120 22 186 -2 180 -22") +
    '<g class="planet__orbit"><circle class="planet__moon" cx="150" cy="-92" r="11"/></g>', ' class="planet"');
}

/* Selo do formulário ---------------------------------------------------------
   O carimbo (uma pata) só aparece quando o pedido é enviado (components.css). */
function stamp() {
  const holes = [];
  for (let x = 0; x <= 120; x += 12) holes.push([x, 0], [x, 144]);
  for (let y = 12; y < 144; y += 12) holes.push([0, y], [120, y]);
  const paths = brandPaths("gato-sentado").map((d) => `<path d="${d}"/>`).join("");
  return svg("0 0 120 144", '<path class="stamp__sky" d="M0 0H120V144H0Z"/><circle class="stamp__moon" cx="62" cy="66" r="37"/>' +
    `<path class="stamp__ink" d="M14 112H106V131H14Z"/><g class="stamp__ink" transform="translate(54 113) scale(0.26)">${paths}</g>` +
    `<g class="stamp__holes">${holes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.9"/>`).join("")}</g>` +
    '<g class="stamp__mark"><circle r="33" cx="6" cy="40"/><circle r="27" cx="6" cy="40"/><path d="M42 24q9 -7 18 0t18 0t18 0t18 0M44 36q9 -7 18 0t18 0t18 0t16 0M44 48q9 -7 18 0t18 0t18 0t16 0M42 60q9 -7 18 0t18 0t18 0t18 0"/>' +
    '<g class="stamp__paw"><path d="M6 40C14 40 19 47 17 52C15 57 10 54 6 54C2 54 -3 57 -5 52C-7 47 -2 40 6 40Z"/><ellipse cx="-8" cy="38" rx="3.6" ry="5"/><ellipse cx="1" cy="31" rx="3.8" ry="5.4"/><ellipse cx="11" cy="31" rx="3.8" ry="5.4"/><ellipse cx="20" cy="38" rx="3.6" ry="5"/></g></g>',
    ' class="stamp"');
}

/* Objetos dos serviços -------------------------------------------------------
   As partes com classe se mexem quando o serviço entra na tela ou recebe o
   ponteiro (home.css, "Desenhos dos serviços"). */
const r = (x, y, w, h, tone, radius = 0, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}"${radius ? ` rx="${radius}"` : ""} class="d${tone}${extra}"/>`;
const c = (x, y, radius, tone, extra = "") => `<circle cx="${x}" cy="${y}" r="${radius}" class="d${tone}${extra}"/>`;
const step = (list, name) => list.map((shape, i) => `<g class="${name}" style="--i:${i}">${shape}</g>`).join("");

const SERVICES = {
  // Notebook: a página se monta, bloco a bloco
  site: () => r(26, 62, 148, 106, 1, 8) + r(34, 70, 132, 90, 2, 2) + r(34, 70, 132, 14, 3) + c(42, 77, 2.5, 2) + c(50, 77, 2.5, 2) +
    step([r(44, 94, 56, 34, 1), r(110, 94, 46, 7, 4), r(110, 106, 46, 7, 4), r(110, 118, 26, 10, 3), r(44, 138, 30, 12, 4), r(82, 138, 30, 12, 4), r(120, 138, 36, 12, 4)], "draw-pop") +
    '<path d="M18 168H182L192 184Q192 190 186 190H14Q8 190 8 184Z" class="d4"/>' + r(84, 168, 32, 6, 1, 2),
  // Painel: as barras crescem
  sistema: () => r(84, 140, 32, 36, 4) + r(56, 176, 88, 14, 4, 4) + r(10, 28, 180, 122, 1, 8) + r(18, 36, 164, 106, 2, 2) + r(18, 36, 34, 106, 3) +
    r(25, 46, 20, 5, 2) + r(25, 58, 20, 5, 2) + r(25, 70, 20, 5, 2) +
    step([r(64, 104, 14, 28, 1), r(84, 86, 14, 46, 1), r(104, 96, 14, 36, 1), r(124, 70, 14, 62, 3), r(144, 80, 14, 52, 1)], "draw-grow") +
    r(64, 48, 50, 7, 4) + r(64, 60, 30, 5, 4),
  // Celular: o aviso chega e a lista entra
  app: () => r(56, 14, 88, 176, 1, 14) + r(63, 28, 74, 142, 2, 3) +
    `<g class="draw-drop">${r(63, 28, 74, 44, 3)}${c(81, 50, 9, 2)}${r(95, 43, 32, 5, 2)}${r(95, 53, 22, 5, 2)}</g>` +
    step([r(71, 82, 58, 16, 4), r(71, 104, 58, 16, 4), r(71, 126, 58, 16, 4), r(71, 150, 58, 13, 1)], "draw-pop") + r(88, 177, 24, 4, 2, 2),
  // Console portátil: o personagem pula o obstáculo
  jogo: () => r(6, 82, 188, 108, 1, 26) + r(52, 94, 96, 72, 2, 3) + r(20, 122, 24, 8, 4) + r(28, 114, 8, 24, 4) +
    c(164, 118, 7, 3, " draw-press") + c(176, 134, 7, 4) + r(52, 150, 96, 16, 3) + r(106, 138, 16, 12, 4) +
    `<g class="draw-jump">${r(62, 130, 8, 8, 1)}${r(78, 130, 8, 8, 1)}${r(62, 138, 24, 12, 1)}${r(86, 142, 8, 8, 1)}</g>` +
    r(66, 106, 6, 6, 3) + r(122, 104, 6, 6, 3) + r(84, 174, 32, 5, 4, 2),
  // Robô: acena, pisca e a engrenagem gira
  automacao: () => r(97, 14, 6, 26, 4) + c(100, 14, 8, 3, " draw-glow") + r(50, 36, 100, 66, 1, 12) + r(60, 50, 80, 36, 2, 6) +
    `<g class="draw-blink">${c(82, 68, 8, 3)}${c(118, 68, 8, 3)}</g>` + r(40, 108, 120, 62, 4, 10) + r(26, 114, 12, 42, 1, 6) +
    `<g class="draw-wave">${r(162, 114, 12, 42, 1, 6)}</g>` + r(54, 120, 44, 38, 1, 3) + r(60, 127, 32, 5, 2) + r(60, 137, 22, 5, 2) +
    `<g class="draw-turn">${[0, 45, 90, 135].map((a) => `<rect x="126.5" y="122" width="7" height="34" class="d3" transform="rotate(${a} 130 139)"/>`).join("")}${c(130, 139, 13, 3)}${c(130, 139, 5.5, 4)}</g>` +
    r(56, 170, 28, 20, 1, 4) + r(116, 170, 28, 20, 1, 4),
};
function service(id) {
  if (!SERVICES[id]) throw new Error(`drawing: serviço sem desenho "${id}" (use ${Object.keys(SERVICES).join(", ")})`);
  return svg("0 0 200 190", SERVICES[id](), ' class="service__drawing"');
}

const DRAWINGS = {
  stars,
  "city-far": () => city(11, 300, false),
  "city-near": () => city(29, 250, true),
  rooftops,
  perch,
  "cat-tail": catTail,
  planet,
  stamp,
  service,
};

/** Desenho pelo nome. Nome errado para o build, com a lista dos que existem. */
function drawing(name, ...args) {
  if (!DRAWINGS[name]) throw new Error(`drawing: "${name}" não existe (use ${Object.keys(DRAWINGS).join(", ")})`);
  return DRAWINGS[name](...args);
}

module.exports = { drawing };
