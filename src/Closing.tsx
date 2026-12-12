import { useState, type CSSProperties } from 'react'
import { Cloud, CodeXml, ChartColumn, Files, PenTool, Orbit, ChevronUp, HeartHandshake } from 'lucide-react'
import { profile as p, skills, volunteer, type Lang } from './content/profile'
import { Counter } from './Journey'
import { CV, Social } from './Intro'

const icons = { code: CodeXml, chart: ChartColumn, cloud: Cloud, docs: Files, design: PenTool }
export function Skills({ lang }: { lang: Lang }) {
  const [chosen, select] = useState(0)
  const current = skills[chosen]
  const ar = lang === 'ar'
  return (
    <section id="skills" className="section wrap skills">
      <div className="skill-picker">
        <div className="eyebrow">{ar ? 'المهارات والأدوات' : 'Skills & tools'}</div>
        <h2>
          {ar ? 'ما أستخدمه' : 'My toolkit'} <span>{ar ? 'وأتعلّمه' : '& what I study'}</span>
        </h2>
        <ul>
          {skills.map(({ name, id, icon }, i) => {
            const Icon = icons[icon]
            return (
              <li key={id}>
                <button aria-pressed={i === chosen} onClick={() => select(i)}>
                  <Icon />
                  {name[lang]}
                  <i />
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="skill-orbit">
        <div className="axis">
          <i />
          <i />
          <i />
        </div>
        <div className="skill-dial" dir="ltr">
          {skills.map(({ id, icon, name }, i) => {
            const Icon = icons[icon],
              angle = (i * 2 * Math.PI) / skills.length - 0.35
            return (
              <button
                key={id}
                aria-label={name[lang]}
                aria-pressed={chosen === i}
                onClick={() => select(i)}
                style={
                  {
                    '--x': 50 + Math.cos(angle) * 47 + '%',
                    '--y': 50 + Math.sin(angle) * 47 + '%',
                    '--delay': -i * 1.26 + 's',
                  } as CSSProperties
                }
              >
                <Icon />
              </button>
            )
          })}
        </div>
        <div className="skill-details" key={chosen} aria-live="polite">
          <Orbit size={25} />
          {current.items.map(([name, desc], i) => (
            <div key={i}>
              <bdi>{typeof name === 'string' ? name : name[lang]}</bdi>
              <small>{desc[lang]}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
export function Closing({ lang }: { lang: Lang }) {
  const ar = lang === 'ar'
  return (
    <section className="section ambition" id="ambition">
      <div className="future-light" />
      <div className="wrap">
        <div className="volunteer">
          <div className="hours" data-enter>
            <HeartHandshake size={33} />
            <strong>
              <Counter end={volunteer.reduce((sum, v) => sum + v.hours, 0)} />
            </strong>
            <span>{ar ? 'ساعة تطوّع عن بُعد' : 'remote volunteer hours'}</span>
          </div>
          <div>
            {volunteer.map((v) => (
              <article key={v.title.en} data-enter="side">
                <div>
                  <h3>{v.title[lang]}</h3>
                  <p>{v.date[lang]}</p>
                </div>
                <b>
                  {v.hours} {ar ? 'ساعة' : 'hrs'}
                </b>
              </article>
            ))}
          </div>
        </div>
        <div className="future centered" data-enter>
          <div className="eyebrow">{ar ? 'طموحي المهني' : 'My ambition'}</div>
          <h2>
            {ar ? 'أطمح لأن أصبح' : 'I aim to become an'} <span>{p.goal[lang]}</span>
          </h2>
          <p>{p.aim[lang]}</p>
        </div>
      </div>
    </section>
  )
}
export function Contact({ lang }: { lang: Lang }) {
  const ar = lang === 'ar'
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="closing-grid">
          <div data-enter>
            <div className="eyebrow">{p.city[lang]}</div>
            <h2>
              {ar ? 'لنبقَ على' : 'Get in'} <span>{ar ? 'تواصل' : 'touch'}</span>
            </h2>
            <CV ar={ar} />
          </div>
          <Social lang={lang} full />
        </div>
        <div className="signature">
          <span>© 2026 &nbsp; {p.name[lang]}</span>
          <a href="#home">
            {ar ? 'العودة للأعلى' : 'Back to top'}
            <ChevronUp size={17} />
          </a>
        </div>
      </div>
    </footer>
  )
}
