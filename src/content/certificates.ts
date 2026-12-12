import { bi, type Local } from './profile'
export const categories = {
  code: bi('البرمجة', 'Programming'),
  tech: bi('الشبكات والأمن', 'Networks & security'),
  data: bi('البيانات والذكاء الاصطناعي', 'Data & AI'),
  digital: bi('المهارات الرقمية', 'Digital skills'),
}
type Category = keyof typeof categories
export type Certificate = {
  id: string
  title: Local
  issuer: Local
  date: string
  category: Category
  kind: Local
}
const complete = bi('إتمام دورة', 'Course completion')
const workshop = bi('حضور ورشة', 'Workshop attendance')
export const certificates: Certificate[] = [
  {
    id: 'diploma',
    title: bi('دبلوم البرمجة', 'Programming Diploma'),
    issuer: bi('الأكاديمية العربية الدولية – منصة مسار', 'Arab International Academy – Masar'),
    date: '2026-02-04',
    category: 'code',
    kind: bi('إتمام برنامج', 'Programme completion'),
  },
  {
    id: 'networks',
    title: bi('الاتصالات والشبكات', 'Communications and Networking'),
    issuer: bi('الأكاديمية العربية الدولية', 'Arab International Academy'),
    date: '2026-01-13',
    category: 'tech',
    kind: bi('إتمام برنامج', 'Programme completion'),
  },
  {
    id: 'canva',
    title: bi('الذكاء الاصطناعي يكتب فصلًا جديدًا في كانفا', 'AI Writes a New Chapter in Canva'),
    issuer: bi('منصة استثمر وقتك', 'Invest Your Time'),
    date: '2025-12-29',
    category: 'data',
    kind: workshop,
  },
  {
    id: 'csharp',
    title: bi('أساسيات ⁦C#⁩ مع مايكروسوفت', 'Foundational C# with Microsoft'),
    issuer: bi('freeCodeCamp ومايكروسوفت', 'freeCodeCamp & Microsoft'),
    date: '2025-12-28',
    category: 'code',
    kind: bi('شهادة مطوّر', 'Developer certification'),
  },
  {
    id: 'aws',
    title: bi('تطوير حلول تعلّم الآلة', 'Developing Machine Learning Solutions'),
    issuer: bi('أمازون ويب سيرفيسز AWS', 'AWS Training & Certification'),
    date: '2025-12-27',
    category: 'data',
    kind: complete,
  },
  {
    id: 'excel',
    title: bi('مهارات متقدمة في Excel', 'Advanced Excel Skills'),
    issuer: bi('إدراك', 'Edraak'),
    date: '2025-11-20',
    category: 'digital',
    kind: complete,
  },
  {
    id: 'icdl',
    title: bi('الرخصة الدولية لقيادة الحاسوب – ICDL Base', 'ICDL Base'),
    issuer: bi('إدراك', 'Edraak'),
    date: '2025-11-20',
    category: 'digital',
    kind: bi('إتمام تخصّص', 'Specialisation completion'),
  },
  {
    id: 'python',
    title: bi('أساسيات البرمجة بلغة بايثون', 'Programming Foundations with Python'),
    issuer: bi('كود سيغنال CodeSignal', 'CodeSignal'),
    date: '2025-11-01',
    category: 'code',
    kind: complete,
  },
  {
    id: 'bayan',
    title: bi('تحليل البيانات باستخدام لغة بايثون', 'Data Analysis with Python'),
    issuer: bi('أكاديمية بيان', 'Bayan Academy'),
    date: '2025-11-01',
    category: 'data',
    kind: workshop,
  },
  {
    id: 'cloud',
    title: bi('أمن الحوسبة السحابية', 'Cloud Security'),
    issuer: bi('جامعة الطائف', 'Taif University'),
    date: '2025-11-01',
    category: 'tech',
    kind: bi('حضور فعالية', 'Seminar attendance'),
  },
  {
    id: 'kkux',
    title: bi('العمل الحر', 'Freelancing'),
    issuer: bi('جامعة الملك خالد – KKUx', 'King Khalid University – KKUx'),
    date: '2025-10-29',
    category: 'digital',
    kind: complete,
  },
]
