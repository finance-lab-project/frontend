export const panels = ['spending', 'savings', 'activity'] as const;
export type Panel = typeof panels[number];
export type Density = 'comfortable'|'compact';
export type Preferences = {version:1; density:Density; order:Panel[]; hidden:Panel[]};
export const storageKey = 'finance-lab:synthetic-budget:preferences:v1';

export function defaults(): Preferences {
  return {version:1,density:'comfortable',order:[...panels],hidden:[]};
}
function known(values:unknown): Panel[] {
  return Array.isArray(values) ? [...new Set(values.filter((x): x is Panel => panels.includes(x)))] : [];
}
export function readPreferences(value:unknown): Preferences {
  if (typeof value !== 'object' || value === null || !('version' in value) || value.version !== 1) return defaults();
  const saved = value as Partial<Preferences>;
  const order = known(saved.order);
  return {version:1,density:saved.density === 'compact' ? 'compact' : 'comfortable',
    order:[...order,...panels.filter(panel => !order.includes(panel))], hidden:known(saved.hidden)};
}
export function loadPreferences(): Preferences {
  try { return readPreferences(JSON.parse(localStorage.getItem(storageKey) ?? 'null')); }
  catch { return defaults(); }
}
export const languageStorageKey = 'finance-lab:synthetic-budget:language:v1';
export function loadLanguage(): 'ru'|'en' {
  try {return localStorage.getItem(languageStorageKey) === 'ru' ? 'ru' : 'en';}
  catch {return 'en';}
}
