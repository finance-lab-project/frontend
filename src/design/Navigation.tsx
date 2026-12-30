import type {MouseEvent, ReactNode} from 'react';
import {AppShell} from './primitives';
import type {Language} from './LanguageSelector';
import './navigation.css';

const modules = ['budget', 'investments', 'fire'] as const;
export const sections = ['month', 'year', 'settings', 'history'] as const;
type Module = typeof modules[number];
export type Section = typeof sections[number];
type Destination = Module | Section;

const copy = {
  ru: {
    budget:'Бюджет', investments:'Инвестиции', fire:'FIRE', sections:'Разделы бюджета',
    month:'Месяц', year:'Итоги года', settings:'Настройки бюджета', history:'Ввод истории за прошлые месяцы'
  },
  en: {
    budget:'Budget', investments:'Investments', fire:'FIRE', sections:'Budget sections',
    month:'Month', year:'Year summary', settings:'Budget settings', history:'Enter past months'
  }
};

export function Navigation({language, onLanguage, peers, budget, current, onNavigate, children}: {
  language:Language;
  onLanguage:(language:Language) => void;
  peers:Record<Module,string>;
  budget?:Record<Section,string>;
  current?:Exclude<Destination,'budget'>;
  onNavigate?:(event:MouseEvent<HTMLAnchorElement>, destination:Destination) => void;
  children?:ReactNode;
}) {
  const t = copy[language];
  const link = (item:Destination, href:string) => <a key={item} href={href}
    aria-current={item === current ? 'page' : item === 'budget' && budget ? 'location' : undefined}
    onClick={event => {
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) onNavigate?.(event, item);
    }}>{t[item]}</a>;

  return <div className="navigation" lang={language}>
    <AppShell language={language} onLanguage={onLanguage} nav={modules.map(item => link(item, peers[item]))}>
      {budget && <nav aria-label={t.sections} className="budget-sections">
        {sections.map(item => link(item, budget[item]))}
      </nav>}
      {children}
    </AppShell>
  </div>;
}
