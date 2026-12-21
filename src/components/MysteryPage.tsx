import Link from 'next/link';
import Navbar from './Navbar';
import Footer from './Footer';
import ScrollReveal from './ScrollReveal';
import JsonLd from './JsonLd';
import FlashElyssa from './FlashElyssa';
import { MysteryHints, MysteryNotes } from './MysteryBits';
import { hasFlash, type Project } from '../lib/projects';
import { SITE_URL } from '../lib/site';

/** Hard challenge page: the code is never shown. Upload in the middle, clues, hints one by one, a notebook. */
export default function MysteryPage({ p }: { p: Project }) {
  const m = p.mystery!;
  const num = String(p.n).padStart(2, '0');
  const sketch = p.code[0];
  const url = `${SITE_URL}/elyssa/projects/${p.slug}`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: `${p.title} ${p.em}`,
        description: `${p.summary} ${p.simple}`,
        url,
        proficiencyLevel: p.level,
        timeRequired: `PT${p.minutes}M`,
        about: { '@type': 'Thing', name: 'Elyssa', description: 'The first Tunisian dev board (ESP32-S3), by Moovma', url: `${SITE_URL}/elyssa` },
        author: { '@type': 'Organization', name: 'Moovma', url: SITE_URL },
        publisher: { '@type': 'Organization', name: 'Moovma', url: SITE_URL },
      },
      { '@type': 'FAQPage', mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  };

  return (
    <main className="prj-page mys-page">
      <ScrollReveal />
      <Navbar variant="elyssa" />
      <JsonLd data={ld} />

      <section className="mys-hero">
        <div className="section-wrap mys-hero-inner">
          <nav className="shop-crumbs" aria-label="Breadcrumb">
            <Link href="/">Moovma</Link><span aria-hidden="true">/</span><Link href="/elyssa">Elyssa</Link><span aria-hidden="true">/</span><Link href="/elyssa/projects">Projects</Link><span aria-hidden="true">/</span><span aria-current="page">{num}</span>
          </nav>
          <p className="eyebrow">Project {num} · {p.level} · {p.minutes} min · Code hidden</p>
          <h1>{p.title} <span className="mys-nowrap"><em>{p.em}</em>.</span></h1>
          <p className="mys-lead">{p.simple}</p>
        </div>
      </section>

      <section className="mys-drop" id="try">
        <div className="mys-photo" aria-hidden="true" />
        <div className="section-wrap mys-drop-inner">
          <div className="mys-case reveal">
            <p className="mys-case-label">The mystery is inside</p>
            <h2>Upload it. Then find out <em>what it does.</em></h2>
            {hasFlash(sketch.sketch) ? <FlashElyssa sketch={sketch.sketch} label={sketch.flashLabel ?? 'the mystery'} /> : null}
            <p className="mys-case-note">No Copy code this time: the code is the secret. Plug in Elyssa with a USB-C data cable and keep your hands off the pins while it starts.</p>
          </div>
          <p className="mys-credit">
            Tunis, Rue Ibrahim Riahi, 1985. Photo: MMSH Phonothèque, André Raymond,{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Fonds_Andr%C3%A9_Raymond_(1925-2011)_-_Tunisie_-_Tunis_-_Rue_Ibrahim_Riahi_(M%C3%A9diHAL_4211273).jpg" target="_blank" rel="noreferrer">Licence Ouverte</a>.
          </p>
        </div>
      </section>

      <section className="mys-band">
        <div className="section-wrap mys-grid">
          <div className="reveal">
            <h2>What you <em>know.</em></h2>
            <ul className="mys-inputs">
              {m.inputs.map((x) => <li key={x}>{x}</li>)}
            </ul>
            <ul className="mys-clues">
              {m.clues.map((c) => <li key={c}>{c}</li>)}
            </ul>
          </div>
          <div className="reveal">
            <h2>Your <em>notebook.</em></h2>
            <MysteryNotes id={p.slug} slots={4} />
          </div>
        </div>
      </section>

      <section className="mys-band mys-band-dark">
        <div className="section-wrap mys-grid">
          <div className="reveal">
            <h2>Stuck? <em>Hints.</em></h2>
            <p className="mys-text">Try first. Open a hint only when you need it, one at a time.</p>
            <MysteryHints hints={m.hints} />
          </div>
          <div className="reveal">
            <h2>Then write <em>it.</em></h2>
            <ol className="mys-steps">
              <li>Open Arduino IDE and start a new sketch (see the <Link href="/elyssa#quickstart">quick start</Link> once).</li>
              <li>Write the code that does every thing in your notebook.</li>
              <li>Upload it and try everything again.</li>
              <li>Upload the mystery from this page and compare. Switch as often as you like.</li>
            </ol>
          </div>
        </div>
      </section>

      <section className="prj-band">
        <div className="section-wrap">
          <h2 className="reveal">Questions</h2>
          <div className="prj-faq">
            {p.faq.map((f) => (
              <details className="reveal" key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="prj-band prj-dark prj-next">
        <div className="section-wrap">
          <h2 className="reveal">Cracked it? <em>Next block soon.</em></h2>
          <div className="prj-actions reveal">
            <Link className="button button-acid" href="/elyssa/projects">All projects <span>→</span></Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
