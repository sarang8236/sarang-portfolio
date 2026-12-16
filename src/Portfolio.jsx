import React, {useEffect, useId, useRef, useState} from 'react';

/* ------------------------------------------------------------------ */
/*  Helpers. `safeUrl` is imported by Admin.jsx — keep the export.     */
/* ------------------------------------------------------------------ */

import {safeUrl} from './security.js';
export {safeUrl};
export const split = (value = '') => String(value || '').split(',').map(s => s.trim()).filter(Boolean);
const lines = value => String(value || '').split('\n').map(s => s.trim()).filter(Boolean);
const initialsOf = name => String(name || '').split(/\s+/).filter(Boolean).map(x => x[0]).slice(0, 2).join('').toUpperCase() || 'SW';
// Avoids a regex look-behind so older Safari versions can still parse the bundle.
const firstSentences = (text, count = 2) => (String(text || '').match(/[^.!?]+(?:[.!?]+|$)\s*/g) || []).slice(0, count).join('').trim();
// Saved choice wins; otherwise follow the visitor's system preference.
const readTheme = () => {
  try {
    const saved = localStorage.getItem('sw-theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {}
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
};
const calmMotion = () => Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

const navigation = [
  ['projects', 'Projects'],
  ['about', 'About'],
  ['skills', 'Skills'],
  ['experience', 'Experience'],
  ['education', 'Education'],
  ['certificates', 'Certificates'],
  ['recommendations', 'Recommendations'],
  ['achievements', 'Achievements'],
  ['contact', 'Contact']
];
const labelOf = id => (navigation.find(([key]) => key === id) || [id, id])[1];

// Last word of a heading is set in the serif italic accent (single-word headings italicise the whole word).
const emphasize = title => {
  const words = String(title || '').trim().split(/\s+/);
  if (words.length < 2) return <em>{title}</em>;
  const last = words.pop();
  return <>{words.join(' ')} <em>{last}</em></>;
};

const paths = {
  arrow: 'M5 12h14M13 6l6 6-6 6',
  external: 'M7 17 17 7M9 7h8v8',
  download: 'M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4',
  menu: 'M3 7h18M3 12h18M3 17h18',
  close: 'm6 6 12 12M18 6 6 18',
  search: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 6 6',
  mail: 'M3 5h18v14H3zM3 7l9 6 9-6',
  copy: 'M8 8h12v12H8zM4 16V4h12',
  check: 'M20 6 9 17l-5-5',
  sun: 'M12 7.8a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 0 0 0-8.4ZM12 2.2v2.1M12 19.7v2.1M4.2 12H2.1M21.9 12h-2.1M6.3 6.3 4.8 4.8M19.2 19.2l-1.5-1.5M17.7 6.3l1.5-1.5M4.8 19.2l1.5-1.5',
  moon: 'M20.5 14.3A8.6 8.6 0 1 1 9.7 3.5a6.9 6.9 0 0 0 10.8 10.8Z',
  github: 'M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22',
  linkedin: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM4 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  award: 'M12 1a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM8.2 13.9 7 23l5-3 5 3-1.2-9.1',
  star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.9L12 17.8l-6.2 3.3L7 14.2 2 9.3l6.9-1L12 2z'
};

function Icon({name, size = 16}) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Scroll reveal. Each instance watches itself, so cards that mount    */
/*  later (filters, search) animate in too. Skipped for reduced motion. */
/* ------------------------------------------------------------------ */

let revealObserver = null;
const getRevealObserver = () => {
  if (revealObserver || typeof IntersectionObserver === 'undefined') return revealObserver;
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.dispatchEvent(new Event('sw-reveal'));
      revealObserver.unobserve(entry.target);
    });
  }, {threshold: 0, rootMargin: '0px'});
  return revealObserver;
};

function Reveal({as: Tag = 'div', delay = 0, className = '', style, children, ...rest}) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    const observer = getRevealObserver();
    if (!el) return undefined;
    if (calmMotion() || !observer) {
      setShown(true);
      return undefined;
    }
    const show = () => setShown(true);
    el.addEventListener('sw-reveal', show, {once: true});
    observer.observe(el);
    return () => {
      el.removeEventListener('sw-reveal', show);
      observer.unobserve(el);
    };
  }, []);
  return (
    <Tag ref={ref} className={`reveal${shown ? ' in' : ''}${className ? ' ' + className : ''}`} style={{'--d': `${delay}s`, ...style}} {...rest}>
      {children}
    </Tag>
  );
}

