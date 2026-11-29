'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';

export function AddButton({ id, qty = 1, compact = false, label = 'Add to order' }: { id: string; qty?: number; compact?: boolean; label?: string }) {
  const { add } = useStore();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={`add-btn ${compact ? 'add-btn--compact' : ''} ${done ? 'is-done' : ''}`}
      onClick={() => {
        add(id, qty);
        setDone(true);
        window.setTimeout(() => setDone(false), 1400);
      }}
      aria-label={compact ? `${label}` : undefined}
      data-cursor="Add"
    >
      <span className="add-btn__icon" aria-hidden>
        {done ? '✓' : '+'}
      </span>
      {!compact && <span>{done ? 'Added' : label}</span>}
      {compact && <span className="add-btn__label">{done ? 'Added' : 'Add'}</span>}
    </button>
  );
}
