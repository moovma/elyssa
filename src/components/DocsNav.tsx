'use client';

import React, { useEffect, useRef, useState } from 'react';

/** Sticky "on this page" menu for /docs: stays at the top while you scroll and marks the section you are in. */
export const DOCS_SECTIONS = [
  { id: 'explore', label: 'Explore the board' },
  { id: 'pins', label: 'Pins' },
  { id: 'power', label: 'Power' },
  { id: 'functions', label: 'Code' },
  { id: 'downloads', label: 'Downloads' },
  { id: 'contact', label: 'Questions' },
];

export default function DocsNav() {
  const [here, setHere] = useState<string>('');
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = DOCS_SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const onScroll = () => {
      const line = 140; // just under the sticky bar
      let cur = '';
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id;
      setHere(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);

  // phones: keep the current link visible in the scrolling row
  useEffect(() => {
    const a = bar.current?.querySelector<HTMLElement>(`a[data-id="${here}"]`);
    if (a && bar.current) bar.current.scrollTo({ left: a.offsetLeft - 16, behavior: 'smooth' });
  }, [here]);

  return (
    <nav className="docs-nav" aria-label="On this page">
      <div className="docs-nav-in section-wrap" ref={bar}>
        <span className="docs-nav-title">Elyssa docs</span>
        {DOCS_SECTIONS.map((s) => (
          <a key={s.id} data-id={s.id} href={`#${s.id}`} aria-current={here === s.id ? 'true' : undefined}>{s.label}</a>
        ))}
      </div>
    </nav>
  );
}