/* Ambient layers: two soft orbs, film grain and a cursor spotlight (fine pointers only). */
function Ambient() {
  const spot = useRef(null);
  useEffect(() => {
    const el = spot.current;
    if (!el || !window.matchMedia) return undefined;
    const fine = window.matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let x = window.innerWidth / 2, y = window.innerHeight / 2, cx = x, cy = y, raf = 0, listening = false;
    const loop = () => {
      cx += (x - cx) * 0.09;
      cy += (y - cy) * 0.09;
      el.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.5 ? requestAnimationFrame(loop) : 0;
    };
    const move = e => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const sync = () => {
      const on = fine.matches && !calm.matches;
      el.dataset.active = on ? 'true' : 'false';
      if (on && !listening) {
        window.addEventListener('mousemove', move, {passive: true});
        listening = true;
        raf = requestAnimationFrame(loop);
      } else if (!on && listening) {
        window.removeEventListener('mousemove', move);
        listening = false;
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    sync();
    fine.addEventListener('change', sync);
    calm.addEventListener('change', sync);
    return () => {
      fine.removeEventListener('change', sync);
      calm.removeEventListener('change', sync);
      window.removeEventListener('mousemove', move);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="ambient" aria-hidden="true">
      <span className="orb orb-1" />
      <span className="orb orb-2" />
      <span className="spotlight" ref={spot} data-active="false" />
      <span className="grain" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Small building blocks                                              */
/* ------------------------------------------------------------------ */

function External({href, children, className = 'link'}) {
  const url = safeUrl(href);
  return url ? (
    <a className={className} href={url} target="_blank" rel="noopener noreferrer">
      {children}
      <Icon name="external" size={14} />
    </a>
  ) : null;
}

function Resume({p, className = 'btn btn-ghost', children = 'Download Resume'}) {
  const url = safeUrl(p.resume);
  return url ? (
    <a className={className} href={url} target="_blank" rel="noopener noreferrer">
      {children}
      <Icon name="download" />
    </a>
  ) : (
    <a className={className} href="/Sarang-Wani-Resume.pdf" download>
      {children}
      <Icon name="download" />
    </a>
  );
}

function ResumeDate({p}) {
  return <small className="resume-date">{p.resumeUpdated ? `Resume updated: ${p.resumeUpdated}` : 'Resume update date not provided'}</small>;
}

function Tags({text, label = 'Technologies'}) {
  const items = split(text);
  if (!items.length) return null;
  return (
    <ul className="tags" aria-label={label}>
      {items.map((s, i) => <li className="tag" key={i}>{s}</li>)}
    </ul>
  );
}

function Socials({p, className = ''}) {
  const links = [['GitHub', 'github', safeUrl(p.github)], ['LinkedIn', 'linkedin', safeUrl(p.linkedin)]].filter(([, , url]) => url);
  if (!links.length) return null;
  return (
    <div className={'socials' + (className ? ' ' + className : '')}>
      {links.map(([label, icon, url]) => (
        <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
          <Icon name={icon} size={17} />
        </a>
      ))}
    </div>
  );
}

function Section({id, number, title, description, children}) {
  return (
    <section tabIndex={-1} id={id} className="section" aria-labelledby={`${id}-title`}>
      <div className="wrap">
        <header className="sec-head">
          <Reveal as="span" className="sec-kicker">{number} — {labelOf(id)}</Reveal>
          <Reveal as="h2" id={`${id}-title`} delay={0.06}>{emphasize(title)}</Reveal>
          {description && <Reveal as="p" className="sec-sub" delay={0.12}>{description}</Reveal>}
        </header>
        {children}
      </div>
    </section>
  );
}

function Search({label, value, onChange}) {
  return (
    <label className="search-box">
      <Icon name="search" />
      <input type="search" aria-label={label} placeholder={label} value={value} onChange={e => onChange(e.target.value)} />
    </label>
  );
}

/* ------------------------------------------------------------------ */
/*  Portrait — three-tier fallback: admin photo → /profile.png → initials */
/* ------------------------------------------------------------------ */

function Portrait({p, children}) {
  const name = p.name?.trim() || 'Sarang Wani';
  const custom = safeUrl(p.photo);
  const sources = [custom, '/profile.png'].filter(Boolean);
  const [tier, setTier] = useState(0);
  useEffect(() => setTier(0), [p.photo]);
  const src = sources[tier];
  const initials = initialsOf(name);
  const isUpload = Boolean(custom) && src === custom;
  return (
    <figure className="portrait-wrap">
      <div className={'portrait' + (isUpload ? ' portrait--photo' : '')}>
        {src ? (
          <img
            key={src}
            src={src}
            alt={`Portrait of ${name}`}
            width="1000"
            height="914"
            fetchPriority="high"
            decoding="async"
            onError={() => setTier(t => t + 1)}
          />
        ) : (
          <div className="portrait-initials" role="img" aria-label={`Initials: ${initials}`}>{initials}</div>
        )}
      </div>
      {children}
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/*  Skills marquee — decorative echo of the Skills section data.        */
/* ------------------------------------------------------------------ */

function Marquee({skills}) {
  const items = [...new Set(skills.flatMap(s => split(s.items)))];
  if (!items.length) return null;
  const group = (hidden = false) => (
    <div className="marquee-group" aria-hidden={hidden || undefined}>
      {items.map((item, i) => <span key={i}>{item}</span>)}
    </div>
  );
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track" style={{'--marquee-time': `${Math.max(28, items.length * 3.4)}s`}}>
        {group()}
        {group(true)}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Diagrams                                                           */
/* ------------------------------------------------------------------ */

function Workflow() {
  return (
    <figure className="workflow" aria-label="Illustration of the mutation testing workflow, not a product screenshot">
      <div className="workflow__top">
        <span>BLUFFCHECK / WORKFLOW</span>
        <span>Concept diagram</span>
      </div>
      <ol className="workflow__flow">
        <li className="workflow__node">
          <span className="workflow__n">01</span>
          <strong>Source code</strong>
          <small>+ generated tests</small>
        </li>
        <li className="workflow__node">
          <span className="workflow__n">02</span>
          <strong>Introduce mutations</strong>
          <small>Run the test suite</small>
        </li>
        <li className="workflow__branches">
          <span><i className="dot dot--solid" aria-hidden="true" />Killed mutant</span>
          <span><i className="dot dot--ring" aria-hidden="true" />Surviving mutant</span>
        </li>
        <li className="workflow__result">Mutation score</li>
      </ol>
      <figcaption>Test quality, not just test coverage.</figcaption>
    </figure>
  );
}

function Architecture({item}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [item.diagram]);
  const steps = String(item.architecture || '').split(/→|\n/).map(s => s.trim()).filter(Boolean);
  const diagram = safeUrl(item.diagram);
  return (
    <div className="architecture">
      {diagram && !failed && (
        <a className="shot" href={diagram} target="_blank" rel="noopener noreferrer">
          <img src={diagram} alt={`${item.title} architecture diagram`} loading="lazy" onError={() => setFailed(true)} />
          <span>Open architecture diagram <Icon name="external" /></span>
        </a>
      )}
      {steps.length > 0 && (
        <ol className="flow" aria-label="Architecture flow">
          {steps.map((step, i) => <li key={i}>{step}</li>)}
        </ol>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Projects                                                           */
/* ------------------------------------------------------------------ */

function Project({item, index}) {
  const titleId = useId();
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [item.image]);
  const image = safeUrl(item.image);
  const bluff = /^bluffcheck$/i.test(item.title || '');
  const showImage = Boolean(image) && !failed;
  const visual = showImage || bluff;
  const parts = [['Problem', item.problem], ['Solution / approach', item.approach], ['Implementation', item.details]].filter(([, v]) => v);
  const hasCase = parts.length > 0 || item.architecture || item.diagram;
  const hasLinks = safeUrl(item.repo) || safeUrl(item.demo);
  return (
    <Reveal className={'project-slot' + (index === 0 ? ' project-slot--featured' : '')} delay={Math.min(index, 3) * 0.06}>
      <article className={'project' + (index === 0 ? ' project--featured' : '') + (visual ? '' : ' project--solo')} aria-labelledby={titleId}>
        {visual && (
          <div className={'project-img' + (showImage ? '' : ' project-img--diagram')}>
            {showImage ? (
              <a className="shot" href={image} target="_blank" rel="noopener noreferrer">
                <img src={image} alt={`${item.title} screenshot`} loading="lazy" onError={() => setFailed(true)} />
                <span className="project-arrow" aria-hidden="true"><Icon name="external" size={16} /></span>
                <span className="shot-chip">Open screenshot <Icon name="external" /></span>
              </a>
            ) : (
              <Workflow />
            )}
          </div>
        )}
        <div className="project-body">
          <ul className="project-meta">
            <li>Project {String(index + 1).padStart(2, '0')}</li>
            {item.status && <li className="project-meta__status">{item.status}</li>}
            {item.category && <li>{item.category}</li>}
          </ul>
          <h3 id={titleId}>{item.title}</h3>
          <p className="project-desc">{item.description}</p>
          <Tags text={item.tech} />
          {hasCase && (
            <details className="case" open={index === 0}>
              <summary>Technical case study</summary>
              <div className="case__body">
                {parts.map(([label, value]) => (
                  <div className="case__part" key={label}>
                    <h4>{label}</h4>
                    <p>{value}</p>
                  </div>
                ))}
                {(item.architecture || item.diagram) && (
                  <div className="case__part">
                    <h4>Architecture</h4>
                    <Architecture item={item} />
                  </div>
                )}
              </div>
            </details>
          )}
          {item.outcome && (
            <aside className="outcome">
              <h4>Outcome & impact</h4>
              <p>{item.outcome}</p>
            </aside>
          )}
          {hasLinks && (
            <div className="links">
              <External href={item.repo} className="btn btn-ghost btn-sm">Source code</External>
              <External href={item.demo} className="btn btn-ghost btn-sm">Live demo</External>
            </div>
          )}
        </div>
      </article>
    </Reveal>
  );
}

/* ------------------------------------------------------------------ */
/*  Dialogs                                                            */
/* ------------------------------------------------------------------ */

function Dialog({title, onClose, children, wide = false}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const opener = document.activeElement;
    el.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      if (el.open) el.close();
      document.body.style.overflow = previous;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={'dialog' + (wide ? ' dialog--wide' : '')}
      aria-labelledby="dialog-title"
      onCancel={e => {
        e.preventDefault();
        onClose();
      }}
      onClick={e => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="dialog__inner">
        <header className="dialog__head">
          <h2 id="dialog-title">{title}</h2>
          <button type="button" className="icon-btn" aria-label="Close dialog" onClick={onClose} autoFocus>
            <Icon name="close" size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

function CredentialImage({item}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [item.file]);
  const file = safeUrl(item.file);
  const pdf = file && /\.pdf(?:[?#]|$)/i.test(file);
  return (
    <div className="cred-art">
      {file && !pdf && !failed ? (
        <img src={file} alt={`${item.title} document`} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <div className="cred-art__ph">
          <b>{pdf ? 'PDF' : 'CERT'}</b>
          <strong>{item.organization || 'Credential'}</strong>
          <small>{failed ? 'Preview unavailable — open original document' : file ? 'Open original document to view' : 'Document not uploaded'}</small>
        </div>
      )}
    </div>
  );
}

function Credential({item, onView, index}) {
  const foot = [item.category, item.period].filter(Boolean);
  return (
    <Reveal className="cert-slot" delay={(index % 2) * 0.06}>
      <article className="cert">
        <div className="cert-ico"><Icon name="award" size={21} /></div>
        <div className="cert-body">
          <h3>{item.title}</h3>
          {item.organization && <p className="cert-issuer">{item.organization}</p>}
          {item.details && <p className="cert-text">{item.details}</p>}
          {foot.length > 0 && (
            <p className="cert-foot">
              {foot.map((x, i) => <React.Fragment key={i}>{i > 0 && <span className="sep" aria-hidden="true" />}<span className={i === 0 && foot.length > 1 ? '' : 'yr'}>{x}</span></React.Fragment>)}
            </p>
          )}
          {item.credentialId && <small className="cert-id">Credential ID: {item.credentialId}</small>}
          <div className="links">
            {safeUrl(item.file) && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => onView(item)}>
                View certificate <Icon name="external" size={14} />
              </button>
            )}
            <External href={item.verify} className="link">Verify credential</External>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

function QuickView({p, data, onClose, copyEmail, copyStatus}) {
  const groups = [
    ['Education', data.education.map(x => [x.title, x.organization, x.grade, x.period].filter(Boolean).join(' · '))],
    ['Experience', data.experience.map(x => [x.title, x.organization, x.period].filter(Boolean).join(' · '))],
    ['Technical skills', data.skills.map(x => `${x.title}: ${x.items}`)],
    ['Projects', data.projects.map(x => [x.title, x.status, x.description].filter(Boolean).join(' · '))],
    ['Certifications', data.certificates.map(x => [x.title, x.organization, x.period].filter(Boolean).join(' · '))],
    ['Recommendations', data.recommendations.map(x => [x.title, x.organization].filter(Boolean).join(' · '))],
    ['Languages', data.languages.map(x => x.title)]
  ].filter(([, rows]) => rows.length);
  return (
    <Dialog title="Recruiter quick view" onClose={onClose}>
      <div className="quick__lead">
        <h3>{p.name}</h3>
        {p.title && <p className="quick__role">{p.title}</p>}
        {p.tagline && <p className="quick__tag">{p.tagline}</p>}
        {p.availability && <p>{p.availability}</p>}
        <div className="actions">
          <Resume p={p} className="btn btn-primary btn-sm" />
          {p.email && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={copyEmail}>
              Copy email <Icon name="copy" />
            </button>
          )}
        </div>
        <ResumeDate p={p} />
        <span role="status" className="status-note">{copyStatus}</span>
      </div>
      <div className="quick__grid">
        {groups.map(([name, rows]) => (
          <div className="quick__group" key={name}>
            <h3>{name}</h3>
            <ul>{rows.map((row, i) => <li key={i}>{row}</li>)}</ul>
          </div>
        ))}
      </div>
      <div className="quick__contact">
        {p.email && <a className="link" href={'mailto:' + p.email}>{p.email}</a>}
        {p.phone && <a className="link" href={'tel:' + p.phone.replace(/[^+\d]/g, '')}>{p.phone}</a>}
        <External href={p.github}>GitHub</External>
        <External href={p.linkedin}>LinkedIn</External>
      </div>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

export default function Portfolio({data}) {
  const p = data.profile || {};
  const {skills = [], projects = [], experience = [], education = [], certificates = [], achievements = [], languages = [], recommendations = []} = data;
  const visible = {
    projects: projects.length,
    about: p.about || languages.length,
    skills: skills.length,
    experience: experience.length,
    education: education.length,
    certificates: certificates.length,
    recommendations: recommendations.length,
    achievements: achievements.length,
    contact: p.email || p.phone || p.github || p.linkedin
  };
  const navItems = navigation.filter(([id]) => visible[id]);
  const number = id => String(navItems.findIndex(x => x[0] === id) + 1).padStart(2, '0');

  const [theme, setTheme] = useState(readTheme);
  const [quick, setQuick] = useState(false);
  const [credential, setCredential] = useState(null);
  const [category, setCategory] = useState('All projects');
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState('');
  const [projectQuery, setProjectQuery] = useState('');
  const [active, setActive] = useState('');
  const [copyStatus, setCopyStatus] = useState('');
  const headerRef = useRef(null);
  const menuRef = useRef(null);
  const timer = useRef(null);

  // Persist the theme and mirror it onto <html> so the page background and browser chrome match.
  // Removed on unmount so /admin keeps the root tokens.
  useEffect(() => {
    try {
      localStorage.setItem('sw-theme', theme);
    } catch {}
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');
    const paint = () => {
      const colour = getComputedStyle(root).getPropertyValue('--bg').trim();
      if (meta && colour) meta.setAttribute('content', colour);
    };
    root.setAttribute('data-theme', theme);
    paint();
    return () => {
      root.removeAttribute('data-theme');
      paint();
    };
  }, [theme]);

  // Navbar gains a blurred background and bottom border once the page scrolls.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Active-section indicator in the nav.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const ids = navigation.map(([id]) => id).filter(id => document.getElementById(id));
    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, {rootMargin: '-45% 0px -50% 0px'});
    ids.forEach(id => obs.observe(document.getElementById(id)));
    return () => obs.disconnect();
  }, [data]);

  // Mobile sheet: scroll lock, focus moves in, Tab is trapped, Esc closes and returns focus.
  useEffect(() => {
    if (!menu) return undefined;
    const header = headerRef.current;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    header.querySelector('#site-nav a')?.focus();
    const onKey = e => {
      if (e.key === 'Escape') {
        setMenu(false);
        menuRef.current?.focus();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = [...header.querySelectorAll('a[href], button:not([disabled]):not([tabindex="-1"])')].filter(el => el.getClientRects().length > 0);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [menu]);

  // The sheet only exists on narrow screens; close it if the window grows past that.
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const wide = window.matchMedia('(min-width: 1101px)');
    const close = () => wide.matches && setMenu(false);
    wide.addEventListener('change', close);
    return () => wide.removeEventListener('change', close);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  const categories = ['All projects', ...new Set(projects.map(x => x.category || 'Uncategorized'))];
  const match = (item, q) => [item.title, item.organization, item.period, item.description, item.tech, item.status, item.details, item.category, item.credentialId]
    .filter(Boolean).join(' ').toLowerCase().includes(q.trim().toLowerCase());
  useEffect(() => {if (!categories.includes(category)) setCategory('All projects');}, [data, category]);
  const filteredProjects = projects.filter(x => match(x, projectQuery) && (category === 'All projects' || (x.category || 'Uncategorized') === category));
  const filteredCertificates = certificates.filter(x => match(x, query));
  const name = p.name?.trim() || 'Sarang Wani';
  const nameWords = name.trim().split(/\s+/);
  const nameLast = nameWords.length > 1 ? nameWords.pop() : '';
  const initials = initialsOf(name);
  const badges = [
    ['Education', education[0]?.organization, 'education', 'star'],
    ['Experience', experience[0]?.organization, 'experience', 'award'],
    ['Current project', projects[0]?.title, 'projects', 'check']
  ].filter(([, value]) => value);
  const aboutParagraphs = String(p.about || '').split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
  const facts = [['Based in', p.location], ['Currently studying', education[0]?.title], ['Academic result', education[0]?.grade], ['Availability', p.availability]].filter(([, v]) => v);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(p.email);
      setCopyStatus('Email copied');
    } catch {
      setCopyStatus('Copy unavailable. Select the email address to copy.');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyStatus(''), 3000);
  }

  return (
    <div className="site" data-theme={theme}>
      <Ambient />
      <a className="skip" href="#main">Skip to content</a>

      <header ref={headerRef} className={'nav' + (scrolled ? ' scrolled' : '') + (menu ? ' menu-open' : '')}>
        <div className="wrap nav-inner">
          <a className="logo" href="#main" aria-label={`${name} — home`}>
            <span className="logo-mark">{initials}</span>
            <span className="logo-name">{name}</span>
          </a>
          <nav id="site-nav" className="nav-links" aria-label="Main navigation">
            {navItems.map(([id, label]) => (
              <a key={id} href={'#' + id} onClick={() => {setMenu(false); requestAnimationFrame(() => document.getElementById(id)?.focus({preventScroll:true}));}} className={active === id ? 'active' : undefined} aria-current={active === id ? 'location' : undefined}>{label}</a>
            ))}
          </nav>
          <div className="nav-actions">
            <Resume p={p} className="btn btn-primary btn-sm nav-resume">Resume</Resume>
            <button
              type="button"
              className="icon-btn theme-toggle"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={18} />
            </button>
            <button
              ref={menuRef}
              type="button"
              className="icon-btn nav-toggle"
              aria-label={menu ? 'Close navigation' : 'Open navigation'}
              aria-expanded={menu}
              aria-controls="site-nav"
              onClick={() => setMenu(!menu)}
            >
              <Icon name={menu ? 'close' : 'menu'} size={20} />
            </button>
          </div>
        </div>
        <button type="button" className="sheet-backdrop" tabIndex={-1} aria-hidden="true" onClick={() => {setMenu(false); menuRef.current?.focus();}} />
      </header>

      <main id="main" tabIndex={-1} inert={menu || undefined}>
        <section className="hero wrap" id="home" aria-labelledby="hero-title">
          <div className="hero-copy">
            <Reveal as="p" className="eyebrow"><span className="pulse" aria-hidden="true" />{p.availability || 'Software development'}</Reveal>
            <Reveal as="h1" id="hero-title" delay={0.08}>{nameLast ? <>{nameWords.join(' ')} <em>{nameLast}</em></> : name}</Reveal>
            {p.title && <Reveal as="p" className="hero-role" delay={0.12}>{p.title}</Reveal>}
            {p.tagline && <Reveal as="p" className="hero-tagline" delay={0.14}>{p.tagline}</Reveal>}
            {p.about && <Reveal as="p" className="hero-sub" delay={0.16}>{firstSentences(p.about, 2)}</Reveal>}
            <Reveal className="hero-actions" delay={0.24}>
              {!!visible.projects && <a className="btn btn-primary" href="#projects">View my work <Icon name="arrow" /></a>}
              <Resume p={p} />
              <button type="button" className="btn btn-ghost" onClick={() => setQuick(true)}>Recruiter quick view</button>
            </Reveal>
            {p.resumeUpdated && <Reveal delay={0.28} className="hero-date"><ResumeDate p={p} /></Reveal>}
            <Reveal className="hero-meta" delay={0.32}>
              <Socials p={p} />
              {p.location && (
                <>
                  <span className="rule" aria-hidden="true" />
                  <span>Based in {p.location}</span>
                </>
              )}
            </Reveal>
          </div>

          <Reveal className="hero-visual" delay={0.2}>
            <Portrait p={p}>
              {badges.length > 0 && (
                <div className="float-layer">
                  {badges.map(([label, value, id, icon], i) => (
                    <a key={id} className={`float-card fc-${i + 1}`} href={'#' + id}>
                      <span className="fc-ico"><Icon name={icon} size={17} /></span>
                      <span className="fc-text"><b>{value}</b><span>{label}</span></span>
                    </a>
                  ))}
                </div>
              )}
            </Portrait>
          </Reveal>
        </section>

        <Marquee skills={skills} />

        {visible.projects ? (
          <Section id="projects" number={number('projects')} title="Selected projects" description="What I’m building, how it works, and the engineering decisions behind it.">
            <Reveal className="toolbar">
              <div className="filters" role="group" aria-label="Project categories">
                {categories.map(c => <button type="button" key={c} aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>)}
              </div>
              <Search label="Search projects" value={projectQuery} onChange={setProjectQuery} />
            </Reveal>
            <div className="projects-grid">
              {filteredProjects.map((item, i) => <Project key={item.id || i} item={item} index={i} />)}
            </div>
            {!filteredProjects.length && <p className="empty" role="status">No matching projects.</p>}
          </Section>
        ) : null}

        {visible.about ? (
          <Section id="about" number={number('about')} title="About me">
            <div className="about-grid">
              <div className="about-text">
                {aboutParagraphs.map((text, i) => <Reveal as="p" key={i} delay={0.06 + i * 0.06}>{text}</Reveal>)}
                {languages.length > 0 && (
                  <Reveal className="about-tags" delay={0.2}>
                    <strong className="about-tags__label">Languages</strong>
                    <ul className="tags" aria-label="Languages">{languages.map((l, i) => <li className="tag" key={l.id || i}>{l.title}</li>)}</ul>
                  </Reveal>
                )}
              </div>
              <dl className="stats">
                {facts.map(([label, v], i) => (
                  <Reveal className="stat-slot" key={label} delay={0.1 + i * 0.08}>
                    <div className="stat">
                      <dt>{label}</dt>
                      <dd>{v}</dd>
                    </div>
                  </Reveal>
                ))}
              </dl>
            </div>
          </Section>
        ) : null}

        {visible.skills ? (
          <Section id="skills" number={number('skills')} title="Technical skills">
            <div className="skills-grid">
              {skills.map((s, i) => (
                <Reveal className="skill-slot" key={s.id || i} delay={(i % 3) * 0.06}>
                  <article className="skill-card">
                    <h3>{s.title}</h3>
                    <Tags text={s.items} label={`${s.title} skills`} />
                  </article>
                </Reveal>
              ))}
            </div>
            {!skills.length && <p className="empty">No skills listed yet.</p>}
          </Section>
        ) : null}

        {visible.experience ? (
          <Section id="experience" number={number('experience')} title="Experience">
            <div className="timeline">
              {experience.map((x, i) => (
                <Reveal className="tl-slot" key={x.id || i} delay={Math.min(i, 3) * 0.08}>
                  <article className="tl-item">
                    <div className="tl-date">{x.period}</div>
                    <div className="tl-content">
                      <h3>{x.title}</h3>
                      <p className="tl-company">{x.organization}</p>
                      <ul className="tl-list">{lines(x.details).map((s, j) => <li key={j}>{s}</li>)}</ul>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
            {!experience.length && <p className="empty">No experience entries published yet.</p>}
          </Section>
        ) : null}

        {visible.education ? (
          <Section id="education" number={number('education')} title="Education">
            <div className="timeline">
              {education.map((x, i) => (
                <Reveal className="tl-slot" key={x.id || i} delay={Math.min(i, 3) * 0.08}>
                  <article className="tl-item tl-item--grade">
                    <div className="tl-date">{x.period}</div>
                    <div className="tl-content">
                      <h3>{x.title}</h3>
                      <p className="tl-company">{x.organization}</p>
                    </div>
                    {x.grade && <strong className="tl-grade">{x.grade}</strong>}
                  </article>
                </Reveal>
              ))}
            </div>
          </Section>
        ) : null}

        {visible.certificates ? (
          <Section id="certificates" number={number('certificates')} title="Certifications & training">
            <Reveal className="toolbar">
              <span className="count">{certificates.length} {certificates.length === 1 ? 'entry' : 'entries'}</span>
              <Search label="Search certificates" value={query} onChange={setQuery} />
            </Reveal>
            <div className="certs-grid">
              {filteredCertificates.map((x, i) => <Credential key={x.id || i} item={x} index={i} onView={setCredential} />)}
            </div>
            {!filteredCertificates.length && <p className="empty" role="status">No matching certifications.</p>}
          </Section>
        ) : null}

        {visible.recommendations ? (
          <Section id="recommendations" number={number('recommendations')} title="Recommendations & recognition">
            <div className="timeline">
              {recommendations.map((x, i) => (
                <Reveal className="tl-slot" key={x.id || i} delay={Math.min(i, 3) * 0.08}>
                  <article className="tl-item">
                    <div className="tl-date">{x.period}</div>
                    <div className="tl-content">
                      <h3>{x.title}</h3>
                      <p className="tl-company">{x.organization}</p>
                      {x.details && <p className="tl-quote">{x.details}</p>}
                      <div className="links">
                        <External href={x.file}>View appreciation letter</External>
                        <External href={x.verify}>Reference</External>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </Section>
        ) : null}

        {visible.achievements ? (
          <Section id="achievements" number={number('achievements')} title="Achievements">
            {achievements.length ? (
              <div className="certs-grid">
                {achievements.map((x, i) => (
                  <Reveal className="cert-slot" key={x.id || i} delay={(i % 2) * 0.06}>
                    <article className="cert">
                      <div className="cert-ico"><Icon name="star" size={21} /></div>
                      <div className="cert-body">
                        <h3>{x.title}</h3>
                        {x.details && <p className="cert-text">{x.details}</p>}
                        <div className="links"><External href={x.file}>View evidence</External></div>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            ) : (
              <p className="empty">No additional achievements published yet.</p>
            )}
          </Section>
        ) : null}

        {visible.contact ? (
          <section id="contact" className="section contact" aria-labelledby="contact-title">
            <div className="wrap">
              <Reveal className="contact-card">
                <span className="sec-kicker">{number('contact')} — {labelOf('contact')}</span>
                <h2 id="contact-title">Let’s <em>talk</em>.</h2>
                <p className="contact-lead">{p.availability || 'Open to professional conversations.'}</p>
                {p.email && (
                  <div className="contact-mail">
                    <span className="contact-label">Email</span>
                    <a className="mail" href={'mailto:' + p.email}>{p.email}</a>
                    <button type="button" className="icon-btn icon-btn--small" aria-label="Copy email address" onClick={copyEmail}><Icon name="copy" /></button>
                    <small role="status" className="status-note">{copyStatus}</small>
                  </div>
                )}
                <div className="contact-actions">
                  {p.email && <a className="btn btn-primary" href={'mailto:' + p.email}>Email me <Icon name="mail" /></a>}
                  <Resume p={p} />
                </div>
                <ResumeDate p={p} />
                <div className="contact-details">
                  {p.phone && (
                    <div>
                      <span className="contact-label">Phone</span>
                      <a className="link" href={'tel:' + p.phone.replace(/[^+\d]/g, '')}>{p.phone}</a>
                    </div>
                  )}
                  {(safeUrl(p.github) || safeUrl(p.linkedin)) && (
                    <div>
                      <span className="contact-label">Elsewhere</span>
                      <Socials p={p} />
                    </div>
                  )}
                </div>
              </Reveal>
            </div>
          </section>
        ) : null}
      </main>

      {quick && (
        <QuickView
          p={p}
          data={{...data, skills, projects, education, experience, certificates, recommendations, languages}}
          onClose={() => setQuick(false)}
          copyEmail={copyEmail}
          copyStatus={copyStatus}
        />
      )}
      {credential && (
        <Dialog wide title={credential.title} onClose={() => setCredential(null)}>
          <CredentialImage item={credential} />
          <p className="cert-meta">{[credential.organization, credential.period, credential.credentialId].filter(Boolean).join(' · ')}</p>
          <div className="actions">
            <External href={credential.file} className="btn btn-primary btn-sm">Open original document</External>
            <External href={credential.verify} className="btn btn-ghost btn-sm">Verify credential</External>
          </div>
        </Dialog>
      )}

      <footer className="footer" inert={menu || undefined}>
        <div className="wrap footer-inner">
          <span>© {new Date().getFullYear()} {p.name}</span>
          <div className="footer-links">
            {navItems.filter(([id]) => ['projects', 'about', 'contact'].includes(id)).map(([id, label]) => <a key={id} href={'#' + id}>{label}</a>)}
            <a href="#main">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
