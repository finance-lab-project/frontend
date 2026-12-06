import {useId} from 'react';
import type {Category} from '../categories';
import {MoneyAmount} from './MoneyAmount';
import type {Language} from './LanguageSelector';
import './category.css';

const copy = {
  en: {planned:'Planned',spent:'Spent',monthlyRemainder:'Monthly remainder',incomingCarryover:'Incoming carryover',available:'Available including carryover',unknownCarry:'The incoming balance is unknown, so availability cannot be calculated.',unknownSpend:'The monthly remainder is unknown, so availability cannot be calculated.'},
  ru: {planned:'План',spent:'Потрачено',monthlyRemainder:'Остаток за месяц',incomingCarryover:'Входящий остаток',available:'Доступно с учётом переноса',unknownCarry:'Входящий остаток неизвестен, поэтому доступную сумму рассчитать нельзя.',unknownSpend:'Остаток за месяц неизвестен, поэтому доступную сумму рассчитать нельзя.'}
};
const fields = ['planned','spent','monthlyRemainder','incomingCarryover','available'] as const;

export function CategoryCard({row,language,density='comfortable'}: {row: Category; language: Language; density?:'comfortable'|'compact'}) {
  const heading = useId();
  const t = copy[language];
  return <section className="category-card" data-density={density} aria-labelledby={heading}>
    <h2 id={heading}>{row.name}</h2>
    <dl>{fields.map(key => <div key={key} data-field={key}>
      <dt>{t[key]}</dt><dd><MoneyAmount amount={row[key]} currency="RUB" language={language}/></dd>
    </div>)}</dl>
    {row.available === null && <p>{row.incomingCarryover === null ? t.unknownCarry : t.unknownSpend}</p>}
  </section>;
}
