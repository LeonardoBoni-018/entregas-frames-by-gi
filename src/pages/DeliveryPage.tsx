import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { FiArrowUpRight, FiCalendar, FiClock, FiFolder, FiInstagram } from 'react-icons/fi';
import LogoBadge from '../components/LogoBadge';
import SplitHeading from '../components/SplitHeading';
import { site } from '../config';
import { coverImageSrc, decodeDelivery, fetchDelivery, firstName, formatDate, kindCopy, type Delivery } from '../lib/delivery';
import { easeOutExpo, fadeUp, stagger, viewportOnce } from '../lib/motion';

const pill =
  'group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 py-3 text-[0.95rem] font-medium transition-[background-color,border-color,box-shadow,transform] duration-300 ease-out-expo hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]';

export default function DeliveryPage() {
  const { code = '' } = useParams();
  // Links antigos trazem os dados no próprio link; os curtos buscam no banco.
  const inline = decodeDelivery(code);
  const [fetched, setFetched] = useState<Delivery | null | undefined>(inline ? null : undefined);
  useEffect(() => {
    if (inline || !code) return setFetched(null);
    let alive = true;
    setFetched(undefined);
    fetchDelivery(code).then((data) => alive && setFetched(data));
    return () => {
      alive = false;
    };
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps
  const delivery = inline ?? fetched;
  const loading = !inline && fetched === undefined;

  useEffect(() => {
    document.title = delivery ? `${kindCopy[delivery.kind].eyebrow} · ${site.name}` : `Entrega · ${site.name}`;
  }, [delivery]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-line/70 bg-ivory/95">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:h-[4.5rem] sm:px-8">
          <a href={site.portfolioUrl} className="group flex items-center gap-3">
            <LogoBadge className="h-10 w-10 transition-transform duration-700 ease-out-expo group-hover:-rotate-12 sm:h-11 sm:w-11" />
            <span className="leading-tight">
              <span className="block font-serif text-lg font-medium text-mocha sm:text-xl">{site.name}</span>
              <span className="block text-xs text-cocoa sm:text-[0.8rem]">{site.tagline}</span>
            </span>
          </a>
          <a
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            className="grid h-10 w-10 place-items-center rounded-full text-rosewood transition-colors hover:bg-sand hover:text-mocha"
          >
            <FiInstagram size={19} aria-hidden />
          </a>
        </div>
      </header>

      <main className="flex-1">
        {loading ? (
          <div className="grid min-h-[60vh] place-items-center">
            <LogoBadge className="h-16 w-16 animate-pulse" />
          </div>
        ) : delivery ? (
          <Content delivery={delivery} />
        ) : (
          <InvalidLink />
        )}
      </main>

      <footer className="border-t border-line bg-ivory px-5 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-5 text-center text-xs text-cocoa lg:pb-5">
        © {new Date().getFullYear()} {site.name}. Feito com carinho para você.
      </footer>
    </div>
  );
}

function Content({ delivery }: { delivery: Delivery }) {
  const copy = kindCopy[delivery.kind];
  const date = formatDate(delivery.date);
  const expires = formatDate(delivery.expires);
  const ctaRef = useRef<HTMLDivElement>(null);
  // Começa como visível para a barra fixa não piscar ao abrir a página.
  const [ctaInView, setCtaInView] = useState(true);
  useEffect(() => {
    const node = ctaRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setCtaInView(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Celular: texto, capa e detalhes, um embaixo do outro. Desktop: texto e detalhes à esquerda, capa à direita. */}
      <section className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-10 px-5 pb-14 pt-8 sm:px-8 sm:pt-14 lg:grid-cols-[1.1fr_1fr] lg:grid-rows-[auto_auto] lg:gap-x-16 lg:gap-y-0 lg:pb-24 lg:pt-20">
        <div className="lg:self-end">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: easeOutExpo }}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-ivory px-3.5 py-1.5 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-rosewood sm:text-xs"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-rosewood" aria-hidden />
            {copy.eyebrow}
          </motion.p>

          <SplitHeading
            key={copy.title(firstName(delivery.client))}
            text={copy.title(firstName(delivery.client))}
            delay={0.1}
            className="mt-5 text-[clamp(2rem,9.5vw,2.6rem)] font-medium leading-[1.1] tracking-[-0.01em] sm:mt-6 sm:text-5xl lg:text-[3.4rem]"
          />

          <motion.div initial="hidden" animate="visible" variants={stagger(0.12, 0.5)}>
            <motion.p variants={fadeUp} className="mt-5 max-w-[48ch] whitespace-pre-line text-[1.05rem] text-cocoa sm:mt-6 sm:text-lg">
              {delivery.message || copy.defaultMessage(delivery.project)}
            </motion.p>

            <motion.div ref={ctaRef} variants={fadeUp} className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row">
              <a href={delivery.driveUrl} target="_blank" rel="noopener noreferrer" className={`${pill} bg-rosewood text-ivory hover:bg-mocha hover:shadow-print`}>
                <FiFolder size={18} aria-hidden />
                {copy.cta}
                <FiArrowUpRight size={18} aria-hidden className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
              <a href={site.whatsapp.url} target="_blank" rel="noopener noreferrer" className={`${pill} border border-rosewood/40 text-mocha hover:border-rosewood hover:bg-ivory hover:shadow-print`}>
                <FaWhatsapp size={18} aria-hidden />
                Falar com a Gi
              </a>
            </motion.div>
          </motion.div>
        </div>

        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
          <Cover delivery={delivery} date={date} />
        </div>

        <motion.dl
          variants={fadeUp}
          custom={0.9}
          initial="hidden"
          animate="visible"
          className="grid max-w-md grid-cols-2 gap-x-5 gap-y-4 border-t border-line pt-6 text-sm lg:mt-10 lg:self-start"
        >
          <Detail label="Trabalho">{delivery.project || '—'}</Detail>
          <Detail label="O que tem na pasta">{copy.contents}</Detail>
          {date && (
            <Detail label="Data" icon={<FiCalendar aria-hidden size={14} />}>
              {date}
            </Detail>
          )}
          {expires && (
            <Detail label="Link disponível até" icon={<FiClock aria-hidden size={14} />} accent>
              {expires}
            </Detail>
          )}
        </motion.dl>
      </section>

      <StickyCta visible={!ctaInView} href={delivery.driveUrl} label={copy.cta} />

      <section aria-labelledby="como-baixar" className="border-y border-line bg-ivory">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20">
          <motion.h2
            id="como-baixar"
            className="text-3xl font-medium leading-tight sm:text-4xl"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
          >
            Como baixar
          </motion.h2>
          <motion.ol
            className="mt-10 grid md:grid-cols-3"
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            variants={stagger(0.12)}
          >
            {copy.steps.map((step, index) => (
              <motion.li
                key={step.title}
                variants={fadeUp}
                className="border-line py-7 [&:not(:first-child)]:border-t md:px-8 md:py-2 md:first:pl-0 md:last:pr-0 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:border-t-0"
              >
                <span className="font-serif text-4xl text-caramel">{String(index + 1).padStart(2, '0')}</span>
                <h3 className="mt-3 text-xl font-medium">{step.title}</h3>
                <p className="mt-2 text-[0.95rem] text-cocoa">{step.text}</p>
              </motion.li>
            ))}
          </motion.ol>
        </div>
      </section>

      <section className="bg-mocha text-ivory">
        <motion.div
          className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-16 sm:px-8 md:flex-row md:items-end md:justify-between lg:py-20"
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
        >
          <div className="max-w-xl">
            <h2 className="text-3xl font-medium leading-tight text-ivory sm:text-4xl">Gostou do resultado?</h2>
            <p className="mt-4 text-sand/90">
              Sua opinião faz muita diferença. Me conte como foi pelo WhatsApp e, ao postar, marque {site.instagram.handle}.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a href={site.whatsapp.url} target="_blank" rel="noopener noreferrer" className={`${pill} bg-ivory text-mocha hover:bg-sand`}>
              <FaWhatsapp size={19} aria-hidden />
              Deixar meu recado
            </a>
            <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className={`${pill} border border-ivory/40 text-ivory hover:border-ivory`}>
              <FiInstagram size={18} aria-hidden />
              {site.instagram.handle}
            </a>
          </div>
        </motion.div>
      </section>
    </>
  );
}

/** Capa em moldura de impressão que "revela" de baixo para cima, com uma etiqueta escrita à mão por cima. */
function Cover({ delivery, date }: { delivery: Delivery; date: string }) {
  const reduceMotion = useReducedMotion();
  const src = coverImageSrc(delivery.coverUrl);
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  const copy = kindCopy[delivery.kind];

  return (
    <div className="relative mx-auto w-full max-w-[360px] pb-10 sm:max-w-[440px]">
      <motion.figure
        className="print-frame relative aspect-[4/5] bg-sand"
        initial={reduceMotion ? false : { clipPath: 'inset(100% 0% 0% 0%)', y: 24 }}
        animate={{ clipPath: 'inset(0% 0% 0% 0%)', y: 0, transitionEnd: { clipPath: 'none' } }}
        transition={{ duration: 1.1, delay: 0.2, ease: easeOutExpo }}
      >
        {src && !failed ? (
          <motion.img
            src={src}
            alt={`Capa: ${delivery.project}`}
            onError={() => setFailed(true)}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
            initial={{ scale: 1.12 }}
            animate={{ scale: 1 }}
            transition={{ duration: 1.5, delay: 0.2, ease: easeOutExpo }}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-6 bg-[radial-gradient(circle_at_30%_20%,#f8f0eb,#f7e0d6_55%,#efcfc1)] p-10 text-center">
            <div className="absolute inset-5 rounded-lg border border-line" aria-hidden />
            <LogoBadge className="h-24 w-24 shadow-print" />
            <p className="font-serif text-4xl text-mocha">{copy.label}</p>
            <p className="max-w-[22ch] text-sm text-cocoa">{delivery.project}</p>
          </div>
        )}
      </motion.figure>

      <motion.div
        className="absolute -left-1 bottom-0 max-w-[calc(100%-1rem)] rotate-[-3deg] rounded-md bg-ivory px-4 py-2.5 shadow-print sm:-left-8 sm:px-5 sm:py-3"
        initial={{ opacity: 0, y: 20, rotate: -8 }}
        animate={{ opacity: 1, y: 0, rotate: -3 }}
        transition={{ duration: 0.9, delay: 1, ease: easeOutExpo }}
      >
        <p className="font-serif text-lg italic text-mocha">{delivery.client}</p>
        <p className="text-[0.68rem] uppercase tracking-[0.12em] text-rosewood sm:text-xs sm:tracking-[0.14em]">{[delivery.project, date].filter(Boolean).join(' · ')}</p>
      </motion.div>
    </div>
  );
}

function InvalidLink() {
  return (
    <section className="mx-auto max-w-xl px-5 py-24 text-center">
      <h1 className="text-4xl font-medium">Link de entrega não encontrado</h1>
      <p className="mt-4 text-cocoa">Confira se o link foi copiado inteiro ou peça um novo pelo WhatsApp.</p>
      <a href={site.whatsapp.url} target="_blank" rel="noopener noreferrer" className={`${pill} mt-8 bg-rosewood text-ivory hover:bg-mocha`}>
        <FaWhatsapp size={18} aria-hidden />
        Falar com a Gi
      </a>
    </section>
  );
}

function Detail({ label, icon, accent = false, children }: { label: string; icon?: ReactNode; accent?: boolean; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-cocoa/80">{label}</dt>
      <dd className={`mt-0.5 flex items-start gap-1.5 font-medium ${accent ? 'text-rosewood' : 'text-mocha'}`}>
        {icon && <span className="mt-[0.2em] shrink-0">{icon}</span>}
        <span>{children}</span>
      </dd>
    </div>
  );
}

/** No celular, quando o botão principal sai da tela, ele volta como uma barra fixa no rodapé. */
function StickyCta({ visible, href, label }: { visible: boolean; href: string; label: string }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: '110%' }}
          animate={{ y: 0 }}
          exit={{ y: '110%' }}
          transition={{ duration: 0.45, ease: easeOutExpo }}
          className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ivory/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_-12px_rgba(75,52,36,0.3)] backdrop-blur-sm lg:hidden"
        >
          <a href={href} target="_blank" rel="noopener noreferrer" className={`${pill} w-full bg-rosewood text-ivory active:bg-mocha`}>
            <FiFolder size={18} aria-hidden />
            {label}
            <FiArrowUpRight size={18} aria-hidden />
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
