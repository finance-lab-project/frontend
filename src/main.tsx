import {useEffect, useRef, useState} from 'react';
import {flushSync} from 'react-dom';
import {createRoot} from 'react-dom/client';
import {readMonth, type BudgetView} from './budget';
import './style.css';
import {Navigation} from './design/Navigation';
import type {Language} from './design/LanguageSelector';
import {getScreen, isScreen, monthlyApp, serverLinks} from './serverNavigation';
import './serverNavigation.css';
import {CategoryOverview} from './CategoryOverview';
import {MoneyAmount} from './design/MoneyAmount';

const copy = {
  en: {title: 'Monthly budget', income: 'Actual income', edit: 'Edit month', missing: 'No income recorded', rate: 'Exchange rate unavailable', loading: 'Loading…', error: 'Could not load this month', month: 'Month'},
  ru: {title: 'Бюджет за месяц', income: 'Фактический доход', edit: 'Редактировать месяц', missing: 'Доход не записан', rate: 'Нет курса валюты', loading: 'Загрузка…', error: 'Не удалось загрузить месяц', month: 'Месяц'}
};

type View = {url:URL; screen:HTMLElement|null; data?:BudgetView; language:Language};

function appLanguage(url:URL, fallback:Language) {
  const language = url.searchParams.get('lang');
  return language === 'en' || language === 'ru' ? language : fallback;
}

