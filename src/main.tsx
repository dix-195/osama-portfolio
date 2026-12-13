import { hydrateRoot, createRoot } from 'react-dom/client'
import App from './App'
import { currentLanguage } from './paths'
import './site.css'
const el = document.querySelector<HTMLElement>('#root')!
const initial = currentLanguage()
if (el.childElementCount) hydrateRoot(el, <App initial={initial} />)
else createRoot(el).render(<App initial={initial} />)
