import { neon } from '@neondatabase/serverless';

// Guarda as entregas no Postgres (Neon) e devolve um link curto com o nome do cliente.
const sql = neon(process.env.DATABASE_URL!);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8' } });

/** "Rodrigo Lima e Ariadne Reis" → "rodrigo-ariadne". */
function slugFrom(client: string): string {
  const names = client
    .trim()
    .split(/\s+(?:e|&)\s+/i)
    .map((person) => person.split(/\s+/)[0]);
  const slug = names
    .join(' ')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return slug || 'entrega';
}

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get('slug') ?? '';
  if (!/^[a-z0-9-]{1,50}$/.test(slug)) return json({ error: 'not_found' }, 404);
  const rows = await sql`SELECT data FROM deliveries WHERE slug = ${slug}`;
  return rows.length ? json(rows[0].data) : json({ error: 'not_found' }, 404);
}

export async function POST(request: Request) {
  if (!process.env.ADMIN_PASSWORD || request.headers.get('x-admin-password') !== process.env.ADMIN_PASSWORD) {
    return json({ error: 'unauthorized' }, 401);
  }
  const data = await request.json().catch(() => null);
  if (!data || typeof data.client !== 'string' || typeof data.driveUrl !== 'string' || !['fotos', 'video', 'ambos'].includes(data.kind)) {
    return json({ error: 'invalid' }, 400);
  }
  const base = slugFrom(data.client);
  // Se o nome já existe, tenta rodrigo-ariadne-2, -3...
  for (let n = 1; n < 100; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const rows = await sql`INSERT INTO deliveries (slug, data) VALUES (${slug}, ${JSON.stringify(data)}::jsonb) ON CONFLICT DO NOTHING RETURNING slug`;
    if (rows.length) return json({ slug }, 201);
  }
  return json({ error: 'conflict' }, 409);
}
