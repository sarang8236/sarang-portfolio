// The issuer's course name and date are not available in the supplied URL.
export const simplilearnCertificate = {
  id: 'simplilearn-8847584', title: 'Simplilearn SkillUp certificate', organization: 'Simplilearn · SkillUp', period: '', category: '', credentialId: '', details: '',
  file: 'https://certificates.simplicdn.net/share/8847584_90491691756034238246.png',
  verify: 'https://www.simplilearn.com/skillup-certificate-landing?token=eyJjb3Vyc2VfaWQiOiIzODE0IiwiY2VydGlmaWNhdGVfdXJsIjoiaHR0cHM6XC9cL2NlcnRpZmljYXRlcy5zaW1wbGljZG4ubmV0XC9zaGFyZVwvODg0NzU4NF85MDQ5MTY5MTc1NjAzNDIzODI0Ni5wbmciLCJ1c2VybmFtZSI6IlNhcmFuZyBQcmFtb2QgV2FuaSAifQ'
};
export const v4Tagline = 'MERN Stack · Full-Stack Web Development';
// Backward-compatible with existing JSON documents; never replaces published content.
export function normalizeContent(content) {
  const record = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const strings = x => Object.fromEntries(Object.entries(x).filter(([k,v]) => !['__proto__','constructor','prototype'].includes(k) && (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean')).map(([k,v]) => [k,String(v)]));
  const value = record(content) ? content : {};
  const normalized = {profile: record(value.profile) ? strings(value.profile) : {}};
  for (const key of ['skills','projects','experience','education','certificates','achievements','languages','recommendations']) {
    const seen = new Set();
    normalized[key] = (Array.isArray(value[key]) ? value[key] : []).filter(record).map((item,i) => {
      const row = strings(item);
      let id = row.id || `${key}-${i}`;
      while (seen.has(id)) id += `-${i}`;
      seen.add(id);
      return {...row,id};
    });
  }
  return normalized;
}
export function applyV4Updates(content) {
  const next = normalizeContent(content);
  next.profile = {...next.profile, title: 'Software Developer', tagline: v4Tagline, photo: ''};
  if (!next.profile.availability || next.profile.availability === 'Seeking a software development internship') next.profile.availability = 'Open to software development internships';
  if (!next.certificates.some(c => c.id === simplilearnCertificate.id || c.file === simplilearnCertificate.file || c.verify === simplilearnCertificate.verify)) next.certificates = [simplilearnCertificate, ...next.certificates];
  next.projects = next.projects.map(project => {
    if (!/^bluffcheck$/i.test(project.title || '')) return project;
    const defaults = initial.projects.find(item => item.id === 'p1');
    return {...project, ...Object.fromEntries(['category','problem','approach','architecture'].filter(k=>!project[k]).map(k=>[k,defaults[k]]))};
  });
  return next;
}
export const initial = {
  profile: {
    name: 'Sarang Wani', title: 'Software Developer', location: 'Nashik, Maharashtra, India',
    tagline: v4Tagline,
    about: 'I’m studying Computer Science and Engineering at Parul University. I’ve built full-stack web applications using the MERN stack and PHP/MySQL, and I’m currently developing BluffCheck, a Python tool that uses mutation testing to evaluate AI-generated unit tests. I’m interested in writing software that is maintainable and well tested.',
    availability: 'Open to software development internships', email: 'sarangwanicm@gmail.com', phone: '',
    linkedin: 'https://www.linkedin.com/in/sarang-wani-17086327a', github: 'https://github.com/sarang8236', photo: '', resume: '', resumeUpdated: ''
  },
  skills: [
    {id:'s1',title:'Programming languages',items:'Python, Java, C, C++, JavaScript, PHP, SQL'},
    {id:'s2',title:'Web development',items:'HTML, CSS, Bootstrap, React.js, Node.js, Express.js, REST APIs, API Integration'},
    {id:'s3',title:'Databases',items:'MongoDB, MySQL'},
    {id:'s4',title:'Testing and quality',items:'Unit Testing, Test-Driven Development, Mutation Testing'},
    {id:'s5',title:'Core concepts',items:'Data Structures and Algorithms, Object-Oriented Programming (OOP)'}
  ],
  projects: [{id:'p1',title:'BluffCheck',category:'Developer tools',problem:'AI-generated unit tests may pass without detecting meaningful changes in source code.',approach:'Introduce controlled mutations and run the generated tests against each mutant.',architecture:'Source code + tests → Mutation engine → Test execution → Mutation score',status:'In progress',description:'A Python tool that measures the effectiveness of AI-generated unit tests using mutation testing.',details:'Introduces small, controlled changes (mutants) into source code and checks whether tests detect them. Uses mutation score as a quality metric and applies modular Python and test-driven development practices.',tech:'Python, Mutation Testing, Unit Testing, TDD',image:'',repo:'',demo:''}],
  experience:[{id:'x1',title:'Industrial Trainee',organization:'Cipher Technologies',period:'May 2023 – July 2023',details:'Developed and maintained dynamic web applications using PHP, MySQL and JavaScript.\nWrote reusable, maintainable code following web development best practices.\nIntegrated third-party APIs for communication between back-end services and front-end interfaces.'}],
  education:[{id:'e1',title:'B.Tech, Computer Science and Engineering',organization:'Parul University',period:'Currently pursuing',grade:'CGPA: 7.34 / 10.0'},{id:'e2',title:'Diploma, Computer Technology',organization:'Government Polytechnic Ahmednagar',period:'2021 – 2024',grade:'GPA: 7.3 / 10.0'},{id:'e3',title:'S.S.C.',organization:"Boys’ Town Public School",period:'2011 – 2021',grade:'GPA: 8.4 / 10.0'}],
  certificates:[simplilearnCertificate,{id:'c1',title:'MERN Full Stack Web Development',organization:'NxtWave',period:'Ongoing',details:'Building scalable web applications with MongoDB, Express.js, React.js and Node.js, with a focus on RESTful APIs and responsive UI/UX design.',file:'',verify:''}],
  achievements:[], recommendations:[], languages:[{id:'l1',title:'Marathi'},{id:'l2',title:'English'},{id:'l3',title:'Hindi'}]
};
