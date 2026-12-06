import {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {readMonth, type BudgetView} from './budget';
import './style.css';

const copy = {
  en: {title: 'Monthly budget', income: 'Actual income', edit: 'Edit month', missing: 'No income recorded', rate: 'Exchange rate unavailable', loading: 'Loading…', error: 'Could not load this month', month: 'Month'},
  ru: {title: 'Бюджет за месяц', income: 'Фактический доход', edit: 'Редактировать месяц', missing: 'Доход не записан', rate: 'Нет курса валюты', loading: 'Загрузка…', error: 'Не удалось загрузить месяц', month: 'Месяц'}
};

function Budget() {
  const params = new URLSearchParams(location.search);
  const initial = params.get('lang');
  const [choice, setLang] = useState<'en'|'ru'|null>(initial === 'en' || initial === 'ru' ? initial : null);
  const [month, setMonth] = useState(params.get('month'));
  const [accountLanguage, setAccountLanguage] = useState<'en'|'ru'>('ru');
  const [data, setData] = useState<BudgetView | null>(null);
  const [failed, setFailed] = useState(false);
  const lang = choice ?? accountLanguage;
  const labels = copy[lang];
  useEffect(() => {
    let current = true;
    setFailed(false);
    setData(null);
    readMonth(month).then(value => { if (current) { setAccountLanguage(value.language); setData(value); } })
      .catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [month]);
  useEffect(() => {
    document.documentElement.lang = lang;
    const url = new URL(location.href);
    if (choice) url.searchParams.set('lang', choice);
    if (month) url.searchParams.set('month', month);
    history.replaceState(null, '', url);
  }, [lang, choice, month]);

  const formatter = new Intl.NumberFormat(lang, {style: 'currency', currency: 'RUB', maximumFractionDigits: 2});
  // Intl accepts a decimal string without losing precision, including amounts above 2^53.
  const format = formatter.format as (amount: number | bigint | string) => string;
  return <>
    <header><span>Finance Lab</span><button type="button" lang={lang === 'ru' ? 'en' : 'ru'}
      onClick={() => setLang(lang === 'ru' ? 'en' : 'ru')}>{lang === 'ru' ? 'English' : 'Русский'}</button></header>
    <h1>{labels.title}</h1>
    <label>{labels.month}<input type="month" value={month ?? data?.period ?? ''}
      onChange={event => { if (event.target.value) setMonth(event.target.value); }}/></label>
    {!data ? <p role="status">{failed ? labels.error : labels.loading}</p> :
      <section aria-labelledby="income-label"><h2 id="income-label">{labels.income}</h2>
        <p className="amount" data-testid="actual-income">{!data.incomeRecorded ? labels.missing :
          data.actualIncome === null ? labels.rate : format(data.actualIncome)}</p>
        <form action="/language" method="post">
          <input type="hidden" name="_csrf" value={data.csrf}/>
          <input type="hidden" name="language" value={lang}/>
          <input type="hidden" name="screen" value={'/months/' + data.period + '?edit=true'}/>
          <button type="submit">{labels.edit}</button>
        </form>
      </section>}
  </>;
}
createRoot(document.getElementById('root')!).render(<Budget/>);
