import {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {readMonth, type BudgetView} from './budget';
import './style.css';
import {LanguageSelector} from './design/LanguageSelector';
import {CategoryOverview} from './CategoryOverview';
import {MoneyAmount} from './design/MoneyAmount';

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

  return <>
    <header><span>Finance Lab</span><LanguageSelector language={lang} onChange={setLang}/></header>
    <h1>{labels.title}</h1>
    {import.meta.env.MODE === 'mock' && <p role="note">{lang === 'ru' ? 'Демонстрационные данные' : 'Synthetic data'}</p>}
    <label>{labels.month}<input type="month" value={month ?? data?.period ?? ''}
      onChange={event => { if (event.target.value) setMonth(event.target.value); }}/></label>
    {!data ? <p role="status">{failed ? labels.error : labels.loading}</p> :
      <section aria-labelledby="income-label"><h2 id="income-label">{labels.income}</h2>
        <p className="amount" data-testid="actual-income"><MoneyAmount language={lang} currency={data.currency} amount={data.incomeRecorded ? data.actualIncome : null}
          missingLabel={data.incomeRecorded ? labels.rate : labels.missing}/></p>
        {import.meta.env.MODE !== 'mock' && <form action="/language" method="post">
          <input type="hidden" name="_csrf" value={data.csrf}/>
          <input type="hidden" name="language" value={lang}/>
          <input type="hidden" name="screen" value={'/months/' + data.period + '?edit=true'}/>
          <button type="submit">{labels.edit}</button>
        </form>}
      </section>}
    {data && <CategoryOverview key={data.period} period={data.period} language={lang}/>}
  </>;
}
createRoot(document.getElementById('root')!).render(<Budget/>);
