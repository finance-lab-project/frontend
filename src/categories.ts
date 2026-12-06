export interface Category {
  code: string;
  name: string;
  planned: string;
  spent: string | null;
  monthlyRemainder: string | null;
  incomingCarryover: string | null;
  available: string | null;
}
export interface CategoryMonth {period: string; currency: 'RUB'; categories: Category[]}

const money = (amount: unknown): amount is string => typeof amount === 'string' && /^-?\d+\.\d{2}$/.test(amount);
function validCategory(row: unknown): row is Category {
  if (!row || typeof row !== 'object') return false;
  const value = row as Record<string,unknown>;
  return typeof value.code === 'string' && typeof value.name === 'string' && money(value.planned) &&
    ['spent','monthlyRemainder','incomingCarryover','available'].every(key => value[key] === null || money(value[key]));
}

export async function readCategories(period: string, signal: AbortSignal): Promise<CategoryMonth> {
  const response = await fetch('/api/v1/budget/categories?' + new URLSearchParams({month:period}),
    {headers:{Accept:'application/json'},signal,credentials:'same-origin',cache:'no-store'});
  if (response.redirected && new URL(response.url).pathname === '/login') {
    location.assign('/login');
    throw new Error('session');
  }
  if (!response.ok) throw new Error('categories');
  const data = await response.json();
  if (!data || data.period !== period || data.currency !== 'RUB' || !Array.isArray(data.categories) ||
      !data.categories.every(validCategory)) throw new Error('categories');
  return data;
}
