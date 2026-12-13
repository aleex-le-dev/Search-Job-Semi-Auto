import type { CvProfile, JobVariant } from './types';

export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function extractTextFromTxt(content: string): string {
  return content;
}

const SENIORITY_PATTERNS = [
  { kw: ['directeur', 'director', 'head of', 'vp ', 'cdp ', 'chef de projet senior'], level: 'Senior / Direction' },
  { kw: ['senior', 'expert', 'lead', 'principal', 'sénior'], level: 'Senior' },
  { kw: ['confirmé', 'confirme', 'mid', 'mid-level', 'ingénieur', 'ingenieur'], level: 'Confirmé' },
  { kw: ['junior', 'débutant', 'debutant', 'stagiaire', 'apprenti', 'alternant'], level: 'Junior / Débutant' },
];

const SKILL_KEYWORDS = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'PHP', 'Ruby',
  'React', 'Vue', 'Angular', 'Next.js', 'Node.js', 'Express', 'NestJS', 'Django', 'Flask',
  'Spring', 'Symfony', 'Laravel', 'Tailwind', 'Bootstrap', 'HTML', 'CSS', 'Sass',
  'AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Terraform', 'Ansible', 'CI/CD', 'Jenkins',
  'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Elasticsearch', 'Kafka', 'GraphQL', 'REST',
  'Git', 'GitHub', 'GitLab', 'Bitbucket', 'Jira', 'Confluence', 'Figma', 'Photoshop',
  'Excel', 'PowerPoint', 'Word', 'SAP', 'Salesforce', 'HubSpot', 'Tableau', 'Power BI',
  'Scrum', 'Kanban', 'SAFe', 'ITIL', 'PMP', 'PRINCE2', 'TOGAF', 'BPMN', 'UML',
  'Français', 'Anglais', 'Espagnol', 'Allemand', 'Italien', 'Chinois', 'Arabe',
  'Marketing', 'SEO', 'SEA', 'Content', 'Community management', 'CRM',
  'Comptabilité', 'Finance', 'Contrôle de gestion', 'Audit', 'Fiscalité',
  'RH', 'Recrutement', 'Paie', 'Formation', 'Gestion des talents',
];

function detectSeniority(text: string): string {
  const lower = text.toLowerCase();
  for (const { kw, level } of SENIORITY_PATTERNS) {
    if (kw.some((k) => lower.includes(k))) return level;
  }
  return 'Confirmé';
}

function detectSkills(text: string): string[] {
  const found = new Set<string>();
  for (const skill of SKILL_KEYWORDS) {
    const re = new RegExp(`(^|[^\\w])${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\w]|$)`, 'i');
    if (re.test(text)) found.add(skill);
  }
  return Array.from(found).slice(0, 18);
}

// Un poste est souvent seul sur sa ligne, sans « – Entreprise » derrière
const JOB_TITLE_RE =
  /^(?:technicien|développeur|developpeur|ingénieur|ingenieur|chef de projet|responsable|assistant|chargée? d|conseill|commercial|vendeu|comptable|administrat|consultant|gestionnaire|directeur|directrice|manager|designer|graphiste|webmaster|analyste|architecte|formateur|formatrice|infirmi|aide[- ]|agent |secrétaire|employée? |opérat|chauffeur|magasinier|préparat|cuisini|serveu|électricien|plombier|mécanicien|concepteur|conceptrice|product owner|data |lead |software )/i;

function extractRecentRoles(text: string): string[] {
  const lines = text.split(/\n|•|\u2022|·|(?<=>)/);
  const roleRe = /^(?:\s*[-•]\s*)?([A-ZÀ-Ÿ][\wÀ-ÿ\s\/\-]{3,60})\s*(?:—|-|–|@|chez|:)/;
  const roles: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    const alone = JOB_TITLE_RE.test(trimmed) && trimmed.length < 60 && !/[.:,;–—@]|\s-\s/.test(trimmed) ? trimmed : null;
    const role = alone ?? line.match(roleRe)?.[1].trim();
    if (role && role.length > 3) {
      if (!roles.includes(role) && role.length < 60) roles.push(role);
    }
    if (roles.length >= 5) break;
  }
  return roles;
}

