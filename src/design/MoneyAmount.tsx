import type {Language} from './LanguageSelector';
import './components.css';

type Props = {amount: string | null; currency: string; language: Language; missingLabel?: string};

export function MoneyAmount({amount, currency, language, missingLabel}: Props) {
  if (amount === null) return <span className="money-amount">{missingLabel ?? (language === 'ru' ? 'Неизвестно' : 'Unknown')}</span>;
  const formatter = new Intl.NumberFormat(language, {style: 'currency', currency});
  // ECMA-402 accepts decimal strings and preserves their significance above Number.MAX_SAFE_INTEGER.
  const format = formatter.format as (value: string | number | bigint) => string;
  return <span className="money-amount">{format(amount)}</span>;
}
