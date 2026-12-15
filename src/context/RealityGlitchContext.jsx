import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';

// Configurable Reality Glitch settings for organizers
export const GLITCH_CONFIG = {
  probability: 0.65, // 65% chance of triggering on eligible interactions
  minDelayMs: 3000,  // Minimum recovery delay (3 seconds)
  maxDelayMs: 8000,  // Maximum recovery delay (8 seconds)
  recoverAnimMs: 650,
  distortTailMs: 550,
  warnings: [
    'REALITY DESYNCHRONIZED',
    'DATA FRAGMENT LOST',
    'UI SECTOR CORRUPTED',
    'MEMORY NODE MISSING',
  ],
};

const RealityGlitchContext = createContext(null);

export function RealityGlitchProvider({ children }) {
  const location = useLocation();

  // Map<elementKey, 'hidden' | 'recovering' | 'distorted'>
  const [glitchStates, setGlitchStates] = useState({});
  const [glitchWarning, setGlitchWarning] = useState(null);

  const timersRef = useRef(new Map());
  const lastInteractionRef = useRef(null);
  const routeStackRef = useRef([location.pathname]);
  const prevPathRef = useRef(location.pathname);

  const clearElementTimers = useCallback((key) => {
    const existing = timersRef.current.get(key);
    if (existing) {
      existing.forEach((t) => clearTimeout(t));
      timersRef.current.delete(key);
    }
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timers) => timers.forEach((t) => clearTimeout(t)));
      timersRef.current.clear();
    };
  }, []);

  const showBriefWarning = useCallback(() => {
    const msg =
      GLITCH_CONFIG.warnings[Math.floor(Math.random() * GLITCH_CONFIG.warnings.length)];
    setGlitchWarning({ id: Date.now(), text: msg });
  }, []);

  useEffect(() => {
    if (!glitchWarning) return;
    const t = setTimeout(() => setGlitchWarning(null), 2200);
    return () => clearTimeout(t);
  }, [glitchWarning]);

  const scheduleRecovery = useCallback((key) => {
    // Prevent multiple timers from repeatedly affecting the same element
    if (timersRef.current.has(key)) return;

    const delay =
      GLITCH_CONFIG.minDelayMs +
      Math.random() * (GLITCH_CONFIG.maxDelayMs - GLITCH_CONFIG.minDelayMs);

    setGlitchStates((prev) => ({ ...prev, [key]: 'hidden' }));

    const t1 = setTimeout(() => {
      setGlitchStates((prev) => ({ ...prev, [key]: 'recovering' }));

      const shouldDistortAfter = Math.random() < 0.45;
      const t2 = setTimeout(() => {
        if (shouldDistortAfter) {
          setGlitchStates((prev) => ({ ...prev, [key]: 'distorted' }));
          const t3 = setTimeout(() => {
            setGlitchStates((prev) => {
              const next = { ...prev };
              delete next[key];
              return next;
            });
            timersRef.current.delete(key);
          }, GLITCH_CONFIG.distortTailMs);
          timersRef.current.set(key, [t3]);
        } else {
          setGlitchStates((prev) => {
            const next = { ...prev };
            delete next[key];
            return next;
          });
          timersRef.current.delete(key);
        }
      }, GLITCH_CONFIG.recoverAnimMs);

      timersRef.current.set(key, [t2]);
    }, delay);

    timersRef.current.set(key, [t1]);
  }, []);

  /**
   * Attempt to trigger a disappearance glitch on one or more related keys
   * with GLITCH_CONFIG.probability (65% default).
   */
  const triggerGlitch = useCallback(
    (keys, { force = false } = {}) => {
      const keyList = Array.isArray(keys) ? keys : [keys];
      const validKeys = keyList.filter((k) => k && !timersRef.current.has(k));
      if (validKeys.length === 0) return false;

      if (!force && Math.random() > GLITCH_CONFIG.probability) {
        return false;
      }

      validKeys.forEach((k) => scheduleRecovery(k));
      showBriefWarning();
      return true;
    },
    [scheduleRecovery, showBriefWarning]
  );

  /**
   * Record the user's current interaction (e.g. opening a restaurant, dish, or admin widget)
   * so returning/backing out can glitch that related element.
   */
  const recordInteraction = useCallback((interaction) => {
    lastInteractionRef.current = {
      ...interaction,
      timestamp: Date.now(),
    };
  }, []);

  /**
   * Trigger a contextual glitch based on the user's most recent interaction.
   */
  const triggerContextualGlitch = useCallback(() => {
    const last = lastInteractionRef.current;
    if (!last) return false;

    const candidates = last.relatedKeys?.length ? last.relatedKeys : [last.key];
    // Pick either one specific element or a small related group
    if (candidates.length > 1 && Math.random() < 0.35) {
      return triggerGlitch(candidates.slice(0, 2));
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    return triggerGlitch(chosen);
  }, [triggerGlitch]);

  // Detect route navigation back/forward (including browser Back/Forward)
  useEffect(() => {
    const currentPath = location.pathname;
    const prevPath = prevPathRef.current;
    if (currentPath === prevPath) return;

    const stack = routeStackRef.current;
    const prevIdxInStack = stack.lastIndexOf(currentPath);
    const isGoingBack = prevIdxInStack !== -1 && prevIdxInStack < stack.length - 1;

    if (isGoingBack) {
      routeStackRef.current = stack.slice(0, prevIdxInStack + 1);
      // Returning from a restaurant detail page or subpage -> glitch related item
      triggerContextualGlitch();
    } else {
      routeStackRef.current = [...stack, currentPath];
      // Navigating between sections can also glitch the previous section's recorded element
      if (prevPath.startsWith('/restaurant/') || prevPath.startsWith('/admin/')) {
        triggerContextualGlitch();
      }
    }

    prevPathRef.current = currentPath;
  }, [location.pathname, triggerContextualGlitch]);

  // Also listen to explicit browser popstate for extra reliability
  useEffect(() => {
    const onPopState = () => {
      setTimeout(() => {
        triggerContextualGlitch();
      }, 60);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [triggerContextualGlitch]);

  const getGlitchClass = useCallback(
    (key) => {
      const state = glitchStates[key];
      if (state === 'hidden') return 'glitch-target is-glitch-hidden';
      if (state === 'recovering') return 'glitch-target is-glitch-recovering';
      if (state === 'distorted') return 'glitch-target is-glitch-distorted';
      return 'glitch-target';
    },
    [glitchStates]
  );

  return (
    <RealityGlitchContext.Provider
      value={{
        config: GLITCH_CONFIG,
        glitchStates,
        glitchWarning,
        recordInteraction,
        triggerGlitch,
        triggerContextualGlitch,
        getGlitchClass,
        clearElementTimers,
      }}
    >
      {children}
    </RealityGlitchContext.Provider>
  );
}

export function useRealityGlitch() {
  const ctx = useContext(RealityGlitchContext);
  if (!ctx) {
    throw new Error('useRealityGlitch must be used inside RealityGlitchProvider');
  }
  return ctx;
}
