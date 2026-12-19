import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import ContactForm from '../../components/ContactForm';
import PinFinder from '../../components/PinFinder';
import ElyssaExplorer from '../../components/ElyssaExplorer';
import Gfx from '../../components/Gfx';
import DocsNav from '../../components/DocsNav';
import { PROJECTS_PUBLIC } from '../../lib/projects-flag';
import {
  CONTACT_EMAIL,
  HEADER_PINS,
  DISCLAIMER,
  POWER_ROWS,
  POWER_RULES,
  REPO_LINKS,
  SCHEMATIC_PDF,
} from '../../lib/elyssa-docs';

export const metadata: Metadata = {
  title: 'Elyssa technical docs: schematic, pinout, pin safety, power',
  alternates: { canonical: '/docs' },
  description:
    'Explore every part of Elyssa and its built-in functions, download the schematic (PDF), the pinout, and check which pins are safe to use, plus power regulation and safe operating ranges.',
};

const FIND = [
  { title: 'Find a pin', text: 'Type a pin name: what it does and if it is safe', href: '#pins' },
  { title: 'Meet a part', text: 'Point at the board: chips, LEDs, buttons, connectors', href: '#explore' },
  { title: 'Power it safely', text: 'USB, battery, 3.3 V: the 4 rules and every limit', href: '#power' },
  { title: 'Download files', text: 'Schematic and pin card (PDF), source on GitHub', href: '#downloads' },
  ...(PROJECTS_PUBLIC
    ? [{ title: 'Use it in code', text: 'Every built-in function, with short projects', href: '/elyssa/projects#functions' }]
    : []),
  { title: 'Ask us', text: 'A question about pins, power or the pre-order', href: '#contact' },
];

