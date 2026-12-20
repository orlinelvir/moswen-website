// Motor declarativo de plantillas de Moswen Studio v0.2
// Formatos: 1:1 (Post), 4:5 (Feed IG/Meta), 9:16 (Story/Reel), 16:9 (Banner/Zoom/YouTube).

export const STUDIO_FORMATS = {
  square: { id: 'square', label: '1:1', title: 'Post 1:1', sublabel: '1080 × 1080', width: 1080, height: 1080 },
  portrait: { id: 'portrait', label: '4:5', title: 'Feed IG 4:5', sublabel: '1080 × 1350', width: 1080, height: 1350 },
  story: { id: 'story', label: '9:16', title: 'Story / Reel', sublabel: '1080 × 1920', width: 1080, height: 1920 },
  landscape: { id: 'landscape', label: '16:9', title: 'Banner 16:9', sublabel: '1920 × 1080', width: 1920, height: 1080 },
};

export const BRAND_COLOR_PRESETS = [
  { name: 'Moswen Gold', hex: '#F6A332' },
  { name: 'Emerald Wealth', hex: '#10B981' },
  { name: 'Executive Cobalt', hex: '#3B82F6' },
  { name: 'Crimson Authority', hex: '#E11D48' },
  { name: 'Champagne Bronze', hex: '#D4A359' },
];

export const STUDIO_THEMES = [
  { id: 'auto', label: 'Original' },
  { id: 'dark', label: 'Oscuro' },
  { id: 'light', label: 'Claro' },
  { id: 'brand', label: 'Tinte Marca' },
];

export const STUDIO_FONTS = [
  {
    id: 'modern',
    label: 'Moderno',
    desc: 'Poppins geométrica',
    heading: '"Poppins", -apple-system, BlinkMacSystemFont, sans-serif',
    body: '"Poppins", -apple-system, BlinkMacSystemFont, sans-serif',
    headingWeight: '700',
  },
  {
    id: 'editorial',
    label: 'Editorial Lujo',
    desc: 'Playfair + Poppins',
    heading: '"Playfair Display", Georgia, serif',
    body: '"Poppins", -apple-system, BlinkMacSystemFont, sans-serif',
    headingWeight: '700',
  },
  {
    id: 'bold',
    label: 'Impacto Bold',
    desc: 'Montserrat ExtraBold',
    heading: '"Montserrat", "Poppins", sans-serif',
    body: '"Poppins", -apple-system, BlinkMacSystemFont, sans-serif',
    headingWeight: '800',
  },
];

export const HEADLINE_SCALES = [
  { id: 'compact', label: 'Compacto', factor: 0.88 },
  { id: 'normal', label: 'Normal', factor: 1.0 },
  { id: 'large', label: 'Grande', factor: 1.1 },
];

export const DEFAULT_BRAND_KIT = {
  name: 'Carlos Mendoza',
  role: 'Tax Strategist · Licensed Financial Broker',
  phone: '+1 (201) 555-0199',
  handle: '@carlosmendoza.finanzas',
  accentColor: '#F6A332',
  photoDataUrl: '',
  logoDataUrl: '',
  photoZoom: 1,
  photoOffsetY: 0,
  showPhoto: true,
  showLogo: true,
  showPhone: true,
};

export const DEFAULT_STYLE_OPTIONS = {
  theme: 'auto',
  fontPreset: 'modern',
  headlineScale: 'normal',
  bgPhotoDataUrl: '',
  bgOverlay: 0.68,
  showBullets: true,
};

// Claves de acceso para miembros Fundadores de Moswen Pro Club (sin servidor en v0.2).
export const FOUNDER_ACCESS_CODES = ['MOSWEN2027', 'E360PRO', 'MOSWENPRO'];

