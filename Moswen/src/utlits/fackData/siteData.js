// Datos del sitio en un solo lugar. Edita aquí textos, precios y proyectos.
export const site = {
  name: "Moswen Designs",
  email: "info@moswen.app",
  whatsapp: "50493157191",
  whatsappLabel: "+504 9315-7191",
  instagram: "https://www.instagram.com/moswen_designs/",
  facebook: "https://www.facebook.com/profile.php?id=61559017957866",
  bookingUrl: "https://api.leadconnectorhq.com/widget/booking/hNmna18ZNhRt6TzfTQTL",
  url: "https://www.moswen.app",
};

export const menuList = [
  { id: 1, path: "/", label: "Inicio" },
  { id: 2, path: "/servicios", label: "Servicios" },
  { id: 3, path: "/brokers", label: "Brokers" },
  { id: 4, path: "/portafolio", label: "Portafolio" },
  { id: 5, path: "/nosotros", label: "Nosotros" },
  { id: 6, path: "/aplicar", label: "Aplicar" },
];

export const services = [
  {
    id: 1,
    icon: "brand",
    title: "Marca e identidad",
    description:
      "Logo, paleta, tipografía y aplicaciones para que tu negocio se vea profesional desde el primer día.",
  },
  {
    id: 2,
    icon: "web",
    title: "Sitios web y landing pages",
    description:
      "Páginas rápidas y claras que convierten visitas en clientes, conectadas a tu CRM y a WhatsApp.",
  },
  {
    id: 3,
    icon: "ads",
    title: "Anuncios en Meta",
    description:
      "Campañas en Facebook e Instagram para recibir prospectos calificados. La inversión en anuncios la paga el cliente.",
  },
  {
    id: 4,
    icon: "ai",
    title: "Agentes virtuales con IA",
    description:
      "Un agente que responde por WhatsApp, Instagram y tu sitio las 24 horas, califica prospectos y agenda citas.",
  },
];

export const plans = [
  {
    id: 1,
    title: "Express",
    price: "$450",
    sortInfo: "2 pagos de $225",
    interes: "Landing page",
    features: [
      { id: 1, feature: "Landing page de alta conversión" },
      { id: 2, feature: "Logo básico" },
    ],
  },
  {
    id: 2,
    title: "Starter",
    price: "$850",
    sortInfo: "50% al iniciar, 50% antes de entregar",
    interes: "Marca e identidad visual",
    features: [
      { id: 1, feature: "Landing page de alta conversión" },
      { id: 2, feature: "Starter Identity: logo, variaciones, paleta y tipografías" },
      { id: 3, feature: "Archivos finales en alta resolución" },
    ],
  },
  {
    id: 3,
    title: "Pro",
    price: "$1,500",
    sortInfo: "+ $50/mes de mantenimiento",
    interes: "Sitio web premium",
    features: [
      { id: 1, feature: "Sitio web corporativo (hasta 5 secciones)" },
      { id: 2, feature: "Corporate Branding con manual básico" },
      { id: 3, feature: "Mantenimiento web mensual" },
    ],
  },
];

// Las imágenes de proyectos las elige el cliente. Mientras src sea null se muestra un marcador.
export const projects = [
  { id: 1, src: null, category: "Marca", title: "Tequila Rebel", line: "Identidad y empaque · Línea de bebidas" },
  { id: 2, src: null, category: "Marca", title: "Paco", line: "Identidad y empaque · Hamburguesas, papas y hotdogs" },
  { id: 3, src: null, category: "Marca", title: "Muscle UP_HN", line: "Identidad de marca · Gimnasio" },
  { id: 4, src: null, category: "Marca", title: "Cocoliso Coffee Roasters", line: "Identidad y empaque · Café de especialidad" },
  { id: 5, src: null, category: "Marca", title: "Colegio de Líderes", line: "Identidad corporativa · Papelería" },
  { id: 6, src: null, category: "Marca", title: "Ramfer Inc.", line: "Identidad de marca · Logo y aplicaciones" },
];

