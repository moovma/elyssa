'use client';

import { useEffect, useState } from 'react';

/** Hints that open one at a time (mystery projects). */
export function MysteryHints({ hints }: { hints: string[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="mys-hints">
      <ol>
        {hints.slice(0, open).map((h, i) => (
          <li key={h} className="mys-hint">
            <span className="mys-hint-n">Hint {i + 1}</span>
            <p>{h}</p>
          </li>
        ))}
      </ol>
      {open < hints.length ? (
        <button type="button" className="button button-acid" onClick={() => setOpen(open + 1)}>
          {open === 0 ? 'Open the first hint' : `Open hint ${open + 1} of ${hints.length}`}
        </button>
      ) : (
        <p className="mys-hint-end">That is every hint. The rest is yours.</p>
      )}
    </div>
  );
}

/** The detective notebook: one line per thing found. Kept in this browser only (localStorage), never sent. */
export function MysteryNotes({ id, slots }: { id: string; slots: number }) {
  const key = `moovma-mystery-${id}`;
  const [notes, setNotes] = useState<string[]>(() => Array(slots).fill(''));
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(saved)) setNotes((n) => n.map((v, i) => (typeof saved[i] === 'string' ? saved[i] : v)));
    } catch { /* ignore */ }
  }, [key]);
  const set = (i: number, v: string) => {
    const next = notes.map((x, j) => (j === i ? v.slice(0, 200) : x));
    setNotes(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* ignore */ }
  };
  const found = notes.filter((n) => n.trim()).length;
  return (
    <div className="mys-notes">
      <p className="mys-notes-count"><b>{found}</b> of {slots} found</p>
      {notes.map((n, i) => (
        <label key={i} className={`mys-note${n.trim() ? ' is-found' : ''}`}>
          <span>Thing {i + 1}</span>
          <input type="text" value={n} placeholder="When I ... the LED ..." onChange={(e) => set(i, e.target.value)} />
        </label>
      ))}
      <p className="mys-notes-tip">Your notes stay in this browser. Nothing is sent.</p>
    </div>
  );
}
