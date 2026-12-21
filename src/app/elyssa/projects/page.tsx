import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import ScrollReveal from '../../../components/ScrollReveal';
import { PROJECTS, PROJECTS_PUBLIC } from '../../../lib/projects';

export const metadata: Metadata = {
  title: 'Elyssa projects: learn step by step',
  description: 'Learn Elyssa step by step with short projects: blink the LED, mix colours, read the BOOT button. Every built-in function is in the Elyssa docs.',
  alternates: { canonical: '/elyssa/projects' },
  robots: PROJECTS_PUBLIC ? undefined : { index: false, follow: false, googleBot: { index: false, follow: false } },
};

/** Card colour by level: beginner blue, intermediate yellow, hard (or advanced) red. */
const levelKey = (level: string) =>
  /hard|advanced|expert/i.test(level) ? 'hard' : /intermediate/i.test(level) ? 'mid' : 'easy';

export default function ProjectsPage() {
  return (
    <main className="prj-page">
      {/* turn the black halftone of the project cards into the level colour (white stays white):
          beginner = blueprint blue #3a3fd4, intermediate = yellow #ffc400, hard = red #e0301e (owner, 21 Dec 2026) */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
        <filter id="prj-ink" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0.773 0 0 0 0.227  0.753 0 0 0 0.247  0.169 0 0 0 0.831  0 0 0 1 0" />
        </filter>
        <filter id="prj-ink-mid" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 1  0.231 0 0 0 0.769  1 0 0 0 0  0 0 0 1 0" />
        </filter>
        <filter id="prj-ink-hard" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0.122 0 0 0 0.878  0.812 0 0 0 0.188  0.882 0 0 0 0.118  0 0 0 1 0" />
        </filter>
      </svg>
      <ScrollReveal />
      <Navbar variant="elyssa" />

      <section className="prj-hero prj-index-hero">
        <div className="section-wrap">
          <nav className="shop-crumbs" aria-label="Breadcrumb">
            <Link href="/">Moovma</Link><span aria-hidden="true">/</span><Link href="/elyssa">Elyssa</Link><span aria-hidden="true">/</span><span aria-current="page">Projects</span>
          </nav>
          <p className="eyebrow">Learn Elyssa · Projects</p>
          <h1>Build with <em>Elyssa.</em></h1>
          <p className="prj-summary">
            Small projects that teach the functions Moovma built into Elyssa, one at a time. No library to install:
            they all come with the Elyssa board package. The full list of functions is in the{' '}
            <Link className="prj-inline-link" href="/docs#functions">Elyssa docs</Link>.
          </p>
        </div>
      </section>

      <section className="prj-band">
        <div className="section-wrap">
          <div className="section-label reveal"><span>01</span><span>Projects</span></div>
          <div className="prj-cards">
            {PROJECTS.map((p) => (
              <Link className={`prj-card prj-lv-${levelKey(p.level)} reveal`} href={`/elyssa/projects/${p.slug}`} key={p.slug}>
                <span className="prj-card-n">Project {String(p.n).padStart(2, '0')}</span>
                <h2>{p.title} <em>{p.em}.</em></h2>
                <p>{p.summary}</p>
                <span className="prj-card-meta">{p.level} · {p.minutes} min →</span>
              </Link>
            ))}
            <div className="prj-card prj-card-soon reveal">
              <span className="prj-card-n">Coming next</span>
              <h2>Print, analog and <em>PWM.</em></h2>
              <p>The next block: talk to your computer, read a voltage, dim a light.</p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
