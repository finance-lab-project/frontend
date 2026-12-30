import type {Language} from './design/LanguageSelector';
import type {Section} from './design/Navigation';

export const monthlyApp = '/budget-app/index.html';
const budgetRoute = /^\/(settings|years(?:\/\d{1,4})?|(?:months|history)(?:\/\d{4}-(?:0[1-9]|1[0-2]))?)?$/;
const peerRoute = /^\/(profile|exchange-rates|fire(?:\/allocation)?|investments(?:\/\d{4}-(?:0[1-9]|1[0-2])(?:\/accounts\/\d+\/ledger(?:\/coupons)?)?)?)$/;

export function isScreen(url:URL) {
  return url.origin === location.origin && (url.pathname === monthlyApp || budgetRoute.test(url.pathname) || peerRoute.test(url.pathname));
}

function budgetReturn(hash:string) {
  if (!hash.startsWith('#budget=')) return;
  const path = hash.slice('#budget='.length);
  if (path === '/settings' || /^\/years\/\d{1,4}$/.test(path) ||
      /^\/(history|months)\/\d{4}-(0[1-9]|1[0-2])$/.test(path) ||
      /^\/budget-app\/index\.html(\?month=\d{4}-(0[1-9]|1[0-2]))?$/.test(path)) return path;
}

export function serverLinks(screen:HTMLElement, url:URL) {
  const d = screen.dataset;
  const current = d.page === 'profile' || d.page === 'exchange-rates' ? undefined : d.page as Section|'investments'|'fire';
  const budget = d.year ? url.pathname : budgetReturn(url.hash);
  const back = budget ? '#budget=' + budget : '';
  return {
    current,
    peers:{budget:budget ?? d.month!, investments:d.investments + back, fire:'/fire' + back},
    budget:!d.year ? undefined : {month:d.month!, year:d.year!, settings:'/settings', history:d.history!}
  };
}

type LanguagePost = {language:Language; screen:string; _csrf:string};

// Load only the known form controllers, once. Each visit binds them to the new form.
const controllers = ['/period-picker.js', '/money.js', '/month.js', '/settings.js',
  '/instrument-search.js', '/market-valuations.js', '/investment-overview.js', '/vendor/decimal-light-2.5.1.min.js', '/fire-projection.js'];
const loading = new Map<string,Promise<HTMLScriptElement>>();
function controller(src:string) {
  const pending = loading.get(src);
  if (pending) return pending;
  const loaded = document.querySelector<HTMLScriptElement>('script[src="' + src + '"]');
  if (loaded) return Promise.resolve(loaded);
  const request = new Promise<HTMLScriptElement>((resolve, reject) => {
    const script = document.createElement('script');
    script.async = false; // Fetch in parallel but run dependencies before the form that needs them.
    script.src = src;
    script.onload = () => resolve(script);
    script.onerror = () => { script.remove(); reject(new Error(src)); };
    document.head.append(script);
  }).finally(() => loading.delete(src));
  loading.set(src, request);
  return request;
}

function formStyles() {
  const link = document.querySelector<HTMLLinkElement>('link[href="/budget.css"]') ?? document.createElement('link');
  if (link.sheet) return Promise.resolve(link);
  return new Promise<HTMLLinkElement>((resolve,reject) => {
    link.addEventListener('load', () => resolve(link), {once:true});
    link.addEventListener('error', () => { link.remove(); reject(new Error(link.href)); }, {once:true});
    if (link.isConnected) return;
    link.rel = 'stylesheet';
    link.href = '/budget.css';
    link.media = 'not all';
    document.head.append(link);
  });
}

export async function getScreen(url:URL, signal:AbortSignal, post?:LanguagePost) {
  const response = await fetch(post ? '/language' : url, {
    signal, cache:'no-store', ...(post && {method:'POST', body:new URLSearchParams(post)})
  });
  const target = new URL(response.url);
  if (target.pathname === '/login') {
    location.assign('/login');
    return;
  }
  if (!response.ok || !isScreen(target)) throw new Error('screen');
  target.hash = url.hash;
  const next = new DOMParser().parseFromString(await response.text(), 'text/html');
  const screen = next.getElementById('screen');
  if (!screen?.dataset.page) throw new Error('screen');
  signal.throwIfAborted();
  const scripts = controllers.flatMap(src => {
    const source = next.querySelector<HTMLScriptElement>('script[src="' + src + '"]');
    return source ? [controller(src).then(script => ({script, data:source.dataset}))] : [];
  });
  const [link, ...ready] = await Promise.all([formStyles(), ...scripts] as const);
  return {screen, url:target, mount() {
    link.media = 'all';
    document.title = next.title;
    document.documentElement.lang = next.documentElement.lang;
    document.body.append(screen);
    for (const {script, data} of ready) {
      Object.assign(script.dataset, data);
      script.dispatchEvent(new Event('finance:mount'));
    }
  }};
}
