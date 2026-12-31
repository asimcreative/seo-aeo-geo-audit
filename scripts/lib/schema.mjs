// JSON-LD parsing and basic schema.org field checks.
// The field lists follow Google Search Central's structured data pages as read
// on 2026-12-31 (required = needed for that rich result, recommended = listed as
// recommended). They are a first check, not a replacement for the Rich Results
// Test or the Schema Markup Validator.

const TOP = new Set([null, '@graph', 'mainEntity', 'mainEntityOfPage']);
const ARTICLE = ['Article', 'NewsArticle', 'BlogPosting', 'TechArticle', 'Report', 'ScholarlyArticle', 'LiveBlogPosting'];
const LOCAL = ['LocalBusiness', 'Restaurant', 'Store', 'ProfessionalService', 'Dentist', 'MedicalBusiness', 'LegalService', 'Attorney', 'AutoRepair', 'BeautySalon', 'HairSalon', 'HealthAndBeautyBusiness', 'HomeAndConstructionBusiness', 'Plumber', 'Electrician', 'RealEstateAgent', 'FinancialService', 'FoodEstablishment', 'CafeOrCoffeeShop', 'Bakery', 'Hotel', 'LodgingBusiness', 'AutomotiveBusiness', 'SportsActivityLocation', 'TravelAgency', 'Physician', 'Pharmacy', 'ChildCare', 'DryCleaningOrLaundry', 'EmploymentAgency', 'GovernmentOffice', 'InternetCafe', 'Library', 'RecyclingCenter', 'SelfStorage', 'ShoppingCenter', 'TouristInformationCenter', 'AnimalShelter', 'ArchiveOrganization', 'EmergencyService', 'EntertainmentBusiness', 'RadioStation', 'TelevisionStation'];
const SOFTWARE = ['SoftwareApplication', 'WebApplication', 'MobileApplication', 'VideoGame'];

export const RULES = {
  Organization: { required: [], recommended: ['name', 'url', 'logo', 'sameAs'], doc: 'https://developers.google.com/search/docs/appearance/structured-data/organization' },
  Person: { required: ['name'], recommended: ['url', 'sameAs', 'jobTitle'], doc: 'https://schema.org/Person' },
  WebSite: { required: ['name', 'url'], recommended: ['alternateName'], doc: 'https://developers.google.com/search/docs/appearance/site-names' },
  Article: { required: [], recommended: ['headline', 'image', 'datePublished', 'dateModified', 'author'], doc: 'https://developers.google.com/search/docs/appearance/structured-data/article' },
  Product: { required: ['name', ['offers', 'review', 'aggregateRating']], recommended: ['image', 'description', 'brand', 'sku'], doc: 'https://developers.google.com/search/docs/appearance/structured-data/product-snippet' },
  Offer: { required: ['price', 'priceCurrency'], recommended: ['availability', 'url'], doc: 'https://developers.google.com/search/docs/appearance/structured-data/merchant-listing' },
  AggregateRating: { required: ['ratingValue', ['ratingCount', 'reviewCount']], recommended: ['bestRating'], doc: 'https://developers.google.com/search/docs/appearance/structured-data/review-snippet' },
  Review: { required: ['author', 'reviewRating'], recommended: ['itemReviewed', 'datePublished'], doc: 'https://developers.google.com/search/docs/appearance/structured-data/review-snippet' },
  LocalBusiness: { required: ['name', 'address'], recommended: ['telephone', 'url', 'openingHoursSpecification', 'geo', 'priceRange'], doc: 'https://developers.google.com/search/docs/appearance/structured-data/local-business' },
  BreadcrumbList: { required: ['itemListElement'], recommended: [], doc: 'https://developers.google.com/search/docs/appearance/structured-data/breadcrumb' },
  ListItem: { required: ['position', ['name', 'item']], recommended: [], doc: 'https://developers.google.com/search/docs/appearance/structured-data/breadcrumb' },
  SoftwareApplication: { required: ['name', 'offers', ['aggregateRating', 'review']], recommended: ['applicationCategory', 'operatingSystem'], doc: 'https://developers.google.com/search/docs/appearance/structured-data/software-app' },
  Event: { required: ['name', 'startDate', 'location'], recommended: ['endDate', 'eventStatus', 'image', 'description', 'offers', 'organizer'], doc: 'https://developers.google.com/search/docs/appearance/structured-data/event' },
  Recipe: { required: ['name', 'image'], recommended: ['author', 'datePublished', 'description', 'recipeIngredient', 'recipeInstructions', 'totalTime'], doc: 'https://developers.google.com/search/docs/appearance/structured-data/recipe' },
  VideoObject: { required: ['name', 'thumbnailUrl', 'uploadDate'], recommended: ['description', 'duration', 'contentUrl', 'embedUrl'], doc: 'https://developers.google.com/search/docs/appearance/structured-data/video' },
  JobPosting: { required: ['title', 'description', 'datePosted', 'hiringOrganization', ['jobLocation', 'applicantLocationRequirements']], recommended: ['validThrough', 'employmentType', 'baseSalary'], doc: 'https://developers.google.com/search/docs/appearance/structured-data/job-posting' },
  ProfilePage: { required: ['mainEntity'], recommended: ['dateCreated', 'dateModified'], doc: 'https://developers.google.com/search/docs/appearance/structured-data/profile-page' },
  QAPage: { required: ['mainEntity'], recommended: [], doc: 'https://developers.google.com/search/docs/appearance/structured-data/qapage' },
  FAQPage: { required: ['mainEntity'], recommended: [], doc: 'https://developers.google.com/search/updates' },
};

