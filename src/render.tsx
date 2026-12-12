import { renderToString } from 'react-dom/server'
import App from './App'
import { profile, projects, study, type Lang } from './content/profile'
import { certificates } from './content/certificates'

export function render(lang: Lang, site: string) {
  const prefix = lang === 'ar' ? '/' : '/en/'
  const url = site + prefix
  const name = profile.name[lang]
  const title = name + (lang === 'ar' ? ' | المحاسبة والبرمجة' : ' | Accounting & Programming')
  const bio = profile.intro[lang]
  const data = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url,
    name: title,
    inLanguage: lang,
    mainEntity: {
      '@type': 'Person',
      name,
      url,
      description: bio,
      sameAs: [profile.instagram],
      homeLocation: { '@type': 'Place', name: profile.city[lang] },
      affiliation: { '@type': 'CollegeOrUniversity', name: profile.university[lang] },
      alumniOf: { '@type': 'HighSchool', name: study[0].label[lang] },
      knowsAbout:
        lang === 'ar'
          ? ['المحاسبة', 'البرمجة', 'تحليل البيانات']
          : ['Accounting', 'Programming', 'Data analysis'],
      subjectOf: projects.map((p) => ({
        '@type': 'WebSite',
        name: p.title[lang],
        url: p.url,
        description: p.description[lang],
      })),
      hasCredential: certificates.map((c) => ({
        '@type': 'EducationalOccupationalCredential',
        name: c.title[lang],
        credentialCategory: c.kind[lang],
        dateCreated: c.date,
        provider: { '@type': 'Organization', name: c.issuer[lang] },
      })),
    },
  }
  return { title, bio, url, markup: renderToString(<App initial={lang} />), data }
}