function App() {
  const [view, setView] = useState<View>(() => {
    const url = new URL(location.href);
    const screen = document.getElementById('screen');
    const language = document.documentElement.lang === 'en' ? 'en' : 'ru';
    return {url, screen, language:screen ? language : appLanguage(url, language)};
  });
  const {screen, url, data, language:lang} = view;
  const [failed, setFailed] = useState(false);
  const pending = useRef<{request:AbortController; target:URL; replace:boolean; language?:Language}|null>(null);
  const position = useRef<number>(history.state?.position ?? 0);
  const labels = copy[lang];

  function unmountScreen() {
    screen?.querySelector('main')?.dispatchEvent(new Event('finance:unmount'));
    screen?.remove();
  }

  function cancelPending() {
    pending.current?.request.abort();
    pending.current = null;
  }

  async function visit(target:URL, replace = false, language?:Language) {
    cancelPending();
    const request = new AbortController();
    pending.current = {request, target, replace, language};
    setFailed(false);
    try {
      let next:View;
      if (target.pathname === monthlyApp) {
        const income = await readMonth(target.searchParams.get('month'), request.signal);
        if (request.signal.aborted) return;
        // The language switch updates the current URL while the next month is loading.
        if (language) target.searchParams.set('lang', language);
        else if (data && replace) {
          const selected = new URLSearchParams(location.search).get('lang');
          if (selected === 'en' || selected === 'ru') target.searchParams.set('lang', selected);
        }
        const styles = document.querySelector<HTMLLinkElement>('link[href="/budget.css"]');
        if (styles) styles.media = 'not all';
        unmountScreen();
        document.title = 'Finance Lab · Budget';
        next = {url:target, screen:null, data:income, language:appLanguage(target,income.language)};
      } else {
        const form = screen?.querySelector<HTMLFormElement>('form[action="/language"]');
        // A form belongs to the rendered screen, which may be behind the requested destination.
        const destination = target.pathname + target.search;
        const post = language && form
          ? {
              language, screen:target.href === url.href ? form.querySelector<HTMLInputElement>('[name=screen]')!.value : destination,
              _csrf:form.querySelector<HTMLInputElement>('[name=_csrf]')!.value
            }
          : data && (language || data.language !== lang)
            ? {language:language ?? lang, screen:destination, _csrf:data.csrf} : undefined;
        const page = await getScreen(target, request.signal, post);
        if (!page || request.signal.aborted) return;
        unmountScreen();
        page.mount();
        next = {url:page.url, screen:page.screen, language:document.documentElement.lang === 'en' ? 'en' : 'ru'};
      }
      document.documentElement.lang = next.language;
      // A server redirect can resolve to the entry already selected by Back.
      if (next.url.href === location.href) replace = true;
      position.current = (history.state?.position ?? position.current) + (replace ? 0 : 1);
      const state = {position:position.current};
      if (replace) history.replaceState(state, '', next.url);
      else history.pushState(state, '', next.url);
      flushSync(() => setView(next));
      window.scrollTo(0,0);
    } catch {
      if (request.signal.aborted) return;
      if (history.state?.position != null && history.state.position !== position.current) {
        history.go(position.current - history.state.position);
      }
      setFailed(true);
    } finally {
      if (pending.current?.request === request) pending.current = null;
    }
  }

  function canLeave(proceed:() => void) {
    const event = new CustomEvent('finance:leave', {cancelable:true, detail:proceed});
    return screen?.querySelector('main')?.dispatchEvent(event) !== false;
  }

  function open(target:URL, language?:Language, replace = Boolean(language)) {
    if (!language && target.href === pending.current?.target.href) return;
    if (!language && target.href === url.href && target.href === location.href) {
      cancelPending();
      return;
    }
    const go = () => visit(target, replace, language);
    if (canLeave(go)) void go();
  }

  useEffect(() => {
    if (history.state?.position == null) history.replaceState({position:position.current}, '');
    if (!screen && !data) void visit(url, true);
    // A popstate arrives after the URL changes. Restore it while a form asks about unsaved edits.
    let confirmed = false;
    function back(event:PopStateEvent) {
      // Forward can restore the visible entry while a previous Back request is still in flight.
      cancelPending();
      if (event.state?.position == null) {
        // A native in-page anchor adds a history entry of its own.
        history.replaceState({position:++position.current}, '');
        return;
      }
      const delta = event.state.position - position.current;
      if (!delta) return;
      if (location.pathname === url.pathname && location.search === url.search) {
        position.current = event.state.position;
        return;
      }
      if (!confirmed && !canLeave(() => {
        confirmed = true;
        history.go(delta);
      })) {
        history.go(-delta);
        return;
      }
      confirmed = false;
      void visit(new URL(location.href), true);
    }
    function follow(event:MouseEvent) {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (!link || link.target || link.hasAttribute('download') || !link.closest('#screen, .navigation')) return;
      const target = new URL(link.href);
      if (!isScreen(target) || (target.hash && !target.hash.startsWith('#budget='))) return;
      event.preventDefault();
      if (link.closest('#screen') && /^\/(profile|exchange-rates|investments|fire)(\/|$)/.test(target.pathname)) {
        target.hash = screen?.dataset.year ? '#budget=' + url.pathname : url.hash;
      }
      open(target);
    }
    function fromForm(event:Event) {
      const target = new URL((event as CustomEvent).detail, location.href);
      if (!isScreen(target)) return;
      event.preventDefault();
      void visit(target);
    }
    const picker = screen?.querySelector<HTMLFormElement>('#investments #period-picker');
    if (picker && url.hash.startsWith('#budget=')) picker.action = new URL(picker.action).pathname + url.hash;
    window.addEventListener('popstate', back);
    document.addEventListener('click', follow);
    document.addEventListener('finance:visit', fromForm);
    return () => {
      window.removeEventListener('popstate', back);
      document.removeEventListener('click', follow);
      document.removeEventListener('finance:visit', fromForm);
    };
  }, [view]);

  function changeLanguage(language:Language) {
    const loading = pending.current;
    if (language === (loading?.language ?? lang)) return;
    if (screen) return open(loading?.target ?? new URL(location.href), language, loading?.replace);
    const next = new URL(url);
    next.searchParams.set('lang', language);
    if (location.pathname === monthlyApp) history.replaceState(history.state, '', next);
    document.documentElement.lang = language;
    setView({...view, url:next, language});
    if (loading && loading.target.pathname !== monthlyApp) {
      void visit(loading.target, loading.replace, language);
    }
  }

  const period = data?.period;
  const budget = period ? monthlyApp + '?month=' + period : monthlyApp;
  const back = '#budget=' + budget;
  const links = screen ? serverLinks(screen,url) : {
    current:'month' as const,
    peers:{budget:url.pathname + url.search, investments:'/investments' + back, fire:'/fire' + back},
    budget:period ? {month:'/months/' + period, year:'/years/' + period.slice(0,4), settings:'/settings',
      history:data?.historyPeriod ? '/history/' + data.historyPeriod : '/history'} : undefined
  };

  return <>
    <Navigation language={lang} onLanguage={changeLanguage} {...links}/>
    {failed && <p role="alert">{lang === 'ru' ? 'Не удалось открыть страницу' : 'Could not open this page'}</p>}
    {!screen && <main>
      <h1>{labels.title}</h1>
      {import.meta.env.MODE === 'mock' && <p role="note">{lang === 'ru' ? 'Демонстрационные данные' : 'Synthetic data'}</p>}
      <label>{labels.month}<input type="month" value={url.searchParams.get('month') ?? data?.period ?? ''}
        onChange={event => {
          if (!event.target.value) return;
          const target = new URL(url);
          target.searchParams.set('month',event.target.value);
          void visit(target,true);
        }}/></label>
      {!data ? !failed && <p role="status">{labels.loading}</p> :
        <section aria-labelledby="income-label"><h2 id="income-label">{labels.income}</h2>
          <p className="amount" data-testid="actual-income"><MoneyAmount language={lang} currency={data.currency} amount={data.incomeRecorded ? data.actualIncome : null}
            missingLabel={data.incomeRecorded ? labels.rate : labels.missing}/></p>
          {import.meta.env.MODE !== 'mock' && <form action="/language" method="post" onSubmit={event => {
            event.preventDefault();
            open(new URL('/months/' + data.period + '?edit=true',url));
          }}>
            <input type="hidden" name="_csrf" value={data.csrf}/>
            <input type="hidden" name="language" value={lang}/>
            <button type="submit" name="screen" value={'/months/' + data.period + '?edit=true'}>{labels.edit}</button>
          </form>}
        </section>}
      {data && <CategoryOverview key={data.period} period={data.period} language={lang}/>}
    </main>}
  </>;
}
createRoot(document.getElementById('root')!).render(<App/>);
