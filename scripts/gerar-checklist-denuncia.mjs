// Gera o PDF "Checklist de denúncia" usado em /denuncias.
// Sem dependências externas: escreve um PDF A4 de 2 páginas com vetores e
// fontes padrão (Helvetica), usando as cores do site.
//
// Uso: node scripts/gerar-checklist-denuncia.mjs
// Saída: public/checklist-denuncia-patinhas-unidas.pdf

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PAGE_W = 595.28;
const PAGE_H = 841.89;

const C = {
  creme: [1, 0.973, 0.937],
  branco: [1, 1, 1],
  laranja: [0.91, 0.514, 0.165],
  laranjaClaro: [0.992, 0.933, 0.855],
  terracota: [0.725, 0.11, 0.11],
  terracotaDark: [0.545, 0.078, 0.078],
  marrom: [0.357, 0.227, 0.161],
  marromDark: [0.239, 0.153, 0.11],
  preto: [0.11, 0.078, 0.063],
  cinza: [0.42, 0.36, 0.32],
  linha: [0.82, 0.76, 0.7],
};

// Larguras AFM (por 1000 unidades) das fontes Helvetica/Helvetica-Bold.
const W_REG = {
  " ": 278, "!": 278, '"': 355, "#": 556, $: 556, "%": 889, "&": 667, "'": 191,
  "(": 333, ")": 333, "*": 389, "+": 584, ",": 278, "-": 333, ".": 278, "/": 278,
  "0": 556, "1": 556, "2": 556, "3": 556, "4": 556, "5": 556, "6": 556, "7": 556,
  "8": 556, "9": 556, ":": 278, ";": 278, "<": 584, "=": 584, ">": 584, "?": 556,
  "@": 1015, A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722,
  I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722,
  S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611, "[": 278,
  "\\": 278, "]": 278, "^": 469, _: 556, "`": 333, a: 556, b: 556, c: 500, d: 556,
  e: 556, f: 278, g: 556, h: 556, i: 222, j: 222, k: 500, l: 222, m: 833, n: 556,
  o: 556, p: 556, q: 556, r: 333, s: 500, t: 278, u: 556, v: 500, w: 722, x: 500,
  y: 500, z: 500, "{": 334, "|": 260, "}": 334, "~": 584,
};

const W_BOLD = {
  " ": 278, "!": 333, '"': 474, "#": 556, $: 556, "%": 889, "&": 722, "'": 238,
  "(": 333, ")": 333, "*": 389, "+": 584, ",": 278, "-": 333, ".": 278, "/": 278,
  "0": 556, "1": 556, "2": 556, "3": 556, "4": 556, "5": 556, "6": 556, "7": 556,
  "8": 556, "9": 556, ":": 333, ";": 333, "<": 584, "=": 584, ">": 584, "?": 611,
  "@": 975, A: 722, B: 722, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722,
  I: 278, J: 556, K: 722, L: 611, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722,
  S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611, "[": 333,
  "\\": 278, "]": 333, "^": 584, _: 556, "`": 333, a: 556, b: 611, c: 556, d: 611,
  e: 556, f: 333, g: 611, h: 611, i: 278, j: 278, k: 556, l: 278, m: 889, n: 611,
  o: 611, p: 611, q: 611, r: 389, s: 556, t: 333, u: 611, v: 556, w: 778, x: 556,
  y: 556, z: 500, "{": 389, "|": 280, "}": 389, "~": 584,
};

const f = (n) => Number(n.toFixed(2)).toString();
const esc = (s) => s.replace(/[\\()]/g, (m) => `\\${m}`);
const cor = (c, stroke = false) =>
  `${c[0].toFixed(3)} ${c[1].toFixed(3)} ${c[2].toFixed(3)} ${stroke ? "RG" : "rg"}`;

function largura(texto, tamanho, negrito) {
  const tabela = negrito ? W_BOLD : W_REG;
  let total = 0;
  for (const ch of texto) {
    const base = ch.normalize("NFD")[0];
    total += tabela[ch] ?? tabela[base] ?? 556;
  }
  return (total * tamanho) / 1000;
}

function quebrar(texto, maxWidth, tamanho, negrito) {
  const palavras = texto.split(/\s+/);
  const linhas = [];
  let atual = "";
  for (const palavra of palavras) {
    const teste = atual ? `${atual} ${palavra}` : palavra;
    if (largura(teste, tamanho, negrito) <= maxWidth || !atual) {
      atual = teste;
    } else {
      linhas.push(atual);
      atual = palavra;
    }
  }
  if (atual) linhas.push(atual);
  return linhas;
}

