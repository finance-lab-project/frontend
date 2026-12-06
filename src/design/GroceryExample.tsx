import fixture from '../../fixtures/groceries-2027-03.json';
import {MoneyAmount} from './MoneyAmount';
import type {Language} from './LanguageSelector';

const copy = {
  en: {category: 'Groceries', planned: 'Planned', spent: 'Spent', remainder: 'Monthly remainder', incoming: 'Incoming carryover', available: 'Available including carryover', missing: 'Prior balance missing', zero: 'Prior balance recorded as zero', help: 'Availability is unknown because the prior balance was not recorded.'},
  ru: {category: 'Продукты', planned: 'План', spent: 'Потрачено', remainder: 'Остаток за месяц', incoming: 'Входящий остаток', available: 'Доступно с учётом переноса', missing: 'Нет данных об остатке', zero: 'Предыдущий остаток равен нулю', help: 'Доступная сумма неизвестна, поскольку предыдущий остаток не записан.'}
};

export function GroceryExample({language}: {language: Language}) {
  const t = copy[language];
  return <>{fixture.cases.map((example, i) => {
    const fields: [string, string | null][] = [[t.planned, fixture.planned], [t.spent, fixture.spent], [t.remainder, example.monthlyRemainder], [t.incoming, example.incomingCarryover], [t.available, example.availableToSpend]];
    return <section className="example-case" key={i} aria-labelledby={'case-' + i}>
      <h2 id={'case-' + i}>{t.category} · {example.incomingCarryover === null ? t.missing : t.zero}</h2>
      <dl>{fields.map(([label, value]) => <div key={label}><dt>{label}</dt><dd><MoneyAmount amount={value} currency={fixture.currency} language={language}/></dd></div>)}</dl>
      {example.incomingCarryover === null && <p>{t.help}</p>}
    </section>;
  })}</>;
}