function extractResponsibilities(text: string): string[] {
  const lines = text.split(/\n/);
  const respRe = /^(?:\s*[-•*\u2022]\s+)(.{10,120})$/;
  const resps: string[] = [];
  for (const line of lines) {
    const m = line.match(respRe);
    if (m) {
      const r = m[1].trim();
      if (r.length > 12 && !resps.includes(r)) resps.push(r);
    }
    if (resps.length >= 6) break;
  }
  return resps;
}

function buildSummary(seniority: string, skills: string[], roles: string[]): string {
  const roleStr = roles.slice(0, 2).join(', ');
  const skillStr = skills.slice(0, 5).join(', ');
  const parts: string[] = [];
  if (roleStr) parts.push(`Profil ${seniority.toLowerCase()} avec expérience comme ${roleStr}`);
  if (skillStr) parts.push(`compétences clés : ${skillStr}`);
  if (parts.length === 0) parts.push('Profil détecté à partir du document fourni');
  return parts.join(' — ') + '.';
}

export function analyzeCv(fileName: string, rawText: string): CvProfile {
  const text = rawText.replace(/\r/g, '');
  const seniority = detectSeniority(text);
  const skills = detectSkills(text);
  const recentRoles = extractRecentRoles(text);
  const responsibilities = extractResponsibilities(text);
  const summary = buildSummary(seniority, skills, recentRoles);
  return {
    id: generateId(),
    fileName,
    uploadedAt: new Date().toISOString(),
    seniority,
    skills,
    recentRoles,
    responsibilities,
    summary,
  };
}

export function generateVariants(profile: CvProfile, instruction?: string): JobVariant[] {
  const topRole = profile.recentRoles[0];
  if (!topRole) return [];
  const lowerTopRole = topRole.toLowerCase();
  const skillStr = profile.skills.slice(0, 3).join(' ');
  const seniority = profile.seniority;

  const variants: JobVariant[] = [];
  const push = (title: string, category: JobVariant['category']) => {
    if (!variants.some((v) => v.title.toLowerCase() === title.toLowerCase())) {
      variants.push({ id: generateId(), title, category, enabled: true });
    }
  };

  // Official / ROME
  push(topRole, 'official');
  if (seniority.includes('Senior')) push(`${topRole} senior`, 'official');
  if (seniority.includes('Direction')) push(`Responsable ${lowerTopRole}`, 'official');

  // Modern / LinkedIn / WTTJ
  push(modernizeTitle(topRole), 'modern');
  if (skillStr) push(`${modernizeTitle(topRole)} ${skillStr}`, 'modern');

  // Keywords / Indeed / HelloWork
  if (skillStr) push(`${topRole} ${skillStr}`, 'keywords');
  push(topRole, 'keywords');

  // Adjacent / passerelles
  push(`${topRole} confirmé`, 'adjacent');
  if (seniority.includes('Senior')) push(`Lead ${lowerTopRole}`, 'adjacent');
  push(`${topRole} F/H`, 'adjacent');

  // Instruction-driven additions
  if (instruction) {
    const i = instruction.toLowerCase();
    if (i.includes('management') || i.includes('manager')) {
      push(`Manager ${lowerTopRole}`, 'adjacent');
      push('Chef de projet', 'official');
    }
    if (i.includes('junior')) {
      push(`${topRole} junior`, 'official');
      push('Alternant', 'adjacent');
    }
    if (i.includes('remote') || i.includes('télétravail')) {
      push(`${topRole} télétravail`, 'modern');
    }
  }

  return variants.slice(0, 12);
}

function modernizeTitle(role: string): string {
  const map: { re: RegExp; repl: string }[] = [
    { re: /développeur|developpeur/i, repl: 'Software Engineer' },
    { re: /chef de projet/i, repl: 'Project Manager' },
    { re: /product owner/i, repl: 'Product Manager' },
    { re: /responsable marketing/i, repl: 'Growth Manager' },
    { re: /commercial/i, repl: 'Account Executive' },
    { re: /ingénieur|ingenieur/i, repl: 'Engineer' },
  ];
  for (const { re, repl } of map) {
    if (re.test(role)) return role.replace(re, repl);
  }
  return role;
}