function novaPagina() {
  const ops = [cor(C.creme), `0 0 ${f(PAGE_W)} ${f(PAGE_H)} re f`];
  return { ops };
}

function texto(pagina, conteudo, x, topo, opcoes = {}) {
  const {
    tamanho = 10,
    negrito = false,
    italico = false,
    corTexto = C.preto,
    alinhamento = "left",
    maxWidth,
    entrelinha = 1.35,
  } = opcoes;
  const fonte = italico ? (negrito ? "F4" : "F3") : negrito ? "F2" : "F1";
  const linhas = maxWidth ? quebrar(conteudo, maxWidth, tamanho, negrito) : [conteudo];
  let cursor = topo;
  for (const linha of linhas) {
    const w = largura(linha, tamanho, negrito);
    const tx = alinhamento === "center" ? x - w / 2 : alinhamento === "right" ? x - w : x;
    pagina.ops.push(
      "BT",
      `/${fonte} ${f(tamanho)} Tf`,
      cor(corTexto),
      `1 0 0 1 ${f(tx)} ${f(PAGE_H - cursor)} Tm`,
      `(${esc(linha)}) Tj`,
      "ET"
    );
    cursor += tamanho * entrelinha;
  }
  return cursor;
}

function textoRico(pagina, partes, x, topo, tamanho = 9) {
  let cursor = x;
  for (const parte of partes) {
    texto(pagina, parte.texto, cursor, topo, {
      tamanho,
      negrito: parte.negrito ?? false,
      corTexto: parte.corTexto ?? C.preto,
    });
    cursor += largura(parte.texto, tamanho, parte.negrito ?? false);
  }
}

function retangulo(pagina, x, topo, w, h, opcoes = {}) {
  const { fill, stroke, lw = 1, raio = 0 } = opcoes;
  const y = PAGE_H - topo - h;
  const r = Math.min(raio, w / 2, h / 2);
  if (r <= 0) {
    pagina.ops.push(`${f(x)} ${f(y)} ${f(w)} ${f(h)} re`);
  } else {
    const k = 0.5522847498;
    const kr = k * r;
    pagina.ops.push(
      `${f(x + r)} ${f(y)} m`,
      `${f(x + w - r)} ${f(y)} l`,
      `${f(x + w - r + kr)} ${f(y)} ${f(x + w)} ${f(y + r - kr)} ${f(x + w)} ${f(y + r)} c`,
      `${f(x + w)} ${f(y + h - r)} l`,
      `${f(x + w)} ${f(y + h - r + kr)} ${f(x + w - r + kr)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)} c`,
      `${f(x + r)} ${f(y + h)} l`,
      `${f(x + r - kr)} ${f(y + h)} ${f(x)} ${f(y + h - r + kr)} ${f(x)} ${f(y + h - r)} c`,
      `${f(x)} ${f(y + r)} l`,
      `${f(x)} ${f(y + r - kr)} ${f(x + r - kr)} ${f(y)} ${f(x + r)} ${f(y)} c`,
      "h"
    );
  }
  if (fill && stroke) {
    pagina.ops.push(cor(fill), cor(stroke, true), `${f(lw)} w`, "B");
  } else if (fill) {
    pagina.ops.push(cor(fill), "f");
  } else if (stroke) {
    pagina.ops.push(cor(stroke, true), `${f(lw)} w`, "S");
  }
}

function linha(pagina, x1, topo1, x2, topo2, opcoes = {}) {
  const { corLinha = C.marrom, lw = 1, tracejado } = opcoes;
  pagina.ops.push(cor(corLinha, true), `${f(lw)} w`);
  if (tracejado) pagina.ops.push(`[${tracejado.join(" ")}] 0 d`);
  pagina.ops.push(
    `${f(x1)} ${f(PAGE_H - topo1)} m ${f(x2)} ${f(PAGE_H - topo2)} l S`
  );
  if (tracejado) pagina.ops.push("[] 0 d");
}

function elipse(pagina, cx, topo, rx, ry, corElipse) {
  const cy = PAGE_H - topo;
  const k = 0.5522847498;
  const kx = k * rx;
  const ky = k * ry;
  pagina.ops.push(
    `${f(cx + rx)} ${f(cy)} m`,
    `${f(cx + rx)} ${f(cy + ky)} ${f(cx + kx)} ${f(cy + ry)} ${f(cx)} ${f(cy + ry)} c`,
    `${f(cx - kx)} ${f(cy + ry)} ${f(cx - rx)} ${f(cy + ky)} ${f(cx - rx)} ${f(cy)} c`,
    `${f(cx - rx)} ${f(cy - ky)} ${f(cx - kx)} ${f(cy - ry)} ${f(cx)} ${f(cy - ry)} c`,
    `${f(cx + kx)} ${f(cy - ry)} ${f(cx + rx)} ${f(cy - ky)} ${f(cx + rx)} ${f(cy)} c`,
    "h",
    cor(corElipse),
    "f"
  );
}

