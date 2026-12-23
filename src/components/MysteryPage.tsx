import Link from 'next/link';
import Navbar from './Navbar';
import Footer from './Footer';
import ScrollReveal from './ScrollReveal';
import JsonLd from './JsonLd';
import FlashElyssa from './FlashElyssa';
import { hasFlash, type Project } from '../lib/projects';
import { SITE_URL } from '../lib/site';

/** Hard challenge page: the code is never shown. Only the intro and the upload on the photo (owner, 23 Dec 2026). */
export default function MysteryPage({ p }: { p: Project }) {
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
          <div className="mys-seq">
            <h2>Never forget the RGB sequence.</h2>
            <p>In every mystery project, at some point, the LED lights up in a sequence of red, green and blue. Write it down and keep it. When you have the sequences from all the mystery projects, put them together in order: they mean something.</p>
          </div>
        </div>
      </section>

      <section className="mys-drop" id="try">
        <div className="mys-photo" aria-hidden="true" />
        <div className="section-wrap mys-drop-inner">
          <div className="mys-case reveal">
            <p className="mys-case-label">The mystery is inside</p>
            <h2>Upload it. Then figure it out <em>by yourself.</em></h2>
            {hasFlash(sketch.sketch) ? <FlashElyssa sketch={sketch.sketch} label={sketch.flashLabel ?? 'the mystery'} /> : null}
            <p className="mys-case-note">No Copy code this time: the code is the secret. Plug in Elyssa with a USB-C data cable and keep your hands off the pins while it starts.</p>
          </div>
          <p className="mys-credit">
            Tunis, Rue Ibrahim Riahi, 1985. Photo: MMSH Phonothèque, André Raymond,{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Fonds_Andr%C3%A9_Raymond_(1925-2011)_-_Tunisie_-_Tunis_-_Rue_Ibrahim_Riahi_(M%C3%A9diHAL_4211273).jpg" target="_blank" rel="noreferrer">Licence Ouverte</a>.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
