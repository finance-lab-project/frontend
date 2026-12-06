import {useState} from 'react';
import type {Meta, StoryObj} from '@storybook/react-vite';
import {CategoryCard} from '../src/design/CategoryCard';
import {groceryCases} from '../src/design/fixtures';
import {LanguageSelector, type Language} from '../src/design/LanguageSelector';

function Preview({state,density='comfortable'}: {density?:'comfortable'|'compact';state: 'missing'|'zero'|'negative'|'long'|'empty'|'loading'|'error'}) {
  const [language,setLanguage] = useState<Language>('en');
  const [missing, zero] = groceryCases(language);
  let row = state === 'missing' ? missing : zero;
  if (state === 'negative') row = {...row, spent:'19500.00', monthlyRemainder:'-1500.00', available:'-1500.00'};
  if (state === 'long') row = {...row, name:language === 'ru' ? 'Продукты и повседневные расходы большой семьи' : 'Household groceries and everyday shopping for the whole family'};
  const messages = {en:{empty:'No spending categories for this month',loading:'Loading categories…',error:'Could not load spending categories'},
    ru:{empty:'За этот месяц категорий расходов нет',loading:'Загрузка категорий…',error:'Не удалось загрузить категории расходов'}};
  return <main lang={language}><LanguageSelector language={language} onChange={setLanguage}/>
    {state === 'empty' || state === 'loading' || state === 'error' ? <p role="status">{messages[language][state]}</p> : <CategoryCard row={row} language={language} density={density}/>}</main>;
}
const meta = {title:'Budget/Monthly category',component:Preview,parameters:{layout:'padded'}} satisfies Meta<typeof Preview>;
export default meta;
type Story = StoryObj<typeof meta>;
export const MissingCarryover: Story = {args:{state:'missing'}};
export const RecordedZero: Story = {args:{state:'zero'}};
export const Negative: Story = {args:{state:'negative'}};
export const LongLabel: Story = {args:{state:'long'}};
export const Compact: Story = {args:{state:'zero',density:'compact'}};
export const Empty: Story = {args:{state:'empty'}};
export const Loading: Story = {args:{state:'loading'}};
export const Failed: Story = {args:{state:'error'}};
