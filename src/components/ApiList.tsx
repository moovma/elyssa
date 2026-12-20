import React from 'react';
import type { ApiItem } from '../lib/elyssa-api';
import { API_USE } from '../lib/api-use';
import { highlight } from '../lib/highlight';

/**
 * Built-in Elyssa functions and names, "shown in use" (owner, 19 Dec 2026):
 * each row is one real line of code (Arduino IDE colours), then one sentence on what it does.
 * Used by the docs Explorer card (Code tab) and the docs Code section.
 */
export default function ApiList({ items, dark = false, after }: { items: ApiItem[]; dark?: boolean; after?: (it: ApiItem) => React.ReactNode }) {
  return (
    <ul className={`api-use${dark ? ' api-dark' : ''}`}>
      {items.map((it) => {
        const code = API_USE[it.sig] ?? it.sig;
        return (
          <li key={it.sig} className="api-use-row">
            <pre className="api-use-code" aria-label={`Example: ${code}`}><code>
              {highlight(code).map((ln, i) => (
                <span key={i}>{ln.map((t, j) => (t.k === 'plain' ? t.t : <span className={`ino-${t.k}`} key={j}>{t.t}</span>))}{'\n'}</span>
              ))}
            </code></pre>
            <p className="api-use-what">{it.what}</p>
            {after?.(it)}
          </li>
        );
      })}
    </ul>
  );
}
