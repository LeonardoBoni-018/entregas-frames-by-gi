import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaWhatsapp } from 'react-icons/fa';
import { FiCheck, FiCopy, FiExternalLink, FiFilm, FiImage, FiLayers, FiRotateCcw, FiTrash2 } from 'react-icons/fi';
import exemploCapa from '../assets/exemplo-capa.jpeg';
import LogoBadge from '../components/LogoBadge';
import { site } from '../config';
import {
  createDelivery,
  deliveryUrl,
  slugUrl,
  encodeDelivery,
  firstName,
  formatDate,
  isDriveUrl,
  kindCopy,
  loadHistory,
  saveHistory,
  type Delivery,
  type DeliveryKind,
  type SavedDelivery
} from '../lib/delivery';
import { easeOutExpo } from '../lib/motion';

const kinds: { id: DeliveryKind; icon: typeof FiImage; hint: string }[] = [
  { id: 'fotos', icon: FiImage, hint: 'Ensaios, eventos, casamentos' },
  { id: 'video', icon: FiFilm, hint: 'Reels, stories, filmes' },
  { id: 'ambos', icon: FiLayers, hint: 'Pacote completo' }
];

const projectSuggestions = [
  'Ensaio gestante',
  'Ensaio feminino',
  'Ensaio de família',
  'Ensaio infantil',
  'Casamento',
  'Pré-wedding',
  'Making of da noiva',
  'Aniversário infantil',
  'Batizado',
  'Ensaio de posicionamento',
  'Palestra'
];

const input =
  'block min-h-[3.125rem] w-full min-w-0 appearance-none rounded-xl border border-line bg-white/70 px-4 py-3 text-mocha placeholder:text-cocoa/50 transition-[border-color,box-shadow] focus:border-rosewood focus:outline-none focus:ring-4 focus:ring-rosewood/10';

const empty = { client: '', project: '', date: '', driveUrl: '', coverUrl: '', message: '', expires: '' };

