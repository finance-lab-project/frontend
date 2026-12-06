import {useId, type ReactNode} from 'react';
import {LanguageSelector, type Language} from './LanguageSelector';
import './workspace.css';

export function AppShell({language,onLanguage,nav,children,showLanguage=true}: {showLanguage?:boolean;language:Language;onLanguage:(l:Language)=>void;nav:ReactNode;children:ReactNode}) {
  return <div className="workspace"><header><span>Finance Lab</span>{showLanguage && <LanguageSelector language={language} onChange={onLanguage}/>}</header>
    <nav aria-label={language === 'ru' ? 'Разделы' : 'Views'}>{nav}</nav>{children}</div>;
}
export function SummaryCard({title,children}: {title:string;children:ReactNode}) {
  const heading=useId();
  return <section className="summary-card" aria-labelledby={heading}><h2 id={heading}>{title}</h2>{children}</section>;
}
export function DataTable({caption,columns,rows}: {caption:string;columns:string[];rows:{id:string;cells:ReactNode[]}[]}) {
  return <div className="table-wrap"><table><caption>{caption}</caption><thead><tr>{columns.map(c=><th key={c} scope="col">{c}</th>)}</tr></thead>
    <tbody>{rows.map(row=><tr key={row.id}>{row.cells.map((cell,i)=>i===0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>)}</tr>)}</tbody></table></div>;
}
export function FieldGroup({label,children}: {label:string;children:ReactNode}) {
  return <fieldset><legend>{label}</legend>{children}</fieldset>;
}
export function Feedback({children,urgent=false}: {children:ReactNode;urgent?:boolean}) {
  return <p role={urgent?'alert':'status'}>{children}</p>;
}
