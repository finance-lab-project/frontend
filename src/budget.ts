export interface MonthSummary {
  period: string;
  currency: 'RUB';
  incomeRecorded: boolean;
  actualIncome: string | null;
}

export interface BudgetView extends MonthSummary {
  csrf: string;
  historyPeriod: string | null;
  language: 'ru' | 'en';
}

export async function readMonth(month: string | null, signal?:AbortSignal): Promise<BudgetView> {
  const query = month ? '?' + new URLSearchParams({month}) : '';
  const result = await fetch('/api/v1/budget/income' + query, {
    signal, headers: {Accept: 'application/json'}, credentials: 'same-origin', cache: 'no-store'
  });
  if (result.redirected && new URL(result.url).pathname === '/login') {
    window.location.assign('/login');
    throw new Error('session');
  }
  if (!result.ok) throw new Error('budget');
  const data: MonthSummary = await result.json();
  const period = /^\d{4}-(0[1-9]|1[0-2])$/;
  const historyPeriod = result.headers.get('X-Budget-History-Period');
  if (!period.test(data.period) || (historyPeriod !== null && !period.test(historyPeriod)) || data.currency !== 'RUB' ||
      typeof data.incomeRecorded !== 'boolean' ||
      !(data.actualIncome === null || (typeof data.actualIncome === 'string' && /^-?\d+(\.\d+)?$/.test(data.actualIncome)))) {
    throw new Error('budget');
  }
  const csrf = result.headers.get('X-CSRF-TOKEN');
  if (!csrf) throw new Error('session');
  return {...data, csrf, historyPeriod, language: result.headers.get('Content-Language') === 'en' ? 'en' : 'ru'};
}
