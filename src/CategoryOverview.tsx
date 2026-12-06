import {useEffect, useState} from 'react';
import {readCategories, type CategoryMonth} from './categories';
import {CategoryCard} from './design/CategoryCard';
import type {Language} from './design/LanguageSelector';

const copy = {
  en:{title:'Spending categories',loading:'Loading categories…',error:'Could not load spending categories',empty:'No spending categories for this month',retry:'Retry'},
  ru:{title:'Категории расходов',loading:'Загрузка категорий…',error:'Не удалось загрузить категории расходов',empty:'За этот месяц категорий расходов нет',retry:'Повторить'}
};
export function CategoryOverview({period,language}: {period:string;language:Language}) {
  const [month,setMonth] = useState<CategoryMonth | null>(null);
  const [failed,setFailed] = useState(false);
  const [attempt,setAttempt] = useState(0);
  const t = copy[language];
  useEffect(() => {
    const controller = new AbortController();
    setMonth(null); setFailed(false);
    readCategories(period,controller.signal).then(result => {if (!controller.signal.aborted) setMonth(result);})
      .catch(() => {if (!controller.signal.aborted) setFailed(true);});
    return () => controller.abort();
  }, [period,attempt]);
  return <div aria-labelledby="categories-title"><h2 id="categories-title">{t.title}</h2>
    {failed ? <p role="status">{t.error} <button type="button" onClick={() => setAttempt(attempt+1)}>{t.retry}</button></p>
      : !month ? <p role="status">{t.loading}</p>
      : month.categories.length ? month.categories.map(row => <CategoryCard key={row.code} row={row} language={language}/>)
      : <p>{t.empty}</p>}
  </div>;
}
