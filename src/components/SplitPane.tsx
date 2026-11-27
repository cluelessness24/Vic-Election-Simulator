/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { GripHorizontal, GripVertical } from 'lucide-react';

const DESKTOP_SPLIT_KEY = 'vic_sim_desktop_split_pct';
const MOBILE_SPLIT_KEY = 'vic_sim_mobile_split_pct';

const DEFAULT_DESKTOP_PCT = 55;
const MIN_DESKTOP_PCT = 35;
const MAX_DESKTOP_PCT = 70;

const DEFAULT_MOBILE_PCT = 50;
const MIN_MOBILE_PCT = 28;
const MAX_MOBILE_PCT = 72;

function readStoredNumber(key: string, fallback: number, min: number, max: number): number {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, parsed));
  } catch {
    return fallback;
  }
}

interface SplitPaneProps {
  primaryPane: React.ReactNode;
  secondaryPane: React.ReactNode;
}

export const SplitPane: React.FC<SplitPaneProps> = ({ primaryPane, secondaryPane }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );
  const [desktopPct, setDesktopPct] = useState<number>(() =>
    readStoredNumber(DESKTOP_SPLIT_KEY, DEFAULT_DESKTOP_PCT, MIN_DESKTOP_PCT, MAX_DESKTOP_PCT)
  );
  const [mobilePct, setMobilePct] = useState<number>(() =>
    readStoredNumber(MOBILE_SPLIT_KEY, DEFAULT_MOBILE_PCT, MIN_MOBILE_PCT, MAX_MOBILE_PCT)
  );
  const [isDragging, setIsDragging] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handleChange = () => setIsDesktop(mq.matches);
    handleChange();
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const activePct = isDesktop ? desktopPct : mobilePct;

  const updatePct = (nextRaw: number) => {
    if (isDesktop) {
      const clamped = Math.min(MAX_DESKTOP_PCT, Math.max(MIN_DESKTOP_PCT, Number(nextRaw.toFixed(2))));
      setDesktopPct(clamped);
      try {
        localStorage.setItem(DESKTOP_SPLIT_KEY, String(clamped));
      } catch {
        // Ignore storage errors
      }
    } else {
      const clamped = Math.min(MAX_MOBILE_PCT, Math.max(MIN_MOBILE_PCT, Number(nextRaw.toFixed(2))));
      setMobilePct(clamped);
      try {
        localStorage.setItem(MOBILE_SPLIT_KEY, String(clamped));
      } catch {
        // Ignore storage errors
      }
    }
  };

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e: PointerEvent) => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      if (isDesktop) {
        if (rect.width <= 0) return;
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        updatePct(pct);
      } else {
        if (rect.height <= 0) return;
        const pct = ((e.clientY - rect.top) / rect.height) * 100;
        updatePct(pct);
      }
    };

    const handlePointerUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isDragging, isDesktop]);

  const handleResetSplit = () => {
    updatePct(isDesktop ? DEFAULT_DESKTOP_PCT : DEFAULT_MOBILE_PCT);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const step = 2;
    if (isDesktop) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        updatePct(desktopPct - step);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        updatePct(desktopPct + step);
      }
    } else {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        updatePct(mobilePct - step);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        updatePct(mobilePct + step);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className={`flex flex-1 min-h-0 min-w-0 overflow-hidden ${
        isDesktop ? 'flex-row' : 'flex-col'
      } ${isDragging ? 'select-none' : ''}`}
    >
      {/* Primary Pane (Left on Desktop / Top on Mobile): Navigation */}
      <section
        aria-label="Navigation Pane"
        style={{ flex: `0 0 ${activePct}%` }}
        className="min-w-0 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-4 lg:p-5 flex flex-col gap-5"
      >
        {primaryPane}
      </section>

      {/* Adjustable Divider */}
      <div
        role="separator"
        tabIndex={0}
        aria-orientation={isDesktop ? 'vertical' : 'horizontal'}
        aria-valuenow={Math.round(activePct)}
        aria-valuemin={isDesktop ? MIN_DESKTOP_PCT : MIN_MOBILE_PCT}
        aria-valuemax={isDesktop ? MAX_DESKTOP_PCT : MAX_MOBILE_PCT}
        aria-label="Resize split panes (double-click to reset)"
        title="Drag to resize panes • Double-click to reset"
        onPointerDown={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDoubleClick={handleResetSplit}
        onKeyDown={handleKeyDown}
        className={`group shrink-0 flex items-center justify-center transition-colors touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
          isDesktop
            ? 'w-2.5 cursor-col-resize border-x border-white/10 hover:bg-amber-500/15'
            : 'h-3 cursor-row-resize border-y border-white/10 hover:bg-amber-500/15'
        } ${isDragging ? 'bg-amber-500/25 border-amber-500/50' : 'bg-[#0D1117]'}`}
      >
        {isDesktop ? (
          <GripVertical
            size={14}
            className={`transition-colors ${
              isDragging ? 'text-amber-300' : 'text-slate-600 group-hover:text-amber-400'
            }`}
          />
        ) : (
          <GripHorizontal
            size={14}
            className={`transition-colors ${
              isDragging ? 'text-amber-300' : 'text-slate-600 group-hover:text-amber-400'
            }`}
          />
        )}
      </div>

      {/* Secondary Pane (Right on Desktop / Bottom on Mobile): Controls & Profile */}
      <section
        aria-label="Simulator Controls and Electorate Profile Pane"
        className="flex-1 min-w-0 min-h-0 overflow-y-auto overscroll-contain p-3 sm:p-4 lg:p-5 flex flex-col gap-5"
      >
        {secondaryPane}
      </section>
    </div>
  );
};