/** Types Google no longer shows as a rich result (see https://developers.google.com/search/updates). */
export const RETIRED = {
  FAQPage: 'Google stopped showing FAQ rich results on 2026-05-07.',
  HowTo: 'Google removed HowTo rich results in 2023.',
  ClaimReview: 'Google phased out ClaimReview rich results in 2025.',
  SpecialAnnouncement: 'Google phased out Special announcement rich results in 2025.',
  Quiz: 'Google removed Practice problem rich results in January 2026.',
  Dataset: 'Google announced in November 2025 that Dataset results are being phased out of Search.',
};

export function ruleKey(type) {
  if (ARTICLE.includes(type)) return 'Article';
  if (LOCAL.includes(type)) return 'LocalBusiness';
  if (SOFTWARE.includes(type)) return 'SoftwareApplication';
  if (['Corporation', 'NGO', 'OnlineBusiness', 'OnlineStore', 'NewsMediaOrganization', 'EducationalOrganization', 'School', 'CollegeOrUniversity', 'GovernmentOrganization', 'MedicalOrganization', 'SportsOrganization', 'PerformingGroup'].includes(type)) return 'Organization';
  return RULES[type] ? type : null;
}

const typesOf = (node) => [].concat(node?.['@type'] ?? []).map((t) => String(t).replace(/^https?:\/\/schema\.org\//, ''));
const has = (node, key) => {
  const v = node[key];
  if (v === undefined || v === null || v === '') return false;
  if (Array.isArray(v) && v.length === 0) return false;
  return true;
};

/** Walks every object with a @type inside a parsed JSON-LD value. */
export function entities(value, out = [], depth = 0, parentKey = null) {
  if (depth > 12 || value === null || typeof value !== 'object') return out;
  if (Array.isArray(value)) { for (const v of value) entities(v, out, depth + 1, parentKey); return out; }
  if (value['@type']) out.push({ node: value, types: typesOf(value), parentKey, depth });
  for (const [k, v] of Object.entries(value)) if (k !== '@context' && typeof v === 'object') entities(v, out, depth + 1, k);
  return out;
}

/** Parses JSON-LD script bodies. Returns { blocks: [{ index, ok, error, value, context }], items } */
export function parseJsonLd(scripts) {
  const blocks = scripts.map((raw, index) => {
    const text = String(raw).trim().replace(/^<!--/, '').replace(/-->$/, '').trim();
    try {
      const value = JSON.parse(text);
      const contexts = [].concat(value).map((v) => v?.['@context']).filter(Boolean);
      return { index, ok: true, value, context: contexts.length ? contexts : null };
    } catch (err) {
      return { index, ok: false, error: err.message.replace(/\s+/g, ' ').slice(0, 160) };
    }
  });
  const items = blocks.filter((b) => b.ok).flatMap((b) => entities(b.value).map((e) => ({ ...e, block: b.index })));
  return { blocks, items };
}

/** Checks one entity against RULES. Returns { type, key, missingRequired, missingRecommended } or null. */
export function checkEntity(item) {
  // {"@type": "WebSite", "@id": "..."} is a reference to a node defined elsewhere, not a new entity.
  if (Object.keys(item.node).every((k) => k === '@type' || k === '@id')) return null;
  for (const type of item.types) {
    const key = ruleKey(type);
    if (!key) continue;
    const rule = RULES[key];
    const missing = (list) => list.filter((f) => (Array.isArray(f) ? !f.some((x) => has(item.node, x)) : !has(item.node, f))).map((f) => (Array.isArray(f) ? f.join(' or ') : f));
    let missingRequired = missing(rule.required);
    // Offers nested in a Product only need price info when they are Offer objects.
    if (key === 'ListItem' && item.parentKey !== 'itemListElement') return null;
    // Price fields matter for product and app offers, not for an OfferCatalog listing services.
    if (key === 'Offer' && item.parentKey !== 'offers') return null;
    if (key === 'Offer' && has(item.node, 'priceSpecification')) missingRequired = missingRequired.filter((f) => f !== 'price' && f !== 'priceCurrency');
    const nested = !TOP.has(item.parentKey);
    // An organization or person nested as author, publisher, alumniOf etc. only needs to be identifiable.
    if ((key === 'Organization' || key === 'LocalBusiness') && nested) return null;
    if (key === 'Person' && nested) return { type, key, missingRequired, missingRecommended: [], doc: rule.doc };
    return { type, key, missingRequired, missingRecommended: missing(rule.recommended), doc: rule.doc };
  }
  return null;
}

export function contextOk(context) {
  if (!context) return false;
  return [].concat(context).some((c) => (typeof c === 'string' ? /^https?:\/\/schema\.org\/?$/.test(c.trim()) : typeof c === 'object' && c !== null && Object.values(c).some((v) => /schema\.org/.test(String(v)))));
}

/** FAQ questions declared in JSON-LD (FAQPage.mainEntity[].name). */
export function faqQuestions(items) {
  return items.filter((i) => i.types.includes('Question') && i.parentKey === 'mainEntity').map((i) => String(i.node.name || '').trim()).filter(Boolean);
}
