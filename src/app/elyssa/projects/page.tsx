import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import ScrollReveal from '../../../components/ScrollReveal';
import JsonLd from '../../../components/JsonLd';
import { PROJECTS, PROJECTS_PUBLIC } from '../../../lib/projects';
import { ELYSSA_API, API_COUNT } from '../../../lib/elyssa-api';
import { SITE_URL } from '../../../lib/site';

export const metadata: Metadata = {
  title: 'Elyssa projects and built-in functions',
  description: `Learn Elyssa step by step, and every built-in Moovma function of the Elyssa board package (${API_COUNT} entries): hello_elyssa(), RGB LED, motion sensor, pin names.`,
  alternates: { canonical: '/elyssa/projects' },
  robots: PROJECTS_PUBLIC ? undefined : { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function ProjectsPage() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    name: 'Elyssa built-in functions (Moovma board package for Arduino IDE)',
    url: `${SITE_URL}/elyssa/projects#functions`,
    hasDefinedTerm: ELYSSA_API.flatMap((g) =>
      g.items.map((it) => ({ '@type': 'DefinedTerm', name: it.sig, description: `${g.title}: ${it.what}`, termCode: it.sig })),
    ),
  };
  const projectOf = (slug: string) => PROJECTS.find((p) => p.slug === slug);

  return (
    <main className="prj-page">
      <ScrollReveal />
      <Navbar variant="elyssa" />
      <JsonLd data={ld} />

      <section className="prj-hero prj-index-hero">
        <div className="section-wrap">
          <nav className="shop-crumbs" aria-label="Breadcrumb">
            <Link href="/">Moovma</Link><span aria-hidden="true">/</span><Link href="/elyssa">Elyssa</Link><span aria-hidden="true">/</span><span aria-current="page">Projects</span>
          </nav>
          <p className="eyebrow">Learn Elyssa · Built-in functions</p>
          <h1>Build with <em>Elyssa.</em></h1>
          <p className="prj-summary">
            Small projects that teach the functions Moovma built into Elyssa, one at a time. No library to install:
            they all come with the Elyssa board package.
          </p>
        </div>
      </section>

      <section className="prj-band">
        <div className="section-wrap">
          <div className="section-label reveal"><span>01</span><span>Projects</span></div>
          <div className="prj-cards">
            {PROJECTS.map((p) => (
              <Link className="prj-card reveal" href={`/elyssa/projects/${p.slug}`} key={p.slug}>
                <span className="prj-card-n">Project {String(p.n).padStart(2, '0')}</span>
                <h2>{p.title} <em>{p.em}.</em></h2>
                <p>{p.summary}</p>
                <span className="prj-card-meta">{p.level} · {p.minutes} min →</span>
              </Link>
            ))}
            <div className="prj-card prj-card-soon reveal">
              <span className="prj-card-n">Coming next</span>
              <h2>Motion, taps, <em>steps.</em></h2>
              <p>Read the motion sensor, feel a tap, count your steps.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="prj-band prj-dark" id="functions">
        <div className="section-wrap">
          <div className="section-label reveal"><span>02</span><span>Built-in functions</span></div>
          <h2 className="reveal">Every Moovma function, <em>in one place.</em></h2>
          <p className="prj-text reveal">
            {API_COUNT} functions and names from the Elyssa board package, in plain words. Use them in any sketch,
            no #include needed (the ElyssaIMU library adds more advanced motion features).
          </p>
          <nav className="prj-api-nav reveal" aria-label="Function groups">
            {ELYSSA_API.map((g) => <a key={g.id} href={`#${g.id}`}>{g.title}</a>)}
          </nav>
          {ELYSSA_API.map((g) => (
            <div className="prj-api-group" id={g.id} key={g.id}>
              <h3 className="reveal">{g.title}</h3>
              <p className="prj-api-intro reveal">{g.intro}</p>
              <dl className="prj-fns">
                {g.items.map((it) => (
                  <div className="reveal" key={it.sig}>
                    <dt><code>{it.sig}</code>{it.ret && <span className="prj-ret">→ {it.ret}</span>}</dt>
                    <dd>{it.what}</dd>
                    {it.usedIn?.map((s) => {
                      const pr = projectOf(s);
                      return pr ? <Link className="prj-used" key={s} href={`/elyssa/projects/${s}`}>Used in project {String(pr.n).padStart(2, '0')}: {pr.title} {pr.em} →</Link> : null;
                    })}
                  </div>
                ))}
              </dl>
            </div>
          ))}
          <a className="button button-acid reveal" href="https://github.com/moovma/Elyssa-dev-board/blob/main/platform/variants/elyssa/pins_arduino.h" target="_blank" rel="noreferrer">
            Read the source: pins_arduino.h <span>↗</span>
          </a>
        </div>
      </section>

      <Footer />
    </main>
  );
}