export default function DocsPage() {
  return (
    <main className="docs-page">
      <Navbar />

      {/* white */}
      <header className="docs-hero section-wrap">
        <Gfx shape="clover" color="g2" size={150} right={0} top={36} spin />
        <p className="eyebrow">Technical documentation · Elyssa</p>
        <h1>
          Everything you need{' '}<br />
          to <em>wire it up.</em>
        </h1>
        <p className="hero-intro">
          Do not guess, check. Every part, every pin and the power limits, straight from the board files and the open-source repository.
        </p>
        <p className="docs-find-q">What are you looking for?</p>
        <ul className="docs-find">
          {FIND.map((c) => (
            <li key={c.title}>
              <a href={c.href} className="docs-find-card">
                <strong>{c.title}</strong>
                <span>{c.text}</span>
                <b aria-hidden="true">→</b>
              </a>
            </li>
          ))}
        </ul>
      </header>

      <DocsNav />

      {/* white */}
      <section className="docs-band exp-band exp-band-light" id="explore">
        <div className="section-wrap">
          <div className="section-label"><span>01</span><span>Explore the board</span></div>
          <h2>Point at a part, <em>meet it.</em></h2>
          <p className="docs-lead">Every part of Elyssa, what it does, and the built-in names and functions you use in your code. No library to install.</p>
          <ElyssaExplorer />
        </div>
      </section>

      {/* white then black: everything about pins, one after the other */}
      <section className="docs-band docs-band-line" id="pins">
        <div className="section-wrap">
          <div className="section-label"><span>02</span><span>Pins</span></div>
          <h2>Find a pin, <em>use it safely.</em></h2>
          <p className="docs-lead">
            Type the name printed next to a pin to see what it does and whether it is safe to use. Below: the whole header, top to bottom.
          </p>
          <PinFinder />
        </div>
      </section>

      <section className="docs-band docs-dark" id="pinout">
        <div className="section-wrap">
          <h3 className="docs-sub docs-sub-first">Header J12, top to bottom</h3>
          <p className="docs-lead docs-lead-tight">
            Names follow the silkscreen and work in sketches without any <code>#include</code>. IO0 to IO6 are GPIO1 to
            GPIO7. There is no A7 and no T7.
          </p>
          <div className="pinout-layout">
            <div className="pinout-board">
              <img src="/elyssa_images/elyssa_top.webp" width={1100} height={2087} loading="lazy" alt="Elyssa board, top view, with header labels" />
            </div>
            <div>
              <ol className="pin-chart" aria-label="Header pin list">
                {HEADER_PINS.map((p) => (
                  <li key={p.n} className={`pin-row pin-${p.kind}`}>
                    <span className="pin-n">{String(p.n).padStart(2, '0')}</span>
                    <b className="pin-label">{p.label}</b>
                    <span className="pin-gpio">{p.gpio !== undefined ? `GPIO${p.gpio}` : '—'}</span>
                    <span className="pin-detail">{p.detail}</span>
                  </li>
                ))}
              </ol>
              <ul className="pin-legend">
                <li className="lg-power">Power / ground</li>
                <li className="lg-gpio">Analog · touch · digital</li>
                <li className="lg-comm">UART · SPI · I2C</li>
                <li className="lg-pwm">PWM</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* white */}
      <section className="docs-band" id="power">
        <div className="section-wrap">
          <div className="section-label"><span>03</span><span>Power &amp; safe ranges</span></div>
          <h2>Before you <em>plug in.</em></h2>
          <p className="docs-lead">Four rules that keep Elyssa (and your parts) safe. Every number is just below.</p>

          <ol className="power-rules">
            {POWER_RULES.map((r) => (
              <li key={r.n} className={r.warn ? 'is-warn' : ''}>
                <small>{r.n}</small>
                <strong>{r.title}</strong>
                <span>{r.text}</span>
              </li>
            ))}
          </ol>

          <details className="docs-more">
            <summary>Show all power numbers <span>{POWER_ROWS.length} values</span></summary>
            <div className="docs-table-wrap">
              <table className="docs-table">
                <thead>
                  <tr><th>Item</th><th>Value</th><th>Notes</th></tr>
                </thead>
                <tbody>
                  {POWER_ROWS.map((r) => (
                    <tr key={r.item}>
                      <td data-label="Item"><b>{r.item}</b></td>
                      <td data-label="Value">{r.value}</td>
                      <td data-label="Notes">{r.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
      </section>

      {/* black */}
      <section className="docs-band docs-dark" id="downloads">
        <div className="section-wrap">
          <div className="section-label"><span>04</span><span>Downloads &amp; source</span></div>
          <h2>Take it <em>with you.</em></h2>
          <div className="docs-dl-grid">
            <a className="docs-dl-card docs-dl-acid" href={SCHEMATIC_PDF} download="elyssa-schematic.pdf">
              <small>PDF</small>
              <strong>Elyssa schematic</strong>
              <span>The full circuit and design notes: power, charger, ESP32-S3, IMU, microSD</span>
              <b>↓</b>
            </a>
            <a className="docs-dl-card" href="/elyssa_images/elyssa-pin-card.pdf" download="elyssa-pin-card.pdf">
              <small>PDF</small>
              <strong>Pin card</strong>
              <span>Every header pin on one page: GPIO, analog, touch, bus, PWM and what is safe. Keep it on your phone or print it</span>
              <b>↓</b>
            </a>
          </div>
          <h3 className="docs-sub">Source files on GitHub</h3>
          <div className="start-links docs-links">
            {REPO_LINKS.map((l, i) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
                <span><small>{String(i + 1).padStart(2, '0')}</small>{l.label}</span>
                <b>↗</b>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* white: contact, then the disclaimer closes the page */}
      <section className="docs-band" id="contact">
        <div className="section-wrap">
          <div className="docs-cta-grid">
            <div>
              <div className="section-label"><span>05</span><span>Questions &amp; pre-order</span></div>
              <h2>Still have <em>a question?</em></h2>
              <p className="docs-lead">
                Ask about pins, power or the pre-order. Send the form and we reply by email, or write to{' '}
                <a className="text-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
              </p>
              <Link href="/preorder" className="button button-acid">Pre-order Elyssa</Link>
            </div>
            <ContactForm />
          </div>
          <div className="docs-disclaimer docs-disclaimer-end">
            <span>Disclaimer</span>
            <p>{DISCLAIMER}</p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
