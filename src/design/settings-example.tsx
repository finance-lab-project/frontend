import {createRoot} from 'react-dom/client';
import {WorkspaceExample} from './WorkspaceExample';
import './example.css';
const lang = new URLSearchParams(location.search).get('lang');
createRoot(document.getElementById('root')!).render(<WorkspaceExample initialLanguage={lang === 'ru' || lang === 'en' ? lang : undefined}/>);