function pata(pagina, cx, topo, escala, corPata) {
  elipse(pagina, cx, topo, 8 * escala, 6.5 * escala, corPata);
  const dedos = [
    [cx - 9 * escala, topo - 7 * escala],
    [cx - 3 * escala, topo - 10 * escala],
    [cx + 3 * escala, topo - 10 * escala],
    [cx + 9 * escala, topo - 7 * escala],
  ];
  for (const [x, y] of dedos) {
    elipse(pagina, x, y, 3.1 * escala, 3.1 * escala, corPata);
  }
}

function checkbox(pagina, x, topo, tamanho = 10) {
  retangulo(pagina, x, topo - tamanho + 2.2, tamanho, tamanho, {
    stroke: C.marrom,
    lw: 0.9,
    raio: 2,
  });
}

function cabecalho(pagina, { atual, total, compacto = false }) {
  const altura = compacto ? 70 : 96;
  const raio = altura / 2 - 6;
  retangulo(pagina, 0, 0, PAGE_W, altura, { fill: C.terracota });
  elipse(pagina, PAGE_W - 24, altura / 2, raio, raio, C.terracotaDark);

  pata(pagina, 48, compacto ? 35 : 48, compacto ? 0.85 : 1.1, C.branco);
  texto(pagina, "Patinhas Unidas", 78, compacto ? 38 : 46, {
    tamanho: compacto ? 16 : 19,
    negrito: true,
    corTexto: C.branco,
  });
  texto(pagina, "Resgate, cuidado e adoção responsável", 78, compacto ? 52 : 61, {
    tamanho: 7.5,
    corTexto: C.laranjaClaro,
  });
  texto(pagina, "CHECKLIST DE DENÚNCIA", PAGE_W - 100, compacto ? 38 : 47, {
    tamanho: 8,
    negrito: true,
    corTexto: C.branco,
    alinhamento: "right",
  });
  texto(pagina, `Página ${atual} de ${total}`, PAGE_W - 100, compacto ? 52 : 61, {
    tamanho: 8,
    corTexto: C.laranjaClaro,
    alinhamento: "right",
  });
}

function rodape(pagina, { atual, total, topoLinha }) {
  linha(pagina, 48, topoLinha, PAGE_W - 48, topoLinha, {
    corLinha: C.linha,
    lw: 0.8,
  });
  texto(pagina, "Documento orientativo. Em emergência, ligue 190.", 48, topoLinha + 14, {
    tamanho: 7.5,
    corTexto: C.cinza,
  });
  texto(pagina, `Patinhas Unidas PP - ${atual}/${total}`, PAGE_W - 48, topoLinha + 14, {
    tamanho: 7.5,
    corTexto: C.cinza,
    alinhamento: "right",
  });
}

function secaoChecklist(pagina, topo, titulo, itens) {
  texto(pagina, titulo, 48, topo, {
    tamanho: 10.5,
    negrito: true,
    corTexto: C.marromDark,
  });
  let cursor = topo + 18;
  for (const item of itens) {
    checkbox(pagina, 49, cursor);
    const fim = texto(pagina, item, 68, cursor, {
      tamanho: 9.2,
      corTexto: C.preto,
      maxWidth: 479,
      entrelinha: 1.35,
    });
    cursor = Math.max(cursor + 17, fim + 5);
  }
  return cursor;
}

/* ------------------------------ Página 1 ------------------------------ */

const p1 = novaPagina();
cabecalho(p1, { atual: 1, total: 2 });

texto(p1, "Checklist para denúncia de maus-tratos", 48, 140, {
  tamanho: 20,
  negrito: true,
  corTexto: C.terracota,
});
texto(
  p1,
  "Use este checklist para organizar as informações antes de procurar um canal oficial. Você não precisa preencher tudo para pedir ajuda: cada detalhe já contribui.",
  48,
  162,
  { tamanho: 9.5, corTexto: C.preto, maxWidth: 499, entrelinha: 1.45 }
);

