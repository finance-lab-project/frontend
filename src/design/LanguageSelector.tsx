import './components.css';
export type Language = 'en' | 'ru';

export function LanguageSelector({language, onChange}: {language: Language; onChange: (language: Language) => void}) {
  return <div className="language-selector" role="group" aria-label={language === 'ru' ? 'Язык' : 'Language'}>
    {(['ru', 'en'] as const).map(code =>
      <button type="button" key={code} lang={code} aria-label={code === 'ru' ? 'RU · Русский' : 'EN · English'}
        aria-pressed={language === code} onClick={() => onChange(code)}>{code.toUpperCase()}</button>)}
  </div>;
}
