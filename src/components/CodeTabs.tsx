'use client';

import React, { useState } from 'react';

/** Tabs to switch between the sketches of a project (the code boxes are rendered on the server). */
export default function CodeTabs({ tabs }: { tabs: { label: string; intro: string; body: React.ReactNode }[] }) {
  const [i, setI] = useState(0);
  return (
    <div className="prj-tabs">
      <div className="prj-tab-row" role="tablist" aria-label="Code versions">
        {tabs.map((t, k) => (
          <button key={t.label} type="button" role="tab" aria-selected={k === i} className={k === i ? 'is-on' : ''} onClick={() => setI(k)}>
            {t.label}
          </button>
        ))}
      </div>
      <p className="prj-sketch-intro">{tabs[i].intro}</p>
      {tabs.map((t, k) => (
        <div key={t.label} role="tabpanel" hidden={k !== i}>{t.body}</div>
      ))}
    </div>
  );
}
