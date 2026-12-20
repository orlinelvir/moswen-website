// Motor declarativo de plantillas de Moswen Studio v0.1
// Para agregar nuevas plantillas en el futuro, basta con añadir un objeto a STUDIO_TEMPLATES.

export const STUDIO_FORMATS = {
  square: { id: 'square', label: 'Post 1:1', sublabel: '1080 × 1080', width: 1080, height: 1080 },
  story: { id: 'story', label: 'Story / Reel 9:16', sublabel: '1080 × 1920', width: 1080, height: 1920 },
};

export const BRAND_COLOR_PRESETS = [
  { name: 'Moswen Gold', hex: '#F6A332' },
  { name: 'Emerald Wealth', hex: '#10B981' },
  { name: 'Executive Cobalt', hex: '#3B82F6' },
  { name: 'Crimson Authority', hex: '#E11D48' },
  { name: 'Champagne Bronze', hex: '#D4A359' },
];

export const DEFAULT_BRAND_KIT = {
  name: 'Carlos Mendoza',
  role: 'Tax Strategist · Licensed Financial Broker',
  phone: '+1 (201) 555-0199',
  handle: '@carlosmendoza.finanzas',
  accentColor: '#F6A332',
  photoDataUrl: '',
  logoDataUrl: '',
};

// Claves de acceso para miembros Fundadores de Moswen Pro Club (sin servidor en v0.1).
// En v1.0 se validarán contra el backend de membresías.
export const FOUNDER_ACCESS_CODES = ['MOSWEN2027', 'E360PRO', 'MOSWENPRO'];

