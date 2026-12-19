'use client';

import React from 'react';
import SocialIcon from './SocialIcon';
import { PROJECTS_PUBLIC } from '../lib/projects-flag';
import FooterWordmark from './FooterWordmark';

// Same links as SOCIALS in src/lib/moovma.ts (that file reads the disk, so it cannot load in the browser).
const SOCIALS = [
  { id: 'github', name: 'GitHub', url: 'https://github.com/moovma' },
  { id: 'instagram', name: 'Instagram', url: 'https://www.instagram.com/moovm_a/' },
  { id: 'youtube', name: 'YouTube', url: 'https://www.youtube.com/@Moovma' },
  { id: 'linkedin', name: 'LinkedIn', url: 'https://www.linkedin.com/company/136294093/' },
  { id: 'facebook', name: 'Facebook', url: 'https://www.facebook.com/profile.php?id=61593748231370' },
];

type FLink = { label: string; href: string; external?: boolean; download?: boolean };

const COLUMNS: { title: string; links: FLink[] }[] = [
  {
    title: 'Moovma',
    links: [
      { label: 'About', href: '/#about' },
      { label: 'Services', href: '/#services' },
      { label: 'Our work', href: '/#work' },
      { label: 'Contact', href: '/#contact' },
    ],
  },
  {
    title: 'Elyssa',
    links: [
      { label: 'Overview', href: '/elyssa' },
      ...(PROJECTS_PUBLIC ? [{ label: 'Projects', href: '/elyssa/projects' }] : []),
      { label: 'Docs', href: '/docs' },
      { label: 'Shop', href: '/shop' },
      { label: 'Pre-order', href: '/preorder' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Schematic (PDF)', href: '/elyssa_images/elyssa_schematic.pdf', download: true },
      { label: 'Pin card (PDF)', href: '/elyssa_images/elyssa-pin-card.pdf', download: true },
      { label: 'Source on GitHub', href: 'https://github.com/moovma/Elyssa-dev-board', external: true },
      { label: 'moovmabh@gmail.com', href: 'mailto:moovmabh@gmail.com' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="site-footer ft">
      <div className="ft-green">
      <div className="section-wrap">
        <div className="ft-top">
          <div className="ft-brand">
            <a href="/" className="ft-logo" aria-label="Moovma home">
              <img src="/PNG/moovma-black-sail.svg" alt="Moovma" width="108" height="100" />
            </a>
            <p className="ft-mission">We create the future of Tunisia.</p>
            <p className="ft-slogan">na3mlou MoovMa sa7bi #</p>
            <ul className="ft-social" aria-label="Moovma on social media">
              {SOCIALS.map((s) => (
                <li key={s.id}>
                  <a href={s.url} target="_blank" rel="noreferrer" aria-label={`Moovma on ${s.name}`} title={s.name}>
                    <SocialIcon id={s.id} size={17} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} className="ft-col" aria-label={`${col.title} links`}>
              <h2 className="ft-title">{col.title}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      {...(l.external ? { target: '_blank', rel: 'noreferrer' } : {})}
                      {...(l.download ? { download: '' } : {})}
                    >
                      {l.label}
                      {l.external && <span aria-hidden="true"> ↗</span>}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="ft-bottom">
          <span>© 2027 Moovma. All rights reserved.</span>
          <span>Elyssa, the first Tunisian dev board · Designed in Tunisia</span>
        </div>
      </div>
      </div>
      <div className="ft-giant-wrap"><FooterWordmark /></div>
    </footer>
  );
}
