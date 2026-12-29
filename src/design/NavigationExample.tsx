import {useState} from 'react';
import {AppShell} from './primitives';
import {CategoryCard} from './CategoryCard';
import {groceryCases} from './fixtures';
import type {Language} from './LanguageSelector';
import './navigation.css';

const modules = ['budget', 'investments', 'fire'] as const;
const sections = ['month', 'year', 'settings', 'history'] as const;
type Module = typeof modules[number];
type Section = typeof sections[number];

const copy = {
  ru: {
    budget:'Бюджет', investments:'Инвестиции', fire:'FIRE', sections:'Разделы бюджета',
    month:'Месяц', year:'Итоги года', settings:'Настройки бюджета', history:'Ввод истории за прошлые месяцы',
    march:'Бюджет за март 2027', annual:'Итоги 2027 года', february:'Ввод истории за февраль 2027',
    destination:'Страница назначения'
  },
  en: {
    budget:'Budget', investments:'Investments', fire:'FIRE', sections:'Budget sections',
    month:'Month', year:'Year summary', settings:'Budget settings', history:'Enter past months',
    march:'March 2027 budget', annual:'2027 summary', february:'Enter February 2027 history',
    destination:'Destination'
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
  const [area, setArea] = useState<Module>('budget');
  const [section, setSection] = useState<Section>('month');
  const t = copy[language];
  const page = area === 'budget' ? section : area;
  const titles = {...t, month:t.march, year:t.annual, history:t.february};

  // Keep the real link targets inspectable without leaving the synthetic story.
  const peers = modules.map(item => <a key={item}
    href={destinations[item === 'budget' ? section : item]}
    aria-current={area === item ? (item === 'budget' ? 'location' : 'page') : undefined}
    onClick={event => {event.preventDefault(); setArea(item);}}>{t[item]}</a>);

  return <div className="navigation-example" lang={language}>
    <AppShell language={language} onLanguage={setLanguage} nav={peers}>
      {area === 'budget' && <nav aria-label={t.sections} className="budget-sections">
        {sections.map(item => <a key={item} href={destinations[item]}
          aria-current={section === item ? 'page' : undefined}
          onClick={event => {event.preventDefault(); setSection(item);}}>{t[item]}</a>)}
      </nav>}
      <main>
        <h1 aria-live="polite">{titles[page]}</h1>
        {page === 'month'
          ? <CategoryCard language={language} row={groceryCases(language)[carryover === 'missing' ? 0 : 1]}/>
          : <p>{t.destination} <code>{destinations[page]}</code></p>}
      </main>
    </AppShell>
  </div>;
}