export const STUDIO_TEMPLATES = [
  {
    id: 'tax-2027-editorial',
    category: { es: 'Taxes 2027', en: 'Tax Season' },
    name: { es: 'Tax Season Editorial', en: 'Editorial Tax Season' },
    layout: 'editorial-dark',
    copy: {
      es: {
        eyebrow: 'TAX SEASON 2027 · ATENCIÓN EN TODO EE.UU.',
        headline: 'No dejes dinero sobre la mesa este año fiscal.',
        subtitle: 'Declaración personal y corporativa con estrategia legal para maximizar tu reembolso o reducir tu carga tributaria.',
        bullets: ['W-2, 1099 y dueños de negocio (LLC / S-Corp)', 'Solicitud y renovación de ITIN', 'Revisión 100% virtual o presencial en español'],
        cta: 'AGENDA TU CITA DE TAXES HOY',
      },
      en: {
        eyebrow: 'TAX SEASON 2027 · NATIONWIDE SERVICE',
        headline: "Don't leave money on the table this tax season.",
        subtitle: 'Personal and business tax preparation built with legal strategy to maximize your refund and protect your income.',
        bullets: ['W-2, 1099 & business owners (LLC / S-Corp)', 'ITIN applications & renewals', '100% virtual or in-person bilingual support'],
        cta: 'BOOK YOUR TAX SESSION TODAY',
      },
    },
  },
  {
    id: 'llc-launch-swiss',
    category: { es: 'Formación LLC', en: 'LLC Formation' },
    name: { es: 'Lanzamiento LLC Claro', en: 'Clean LLC Launch' },
    layout: 'swiss-light',
    copy: {
      es: {
        eyebrow: 'EMPRENDE EN ESTADOS UNIDOS · 2027',
        headline: 'Abre tu LLC en regla y empieza a facturar como empresa.',
        subtitle: 'Te guiamos paso a paso para registrar tu negocio sin errores costosos ante el estado y el IRS.',
        bullets: ['01 · Registro estatal + Articles of Organization', '02 · Trámite de EIN ante el IRS', '03 · Guía para cuenta bancaria y crédito comercial'],
        cta: 'INICIA TU LLC ESTA SEMANA',
      },
      en: {
        eyebrow: 'START YOUR US BUSINESS · 2027',
        headline: 'Form your LLC the right way and scale with structure.',
        subtitle: 'Step-by-step guidance to register your company cleanly without costly state or IRS mistakes.',
        bullets: ['01 · State filing + Articles of Organization', '02 · IRS EIN registration included', '03 · Business banking & credit readiness'],
        cta: 'LAUNCH YOUR LLC THIS WEEK',
      },
    },
  },
  {
    id: 'credit-score-impact',
    category: { es: 'Crédito', en: 'Credit Repair' },
    name: { es: 'Impulso de Crédito 740+', en: '740+ Credit Boost' },
    layout: 'credit-gauge',
    copy: {
      es: {
        eyebrow: 'ESTRATEGIA DE CRÉDITO PERSONAL Y COMERCIAL',
        headline: 'Un puntaje de 740+ te ahorra miles en intereses.',
        subtitle: 'Auditamos tu reporte, disputamos errores bajo la ley federal y trazamos tu plan real para calificar a financiamiento.',
        bullets: ['Análisis completo de los 3 burós', 'Plan personalizado mes a mes', 'Preparación para casa, auto o capital de negocio'],
        cta: 'PIDE TU AUDITORÍA DE CRÉDITO',
      },
      en: {
        eyebrow: 'PERSONAL & BUSINESS CREDIT STRATEGY',
        headline: 'A 740+ credit score saves you thousands in interest.',
        subtitle: 'We audit your reports, challenge inaccuracies legally, and build a clear roadmap to qualify for better rates.',
        bullets: ['Full 3-bureau credit report audit', 'Monthly guided restoration roadmap', 'Get ready for home, auto, or business funding'],
        cta: 'REQUEST YOUR CREDIT AUDIT',
      },
    },
  },
  {
    id: 'life-insurance-luxury',
    category: { es: 'Seguros', en: 'Insurance' },
    name: { es: 'Protección Familiar', en: 'Family Protection' },
    layout: 'luxury-frame',
    copy: {
      es: {
        eyebrow: 'SEGUROS DE VIDA CON BENEFICIOS EN VIDA',
        headline: 'Protege a los tuyos hoy y construye tu retiro con inteligencia.',
        subtitle: 'Planes flexibles diseñados para familias hispanas en EE.UU. que quieren tranquilidad real y crecimiento libre de impuestos.',
        bullets: ['Cobertura por enfermedad crónica o crítica', 'Protección hipotecaria y familiar', 'Cotización gratuita en 15 minutos'],
        cta: 'COTIZA TU PLAN SIN COMPROMISO',
      },
      en: {
        eyebrow: 'LIFE INSURANCE WITH LIVING BENEFITS',
        headline: 'Protect your family today while building tax-advantaged wealth.',
        subtitle: 'Flexible coverage tailored for hardworking families who want real peace of mind and long-term security.',
        bullets: ['Chronic & critical illness living benefits', 'Mortgage & family income protection', 'Free 15-minute custom quote'],
        cta: 'GET YOUR FREE QUOTE TODAY',
      },
    },
  },
  {
    id: 'broker-authority-cover',
    category: { es: 'Marca Personal', en: 'Personal Brand' },
    name: { es: 'Portada de Autoridad', en: 'Authority Spotlight' },
    layout: 'authority-cover',
    copy: {
      es: {
        eyebrow: 'ASESORÍA FINANCIERA INTEGRAL EN EE.UU.',
        headline: 'Tu aliado estratégico en Taxes, LLCs, Crédito y Seguros.',
        subtitle: 'Acompañamiento claro, cercano y profesional para que tomes decisiones financieras con total respaldo.',
        bullets: ['Taxes 2027', 'Formación LLC', 'Crédito 740+', 'Seguros'],
        cta: 'CONECTA DIRECTO POR WHATSAPP',
      },
      en: {
        eyebrow: 'COMPREHENSIVE FINANCIAL ADVISORY · USA',
        headline: 'Your strategic partner in Taxes, LLCs, Credit & Insurance.',
        subtitle: 'Clear, transparent, bilingual guidance designed to help families and business owners grow with confidence.',
        bullets: ['Taxes 2027', 'LLC Setup', 'Credit 740+', 'Insurance'],
        cta: 'CONNECT DIRECTLY ON WHATSAPP',
      },
    },
  },
  {
    id: 'meta-ad-consult',
    category: { es: 'Anuncio Meta', en: 'Meta Ad' },
    name: { es: 'Campaña Cita Gratuita', en: 'Free Consult Ad' },
    layout: 'conversion-ad',
    copy: {
      es: {
        eyebrow: 'CUPOS LIMITADOS · ENERO 2027',
        headline: '¿Listo para organizar tus taxes y tu empresa este 2027?',
        subtitle: 'Reserva una evaluación gratuita de 15 minutos y recibe un plan claro adaptado a tu situación en EE.UU.',
        bullets: ['Evaluación 1-a-1 sin costo', 'Atención 100% en español o inglés', 'Respuesta rápida por WhatsApp'],
        cta: 'RESERVAR EVALUACIÓN GRATIS →',
      },
      en: {
        eyebrow: 'LIMITED SPOTS · JANUARY 2027',
        headline: 'Ready to get your taxes and business structured for 2027?',
        subtitle: 'Book a free 15-minute strategy call and walk away with a clear action plan tailored to your goals.',
        bullets: ['Complimentary 1-on-1 review', 'Bilingual English & Spanish support', 'Fast response via text or WhatsApp'],
        cta: 'BOOK FREE STRATEGY CALL →',
      },
    },
  },
];
