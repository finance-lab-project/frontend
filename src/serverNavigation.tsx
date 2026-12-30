import {createRoot} from 'react-dom/client';
import {Navigation, sections} from './design/Navigation';
import './serverNavigation.css';

const links = document.querySelectorAll<HTMLAnchorElement>('.product-nav > a');
const pages = [...document.querySelectorAll<HTMLElement>('.budget-nav > *')];
const picker = document.querySelector<HTMLFormElement>('.language-picker');
const language = document.documentElement.lang === 'en' ? 'en' : 'ru';

// Carry only a Budget route in the tab's links. Direct peer URLs keep their original destinations.
function budgetReturn(hash:string) {
  if (!hash.startsWith('#budget=')) return;
  const path = hash.slice('#budget='.length);
  if (path === '/settings' || /^\/years\/\d{1,4}$/.test(path) ||
      /^\/(history|months)\/\d{4}-(0[1-9]|1[0-2])$/.test(path) ||
      /^\/budget-app\/index\.html(\?month=\d{4}-(0[1-9]|1[0-2]))?$/.test(path)) return path;
}

const section = sections[pages.findIndex(item => item.matches('[aria-current="page"]'))];
const current = section ?? (links[1]?.ariaCurrent ? 'investments' : links[2]?.ariaCurrent ? 'fire' : undefined);

if (picker && links.length === 3 && current) {
  const budget = section ? location.pathname : budgetReturn(location.hash);
  const back = budget ? '#budget=' + budget : '';
  const pageLink = (index:number) => pages[index].getAttribute('href') ?? location.pathname;
  const period = document.querySelector<HTMLFormElement>('#investments #period-picker');
  if (period && back) period.action += back;
  const host = document.createElement('div');
  host.className = 'server-navigation';
  document.body.prepend(host);
  createRoot(host).render(<Navigation language={language} current={current}
    peers={{budget:budget ?? links[0].pathname, investments:links[1].pathname + back, fire:links[2].pathname + back}}
    budget={section ? {month:pageLink(0), year:pageLink(1), settings:pageLink(2), history:pageLink(3)} : undefined}
    onLanguage={code => {
      if (code === language) return;
      picker.querySelector('select')!.value = code;
      if (!section) picker.action = '/language' + back;
      picker.requestSubmit();
    }}
    onNavigate={(event, item) => {
      if (section && (item === section || item === 'budget')) {
        event.preventDefault();
        return;
      }
      // Keep the existing unsaved-changes dialog on Month and History.
      const year = document.querySelector<HTMLAnchorElement>('[data-year-report]');
      if (item === 'year' && year) {
        event.preventDefault();
        year.click();
      }
    }}/>);
}
