import type { Lang } from './content/profile'

const base = import.meta.env.BASE_URL
const media = base + (import.meta.env.VITE_PUBLIC_PREFIX || '')

export const asset = (file: string) => media + file.replace(/^\//, '')
export const languagePath = (language: Lang) => base + (language === 'en' ? 'en/' : '')

export function currentLanguage(): Lang {
  const path = location.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/')
  return path === languagePath('en') ? 'en' : 'ar'
}