export const STUDIO_TEMPLATES = [
  {
    id: 'tax-2027-editorial',
    category: { es: 'Taxes 2027', en: 'Tax Season' },
    name: { es: 'Tax Season Editorial', en: 'Editorial Tax Season' },
    layout: 'editorial-dark',
    defaultSurface: 'dark',
    copy: {
      es: {
        eyebrow: 'TAX SEASON 2027 · ATENCIÓN EN TODO EE.UU.',
        headline: 'No dejes dinero sobre la mesa este año fiscal.',
        subtitle: 'Declaración personal y corporativa con estrategia legal para maximizar tu reembolso o reducir tu carga tributaria.',
        bullets: ['W-2, 1099 y dueños de negocio (LLC / S-Corp)', 'Solicitud y renovación de ITIN', 'Revisión 100% virtual o presencial en español'],
        cta: 'AGENDA TU CITA DE TAXES HOY',
        caption:
          '¿Listo para tu Tax Season 2027 sin estrés ni errores ante el IRS?\n\nYa sea que declares con W-2, 1099, ITIN o tengas tu propia LLC, una estrategia correcta puede ahorrarte miles de dólares de forma 100% legal.\n\n📲 Escríbeme hoy al {phone} o envíame un DM a {handle} para agendar tu revisión con {name}.\n\n#TaxSeason2027 #ImpuestosUSA #LatinosEnUSA #TaxesEnEspanol #EmprendedoresLatinos',
      },
      en: {
        eyebrow: 'TAX SEASON 2027 · NATIONWIDE SERVICE',
        headline: "Don't leave money on the table this tax season.",
        subtitle: 'Personal and business tax preparation built with legal strategy to maximize your refund and protect your income.',
        bullets: ['W-2, 1099 & business owners (LLC / S-Corp)', 'ITIN applications & renewals', '100% virtual or in-person bilingual support'],
        cta: 'BOOK YOUR TAX SESSION TODAY',
        caption:
          'Ready to file your 2027 taxes with clarity and legal strategy?\n\nWhether you file W-2, 1099, ITIN, or run an LLC/S-Corp, smart preparation helps you keep more of what you earn.\n\n📲 Text or call {phone} or DM {handle} to book your consultation with {name}.\n\n#TaxSeason2027 #TaxStrategy #SmallBusinessTaxes #FinancialBroker #USATaxes',
      },
    },
  },
  {
    id: 'llc-launch-swiss',
    category: { es: 'Formación LLC', en: 'LLC Formation' },
    name: { es: 'Lanzamiento LLC Claro', en: 'Clean LLC Launch' },
    layout: 'swiss-light',
    defaultSurface: 'light',
    copy: {
      es: {
        eyebrow: 'EMPRENDE EN ESTADOS UNIDOS · 2027',
        headline: 'Abre tu LLC en regla y empieza a facturar como empresa.',
        subtitle: 'Te guiamos paso a paso para registrar tu negocio sin errores costosos ante el estado y el IRS.',
        bullets: ['01 · Registro estatal + Articles of Organization', '02 · Trámite de EIN ante el IRS', '03 · Guía para cuenta bancaria y crédito comercial'],
        cta: 'INICIA TU LLC ESTA SEMANA',
        caption:
          'Este 2027 deja de trabajar como informal y protege tu patrimonio abriendo tu LLC en Estados Unidos.\n\nNos encargamos de guiar tu registro estatal, tu EIN ante el IRS y los primeros pasos para tu cuenta y crédito comercial.\n\n📲 Contáctame directo al {phone} o por DM en {handle} — {name}.\n\n#AbrirLLC #EmpresasEnUSA #NegociosLatinos #EmprendedoresEnUSA #EIN',
      },
      en: {
        eyebrow: 'START YOUR US BUSINESS · 2027',
        headline: 'Form your LLC the right way and scale with structure.',
        subtitle: 'Step-by-step guidance to register your company cleanly without costly state or IRS mistakes.',
        bullets: ['01 · State filing + Articles of Organization', '02 · IRS EIN registration included', '03 · Business banking & credit readiness'],
        cta: 'LAUNCH YOUR LLC THIS WEEK',
        caption:
          'Ready to turn your hustle into a properly structured US company in 2027?\n\nWe guide you through state registration, IRS EIN setup, and business credit readiness without guesswork.\n\n📲 Reach out at {phone} or DM {handle} — {name}.\n\n#LLCFormation #StartABusiness #BusinessCredit #EntrepreneursUSA #SmallBusiness',
      },
    },
  },
  {
    id: 'credit-score-impact',
    category: { es: 'Crédito', en: 'Credit Repair' },
    name: { es: 'Impulso de Crédito 740+', en: '740+ Credit Boost' },
    layout: 'credit-gauge',
    defaultSurface: 'dark',
    copy: {
      es: {
        eyebrow: 'ESTRATEGIA DE CRÉDITO PERSONAL Y COMERCIAL',
        headline: 'Un puntaje de 740+ te ahorra miles en intereses.',
        subtitle: 'Auditamos tu reporte, disputamos errores bajo la ley federal y trazamos tu plan real para calificar a financiamiento.',
        bullets: ['Análisis completo de los 3 burós', 'Plan personalizado mes a mes', 'Preparación para casa, auto o capital de negocio'],
        cta: 'PIDE TU AUDITORÍA DE CRÉDITO',
        caption:
          'Tu puntaje de crédito decide cuánto pagas de interés por tu casa, tu auto y el capital de tu negocio.\n\nSi tienes colecciones, errores o pagos atrasados frenando tus metas, hagamos tu auditoría de los 3 burós esta semana.\n\n📲 Escríbeme al {phone} o comenta "CRÉDITO" en {handle} — {name}.\n\n#ReparacionDeCredito #CreditoUSA #FinanzasPersonales #Score740 #LatinosEnUSA',
      },
      en: {
        eyebrow: 'PERSONAL & BUSINESS CREDIT STRATEGY',
        headline: 'A 740+ credit score saves you thousands in interest.',
        subtitle: 'We audit your reports, challenge inaccuracies legally, and build a clear roadmap to qualify for better rates.',
        bullets: ['Full 3-bureau credit report audit', 'Monthly guided restoration roadmap', 'Get ready for home, auto, or business funding'],
        cta: 'REQUEST YOUR CREDIT AUDIT',
        caption:
          'A stronger credit profile saves thousands on your mortgage, auto loan, and business funding.\n\nLet us review all 3 credit bureaus and build your step-by-step roadmap to 740+.\n\n📲 Message {phone} or DM "CREDIT" to {handle} — {name}.\n\n#CreditRepair #CreditScore #BusinessFunding #FinancialFreedom #Score740',
      },
    },
  },
  {
    id: 'life-insurance-luxury',
    category: { es: 'Seguros', en: 'Insurance' },
    name: { es: 'Protección Familiar', en: 'Family Protection' },
    layout: 'luxury-frame',
    defaultSurface: 'dark',
    copy: {
      es: {
        eyebrow: 'SEGUROS DE VIDA CON BENEFICIOS EN VIDA',
        headline: 'Protege a los tuyos hoy y construye tu retiro con inteligencia.',
        subtitle: 'Planes flexibles diseñados para familias hispanas en EE.UU. que quieren tranquilidad real y crecimiento libre de impuestos.',
        bullets: ['Cobertura por enfermedad crónica o crítica', 'Protección hipotecaria y familiar', 'Cotización gratuita en 15 minutos'],
        cta: 'COTIZA TU PLAN SIN COMPROMISO',
        caption:
          'Un seguro de vida moderno no solo protege a tu familia si faltas —también te respalda EN VIDA ante enfermedades graves y ayuda a construir tu futuro.\n\nPide hoy tu cotización personalizada en 15 minutos sin compromiso.\n\n📲 WhatsApp: {phone} · {handle} ({name}).\n\n#SeguroDeVida #BeneficiosEnVida #ProteccionFamiliar #FinanzasFamiliares #LatinosEnUSA',
      },
      en: {
        eyebrow: 'LIFE INSURANCE WITH LIVING BENEFITS',
        headline: 'Protect your family today while building tax-advantaged wealth.',
        subtitle: 'Flexible coverage tailored for hardworking families who want real peace of mind and long-term security.',
        bullets: ['Chronic & critical illness living benefits', 'Mortgage & family income protection', 'Free 15-minute custom quote'],
        cta: 'GET YOUR FREE QUOTE TODAY',
        caption:
          'Modern life insurance protects the people you love AND supports you while you are living.\n\nGet a clear, no-pressure custom quote in 15 minutes tailored to your family budget.\n\n📲 Call or text {phone} · {handle} ({name}).\n\n#LifeInsurance #LivingBenefits #FamilyProtection #WealthBuilding #FinancialSecurity',
      },
    },
  },
  {
    id: 'broker-authority-cover',
    category: { es: 'Marca Personal', en: 'Personal Brand' },
    name: { es: 'Portada de Autoridad', en: 'Authority Spotlight' },
    layout: 'authority-cover',
    defaultSurface: 'dark',
    copy: {
      es: {
        eyebrow: 'ASESORÍA FINANCIERA INTEGRAL EN EE.UU.',
        headline: 'Tu aliado estratégico en Taxes, LLCs, Crédito y Seguros.',
        subtitle: 'Acompañamiento claro, cercano y profesional para que tomes decisiones financieras con total respaldo.',
        bullets: ['Taxes 2027', 'Formación LLC', 'Crédito 740+', 'Seguros'],
        cta: 'CONECTA DIRECTO POR WHATSAPP',
        caption:
          'Hola, soy {name} ({role}).\n\nAyudo a familias y dueños de negocio en Estados Unidos a organizar sus taxes, formar su LLC, fortalecer su crédito y proteger su patrimonio en un solo lugar.\n\n📲 Guarda mi contacto: {phone} o sígueme en {handle}.\n\n#BrokerFinanciero #ServiciosFinancieros #LatinosEnUSA #TaxesUSA #Emprende',
      },
      en: {
        eyebrow: 'COMPREHENSIVE FINANCIAL ADVISORY · USA',
        headline: 'Your strategic partner in Taxes, LLCs, Credit & Insurance.',
        subtitle: 'Clear, transparent, bilingual guidance designed to help families and business owners grow with confidence.',
        bullets: ['Taxes 2027', 'LLC Setup', 'Credit 740+', 'Insurance'],
        cta: 'CONNECT DIRECTLY ON WHATSAPP',
        caption:
          "Hi, I'm {name} ({role}).\n\nI help families and entrepreneurs across the US handle taxes, LLC formation, credit strategy, and life protection under one trusted roof.\n\n📲 Save my contact: {phone} or connect at {handle}.\n\n#FinancialBroker #TaxAdvisor #LLCFormation #WealthStrategy #BilingualAdvisor",
      },
    },
  },
  {
    id: 'meta-ad-consult',
    category: { es: 'Anuncio Meta', en: 'Meta Ad' },
    name: { es: 'Campaña Cita Gratuita', en: 'Free Consult Ad' },
    layout: 'conversion-ad',
    defaultSurface: 'dark',
    copy: {
      es: {
        eyebrow: 'CUPOS LIMITADOS · ENERO 2027',
        headline: '¿Listo para organizar tus taxes y tu empresa este 2027?',
        subtitle: 'Reserva una evaluación gratuita de 15 minutos y recibe un plan claro adaptado a tu situación en EE.UU.',
        bullets: ['Evaluación 1-a-1 sin costo', 'Atención 100% en español o inglés', 'Respuesta rápida por WhatsApp'],
        cta: 'RESERVAR EVALUACIÓN GRATIS →',
        caption:
          '⚡ Cupos abiertos para evaluaciones gratuitas de 15 minutos este enero 2027.\n\nRevisa con nosotros tus taxes, tu LLC, tu crédito o tu plan de protección familiar y sal con una hoja de ruta clara.\n\n📲 Agenda ahora por WhatsApp al {phone} o escríbeme a {handle} — {name}.\n\n#EvaluacionGratuita #TaxSeason2027 #NegociosEnUSA #FinanzasInteligentes',
      },
      en: {
        eyebrow: 'LIMITED SPOTS · JANUARY 2027',
        headline: 'Ready to get your taxes and business structured for 2027?',
        subtitle: 'Book a free 15-minute strategy call and walk away with a clear action plan tailored to your goals.',
        bullets: ['Complimentary 1-on-1 review', 'Bilingual English & Spanish support', 'Fast response via text or WhatsApp'],
        cta: 'BOOK FREE STRATEGY CALL →',
        caption:
          '⚡ Limited spots open for complimentary 15-minute strategy sessions this January 2027.\n\nGet clarity on your taxes, LLC setup, credit score, or family protection plan.\n\n📲 Text {phone} or DM {handle} to claim your spot with {name}.\n\n#FreeConsultation #TaxSeason2027 #SmallBusinessUSA #FinancialPlanning',
      },
    },
  },
];

export function formatCaption(template, lang, brand) {
  const raw = template?.copy?.[lang]?.caption || template?.copy?.es?.caption || '';
  return raw
    .replace(/\{name\}/g, brand.name || 'Tu Broker')
    .replace(/\{role\}/g, brand.role || 'Financial Broker')
    .replace(/\{phone\}/g, brand.phone || '+1 (201) 555-0199')
    .replace(/\{handle\}/g, brand.handle || '@tumarca');
}