export default function Admin() {
  const [kind, setKind] = useState<DeliveryKind | null>(null);
  const [form, setForm] = useState(empty);
  const [messageEdited, setMessageEdited] = useState(false);
  const [touchedDrive, setTouchedDrive] = useState(false);
  const [generated, setGenerated] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [history, setHistory] = useState<SavedDelivery[]>(loadHistory);

  useEffect(() => {
    document.title = `Painel de entregas · ${site.name}`;
  }, []);

  const set = (field: keyof typeof empty) => (value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setGenerated(null);
  };

  // Enquanto a Gi não mexer na mensagem, ela acompanha o tipo e o nome do trabalho.
  const message = messageEdited || !kind ? form.message : kindCopy[kind].defaultMessage(form.project);

  const draft: Delivery | null = kind
    ? {
        kind,
        client: form.client.trim() || 'Nome do cliente',
        project: form.project.trim(),
        date: form.date,
        driveUrl: form.driveUrl.trim() || '#',
        coverUrl: form.coverUrl.trim() || undefined,
        message,
        expires: form.expires || undefined
      }
    : null;

  // A prévia recarrega só quando a digitação pausa, para a animação não reiniciar a cada letra.
  const draftCode = draft ? encodeDelivery(draft) : '';
  const [previewCode, setPreviewCode] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setPreviewCode(draftCode), 600);
    return () => clearTimeout(timer);
  }, [draftCode]);

  const driveValid = isDriveUrl(form.driveUrl);
  const canGenerate = Boolean(kind && form.client.trim() && driveValid);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  async function generate() {
    if (!draft || !canGenerate || saving) return;
    setSaving(true);
    setSaveError('');
    try {
      const slug = await createDelivery(draft);
      if (!slug) return;
      setGenerated(slugUrl(slug));
      const next = [{ id: crypto.randomUUID(), createdAt: new Date().toISOString(), delivery: draft, slug }, ...history];
      setHistory(next);
      saveHistory(next);
    } catch {
      setSaveError('Não foi possível salvar a entrega. Verifique a internet e tente de novo.');
    } finally {
      setSaving(false);
    }
  }

  async function copy(url: string) {
    await navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(null), 1800);
  }

  function removeFromHistory(id: string) {
    const next = history.filter((item) => item.id !== id);
    setHistory(next);
    saveHistory(next);
  }

  function fillExample() {
    setKind('fotos');
    setMessageEdited(false);
    setForm({
      ...empty,
      client: 'Mariana Souza',
      project: 'Ensaio gestante',
      date: '2026-11-15',
      driveUrl: 'https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUv',
      coverUrl: new URL(exemploCapa, window.location.origin).href,
      expires: '2027-02-15'
    });
    setGenerated(null);
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-ivory/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-[4.5rem] sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <LogoBadge className="h-10 w-10 sm:h-11 sm:w-11" />
            <span className="leading-tight">
              <span className="block whitespace-nowrap font-serif text-lg font-medium text-mocha sm:text-xl">{site.name}</span>
              <span className="block whitespace-nowrap text-xs text-cocoa sm:text-[0.8rem]">Painel de entregas</span>
            </span>
          </div>
          <button type="button" onClick={fillExample} className="shrink-0 whitespace-nowrap rounded-full border border-line px-3.5 py-2 text-sm text-rosewood transition-colors hover:bg-sand sm:border-transparent sm:px-4">
            <span className="sm:hidden">Exemplo</span>
            <span className="hidden sm:inline">Preencher exemplo</span>
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-10 px-4 py-8 sm:px-8 sm:py-10 lg:grid-cols-[minmax(0,1fr)_420px] lg:py-14">
        <div className="min-w-0">
          <h1 className="text-[2.2rem] font-medium leading-tight sm:text-5xl">Nova entrega</h1>
          <p className="mt-3 max-w-[52ch] text-cocoa">
            Escolha o que vai entregar, cole o link da pasta do Google Drive e gere a página personalizada para enviar ao cliente.
          </p>

          <Step number={1} title="O que você vai entregar?">
            <div role="radiogroup" aria-label="Tipo de entrega" className="grid gap-3 sm:grid-cols-3">
              {kinds.map(({ id, icon: Icon, hint }) => {
                const selected = kind === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      setKind(id);
                      setGenerated(null);
                    }}
                    className={`group relative flex items-center gap-4 rounded-2xl border p-4 text-left sm:flex-col sm:items-start sm:gap-3 sm:p-5 transition-[border-color,box-shadow,transform] duration-300 ease-out-expo hover:-translate-y-0.5 ${
                      selected ? 'border-rosewood bg-ivory shadow-print' : 'border-line bg-ivory/50 hover:border-caramel'
                    }`}
                  >
                    <span
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors duration-300 ${
                        selected ? 'border-rosewood bg-rosewood text-ivory' : 'border-line text-rosewood'
                      }`}
                    >
                      <Icon size={20} aria-hidden />
                    </span>
                    <span>
                      <span className="block font-serif text-lg text-mocha">{kindCopy[id].label}</span>
                      <span className="block text-sm text-cocoa">{hint}</span>
                    </span>
                    {selected && (
                      <motion.span layoutId="kind-check" className="absolute right-3 top-3 grid h-5 w-5 place-items-center rounded-full bg-rosewood text-ivory">
                        <FiCheck size={12} aria-hidden />
                      </motion.span>
                    )}
                  </button>
                );
              })}
            </div>
          </Step>

          <AnimatePresence>
            {kind && (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: easeOutExpo }}
              >
                <Step number={2} title="Link do Google Drive">
                  <Field label="Link da pasta com os arquivos" hint='No Drive: Compartilhar → "Qualquer pessoa com o link" → Copiar link.'>
                    <input
                      className={`${input} ${touchedDrive && form.driveUrl && !driveValid ? 'border-red-400' : ''}`}
                      type="url"
                      inputMode="url"
                      placeholder="https://drive.google.com/drive/folders/..."
                      value={form.driveUrl}
                      onChange={(event) => set('driveUrl')(event.target.value)}
                      onBlur={() => setTouchedDrive(true)}
                    />
                    {touchedDrive && form.driveUrl && !driveValid && (
                      <p className="mt-2 text-sm text-red-700">Esse não parece um link do Google Drive.</p>
                    )}
                  </Field>
                </Step>

                <Step number={3} title="Para quem é?">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nome do cliente">
                      <input className={input} placeholder="Ex.: Mariana Souza" value={form.client} onChange={(e) => set('client')(e.target.value)} />
                    </Field>
                    <Field label="Trabalho">
                      <input className={input} list="projetos" placeholder="Ex.: Ensaio gestante" value={form.project} onChange={(e) => set('project')(e.target.value)} />
                      <datalist id="projetos">
                        {projectSuggestions.map((item) => (
                          <option key={item} value={item} />
                        ))}
                      </datalist>
                    </Field>
                    <Field label="Data do trabalho">
                      <input className={input} type="date" value={form.date} onChange={(e) => set('date')(e.target.value)} />
                    </Field>
                    <Field label="Link disponível até" hint="Opcional. Aparece como aviso na página.">
                      <input className={input} type="date" value={form.expires} onChange={(e) => set('expires')(e.target.value)} />
                    </Field>
                  </div>
                </Step>

                <Step number={4} title="Personalize a página">
                  <div className="grid gap-4">
                    <Field label="Foto de capa" hint='Opcional. Link de uma foto do Drive, com acesso "Qualquer pessoa com o link".'>
                      <input className={input} type="url" placeholder="https://drive.google.com/file/d/..." value={form.coverUrl} onChange={(e) => set('coverUrl')(e.target.value)} />
                    </Field>
                    <Field label="Mensagem para o cliente">
                      <textarea
                        className={`${input} min-h-[8rem] resize-y`}
                        value={message}
                        onChange={(event) => {
                          setMessageEdited(true);
                          set('message')(event.target.value);
                        }}
                      />
                      {messageEdited && (
                        <button
                          type="button"
                          onClick={() => setMessageEdited(false)}
                          className="mt-2 inline-flex items-center gap-1.5 text-sm text-rosewood hover:text-mocha"
                        >
                          <FiRotateCcw size={14} aria-hidden /> Voltar ao texto padrão de {kindCopy[kind].label.toLowerCase()}
                        </button>
                      )}
                    </Field>
                  </div>
                </Step>

                <div className="mt-8 border-t border-line pt-8">
                  <button
                    type="button"
                    onClick={generate}
                    disabled={!canGenerate || saving}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-rosewood px-8 py-3 font-medium text-ivory transition-[background-color,transform,box-shadow] duration-300 ease-out-expo enabled:hover:-translate-y-0.5 enabled:hover:bg-mocha enabled:hover:shadow-print disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                  >
                    {saving ? 'Gerando…' : 'Gerar página de entrega'}
                  </button>
                  {saveError && <p className="mt-3 text-sm text-red-700">{saveError}</p>}
                  {!canGenerate && <p className="mt-3 text-sm text-cocoa">Preencha o link do Drive e o nome do cliente para gerar.</p>}

                  <AnimatePresence>
                    {generated && draft && (
                      <motion.div
                        initial={{ opacity: 0, y: 16, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5, ease: easeOutExpo }}
                        className="mt-6 rounded-2xl border border-rosewood/30 bg-ivory p-5 shadow-print"
                      >
                        <p className="flex items-center gap-2 font-serif text-xl text-mocha">
                          <span className="grid h-6 w-6 place-items-center rounded-full bg-rosewood text-ivory">
                            <FiCheck size={14} aria-hidden />
                          </span>
                          Página pronta para enviar
                        </p>
                        <p className="mt-3 rounded-lg bg-sand/60 px-3 py-2 font-mono text-xs text-cocoa">
                          <span className="line-clamp-2 break-all">{generated}</span>
                        </p>
                        <LinkActions url={generated} delivery={draft} copied={copied === generated} onCopy={copy} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {history.length > 0 && (
            <section className="mt-16">
              <h2 className="text-2xl font-medium">Entregas geradas</h2>
              <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-ivory/60">
                {history.map((item) => {
                  const url = item.slug ? slugUrl(item.slug) : deliveryUrl(item.delivery);
                  return (
                    <li key={item.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="font-medium text-mocha">
                          {item.delivery.client}
                          <span className="ml-2 rounded-full bg-sand px-2 py-0.5 text-xs font-normal text-rosewood">
                            {kindCopy[item.delivery.kind].label}
                          </span>
                        </p>
                        <p className="text-sm text-cocoa">
                          {[item.delivery.project, formatDate(item.delivery.date)].filter(Boolean).join(' · ')}
                        </p>
                      </div>
                      <div className="-ml-2 flex items-center gap-1 sm:ml-0">
                        <LinkActions url={url} delivery={item.delivery} copied={copied === url} onCopy={copy} compact />
                        <IconButton label="Remover do histórico" onClick={() => removeFromHistory(item.id)}>
                          <FiTrash2 size={16} aria-hidden />
                        </IconButton>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-8 lg:self-start">
          <p className="mb-3 text-sm font-medium text-mocha">Prévia no celular do cliente</p>
          <div className="mx-auto w-[min(100%,320px)] rounded-[2.6rem] sm:w-[min(100%,380px)] bg-mocha p-2.5 shadow-print">
            <div className="relative aspect-[9/18.5] overflow-hidden rounded-[2.1rem] bg-sand">
              {previewCode ? (
                <iframe key={previewCode} title="Prévia da página de entrega" src={`/e/${previewCode}`} className="absolute left-0 top-0 h-[125%] w-[125%] origin-top-left scale-[0.8] border-0" />
              ) : (
                <div className="grid h-full place-items-center p-8 text-center">
                  <div>
                    <LogoBadge className="mx-auto h-16 w-16" />
                    <p className="mt-4 font-serif text-xl text-mocha">A prévia aparece aqui</p>
                    <p className="mt-2 text-sm text-cocoa">Comece escolhendo o tipo de entrega.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 flex items-center gap-3 font-sans text-base font-medium text-mocha">
        <span className="grid h-7 w-7 place-items-center rounded-full border border-line font-serif text-sm text-rosewood">{number}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-cocoa">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-cocoa/75">{hint}</span>}
    </label>
  );
}

function IconButton({ label, onClick, href, children }: { label: string; onClick?: () => void; href?: string; children: ReactNode }) {
  const className = 'grid h-10 w-10 place-items-center rounded-full text-rosewood transition-colors hover:bg-sand hover:text-mocha';
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className={className}>
      {children}
    </a>
  ) : (
    <button type="button" onClick={onClick} aria-label={label} title={label} className={className}>
      {children}
    </button>
  );
}

function LinkActions({
  url,
  delivery,
  copied,
  onCopy,
  compact = false
}: {
  url: string;
  delivery: Delivery;
  copied: boolean;
  onCopy: (url: string) => void;
  compact?: boolean;
}) {
  const name = firstName(delivery.client);
  const text = `Oi, ${name}! ${kindCopy[delivery.kind].title(name).split(', ')[1]} 💛 É só abrir o link: ${url}`;
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(text)}`;
  const copyLabel = copied ? 'Copiado!' : 'Copiar link';

  if (compact) {
    return (
      <>
        <IconButton label={copyLabel} onClick={() => onCopy(url)}>
          {copied ? <FiCheck size={16} aria-hidden /> : <FiCopy size={16} aria-hidden />}
        </IconButton>
        <IconButton label="Abrir página" href={url}>
          <FiExternalLink size={16} aria-hidden />
        </IconButton>
        <IconButton label="Enviar no WhatsApp" href={whatsapp}>
          <FaWhatsapp size={17} aria-hidden />
        </IconButton>
      </>
    );
  }

  const pill = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium transition-colors';
  return (
    <div className="mt-4 grid gap-2 sm:flex sm:flex-wrap">
      <button type="button" onClick={() => onCopy(url)} className={`${pill} bg-rosewood text-ivory hover:bg-mocha`}>
        {copied ? <FiCheck size={16} aria-hidden /> : <FiCopy size={16} aria-hidden />}
        {copyLabel}
      </button>
      <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${pill} border border-rosewood/40 text-mocha hover:border-rosewood`}>
        <FaWhatsapp size={16} aria-hidden /> Enviar no WhatsApp
      </a>
      <a href={url} target="_blank" rel="noopener noreferrer" className={`${pill} border border-rosewood/40 text-mocha hover:border-rosewood`}>
        <FiExternalLink size={16} aria-hidden /> Abrir página
      </a>
    </div>
  );
}
