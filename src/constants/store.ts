/**
 * Tiny AsyncStorage-backed store with cross-component React sync.
 * Native mirror of website/src/lib/store.ts (which uses localStorage):
 * values hydrate asynchronously from disk, then stay reactive in memory.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

export interface Store<T> {
  get: () => T;
  set: (updater: (current: T) => T) => void;
  use: () => T;
}

export function createStore<T>(key: string, seed: () => T): Store<T> {
  let value = seed();
  let dirty = false; // a set() before hydration wins over stale disk data
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  // Hydrate from disk. Skipped during static rendering (no window there), and
  // guarded so a storage failure can never take the app down.
  if (typeof window !== 'undefined') {
    try {
      AsyncStorage.getItem(key)
        .then((raw) => {
          if (raw && !dirty) {
            try {
              value = JSON.parse(raw) as T;
              emit();
            } catch {
              // ignore corrupt data, keep the seed
            }
          }
        })
        .catch(() => {});
    } catch {
      // storage unavailable, stay on the seed
    }
  }

  const get = () => value;

  const set = (updater: (current: T) => T) => {
    dirty = true;
    value = updater(value);
    try {
      AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
    } catch {
      // storage unavailable, keep the in-memory value
    }
    emit();
  };

  const use = (): T => {
    const [, force] = useState(0);
    useEffect(() => {
      const listener = () => force((n) => n + 1);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    }, []);
    return value;
  };

  return { get, set, use };
}
