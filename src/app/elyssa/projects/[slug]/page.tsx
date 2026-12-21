import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '../../../../components/Navbar';
import Footer from '../../../../components/Footer';
import ScrollReveal from '../../../../components/ScrollReveal';
import JsonLd from '../../../../components/JsonLd';
import { CopyCode, YouTube } from '../../../../components/ProjectBits';
import { PROJECTS, PROJECTS_PUBLIC, getProject, hasFlash, sketchSource } from '../../../../lib/projects';
import FlashElyssa from '../../../../components/FlashElyssa';
import CodeTabs from '../../../../components/CodeTabs';
import LiveCode from '../../../../components/LiveCode';
import { highlight } from '../../../../lib/highlight';
import { SITE_URL } from '../../../../lib/site';
import MysteryPage from '../../../../components/MysteryPage';

export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

// Next.js 15: route params arrive as a Promise
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProject((await params).slug);
  if (!p) return {};
  return {
    title: `${p.title} ${p.em} · Elyssa project ${String(p.n).padStart(2, '0')}`,
    description: p.summary,
    alternates: { canonical: `/elyssa/projects/${p.slug}` },
    // Hidden until the owner launches the projects (see PROJECTS_PUBLIC in src/lib/projects.ts).
    robots: PROJECTS_PUBLIC ? undefined : { index: false, follow: false, googleBot: { index: false, follow: false } },
  };
}

/** Code box in Arduino IDE colours, with line numbers and a copy button. */
function Sketch({ label, source }: { label: string; source: string }) {
  const lines = highlight(source.replace(/\n$/, ''));
  return (
    <div className="prj-code">
      <div className="prj-code-bar">
        <span><b>{label}</b> · {lines.length} lines</span>
        <CopyCode code={source} />
      </div>
      <pre className="ino"><code>
        {lines.map((ln, i) => (
          <span className="ino-line" data-ln={i + 1} key={i}>
            <span className="ino-n" aria-hidden="true">{i + 1}</span>
            {ln.map((t, j) => (t.k === 'plain' ? t.t : <span className={`ino-${t.k}`} key={j}>{t.t}</span>))}
            {'\n'}
          </span>
        ))}
      </code></pre>
    </div>
  );
}

