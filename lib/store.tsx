import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { normalize, sortByPriority } from './addiction';
import { DEFAULT_SETTINGS, type Addiction, type Settings } from './types';

const DATA_KEY = 'sobermax.addictions.v1';
const SETTINGS_KEY = 'sobermax.settings.v1';

type Store = {
  ready: boolean;
  addictions: Addiction[];
  settings: Settings;
  get: (id: string) => Addiction | undefined;
  add: (a: Addiction) => void;
  update: (id: string, fn: (a: Addiction) => Addiction) => void;
  remove: (id: string) => void;
  importMany: (list: Addiction[]) => void;
  setSettings: (patch: Partial<Settings>) => void;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [addictions, setAddictions] = useState<Addiction[]>([]);
  const [settings, setSettingsState] = useState<Settings>(DEFAULT_SETTINGS);
  const loaded = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        const [data, prefs] = await Promise.all([
          AsyncStorage.getItem(DATA_KEY),
          AsyncStorage.getItem(SETTINGS_KEY),
        ]);
        if (data) setAddictions(sortByPriority((JSON.parse(data) as Addiction[]).map((a) => normalize(a))));
        if (prefs) setSettingsState({ ...DEFAULT_SETTINGS, ...JSON.parse(prefs) });
      } catch (e) {
        console.warn('Could not load saved data', e);
      } finally {
        loaded.current = true;
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(DATA_KEY, JSON.stringify(addictions)).catch(console.warn);
  }, [addictions]);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)).catch(console.warn);
  }, [settings]);

  // Promote future trackers to ongoing once their start time passes.
  useEffect(() => {
    const timer = setInterval(() => {
      setAddictions((list) => {
        const next = list.map((a) => normalize(a));
        return next.some((a, i) => a !== list[i]) ? next : list;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const get = useCallback((id: string) => addictions.find((a) => a.id === id), [addictions]);
  const add = useCallback((a: Addiction) => setAddictions((list) => sortByPriority([...list, a])), []);
  const update = useCallback(
    (id: string, fn: (a: Addiction) => Addiction) =>
      setAddictions((list) => sortByPriority(list.map((a) => (a.id === id ? fn(a) : a)))),
    [],
  );
  const remove = useCallback((id: string) => setAddictions((list) => list.filter((a) => a.id !== id)), []);
  const importMany = useCallback((incoming: Addiction[]) => {
    setAddictions((list) => {
      const names = new Set(list.map((a) => a.name.toLowerCase()));
      const fresh = incoming.map((a) => {
        let name = a.name;
        for (let n = 2; names.has(name.toLowerCase()); n++) name = `${a.name} (${n})`;
        names.add(name.toLowerCase());
        return normalize({ ...a, name });
      });
      return sortByPriority([...list, ...fresh]);
    });
  }, []);
  const setSettings = useCallback((patch: Partial<Settings>) => setSettingsState((s) => ({ ...s, ...patch })), []);

  const value = useMemo(
    () => ({ ready, addictions, settings, get, add, update, remove, importMany, setSettings }),
    [ready, addictions, settings, get, add, update, remove, importMany, setSettings],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

/** Re-renders every `ms` so live timers stay current. */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
