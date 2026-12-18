// Dados pessoais e profissionais exibidos no site. Só contatos profissionais que já estavam
// publicados; nada de telefone. A escolha final de e-mail e Instagram é do dono (ver README).

export const site = {
  url: 'https://saviodebug.github.io',
  name: 'Savio Junior',
  fullName: 'Savio Busana Beckhauser Junior',
  locales: { pt: { lang: 'pt-BR', path: '/' }, en: { lang: 'en', path: '/en/' } },
  ogImage: '/assets/img/social-preview.png',
  ogImageSize: { width: 1200, height: 630 },
};

export const contacts = {
  email: 'busanasavio@gmail.com',
  links: [
    { id: 'github', label: 'GitHub', href: 'https://github.com/saviodebug' },
    { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/saviojunior/' },
    { id: 'instagram', label: 'Instagram', href: 'https://www.instagram.com/saviobeckh/' },
  ],
};

export const experience = [
  { period: { pt: 'Atualmente', en: 'Current' }, org: 'Elastri Engenharia', role: { pt: 'Estagiário de TI', en: 'IT intern' }, current: true },
  { period: { pt: 'Experiência anterior', en: 'Previous' }, org: 'Colégio Jardim Anchieta', role: { pt: 'Estagiário de TI', en: 'IT intern' } },
  { period: { pt: 'Graduação em andamento', en: 'In progress' }, org: 'UNIVALI', role: { pt: 'Ciência da Computação', en: 'Computer Science (BSc)' } },
];

// Faces do cubo de tecnologias (cena 3D e cubo CSS sem WebGL). Só itens que estão na stack abaixo.
export const cubeFaces = [
  { symbol: 'Py', name: 'Python' },
  { symbol: 'js', name: 'Node.js' },
  { symbol: '{ }', name: 'JavaScript' },
  { symbol: 'SQL', name: 'PostgreSQL' },
  { symbol: '~$', name: 'Linux' },
  { symbol: '</>', name: 'HTML' },
];

// Tecnologias agrupadas por área. "usedIn" é calculado no build a partir de projects.mjs,
// então só aparece aqui o que algum projeto usa de fato.
export const stackGroups = [
  { id: 'lang', title: { pt: 'Linguagens', en: 'Languages' }, items: ['Python', 'JavaScript', 'HTML', 'CSS', 'SQL', 'shell'] },
  {
    id: 'backend',
    title: { pt: 'Backend e APIs', en: 'Backend & APIs' },
    items: ['Node.js', 'Express', 'asyncio', 'aiohttp', 'discord.py', 'OAuth 2.0', 'Vercel Functions'],
  },
  { id: 'data', title: { pt: 'Bancos de dados', en: 'Databases' }, items: ['PostgreSQL', 'SQLite', 'Supabase'] },
  {
    id: 'infra',
    title: { pt: 'Infraestrutura e DevOps', en: 'Infrastructure & DevOps' },
    items: ['Proxmox VE', 'LXC', 'Docker', 'Docker Compose', 'Linux', 'systemd', 'GitHub Actions'],
  },
  { id: 'ai', title: { pt: 'IA e dados', en: 'AI & data' }, items: ['LLMs', 'Gemini API', 'OCR', 'Tesseract.js'] },
  { id: 'web', title: { pt: 'Web e front-end', en: 'Web & front end' }, items: ['Manifest V3', 'Three.js', 'esbuild'] },
];

// Publicado antes como "em estudo"; mantido como estava, sem nível de conhecimento.
export const studying = ['Java', 'C++', 'Rust'];