export const formOptions = {
  paises: ["Estados Unidos", "Honduras", "Otro"],
  servicios: ["Marca e identidad visual", "Landing page", "Sitio web premium", "Anuncios en Meta", "Agente virtual con IA", "Aún no lo sé"],
  presupuestos: ["Menos de $500", "$500 – $1,000", "$1,000 – $2,500", "Más de $2,500", "Aún no lo sé"],
};

// Configuración de la oferta para Brokers (Tax Season 2027 · Cero conflicto con paquete base E360).
// Cuando crees los productos en GoHighLevel / PayPal Business, pega cada enlace en `checkoutUrl`
// y los botones pasarán automáticamente a pago directo.
export const brokersData = {
  eyebrow: "TAX SEASON 2027 · GRUPO FUNDADOR",
  headline: "Destaca entre los demás brokers y llena tu agenda de clientes todo el año.",
  subheadline:
    "Ya tienes tu CRM y tu arranque inicial. Moswen te da lo que sigue: contenido continuo en español e inglés, diferenciación real frente a las webs genéricas de IA, video profesional y campañas que traen prospectos a tu GoHighLevel.",
  gaps: [
    {
      id: 1,
      tag: "SEMANAS 2 A 52",
      title: "El Día 8 no te quedas mudo",
      description:
        "Un kit de 1 semana solo te arranca. Con Moswen tienes campañas frescas cada mes para Taxes 2027, LLCs, reparación de crédito y seguros sin perder horas peleando con Canva.",
    },
    {
      id: 2,
      tag: "AUTORIDAD REAL",
      title: "Sal del efecto clon de las webs de IA",
      description:
        "En finanzas y taxes la confianza lo es todo. Convertimos tu presencia genérica en una marca personal seria con identidad visual propia, landing de alta conversión y video profesional.",
    },
    {
      id: 3,
      tag: "TRÁFICO + CRM",
      title: "Gasolina para tu GoHighLevel",
      description:
        "De nada sirve tener CRM y página web si nadie entra. Te entregamos guiones de Reels y campañas en Meta Ads conectadas directamente a tu embudo y seguimiento automático.",
    },
  ],
  plans: [
    {
      id: "pro-club",
      badge: "GRUPO FUNDADOR · 25 CUPOS",
      title: "Moswen Pro Club",
      regularPrice: "$59/mes",
      price: "$39",
      period: "/mes",
      subline: "Precio congelado de por vida para los primeros 25 brokers",
      featured: false,
      ctaLabel: "Activar Pro Club — $39/mes",
      interes: "Moswen Pro Club ($39/mes)",
      checkoutUrl: "https://link.fastpaydirect.com/payment-link/6b285b69a17ab0498e057d9b",
      features: [
        "25+ diseños editables al mes en Español e Inglés (Taxes, LLCs, Crédito y Seguros)",
        "4 guiones ganadores de Reels y TikToks cada mes",
        "Creativos probados listos para lanzar anuncios en Meta Ads",
        "1 plantilla mensual de embudo de campaña para GoHighLevel",
        "Acceso prioritario a la app Moswen Auto-Brand Studio (2027)",
      ],
    },
    {
      id: "brand-upgrade",
      badge: "MÁS ELEGIDO · 4 CUPOS PILOTO",
      title: "Brand Upgrade & Lead Engine",
      regularPrice: "$547 USD",
      price: "$397",
      period: "pago único",
      subline: "Entrega productizada en 7 días hábiles · Incluye 1 mes gratis de Pro Club",
      featured: true,
      ctaLabel: "Comprar Brand Upgrade — $397",
      interes: "Brand Upgrade & Lead Engine ($397)",
      checkoutUrl: "https://link.fastpaydirect.com/payment-link/6b285b482904a980b888a1d6",
      features: [
        "Identidad visual real: Logo, paleta, tarjeta digital y perfiles IG/FB/WhatsApp",
        "Upgrade humano de tu web IA en GoHighLevel a Landing de Autoridad que convierte",
        "Edición profesional de tu Video de Presentación (VSL) grabado desde tu celular",
        "Configuración de tu 1ra campaña de Meta Ads conectada directo a tu GHL",
        "1 mes gratis de Moswen Pro Club para arrancar Tax Season sin frenar",
      ],
    },
    {
      id: "growth-vip",
      badge: "CUPO CERRADO · MÁX. 3 BROKERS",
      title: "Agencia Growth VIP",
      regularPrice: "$1,200/mes",
      price: "$1,000",
      period: "/mes",
      subline: "Gestión mensual Done-For-You · La pauta en Meta se paga aparte",
      featured: false,
      ctaLabel: "Activar Growth VIP — $1,000/mes",
      interes: "Agencia Growth VIP ($1,000/mes)",
      checkoutUrl: "https://link.fastpaydirect.com/payment-link/6b285b13a17ab0498e057d97",
      features: [
        "Edición profesional de 6 a 8 Reels mensuales con nuestros guiones",
        "12 piezas gráficas mensuales de autoridad (Español e Inglés)",
        "Gestión y optimización activa de campañas Meta Ads hacia tu GoHighLevel",
        "Optimización mensual de embudo y reporte claro de prospectos",
        "Atención prioritaria directa con el equipo creativo de Moswen",
      ],
    },
  ],
  partner: {
    badge: "PROGRAMA MOSWEN PARTNER · PRÓXIMAMENTE FEBRERO 2027",
    title: "¿Formas LLCs? Gana $150 USD por cada cliente que refieras, sin diseñar nada.",
    description:
      "Cada negocio nuevo al que le abres su LLC necesita logo, web y artes para empezar a vender. Con nuestro Pack Lanzamiento LLC ($697), tú solo pasas el enlace: nosotros entregamos todo en 7 días, tu cliente ahorra miles frente a una agencia tradicional y tú cobras comisión directa en tu cuenta.",
    stats: [
      { value: "$150 USD", label: "Comisión directa por cada Pack LLC referido" },
      { value: "20%", label: "Comisión recurrente cuando usen Moswen Pro Club" },
      { value: "0 hrs", label: "De diseño, revisiones o soporte para ti" },
    ],
    interes: "Programa Moswen Partner (Referir clientes LLC)",
  },
  faqs: [
    {
      q: "Ya tengo GoHighLevel y mi web hecha con IA, ¿en qué me ayuda Moswen?",
      a: "Justamente ahí es donde más sirve Moswen. No reemplazamos tu GHL: potenciamos lo que ya tienes. Convertimos tu web genérica en una marca que inspira confianza real, te damos contenido fresco las 52 semanas del año y montamos el motor de video y anuncios para que entren prospectos reales.",
    },
    {
      q: "¿Los diseños y guiones vienen en español o también en inglés?",
      a: "Ambos. Cada mes entregamos campañas pensadas para el mercado hispano en EE.UU. con versiones listas en español e inglés para Taxes, LLCs/ITIN, seguros y reparación de crédito.",
    },
    {
      q: "¿Cómo funciona la reserva de precio Piloto / Fundador?",
      a: "Dejas tus datos en el formulario de abajo y agendas tu llamada rápida de 15 minutos en el siguiente paso (o te enviamos tu enlace directo de pago por PayPal Business / GoHighLevel). Los primeros 25 en Moswen Pro Club congelan $39/mes de por vida.",
    },
    {
      q: "¿Puedo empezar con Pro Club ($39/mes) y luego subir a Brand Upgrade?",
      a: "Sí. Muchos brokers arrancan asegurando su cupo Fundador para tener contenido inmediato de Tax Season 2027 y luego suman el Brand Upgrade para elevar su marca, su video y sus anuncios en Meta.",
    },
  ],
  formOptions: {
    paquetes: [
      "Moswen Pro Club ($39/mes)",
      "Brand Upgrade & Lead Engine ($397)",
      "Agencia Growth VIP ($1,000/mes)",
      "Programa Moswen Partner (Referir clientes LLC)",
    ],
    especialidades: [
      "Taxes personales y corporativos",
      "Formación de LLC / ITIN",
      "Seguros (vida, salud o comercial)",
      "Reparación de crédito",
      "Todos los servicios financieros",
    ],
    idiomas: ["Español", "Inglés", "Bilingüe (Español e Inglés)"],
  },
};
