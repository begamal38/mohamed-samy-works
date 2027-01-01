// Names, addresses and page descriptions used by the pages, the router and the build.

export const SITE = 'https://www.mohamedsamyworks.com';

// Menu order. It is also the order of the "Next" links and of the camera's walk round the 3D building.
export const VIEWS = {
  home: {
    path: '/',
    title: 'Mohamed Samy Works — Civil Engineering & Interior Architecture',
    desc: 'Mohamed Samy Works finishes apartments, villas and commercial spaces in Beni Suef, Sheikh Zayed and Cairo, from raw brick to handover, under civil engineering supervision. See After 8 Cafe, BUNO Cafe, Pyramids Heights and more.',
  },
  works: {
    path: '/works',
    title: 'Executed Projects ({{projects}}) — Mohamed Samy Works',
    desc: '{{projects}} executed residential and commercial projects by Mohamed Samy Works in Beni Suef, Cairo and Sheikh Zayed, with {{photos}} photographs taken on site. Newest first.',
  },
  campaigns: {
    path: '/campaigns',
    title: 'Site Videos & Campaigns — Mohamed Samy Works',
    desc: 'Site videos from the Mohamed Samy Works Facebook page: finishing advice, project reveals and raw-to-turnkey handovers.',
  },
  method: {
    path: '/method',
    title: 'Core-to-Key Finishing Method — Mohamed Samy Works',
    desc: 'How Mohamed Samy Works finishes a unit: foundation and plastering first, a civil engineer on site, refined material craft and a millimetre-checked handover, in four steps.',
  },
  about: {
    path: '/about',
    title: 'About Eng. Mohamed Samy & Contact — Mohamed Samy Works',
    desc: 'Eng. Mohamed Samy, civil engineer and interior designer: the studio, press coverage, regions served and a direct WhatsApp consultation.',
  },
};

// Old addresses that still arrive from search results and shared links.
export const PROJECT_ALIASES = { 'al-narges-zayed': 'al-narges-new-cairo' };
export const HASH_ROUTES = { works: '/works', campaigns: '/campaigns', vision: '/method', method: '/method', about: '/about', contact: '/about' };

export const projectTitle = (p) => `${p.title.includes(p.city) ? p.title : `${p.title} · ${p.city}`} — Mohamed Samy Works`;

// WhatsApp messages the visitor completes before sending.
const STAGE = 'المرحلة الحالية (طوب أحمر / نص تشطيب / تجديد): ';
export const WHATSAPP_MESSAGES = {
  general: `السلام عليكم، شفت شغلكم على موقع Mohamed Samy Works وعايز أستفسر عن تشطيب.\nنوع الوحدة (شقة / فيلا / تجاري): \nالمدينة: \n${STAGE}`,
  residential: `السلام عليكم، عندي شقة / فيلا وعايز أستفسر عن التصميم والتشطيب.\nالمدينة: \nالمساحة تقريباً: \n${STAGE}`,
  commercial: 'السلام عليكم، عندي مشروع تجاري (كافيه / محل / مكتب) وعايز أستفسر عن التصميم والتنفيذ.\nالمدينة: \nالمساحة تقريباً: ',
};
export const whatsapp = (message) => `https://wa.me/201159308831?text=${encodeURIComponent(message)}`;
export const projectInquiry = (p) =>
  whatsapp(`السلام عليكم، شفت مشروع "${p.title}" على موقعكم وعايز أستفسر عن تنفيذ حاجة زيه.\nالمدينة: \n${STAGE}`);
