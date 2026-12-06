import fixture from '../../fixtures/groceries-2027-03.json';
import type {Category} from '../categories';
import type {Language} from './LanguageSelector';

export function groceryCases(language: Language): Category[] {
  const name = language === 'ru' ? 'Продукты' : 'Groceries';
  return fixture.cases.map(state => ({
    code:fixture.category, name, planned:fixture.planned, spent:fixture.spent,
    monthlyRemainder:state.monthlyRemainder,incomingCarryover:state.incomingCarryover,available:state.availableToSpend
  }));
}
