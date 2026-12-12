import { hydrateRoot, createRoot } from 'react-dom/client'
import App from './App'
import './site.css'
const el = document.querySelector<HTMLElement>('#root')!
const initial = location.pathname.split('/')[1] === 'en' ? 'en' : 'ar'
if (el.childElementCount) hydrateRoot(el, <App initial={initial} />)
else createRoot(el).render(<App initial={initial} />)
