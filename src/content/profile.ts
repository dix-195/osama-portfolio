export const bi = (ar: string, en: string) => ({ ar, en })
export type Lang = 'ar' | 'en'
export type Local = ReturnType<typeof bi>
export const profile = {
  name: bi('أسامة عبد الله المصرفي', 'Osama Abdullah Al-Masrafi'),
  short: bi('أسامة المصرفي', 'Osama Al-Masrafi'),
  nameParts: [bi('أسامة عبد الله', 'Osama Abdullah'), bi('المصرفي', 'Al-Masrafi')],
  title: bi('طالب محاسبة ومهتم بالبرمجة', 'Accounting student & coding enthusiast'),
  intro: bi(
    'أجمع بين دقّة الأرقام وإبداع البرمجة، وأستكشف كيف يمكن للتقنية أن تطوّر العمل المحاسبي.',
    'I study accounting and build for the web, exploring how code can make everyday financial work simpler.',
  ),
  nationality: bi('يمني', 'Yemeni'),
  city: bi('أبها، السعودية', 'Abha, Saudi Arabia'),
  about: bi(
    'أنا أسامة، طالب محاسبة في أبها. أحب الرياضيات وأستمتع بفهم ما وراء الأرقام. حين أجد مهمة تتكرر، يبدأ فضولي البرمجي بسؤال بسيط. كيف يمكنني اختصارها؟',
    'I’m Osama, an accounting student in Abha. I love maths and finding the story behind the numbers. When a task keeps repeating, I start wondering how I could automate it.',
  ),
  bio: bi(
    'من جداول Excel إلى واجهات الويب، أتعلّم كيف أبني أدوات تساعدني وتساعد من حولي في الدراسة والعمل. وأتابع التقنيات الجديدة، خصوصًا ما يتعلّق بتحليل البيانات والذكاء الاصطناعي.',
    'From Excel workbooks to web interfaces, I’m learning to build tools for the way my family and I study and work. I follow new developments in data analysis and artificial intelligence.',
  ),
  goal: bi('مدير حسابات', 'Accounting Manager'),
  aim: bi(
    'أطمح إلى قيادة فريق حسابات يجمع بين الدقة المالية والأدوات البرمجية. أريد أن أقلّل وقت إدخال البيانات ومراجعتها يدويًا، ليتسع الوقت لفهم النتائج واتخاذ قرارات أفضل.',
    'I want to lead an accounting team that uses software to reduce repetitive entry and manual checks, leaving more time to interpret the numbers and make better decisions.',
  ),
  email: 'osamaalmasrafy@gmail.com',
  phone: '+966548369710',
  whatsapp: '966548369710',
  instagram: 'https://www.instagram.com/d.i.x.1/?hl=ar',
  cv: '/documents/osama-almasrafi-cv.pdf',
  grade: 96.49,
  languages: bi('العربية، والإنجليزية للمحادثة', 'Arabic & conversational English'),
  university: bi('جامعة العلوم والتكنولوجيا، فرع أبها', 'University of Science and Technology, Abha Branch'),
  college: bi('كلية العلوم الإدارية والإنسانية', 'College of Administrative Sciences and Humanities'),
  department: bi('قسم المحاسبة والتمويل', 'Department of Accounting and Finance'),
}
export const study = [
  {
    year: '2022',
    label: bi('ثانوية الأوائل', 'Al-Awael Secondary School'),
    text: bi(
      'بدأت دراستي الثانوية في أبها، ودرست في المسار العلمي مواد علوم الحاسب والهندسة.',
      'I began secondary school in Abha on the science track, studying computer science and engineering subjects.',
    ),
  },
  {
    year: '2025',
    label: bi('تخرّجت بتقدير ممتاز مرتفع', 'Graduated with high honours'),
    text: bi(
      'حصلت على الدرجة الكاملة في هندسة البرمجيات والأمن السيبراني ومشروع التخرّج.',
      'I earned full marks in software engineering, cybersecurity and my graduation project.',
    ),
    grade: true,
  },
  {
    year: '2025',
    label: bi('من البرمجة إلى تحليل البيانات', 'From programming to data analysis'),
    text: bi(
      'تعلّمت أساسيات Python و⁦C#⁩، وتدرّبت على تحليل البيانات باستخدام Python ومهارات متقدمة في Excel.',
      'I studied the foundations of Python and C#, and explored data analysis with Python and advanced Excel techniques.',
    ),
  },
  {
    year: '2026',
    label: bi('دبلوم البرمجة', 'Programming diploma'),
    text: bi(
      'أتممت برنامج دبلوم البرمجة عبر منصة مسار التابعة للأكاديمية العربية الدولية.',
      'I completed the programming diploma on Masar, a platform of the Arab International Academy.',
    ),
  },
  {
    year: '2026',
    label: bi('بكالوريوس المحاسبة', 'Bachelor’s in Accounting'),
    text: bi(
      'أدرس في السنة الأولى في ' +
        profile.university.ar +
        '، ب' +
        profile.college.ar +
        '، ' +
        profile.department.ar +
        '.',
      'I’m a first-year student in the ' +
        profile.department.en +
        ', ' +
        profile.college.en +
        ', ' +
        profile.university.en +
        '.',
    ),
    now: true,
  },
  {
    year: '2030',
    label: bi('التخرّج المتوقع', 'Expected graduation'),
    text: bi(
      'أتطلّع إلى إكمال البكالوريوس وتطبيق ما أتعلّمه في المحاسبة والبرمجة.',
      'I look forward to completing my degree and applying what I’ve learned in both accounting and programming.',
    ),
    future: true,
  },
]
export const volunteer = [
  {
    hours: 64,
    title: bi('جمعية الشباب بحلي، محافظة القنفذة', 'Hali Youth Association, Al Qunfudhah'),
    date: bi('مايو – يونيو 2025', 'May – June 2025'),
  },
  {
    hours: 15,
    title: bi(
      'مدارس الإدارة العامة للتعليم بمنطقة عسير',
      'Schools of the General Directorate of Education, Asir',
    ),
    date: bi('يونيو 2025', 'June 2025'),
  },
]
export const skills = [
  {
    id: 'web',
    name: bi('البرمجة والويب', 'Programming & web'),
    icon: 'code',
    items: [
      ['HTML', bi('مستوى متوسط', 'Intermediate')],
      ['C++', bi('أساسيات', 'Fundamentals')],
      ['Python', bi('أساسيات', 'Fundamentals')],
      ['C#', bi('أساسيات', 'Fundamentals')],
    ],
  },
  {
    id: 'data',
    name: bi('المحاسبة والبيانات', 'Accounting & data'),
    icon: 'chart',
    items: [
      ['Excel', bi('الدوال والتقارير والتنسيق الشرطي', 'Functions, reports and conditional formatting')],
      [
        bi('المحاسبة', 'Accounting'),
        bi('أدرس مبادئ المحاسبة المالية', 'Studying financial accounting principles'),
      ],
      ['Python', bi('ورشة تحليل البيانات', 'Data analysis workshop')],
    ],
  },
  {
    id: 'office',
    name: bi('الإنتاجية المكتبية', 'Productivity'),
    icon: 'docs',
    items: [
      ['Word', bi('معالجة النصوص وتنسيق المستندات', 'Word processing and formatting')],
      ['PowerPoint', bi('العروض التقديمية', 'Presentations')],
      ['Access', bi('قواعد البيانات', 'Databases')],
    ],
  },
  {
    id: 'design',
    name: bi('التصميم والمونتاج', 'Design & editing'),
    icon: 'design',
    items: [
      ['Affinity', bi('التصميم الجرافيكي', 'Graphic design')],
      ['Canva', bi('ورشة الذكاء الاصطناعي في التصميم', 'Workshop on AI for design')],
      ['DaVinci Resolve', bi('أساسيات المونتاج', 'Video editing fundamentals')],
    ],
  },
  {
    id: 'learn',
    name: bi('مجالات أتعلّمها', 'Learning interests'),
    icon: 'cloud',
    items: [
      [
        bi('تعلّم الآلة', 'Machine learning'),
        bi('دورة تطوير الحلول من AWS', 'Developing ML solutions with AWS'),
      ],
      [bi('الشبكات', 'Networks'), bi('برنامج الاتصالات والشبكات', 'Communications and networking course')],
      [bi('أمن السحابة', 'Cloud security'), bi('فعالية جامعة الطائف', 'Taif University seminar')],
    ],
  },
] as const
export const projects = [
  {
    id: 'injaz',
    title: bi('إنجاز الأسرة', 'Injaz Family'),
    tag: bi('تطبيق ويب', 'Web application'),
    description: bi(
      'ثلاث مساحات في تطبيق عربي واحد. يتابع الطالب مهامه، وينظّم المحاسب فواتيره، ويدير مسؤول الاختبارات جلسات اختبار القرآن الكريم.',
      'Three workspaces in one Arabic app. A student tracks assignments, an accountant manages invoices, and an exam coordinator organises Quran assessments.',
    ),
    detail: bi(
      'صمّمت فكرة المشروع حول احتياجات أسرتي اليومية. لكل فرد مساحة مستقلة بأدوات تناسبه، من متابعة المواد والاختبارات إلى تسجيل التحصيل والمصروفات وتنظيم لجان الاختبار ومستحقاتها.',
      'I designed the concept around my family’s daily routines. Each person has a separate workspace with tools for subjects and exams, collections and expenses, or exam panels and their fees.',
    ),
    tech: ['ChatGPT Sites', 'RTL'],
    url: 'https://injaz-family-naba.finebluebird4.chatgpt.site/',
    requiresLogin: true,
    shots: [
      { file: 'injaz-ledger', label: bi('مساحة المحاسب', 'Accounting') },
      { file: 'injaz-study', label: bi('مساحة الطالب', 'Study') },
      { file: 'injaz-exams', label: bi('نظام الاختبارات', 'Exam management') },
    ],
  },
  {
    id: 'alnafaq',
    title: bi('مغسلة النفق', 'Al-Nafaq Car Wash'),
    tag: bi('موقع تعريفي', 'Business website'),
    description: bi(
      'صمّمت وطوّرت الموقع بالكامل ليتمكّن الزائر من مقارنة أسعار الغسيل ومعرفة الخدمات والوصول إلى أقرب فرع في أبها.',
      'I designed and built the entire site so visitors can compare prices, explore wash options, and find the closest branch in Abha.',
    ),
    detail: bi(
      'نظّمت الخدمات حسب نوع الغسيل وحجم السيارة، وربطت فرعي حي المنسك وطريق الملك عبد الله بخرائط Google، مع إمكانية التواصل مباشرة عبر واتساب.',
      'I organised services by wash type and vehicle size, linked both branches to Google Maps, and added a direct WhatsApp contact option.',
    ),
    tech: ['GitHub Pages', 'Google Maps', 'WhatsApp'],
    url: 'https://maghsalat-alnafaq.github.io/maghsalat-alnafaq/',
    requiresLogin: false,
    repo: 'https://github.com/maghsalat-alnafaq/maghsalat-alnafaq',
    shots: [
      { file: 'alnafaq-home', label: bi('الواجهة الرئيسية', 'Homepage') },
      { file: 'alnafaq-services', label: bi('الخدمات والأسعار', 'Services & pricing') },
      { file: 'alnafaq-prices', label: bi('تفاصيل الخدمة', 'Service details') },
      { file: 'alnafaq-about', label: bi('عن المغسلة', 'About the wash') },
      { file: 'alnafaq-branches', label: bi('الفروع', 'Branches') },
    ],
  },
] as {
  id: string
  title: Local
  tag: Local
  description: Local
  detail: Local
  tech: string[]
  url: string
  repo?: string
  requiresLogin: boolean
  shots: { file: string; label: Local }[]
}[]
