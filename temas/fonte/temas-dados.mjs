// Catálogo dos temas visuais do AppLivre.
// Seis paletas de bioma adaptadas do sistema de temas do Controle Popular
// (Pequi, Cerrado, Mata Atlântica, Caatinga, Pantanal e Manguebeat) + os três
// modos base do AppLivre (Claro, Escuro e Alto contraste).
// Os contrastes exibidos em /temas são calculados pela fórmula de luminância
// relativa do WCAG no gerador — nunca estimados.

export const TEMAS = [
  {
    id: 'pequi',
    nome: 'Pequi',
    tipo: 'Bioma',
    descricao: 'Laranja-pequi, amarelo-candeia e preto quente; inspirado no fruto símbolo do Cerrado.',
    bg: '#0d0b08',
    surface: '#171310',
    surface2: '#1e1915',
    text: '#f7f0e6',
    soft: '#cbbda9',
    primary: '#f2701d',
    primaryInk: '#140d06',
    accent: '#e4b33c',
    accentInk: '#1a1408',
    focus: '#e4b33c',
    border: '#3a3129'
  },
  {
    id: 'cerrado',
    nome: 'Cerrado',
    tipo: 'Bioma',
    descricao: 'Terracota, amarelo-ipê e marrom de terra; solos e flora do Cerrado.',
    bg: '#1a1208',
    surface: '#231a0f',
    surface2: '#2c2114',
    text: '#f5e6d0',
    soft: '#c4a882',
    primary: '#c97b5a',
    primaryInk: '#1a0e06',
    accent: '#ffc300',
    accentInk: '#1a1400',
    focus: '#ffc300',
    border: '#3d2e1e'
  },
  {
    id: 'mata-atlantica',
    nome: 'Mata Atlântica',
    tipo: 'Bioma',
    descricao: 'Verde-serra, dourado-mico e rosa-flamboyant; floresta e biodiversidade.',
    bg: '#0a1208',
    surface: '#111a0f',
    surface2: '#182114',
    text: '#e8f0e4',
    soft: '#a8c4a0',
    primary: '#3a6b35',
    primaryInk: '#ffffff',
    accent: '#ffd700',
    accentInk: '#1a1800',
    focus: '#ffd700',
    border: '#253320'
  },
  {
    id: 'caatinga',
    nome: 'Caatinga',
    tipo: 'Bioma',
    descricao: 'Âmbar-mandacaru, amarelo do sol do sertão e verde-palma; semiárido.',
    bg: '#161007',
    surface: '#1e170c',
    surface2: '#271f12',
    text: '#f7ede1',
    soft: '#cbb696',
    primary: '#d97724',
    primaryInk: '#180e04',
    accent: '#eab308',
    accentInk: '#1a1400',
    focus: '#eab308',
    border: '#382b19'
  },
  {
    id: 'pantanal',
    nome: 'Pantanal',
    tipo: 'Bioma',
    descricao: 'Azul-água, dourado-tuiuiú e turquesa; águas, corixos e fauna do Pantanal.',
    bg: '#071318',
    surface: '#0e1e24',
    surface2: '#162930',
    text: '#e0f2fe',
    soft: '#93c5fd',
    primary: '#0284c7',
    primaryInk: '#ffffff',
    accent: '#f59e0b',
    accentInk: '#1a1400',
    focus: '#38bdf8',
    border: '#1e3a47'
  },
  {
    id: 'manguebeat',
    nome: 'Manguebeat',
    tipo: 'Bioma',
    descricao: 'Vermelho-caranguejo, dourado-lampião e verde-maré; manguezal e cultura popular.',
    bg: '#0c1310',
    surface: '#161f19',
    surface2: '#1e2a22',
    text: '#f5f0e4',
    soft: '#cdbfa8',
    primary: '#ee5b3b',
    primaryInk: '#1a0a06',
    accent: '#f2b705',
    accentInk: '#1a1400',
    focus: '#ffcb47',
    border: '#2e3b32'
  },
  {
    id: 'claro',
    nome: 'Claro',
    tipo: 'Base',
    descricao: 'Creme, tinta e amarelo: a identidade padrão do AppLivre.',
    bg: '#FFF5EE',
    surface: '#FFFFFF',
    surface2: '#FFFBF2',
    text: '#111111',
    soft: '#453F39',
    primary: '#FFD400',
    primaryInk: '#111111',
    accent: '#FFD400',
    accentInk: '#111111',
    focus: '#0044CC',
    border: '#111111'
  },
  {
    id: 'escuro',
    nome: 'Escuro',
    tipo: 'Base',
    descricao: 'Grafite quente com tinta creme e amarelo, para ler à noite sem ofuscar.',
    bg: '#141210',
    surface: '#1D1A17',
    surface2: '#141210',
    text: '#FFF5EE',
    soft: '#D9D0C6',
    primary: '#FFD400',
    primaryInk: '#111111',
    accent: '#FFD400',
    accentInk: '#111111',
    focus: '#FFD400',
    border: '#FFF5EE'
  },
  {
    id: 'alto',
    nome: 'Alto contraste',
    tipo: 'Base',
    descricao: 'Preto e branco puros com amarelo e ciano; contraste reforçado para leitura.',
    bg: '#000000',
    surface: '#000000',
    surface2: '#000000',
    text: '#FFFFFF',
    soft: '#FFFFFF',
    primary: '#FFFF00',
    primaryInk: '#000000',
    accent: '#FFFF00',
    accentInk: '#000000',
    focus: '#00FFFF',
    border: '#FFFFFF'
  }
];

/** Luminância relativa WCAG 2.x de uma cor hexadecimal. */
export function luminancia(hex) {
  const h = String(hex).replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  const rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

/** Razão de contraste WCAG entre duas cores. */
export function contraste(a, b) {
  const la = luminancia(a);
  const lb = luminancia(b);
  const claro = Math.max(la, lb);
  const escuro = Math.min(la, lb);
  return (claro + 0.05) / (escuro + 0.05);
}

export function temasValidos() {
  return TEMAS.map((t) => t.id);
}