export default async function ProjectPage({ params }: Props) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  // hard challenges: no code on the page (and the sketch is not in git)
  if (p.mystery) return <MysteryPage p={p} />;
  const num = String(p.n).padStart(2, '0');
  const url = `${SITE_URL}/elyssa/projects/${p.slug}`;
  const name = `${p.title} ${p.em}`;
  const next = PROJECTS.find((x) => x.n === p.n + 1);
  const sketches = p.code.map((c) => ({ ...c, source: sketchSource(c.sketch), flash: hasFlash(c.sketch) }));

  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TechArticle',
        headline: name,
        description: `${p.summary} ${p.simple}`,
        url,
        proficiencyLevel: p.level,
        timeRequired: `PT${p.minutes}M`,
        // 'Thing', not 'Product': Google rejects a Product without a price or reviews, and we publish neither (AGENTS.md §10)
        about: { '@type': 'Thing', name: 'Elyssa', description: 'The first Tunisian dev board (ESP32-S3), by Moovma', url: `${SITE_URL}/elyssa` },
        author: { '@type': 'Organization', name: 'Moovma', url: SITE_URL },
        publisher: { '@type': 'Organization', name: 'Moovma', url: SITE_URL },
      },
      ...sketches.map((c) => ({
        '@type': 'SoftwareSourceCode',
        name: `${name}: ${c.label}`,
        description: c.intro,
        programmingLanguage: 'Arduino (C++)',
        runtimePlatform: 'Elyssa board package for Arduino IDE 2',
        codeRepository: p.repo,
        text: c.source,
      })),
      p.youtube && {
        '@type': 'VideoObject',
        name: p.youtube.title,
        description: p.summary,
        thumbnailUrl: `https://i.ytimg.com/vi/${p.youtube.id}/hqdefault.jpg`,
        uploadDate: p.youtube.uploadDate,
        duration: `PT${Math.floor(p.youtube.seconds / 60)}M${p.youtube.seconds % 60}S`,
        embedUrl: `https://www.youtube-nocookie.com/embed/${p.youtube.id}`,
        contentUrl: `https://www.youtube.com/watch?v=${p.youtube.id}`,
      },
      {
        '@type': 'FAQPage',
        mainEntity: p.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Elyssa', item: `${SITE_URL}/elyssa` },
          { '@type': 'ListItem', position: 2, name: `Project ${num}`, item: url },
        ],
      },
    ].filter(Boolean),
  };

  let n = 0;
  const label = (text: string) => (
    <div className="section-label reveal">
      <span>{String(++n).padStart(2, '0')}</span>
      <span>{text}</span>
    </div>
  );

  return (
    <main className="prj-page">
      <ScrollReveal />
      <Navbar variant="elyssa" />
      <JsonLd data={ld} />

      <section className="prj-hero">
        <div className="section-wrap prj-hero-grid">
          <div className="prj-hero-copy">
            <nav className="shop-crumbs" aria-label="Breadcrumb">
              <Link href="/">Moovma</Link><span aria-hidden="true">/</span><Link href="/elyssa">Elyssa</Link><span aria-hidden="true">/</span><Link href="/elyssa/projects">Projects</Link><span aria-hidden="true">/</span><span aria-current="page">{num}</span>
            </nav>
            <p className="eyebrow">Project {num} · {p.level} · {p.minutes} min</p>
            <h1>{p.title} <em>{p.em}.</em></h1>
            <p className="prj-summary">{p.summary}</p>
            <div className="prj-actions">
              <a className="button button-acid" href="#try">Try it now <span>↓</span></a>
              {p.youtube && <a className="text-link" href="#video">Watch the video ↓</a>}
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="prj-board" src={p.image.src} width={p.image.width} height={p.image.height} alt={p.image.alt} />
        </div>
      </section>

      <section className="prj-band prj-simple" id="try">
        <div className="section-wrap">
          {label('Try it now')}
          <h2 className="reveal">Four steps, <em>no install.</em></h2>
          <p className="prj-where">The Upload button works in <strong>Chrome</strong> or <strong>Edge</strong> on a computer. On a phone you can read everything, then upload from a computer.</p>
          <ol className="prj-flow">
            <li className="reveal">
              <div className="prj-flow-head"><span className="prj-step-n">1</span><div><h3>{p.steps[0].title}</h3><p>{p.steps[0].text}</p></div></div>
            </li>
            <li className="reveal" id="code">
              <div className="prj-flow-head"><span className="prj-step-n">2</span><div><h3>Pick the code</h3><p>{p.codeIntro}</p></div></div>
              <CodeTabs
                tabs={sketches.map((c) => ({
                  label: c.label.replace(/^Way \d: /, ''),
                  intro: c.intro,
                  body: (
                    <>
                      {c.live && c.flash ? (
                        <LiveCode sketch={c.sketch} rules={c.live}><Sketch label={`${c.sketch}.ino`} source={c.source} /></LiveCode>
                      ) : (
                        <Sketch label={`${c.sketch}.ino`} source={c.source} />
                      )}
                      <div className="prj-flow-head prj-flow-sub"><span className="prj-step-n">3</span><div><h3>{p.steps[1].title}</h3><p>{p.steps[1].text}</p></div></div>
                      {c.flash ? (
                        <FlashElyssa sketch={c.sketch} label={c.flashLabel ?? 'this version'} />
                      ) : null}
                      <p className="prj-alt">Prefer Arduino IDE? Click Copy code, paste it in a new sketch and click Upload there (needs the <Link href="/elyssa#quickstart">quick start</Link> once).</p>
                    </>
                  ),
                }))}
              />
            </li>
            <li className="reveal">
              <div className="prj-flow-head"><span className="prj-step-n">4</span><div><h3>{p.steps[2].title}</h3><p>{p.steps[2].text}</p></div></div>
            </li>
          </ol>
        </div>
      </section>


      {p.youtube && (
        <section className="prj-band prj-dark" id="video">
          <div className="section-wrap">
            {label('Watch it')}
            <div className="reveal"><YouTube id={p.youtube.id} title={p.youtube.title} /></div>
          </div>
        </section>
      )}

      <section className="prj-band prj-soft" id="how">
        <div className="section-wrap">
          {label('How it works')}
          <h2 className="reveal">The code, line <em>by line.</em></h2>
          <ol className="prj-codesteps prj-how">
            {p.codeSteps.map((st, i) => (
              <li className="reveal" key={st.title}>
                <span className="prj-step-n">{i + 1}</span>
                <div><h3>{st.title}</h3><p>{st.text}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="prj-band">
        <div className="section-wrap prj-two">
          <div>
            {label('Your turn')}
            <h2 className="reveal">Try <em>this.</em></h2>
            <ul className="prj-features reveal">
              {p.tryThis.map((t) => <li key={t}>{t}</li>)}
            </ul>
          </div>
          <div>
            {label('New words')}
            <h2 className="reveal">Built into <em>Elyssa.</em></h2>
            <dl className="prj-words reveal">
              {p.functions.map((f) => (
                <div key={f.sig}><dt><code>{f.sig}</code></dt><dd>{f.what}</dd></div>
              ))}
            </dl>
            <Link className="text-link reveal" href="/docs#functions">All Elyssa functions (docs) →</Link>
          </div>
        </div>
      </section>

      <section className="prj-band prj-soft">
        <div className="section-wrap">
          {label('Questions')}
          <h2 className="reveal">Stuck? <em>Read this.</em></h2>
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
          <h2 className="reveal">{next ? <>Next: {next.title} <em>{next.em}.</em></> : <>More projects <em>soon.</em></>}</h2>
          <div className="prj-actions reveal">
            {next && <Link className="button button-acid" href={`/elyssa/projects/${next.slug}`}>Next project <span>→</span></Link>}
            <Link className="button button-acid" href="/elyssa/projects">All projects <span>→</span></Link>
            <a className="text-link" href={p.repo} target="_blank" rel="noreferrer">Open source on GitHub ↗</a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
