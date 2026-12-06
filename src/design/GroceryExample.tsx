import type {Language} from './LanguageSelector';
import {CategoryCard} from './CategoryCard';
import {groceryCases} from './fixtures';

export function GroceryExample({language}: {language: Language}) {
  return <>{groceryCases(language).map((row,i) => <CategoryCard key={i} row={row} language={language}/>)}</>;
}
