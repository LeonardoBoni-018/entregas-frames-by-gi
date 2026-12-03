export type DeliveryKind = 'fotos' | 'video' | 'ambos';

export interface Delivery {
  /** Tipo do material entregue: muda todos os textos da página. */
  kind: DeliveryKind;
  client: string;
  project: string;
  /** Data do trabalho, no formato AAAA-MM-DD. */
  date: string;
  driveUrl: string;
  /** Link de uma foto do Drive (ou de qualquer imagem pública) para a capa. Opcional. */
  coverUrl?: string;
  message: string;
  /** Data de validade do link do Drive, no formato AAAA-MM-DD. Opcional. */
  expires?: string;
}

interface KindCopy {
  label: string;
  eyebrow: string;
  title: (firstName: string) => string;
  defaultMessage: (project?: string) => string;
  cta: string;
  contents: string;
  steps: { title: string; text: string }[];
}

export const kindCopy: Record<DeliveryKind, KindCopy> = {
  fotos: {
    label: 'Fotos',
    eyebrow: 'Entrega de fotos',
    title: (name) => `${name}, suas fotos chegaram`,
    defaultMessage: () =>
      `Foi um prazer registrar esse momento com você. Cada foto foi escolhida e tratada com carinho para que você reviva tudo sempre que quiser.`,
    cta: 'Abrir minhas fotos',
    contents: 'Fotos em alta resolução',
    steps: [
      { title: 'Abra a pasta', text: 'Toque no botão e a pasta do Google Drive abre com todas as fotos.' },
      { title: 'Baixe em alta', text: 'Use "Fazer download" para salvar as fotos no tamanho original, sem perder qualidade.' },
      { title: 'Guarde uma cópia', text: 'Salve no computador ou na nuvem. O link do Drive tem prazo e não é um backup.' }
    ]
  },
  video: {
    label: 'Vídeo',
    eyebrow: 'Entrega de vídeo',
    title: (name) => `${name}, seu vídeo está pronto`,
    defaultMessage: () =>
      `Seu vídeo foi editado com cortes, ritmo e trilha pensados para emocionar. Assista com o som ligado.`,
    cta: 'Assistir meu vídeo',
    contents: 'Vídeo editado em alta qualidade',
    steps: [
      { title: 'Abra a pasta', text: 'Toque no botão e a pasta do Google Drive abre com o vídeo.' },
      { title: 'Baixe o original', text: 'A prévia do Drive é comprimida. Para postar, faça o download do arquivo.' },
      { title: 'Poste e marque', text: 'No Instagram, publique como Reels e marque @frames_by_gi.' }
    ]
  },
  ambos: {
    label: 'Fotos e vídeo',
    eyebrow: 'Entrega de fotos e vídeo',
    title: (name) => `${name}, suas fotos e vídeos chegaram`,
    defaultMessage: () =>
      `Tudo em um só lugar: as fotos tratadas uma a uma e o vídeo editado para você reviver cada detalhe.`,
    cta: 'Abrir fotos e vídeos',
    contents: 'Fotos em alta e vídeo editado',
    steps: [
      { title: 'Abra a pasta', text: 'Toque no botão e a pasta do Google Drive abre com as fotos e os vídeos.' },
      { title: 'Baixe tudo', text: 'Faça o download dos arquivos originais. A prévia do Drive tem qualidade menor.' },
      { title: 'Guarde e compartilhe', text: 'Salve uma cópia e marque @frames_by_gi quando postar.' }
    ]
  }
};

/** Primeiro nome; para casais ("Ana Lima e Pedro Reis") mantém os dois: "Ana e Pedro". */
export function firstName(client: string): string {
  const people = client.trim().split(/\s+(?:e|&)\s+/i);
  return people.map((person) => person.split(/\s+/)[0]).filter(Boolean).join(' e ') || 'Olá';
}

export function isDriveUrl(url: string): boolean {
  return /^https:\/\/(drive|docs)\.google\.com\//.test(url.trim());
}

/**
 * Converte um link de compartilhamento de arquivo do Drive em uma imagem que o navegador consegue exibir.
 * O arquivo precisa estar como "Qualquer pessoa com o link". Outros links passam sem mudança.
 */
export function coverImageSrc(url?: string): string | undefined {
  if (!url) return undefined;
  const id = url.match(/\/d\/([\w-]{10,})/)?.[1] ?? url.match(/[?&]id=([\w-]{10,})/)?.[1];
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w1600` : url;
}

export function formatDate(iso?: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return '';
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
}

// Links antigos (e a prévia do painel) levam os dados no próprio link, em base64url.
// Os links novos são curtos (/e/rodrigo-ariadne): os dados ficam no banco, via /api/deliveries.
export function encodeDelivery(delivery: Delivery): string {
  const bytes = new TextEncoder().encode(JSON.stringify(delivery));
  let binary = '';
  bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeDelivery(code: string): Delivery | null {
  try {
    const binary = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const data = JSON.parse(new TextDecoder().decode(bytes)) as Delivery;
    return data.kind in kindCopy && data.driveUrl ? data : null;
  } catch {
    return null;
  }
}

export function deliveryUrl(delivery: Delivery): string {
  return `${window.location.origin}/e/${encodeDelivery(delivery)}`;
}

export function slugUrl(slug: string): string {
  return `${window.location.origin}/e/${slug}`;
}

const PASSWORD_KEY = 'fbg-senha';

/** Salva a entrega no banco e devolve o slug. Pede a senha do painel na primeira vez. */
export async function createDelivery(delivery: Delivery): Promise<string | null> {
  for (let attempt = 0; attempt < 3; attempt++) {
    let password = '';
    try {
      password = localStorage.getItem(PASSWORD_KEY) ?? '';
    } catch {}
    if (!password) {
      password = window.prompt('Senha do painel:')?.trim() ?? '';
      if (!password) return null;
    }
    const response = await fetch('/api/deliveries', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-admin-password': password },
      body: JSON.stringify(delivery)
    });
    if (response.status === 401) {
      try {
        localStorage.removeItem(PASSWORD_KEY);
      } catch {}
      window.alert('Senha incorreta.');
      continue;
    }
    if (!response.ok) throw new Error(`Erro ${response.status}`);
    try {
      localStorage.setItem(PASSWORD_KEY, password);
    } catch {}
    return ((await response.json()) as { slug: string }).slug;
  }
  return null;
}

export async function fetchDelivery(slug: string): Promise<Delivery | null> {
  try {
    const response = await fetch(`/api/deliveries?slug=${encodeURIComponent(slug)}`);
    return response.ok ? ((await response.json()) as Delivery) : null;
  } catch {
    return null;
  }
}

// Histórico do painel, guardado só neste navegador.
const HISTORY_KEY = 'fbg-entregas';

export interface SavedDelivery {
  id: string;
  createdAt: string;
  delivery: Delivery;
  /** Link curto salvo no banco. Entregas antigas não têm. */
  slug?: string;
}

export function loadHistory(): SavedDelivery[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function saveHistory(items: SavedDelivery[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 30)));
}