retangulo(p1, 48, 202, 499, 40, { fill: C.laranjaClaro, raio: 8 });
retangulo(p1, 48, 202, 4, 40, { fill: C.laranja, raio: 2 });
texto(
  p1,
  "Você não precisa ter todas as informações para denunciar. Se tiver dúvidas, fale com a Patinhas Unidas.",
  64,
  219,
  { tamanho: 9, corTexto: C.marromDark, maxWidth: 465, entrelinha: 1.4 }
);

pata(p1, 54, 273, 0.55, C.terracota);
texto(p1, "Informações para reunir", 68, 277, {
  tamanho: 11.5,
  negrito: true,
  corTexto: C.terracota,
});
linha(p1, 48, 284, PAGE_W - 48, 284, { corLinha: C.linha, lw: 0.8 });

let topo = 296;
topo = secaoChecklist(p1, topo, "1. Localização", [
  "Endereço completo ou ponto de referência",
  "Bairro, cidade e, se possível, CEP",
  "Nome do local (residência, comércio, terreno etc.)",
]);
topo += 12;
topo = secaoChecklist(p1, topo, "2. O que está acontecendo", [
  "Descrição objetiva da situação observada",
  "Há quanto tempo isso acontece, se souber",
]);
topo += 12;
topo = secaoChecklist(p1, topo, "3. Data e horário", [
  "Data aproximada da ocorrência",
  "Horário em que costuma acontecer",
]);
topo += 12;
topo = secaoChecklist(p1, topo, "4. Sobre o animal", [
  "Espécie, porte e características (cor, pelagem, marcas)",
  "Quantidade de animais envolvidos",
  "Condições em que o animal se encontra",
]);

retangulo(p1, 48, 606, 499, 140, {
  fill: C.branco,
  stroke: C.linha,
  lw: 0.8,
  raio: 10,
});
texto(p1, "Anotações", 64, 628, {
  tamanho: 10.5,
  negrito: true,
  corTexto: C.marromDark,
});
for (let i = 0; i < 4; i += 1) {
  const y = 656 + i * 22;
  linha(p1, 64, y, PAGE_W - 64, y, {
    corLinha: C.linha,
    lw: 0.7,
    tracejado: [2, 2],
  });
}

rodape(p1, { atual: 1, total: 2, topoLinha: 772 });

/* ------------------------------ Página 2 ------------------------------ */

const p2 = novaPagina();
cabecalho(p2, { atual: 2, total: 2, compacto: true });

texto(p2, "Continue reunindo as informações", 48, 108, {
  tamanho: 16,
  negrito: true,
  corTexto: C.terracota,
});
texto(
  p2,
  "Marque o que já tiver. O que faltar pode ser complementado depois, com a orientação de um canal oficial.",
  48,
  128,
  { tamanho: 9, corTexto: C.cinza, maxWidth: 499, entrelinha: 1.4 }
);

let topo2 = 162;
topo2 = secaoChecklist(p2, topo2, "5. Possível responsável", [
  "Nome ou características de quem maltrata, se souber",
  "Relação com o animal ou com o local",
]);
topo2 += 10;
topo2 = secaoChecklist(p2, topo2, "6. Evidências", [
  "Fotos e vídeos obtidos com segurança, sem se expor",
  "Anotações, áudios ou outros registros",
  "Nunca coloque sua segurança em risco para conseguir imagens",
]);
topo2 += 10;
topo2 = secaoChecklist(p2, topo2, "7. Testemunhas", [
  "Nome e contato de quem presenciou, se autorizado",
  "Pessoas que podem confirmar a situação",
]);
topo2 += 10;
topo2 = secaoChecklist(p2, topo2, "8. Seus dados (opcional)", [
  "Nome e um contato para retorno, se quiser se identificar",
  "Forma de contato preferida (telefone, e-mail ou WhatsApp)",
]);

// Dicas de segurança
retangulo(p2, 48, 438, 499, 88, { fill: C.laranjaClaro, raio: 10 });
retangulo(p2, 48, 438, 4, 88, { fill: C.terracota, raio: 2 });
texto(p2, "Dicas de segurança", 64, 458, {
  tamanho: 10.5,
  negrito: true,
  corTexto: C.terracota,
});
const dicas = [
  "Nunca confronte quem está maltratando nem se coloque em risco.",
  "Registre fotos e vídeos apenas de um local seguro e sem expor outras pessoas.",
  "Guarde protocolos, nomes e datas dos contatos que fizer.",
];
dicas.forEach((dica, indice) => {
  const y = 476 + indice * 15;
  elipse(p2, 62, y - 3, 2.2, 2.2, C.terracota);
  texto(p2, dica, 72, y, { tamanho: 8.8, corTexto: C.preto, maxWidth: 459 });
});

