import {useState} from 'react';
import {createRoot} from 'react-dom/client';
import {LanguageSelector, type Language} from './LanguageSelector';
import {GroceryExample} from './GroceryExample';
import './example.css';

function Example() {
  const [language, setLanguage] = useState<Language>('en');
  function select(lang: Language) { document.documentElement.lang = lang; setLanguage(lang); }
  return <><header><span>Finance Lab · {language === 'ru' ? 'Демонстрационные данные' : 'Synthetic example'}</span><LanguageSelector language={language} onChange={select}/></header>
    <h1>{language === 'ru' ? 'Бюджет за март 2027' : 'March 2027 budget'}</h1>
    <GroceryExample language={language}/></>;
}
createRoot(document.getElementById('root')!).render(<Example/>);
