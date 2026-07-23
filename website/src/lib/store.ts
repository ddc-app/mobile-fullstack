/**
 * Tiny localStorage-backed store with cross-component React sync.
 * Demo-grade persistence; the backend replaces these with API calls.
 */
import { useEffect, useState } from 'react';

export interface Store<T> {
  get: () => T;
  set: (updater: (current: T) => T) => void;
  use: () => T;
}

export function createStore<T>(key: string, seed: () => T): Store<T> {
  const event = `store-change-${key}`;

  const get = (): T => {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw) as T;
    } catch {
      // fall through to seed
    }
    return seed();
  };

  const set = (updater: (current: T) => T) => {
    const next = updater(get());
    localStorage.setItem(key, JSON.stringify(next));
    window.dispatchEvent(new Event(event));
  };

  const use = (): T => {
    const [value, setValue] = useState<T>(get);
    useEffect(() => {
      const sync = () => setValue(get());
      window.addEventListener(event, sync);
      window.addEventListener('storage', sync);
      return () => {
        window.removeEventListener(event, sync);
        window.removeEventListener('storage', sync);
      };
    }, []);
    return value;
  };

  return { get, set, use };
}
