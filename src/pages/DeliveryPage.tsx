import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useParams } from 'react-router-dom';
import { FaWhatsapp } from 'react-icons/fa';
import { FiArrowUpRight, FiCalendar, FiClock, FiFolder, FiInstagram } from 'react-icons/fi';
import LogoBadge from '../components/LogoBadge';
import SplitHeading from '../components/SplitHeading';
import { site } from '../config';
import { coverImageSrc, decodeDelivery, firstName, formatDate, kindCopy, type Delivery } from '../lib/delivery';
import { easeOutExpo, fadeUp, stagger, viewportOnce } from '../lib/motion';

const pill =
  'group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-7 py-3 text-[0.95rem] font-medium transition-[background-color,border-color,box-shadow,transform] duration-300 ease-out-expo hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]';

export default function DeliveryPage() {
  const { code = '' } = useParams();
  const delivery = decodeDelivery(code);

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

      <main className="flex-1">{delivery ? <Content delivery={delivery} /> : <InvalidLink />}</main>

      <footer className="border-t border-line bg-ivory px-5 py-5 text-center text-xs text-cocoa">
        © {new Date().getFullYear()} {site.name}. Feito com carinho para você.
      </footer>
    </div>
  );
}

function Content({ delivery }: { delivery: Delivery }) {
  const copy = kindCopy[delivery.kind];
  const date = formatDate(delivery.date);
  const expires = formatDate(delivery.expires);

  return (
    <>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-10 sm:px-8 sm:pt-14 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pb-24 lg:pt-20">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: easeOutExpo }}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-ivory px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.14em] text-rosewood"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-rosewood" aria-hidden />
            {copy.eyebrow}
          </motion.p>

          <SplitHeading
            key={copy.title(firstName(delivery.client))}
            text={copy.title(firstName(delivery.client))}
            delay={0.1}
            className="mt-6 text-[2.35rem] font-medium leading-[1.1] tracking-[-0.01em] sm:text-5xl lg:text-[3.4rem]"
          />

          <motion.div initial="hidden" animate="visible" variants={stagger(0.12, 0.5)}>
            <motion.p variants={fadeUp} className="mt-6 max-w-[48ch] whitespace-pre-line text-lg text-cocoa">
              {delivery.message || copy.defaultMessage(delivery.project)}
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8 flex flex-col gap-3 sm:flex-row">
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

            <motion.dl variants={fadeUp} className="mt-10 grid max-w-md grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-6 text-sm">
              <div>
                <dt className="text-cocoa/80">Trabalho</dt>
                <dd className="mt-0.5 font-medium text-mocha">{delivery.project || '—'}</dd>
              </div>
              <div>
                <dt className="text-cocoa/80">O que tem na pasta</dt>
                <dd className="mt-0.5 font-medium text-mocha">{copy.contents}</dd>
              </div>
              {date && (
                <div>
                  <dt className="text-cocoa/80">Data</dt>
                  <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-mocha">
                    <FiCalendar aria-hidden size={14} /> {date}
                  </dd>
                </div>
              )}
              {expires && (
                <div>
                  <dt className="text-cocoa/80">Link disponível até</dt>
                  <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-rosewood">
                    <FiClock aria-hidden size={14} /> {expires}
                  </dd>
                </div>
              )}
            </motion.dl>
          </motion.div>
        </div>

        <Cover delivery={delivery} date={date} />
      </section>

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
    <div className="relative mx-auto w-full max-w-[440px] pb-10">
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
        className="absolute -left-3 bottom-0 rotate-[-3deg] rounded-md bg-ivory px-5 py-3 shadow-print sm:-left-8"
        initial={{ opacity: 0, y: 20, rotate: -8 }}
        animate={{ opacity: 1, y: 0, rotate: -3 }}
        transition={{ duration: 0.9, delay: 1, ease: easeOutExpo }}
      >
        <p className="font-serif text-lg italic text-mocha">{delivery.client}</p>
        <p className="text-xs uppercase tracking-[0.14em] text-rosewood">{[delivery.project, date].filter(Boolean).join(' · ')}</p>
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
