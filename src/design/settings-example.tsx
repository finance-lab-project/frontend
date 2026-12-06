import {createRoot} from 'react-dom/client';
import {WorkspaceExample} from './WorkspaceExample';
import './example.css';
createRoot(document.getElementById('root')!).render(<WorkspaceExample initialLanguage={new URLSearchParams(location.search).get('lang') === 'ru' ? 'ru' : 'en'}/>);
