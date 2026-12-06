import {useEffect,useState} from 'react';
import {AppShell, DataTable, SummaryCard, FieldGroup, Feedback} from './primitives';
import {defaults, loadPreferences, loadLanguage, languageStorageKey, storageKey, type Panel, type Preferences} from './preferences';
import {CategoryCard} from './CategoryCard';
import {groceryCases} from './fixtures';
import {MoneyAmount} from './MoneyAmount';
import {LanguageSelector, type Language} from './LanguageSelector';

const copy = {
  en:{budget:'Budget',settings:'Settings',workspace:'Budget workspace',example:'Synthetic profile · March 2027',scope:'Preview preferences are saved in this browser for the synthetic profile.',language:'Language',appearance:'Appearance',comfortable:'Comfortable',compact:'Compact',panels:'Optional panels',always:'Category balances and validation messages are always visible.',up:'Move up',down:'Move down',save:'Save preferences',undo:'Undo edits',reset:'Restore defaults',dirty:'Unsaved changes',leave:'Save or undo your edits before leaving Settings.',saved:'Preferences saved',failed:'Could not save preferences. Your edits are still available.',spending:'Spending history',savings:'Savings target',activity:'Recent activity',period:'Month',amount:'Spent',activityText:'March grocery spending recorded.',target:'April target',profile:'Profile',preview:'Preview settings',languageScope:'Language changes apply immediately in this browser.',languageFailed:'Language changed for this preview. This browser could not save it.'},
  ru:{budget:'Бюджет',settings:'Настройки',workspace:'Рабочее пространство бюджета',example:'Учебный профиль · Март 2027',scope:'Настройки этого учебного профиля сохраняются в этом браузере.',language:'Язык',appearance:'Оформление',comfortable:'Обычная',compact:'Компактная',panels:'Дополнительные панели',always:'Балансы категорий и сообщения проверки всегда видимы.',up:'Выше',down:'Ниже',save:'Сохранить настройки',undo:'Отменить правки',reset:'Вернуть по умолчанию',dirty:'Несохранённые изменения',leave:'Перед выходом сохраните или отмените изменения.',saved:'Настройки сохранены',failed:'Не удалось сохранить настройки. Правки доступны.',spending:'История расходов',savings:'Цель сбережений',activity:'Недавние действия',period:'Месяц',amount:'Потрачено',activityText:'Записаны расходы за март на продукты.',target:'Цель на апрель',profile:'Профиль',preview:'Предпросмотр настроек',languageScope:'Язык меняется сразу и сохраняется в этом браузере.',languageFailed:'Язык предпросмотра изменён. Браузеру не удалось сохранить выбор.'}
};