// Canais de denúncia
retangulo(p2, 48, 544, 499, 156, {
  fill: C.branco,
  stroke: C.linha,
  lw: 0.8,
  raio: 10,
});
texto(p2, "Canais de denúncia", 64, 566, {
  tamanho: 11,
  negrito: true,
  corTexto: C.terracota,
});
const canais = [
  ["190", " - Polícia Militar: ", "emergências e flagrantes."],
  ["181", " - Disque Denúncia: ", "denúncia anônima, onde disponível."],
  ["DEPAI", " - Delegacia Eletrônica de Proteção Animal: ", "registro online, onde disponível."],
  ["197", " - Polícia Civil: ", "boletim de ocorrência."],
  ["MP", " - Ministério Público: ", "orientação e acompanhamento."],
];
canais.forEach(([destaque, meio, fim], indice) => {
  const y = 586 + indice * 15;
  textoRico(
    p2,
    [
      { texto: destaque, negrito: true, corTexto: C.terracota },
      { texto: meio, negrito: true, corTexto: C.marromDark },
      { texto: fim, corTexto: C.preto },
    ],
    64,
    y,
    8.8
  );
});
texto(
  p2,
  "Canais e procedimentos variam conforme a cidade e o estado. Confirme a disponibilidade na sua região. Em caso de dúvida, fale com a Patinhas Unidas.",
  64,
  668,
  { tamanho: 8, corTexto: C.cinza, maxWidth: 467, entrelinha: 1.35 }
);

// Apoio
retangulo(p2, 48, 714, 499, 70, { fill: C.terracota, raio: 10 });
pata(p2, 66, 736, 0.65, C.laranjaClaro);
texto(p2, "Precisa de ajuda? Fale com a Patinhas Unidas.", 82, 740, {
  tamanho: 11.5,
  negrito: true,
  corTexto: C.branco,
});
texto(p2, "Instagram: @patinhasunidaspp   |   WhatsApp: (11) 99999-0000", 82, 757, {
  tamanho: 8.5,
  corTexto: C.branco,
});
texto(
  p2,
  "Orientação gratuita, sem julgamentos. Em emergência, ligue 190.",
  82,
  771,
  { tamanho: 7.5, corTexto: C.laranjaClaro }
);

rodape(p2, { atual: 2, total: 2, topoLinha: 800 });

/* --------------------------- Montagem do PDF --------------------------- */

function stream(conteudo) {
  return `<< /Length ${Buffer.byteLength(conteudo, "latin1")} >>\nstream\n${conteudo}\nendstream`;
}

const conteudo1 = p1.ops.join("\n");
const conteudo2 = p2.ops.join("\n");

const objetos = {
  1: "<< /Type /Catalog /Pages 2 0 R >>",
  2: "<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>",
  3: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R /F4 8 0 R >> >> /Contents 9 0 R >>`,
  4: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R /F4 8 0 R >> >> /Contents 10 0 R >>`,
  5: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
  6: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
  7: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>",
  8: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-BoldOblique /Encoding /WinAnsiEncoding >>",
  9: stream(conteudo1),
  10: stream(conteudo2),
  11: "<< /Title (Checklist para denúncia de maus-tratos) /Author (Patinhas Unidas PP) /Subject (Checklist para organizar uma denúncia de maus-tratos contra animais) /Creator (Patinhas Unidas PP) >>",
};

let pdf = "%PDF-1.4\n";
const offsets = [];
for (let i = 1; i <= 11; i += 1) {
  offsets[i] = Buffer.byteLength(pdf, "latin1");
  pdf += `${i} 0 obj\n${objetos[i]}\nendobj\n`;
}

const inicioXref = Buffer.byteLength(pdf, "latin1");
pdf += `xref\n0 12\n0000000000 65535 f \n`;
for (let i = 1; i <= 11; i += 1) {
  pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
}
pdf += `trailer\n<< /Size 12 /Root 1 0 R /Info 11 0 R >>\nstartxref\n${inicioXref}\n%%EOF\n`;

for (const ch of pdf) {
  if (ch.charCodeAt(0) > 255) {
    throw new Error(`Caractere fora do latin1/WinAnsi: ${ch} (U+${ch.codePointAt(0).toString(16)})`);
  }
}

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const destino = resolve(raiz, "public/checklist-denuncia-patinhas-unidas.pdf");
mkdirSync(dirname(destino), { recursive: true });
writeFileSync(destino, Buffer.from(pdf, "latin1"));
console.log(`PDF gerado: ${destino}`);
