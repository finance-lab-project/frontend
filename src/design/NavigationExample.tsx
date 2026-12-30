import {useState} from 'react';
import {Navigation, type Section} from './Navigation';
import {CategoryCard} from './CategoryCard';
import {groceryCases} from './fixtures';
import type {Language} from './LanguageSelector';

const copy = {
  ru: {
    month:'Бюджет за март 2027', year:'Итоги 2027 года', history:'Ввод истории за февраль 2027',
    settings:'Настройки бюджета', investments:'Инвестиции', fire:'FIRE', destination:'Страница назначения'
  },
  en: {
    month:'March 2027 budget', year:'2027 summary', history:'Enter February 2027 history',
    settings:'Budget settings', investments:'Investments', fire:'FIRE', destination:'Destination'
  }
};

const destinations = {
  month:'/months/2027-03', year:'/years/2027', settings:'/settings', history:'/history/2027-02',
  investments:'/investments', fire:'/fire'
};

export function NavigationExample({initialLanguage, carryover = 'zero'}: {
  initialLanguage:Language; carryover?:'missing'|'zero'
}) {
  const [language, setLanguage] = useState(initialLanguage);
  const [area, setArea] = useState<'budget'|'investments'|'fire'>('budget');
  const [section, setSection] = useState<Section>('month');
  const t = copy[language];
  const page = area === 'budget' ? section : area;

  return <Navigation language={language} onLanguage={setLanguage} current={page}
    peers={{...destinations, budget:destinations[section]}} budget={area === 'budget' ? destinations : undefined}
    onNavigate={(event, item) => {
      event.preventDefault();
      if (item === 'budget' || item === 'investments' || item === 'fire') setArea(item);
      else setSection(item);
    }}>
    <main>
      <h1 aria-live="polite">{t[page]}</h1>
      {page === 'month'
        ? <CategoryCard language={language} row={groceryCases(language)[carryover === 'missing' ? 0 : 1]}/>
        : <p>{t.destination} <code>{destinations[page]}</code></p>}
    </main>
  </Navigation>;
}