export function WorkspaceExample({initialLanguage}: {initialLanguage?:Language}) {
  const [language,setLanguage] = useState<Language>(() => initialLanguage ?? loadLanguage());
  const [languageFailed,setLanguageFailed] = useState(false);
  const [view,setView] = useState<'budget'|'settings'>('budget');
  const [saved,setSaved] = useState(loadPreferences);
  const [draft,setDraft] = useState(saved);
  const [feedback,setFeedback] = useState<'saved'|'failed'|'leave'|null>(null);
  const t = copy[language], dirty = JSON.stringify(saved)!==JSON.stringify(draft);
  useEffect(()=>{document.documentElement.lang=language;},[language]);
  function selectLanguage(next:Language) {
    setLanguage(next);
    try {
      localStorage.setItem(languageStorageKey,next);
      setLanguageFailed(false);
    } catch {setLanguageFailed(true);}
    if (location.pathname.endsWith('/settings.html')) {
      const url = new URL(location.href);
      if (url.searchParams.has('lang')) {
        url.searchParams.set('lang',next);
        history.replaceState(null,'',url);
      }
    }
  }
  function change(next:Preferences) {setDraft(next);setFeedback(null);}
  function move(panel:Panel,offset:-1|1) {
    const order=[...draft.order],at=order.indexOf(panel),dest=at+offset;
    if (dest<0||dest>=order.length) return;
    [order[at],order[dest]]=[order[dest],order[at]];
    change({...draft,order});
  }
  function save() {
    try {localStorage.setItem(storageKey,JSON.stringify(draft));setSaved(draft);setFeedback('saved');}
    catch {setFeedback('failed');}
  }
  function optionalPanel(panel:Panel) {
    switch(panel) {
      case 'spending': return <DataTable caption={t.spending} columns={[t.period,t.amount]}
        rows={[{id:'march',cells:['2027-03',<MoneyAmount amount="16500.00" currency="RUB" language={language}/>]}]}/>;
      case 'savings': return <p>{t.target} · <MoneyAmount amount="6000.00" currency="RUB" language={language}/></p>;
      case 'activity': return <p>{t.activityText}</p>;
    }
  }
  return <div lang={language}><AppShell language={language} onLanguage={selectLanguage} showLanguage={view!=='settings'} nav={
    <>{(['budget','settings'] as const).map(tab=><button type="button" key={tab} aria-current={view===tab?'page':undefined} onClick={()=>{if(tab==='budget' && dirty) setFeedback('leave'); else setView(tab);}}>{t[tab]}</button>)}</>}>
    {languageFailed && <Feedback urgent>{t.languageFailed}</Feedback>}
    <h1>{view === 'budget' ? t.budget : t.settings}</h1>
    {view === 'budget' ? <div data-density={saved.density}>
      <p>{t.example}</p>
      <CategoryCard row={groceryCases(language)[1]} language={language} density={saved.density}/>
      {saved.order.filter(panel=>!saved.hidden.includes(panel)).map(panel=><SummaryCard title={t[panel]} key={panel}>{optionalPanel(panel)}</SummaryCard>)}
    </div> : <>
      <SummaryCard title={t.profile}><p>{t.example}</p><p>{t.scope}</p></SummaryCard>
      <FieldGroup label={t.language}><LanguageSelector language={language} onChange={selectLanguage}/><p>{t.languageScope}</p></FieldGroup>
      <FieldGroup label={t.appearance}>{(['comfortable','compact'] as const).map(density=>
        <label key={density}><input type="radio" name="workspace-density" value={density} checked={draft.density===density}
          onChange={()=>change({...draft,density})}/>{t[density]}</label>)}</FieldGroup>
      <FieldGroup label={t.panels}><p>{t.always}</p>{draft.order.map((panel,i)=>
        <div className="panel-setting" key={panel}><label><input type="checkbox" checked={!draft.hidden.includes(panel)}
          onChange={e=>change({...draft,hidden:e.target.checked?draft.hidden.filter(x=>x!==panel):[...draft.hidden,panel]})}/>{t[panel]}</label>
          <button type="button" aria-label={t.up+' · '+t[panel]} disabled={i===0} onClick={()=>move(panel,-1)}><span className="direction" aria-hidden="true">↑</span>{t.up}</button>
          <button type="button" aria-label={t.down+' · '+t[panel]} disabled={i===draft.order.length-1} onClick={()=>move(panel,1)}><span className="direction" aria-hidden="true">↓</span>{t.down}</button></div>)}</FieldGroup>
      <details><summary>{t.preview}</summary><div data-density={draft.density}>
        <CategoryCard row={groceryCases(language)[1]} language={language} density={draft.density}/>
        <ol>{draft.order.filter(panel=>!draft.hidden.includes(panel)).map(panel=><li key={panel}>{t[panel]}</li>)}</ol>
      </div></details>
      <div className="actions"><button type="button" disabled={!dirty} onClick={save}>{t.save}</button>
        <button type="button" disabled={!dirty} onClick={()=>change(saved)}>{t.undo}</button>
        <button type="button" onClick={()=>change(defaults())}>{t.reset}</button></div>
      <Feedback urgent={feedback==='failed'}>{feedback ? t[feedback] : dirty ? t.dirty : ''}</Feedback>
    </>}
  </AppShell></div>;
}
