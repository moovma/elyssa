import React from 'react';
import type { ApiItem } from '../lib/elyssa-api';

/**
 * One clear list of built-in Elyssa functions and names (docs Explorer card + /elyssa/projects).
 * Each row: a "Function" / "Name" tag, the code name(s) as chips, what it gives back in plain words,
 * then one sentence on what it does.
 */

// The colour the RGB LED really shows, shown as a small dot (content, not decoration).
const LED: Record<string, string> = {
  LED_RED: '#ff3b30', AMBOUBA: '#ff3b30', ELYSSA_RED: '#ff3b30',
  LED_GREEN: '#30d158', LED_BUILTIN: '#30d158', ELYSSA_GREEN: '#30d158',
  LED_BLUE: '#2f7bff', ELYSSA_BLUE: '#2f7bff',
  ELYSSA_YELLOW: '#ffd60a', ELYSSA_MAGENTA: '#ff2fd6', ELYSSA_CYAN: '#2fe0ff', ELYSSA_WHITE: '#ffffff', ELYSSA_OFF: 'off',
};

const GIVES: Record<string, string> = {
  bool: 'true or false',
  float: 'a number',
  uint16_t: 'a whole number',
  ElyssaOrientation: 'which side is up',
};

export default function ApiList({ items, dark = false, after }: { items: ApiItem[]; dark?: boolean; after?: (it: ApiItem) => React.ReactNode }) {
  return (
    <ul className={`api-list${dark ? ' api-dark' : ''}`}>
      {items.map((it) => {
        const chips = it.sig.split(' · ');
        const gives = it.ret && it.ret !== 'void' ? GIVES[it.ret] ?? it.ret : null;
        return (
          <li key={it.sig} className="api-row">
            <div className="api-top">
              {chips.map((c) => {
                const led = LED[c];
                return (
                  <code key={c} className="api-chip">
                    {led && (
                      <i className={`api-dot${led === 'off' ? ' is-off' : ''}`} style={led === 'off' ? undefined : { background: led }} aria-hidden="true" />
                    )}
                    {c}
                  </code>
                );
              })}
              <span className={`api-kind${it.ret ? ' is-fn' : ''}`}>{it.ret ? 'Function' : 'Name'}{gives && <> · gives back {gives}</>}</span>
            </div>
            <p className="api-what">{it.what}</p>
            {after?.(it)}
          </li>
        );
      })}
    </ul>
  );
}
