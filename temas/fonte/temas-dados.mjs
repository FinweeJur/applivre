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
    descricao: 'Laranja-pequi, amarelo-candeia e marrom quente; inspirado no fruto símbolo do Cerrado.',
    bg: '#3D1608',
    surface: '#55200E',
    surface2: '#652712',
    text: '#FFF4E6',
    soft: '#FFD0A8',
    primary: '#FF7A1A',
    primaryInk: '#1A0902',
    accent: '#FFD23F',
    accentInk: '#1A1200',
    focus: '#FFD23F',
    border: '#9A4A1F'
  },
  {
    id: 'cerrado',
    nome: 'Cerrado',
    tipo: 'Bioma',
    descricao: 'Areia clara, terracota e amarelo-ipê; solos e flora do Cerrado.',
    bg: '#F3DFBE',
    surface: '#FFF4DE',
    surface2: '#E8CFA5',
    text: '#2B1708',
    soft: '#5C3A1D',
    primary: '#C2410C',
    primaryInk: '#FFFFFF',
    accent: '#FFB703',
    accentInk: '#221600',
    focus: '#7C2D12',
    border: '#8A5A33'
  },
  {
    id: 'mata-atlantica',
    nome: 'Mata Atlântica',
    tipo: 'Bioma',
    descricao: 'Verde-serra, dourado-mico e rosa-flamboyant; floresta e biodiversidade.',
    bg: '#062E22',
    surface: '#0B4433',
    surface2: '#105542',
    text: '#F2FFF8',
    soft: '#B8F0D1',
    primary: '#22C55E',
    primaryInk: '#042014',
    accent: '#FFD700',
    accentInk: '#1A1400',
    focus: '#FFD700',
    border: '#1F7A5A'
  },
  {
    id: 'caatinga',
    nome: 'Caatinga',
    tipo: 'Bioma',
    descricao: 'Verde-oliva, âmbar-mandacaru e amarelo do sol do sertão; semiárido.',
    bg: '#252B0A',
    surface: '#363F0F',
    surface2: '#475216',
    text: '#FFFBEA',
    soft: '#E2E3A3',
    primary: '#F2B705',
    primaryInk: '#1B1500',
    accent: '#FFE45C',
    accentInk: '#1A1600',
    focus: '#FFE45C',
    border: '#66731F'
  },
  {
    id: 'pantanal',
    nome: 'Pantanal',
    tipo: 'Bioma',
    descricao: 'Azul-água, dourado-tuiuiú e turquesa; águas, corixos e fauna do Pantanal.',
    bg: '#052C3F',
    surface: '#0A3F58',
    surface2: '#0F516F',
    text: '#EFFCFF',
    soft: '#A9E8F7',
    primary: '#06B6D4',
    primaryInk: '#03202B',
    accent: '#FBBF24',
    accentInk: '#1A1400',
    focus: '#FBBF24',
    border: '#177396'
  },
  {
    id: 'manguebeat',
    nome: 'Manguebeat',
    tipo: 'Bioma',
    descricao: 'Vermelho-caranguejo, dourado-lampião e verde-maré; manguezal e cultura popular.',
    bg: '#3B0814',
    surface: '#56101F',
    surface2: '#6B1528',
    text: '#FFF2E8',
    soft: '#FFC4B4',
    primary: '#FF4055',
    primaryInk: '#1F0409',
    accent: '#FFD400',
    accentInk: '#1A1400',
    focus: '#FFD400',
    border: '#93293C'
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
