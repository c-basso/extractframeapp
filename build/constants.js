const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.join(__dirname, '..');
const SITE_URL = "https://extractframeapp.com/";
const DEFAULT_LANGUAGE = 'en';

const LANGUAGES = [
    DEFAULT_LANGUAGE,
    'ru',
    'es',
    'fr',
    'de',
    'it',
    'pt',
    'ja',
    'ko',
    'nl',
    'pl',
    'ro',
    'th',
    'tr',
    'uk',
    'vi',
    'cs',
    'zh',
    'da',
    'el',
    'fi',
    'fil',
    'he',
    'hr',
    'hu',
    'id',
    'ms',
    'no',
    'sk',
    'sv',
    'bg',
    'sl',
    'ca',
    'hi',
    'bn',
    'ta',
    'te',
    'ml'
];

/** hreflang of a language when it is not the site path code: Simplified Chinese, Norwegian Bokmål (folder stays `/no/`). */
const HREFLANG_BY_CODE = { zh: 'zh-Hans', no: 'nb' };

/** Home page per language: `code` is the site path, `hreflang` the announced language (also <html lang>). */
const URLS = LANGUAGES.map((code) => ({
    code,
    hreflang: HREFLANG_BY_CODE[code] || code,
    url: code === DEFAULT_LANGUAGE ? SITE_URL : `${SITE_URL}${code}/`
}));

const ADDITIONAL_URLS = [
    `${SITE_URL}llms.txt`,
    `${SITE_URL}llms-full.txt`
];

// Expected JSON-LD types on each generated page. Keep in sync with the templates in `build/`.
const EXPECTED_JSON_LD_TYPES = ['SoftwareApplication', 'Organization', 'WebSite', 'HowTo', 'FAQPage', 'BreadcrumbList'];
const EXPECTED_GUIDE_JSON_LD_TYPES = ['Article', 'BreadcrumbList'];
const EXPECTED_GUIDES_HUB_JSON_LD_TYPES = ['CollectionPage', 'ItemList', 'BreadcrumbList'];

const INDEX_NOW_KEY = 'HdTK4Y2gn9Tp9o6kXOQU';

/** Bing Webmaster Tools — meta name="msvalidate.01" */
const MS_VALIDATE = 'E15B500A4986A32DDDF23064D5A94A0F';

/** Google Search Console — verified via DNS (domain property). No HTML meta tag needed. */

/** App Store id and listing URL, the same for all locales. */
const APP_ID = '6743497797';
const APP_STORE_URL = `https://apps.apple.com/app/id${APP_ID}`;
/**
 * The App Store link on the pages: a campaign link, so App Store Connect → Acquisition → Campaigns shows the
 * downloads that came from the site (`pt` = provider token of the developer account, `ct` = campaign name).
 * Every link is its own campaign, `<language>_<page>_<place>`: `en_home_hero`, `ru_hub_header`, `de_g_pdf_inline`
 * (a guide: `ct` in its JSON). The tool fills `{lang}`; `{page_key}` and the place are filled in the templates
 * (`{{header.download_url|fill:place=hero|attr}}`). JSON-LD and llms.txt keep the plain APP_STORE_URL.
 */
const APP_STORE_PROVIDER_TOKEN = '118672082';
const APP_STORE_CAMPAIGN_URL = `https://apps.apple.com/app/apple-store/id${APP_ID}?pt=${APP_STORE_PROVIDER_TOKEN}&ct={lang}_{page_key}_{place}&mt=8`;

const FOOTER_PRIVACY_URL = 'https://extractframeapp.com/privacy.html';
const FOOTER_TERMS_URL = 'https://extractframeapp.com/terms.html';
const SUPPORT_MAILTO_URL = 'mailto:c-basso@ya.ru';

const APP_PUBLISHER = 'c-basso';
const DEVELOPER_NAME = 'Vladimir Ivakhnenko';
const AUTHOR_URL = 'https://apps.apple.com/developer/id1239180595';

/** App Store listing facts — update after each release. */
const APP_VERSION = '1.2.2';
const APP_FILE_SIZE = '24.9 MB';
const APP_MIN_IOS = '18.6';

/** JSON-LD AggregateRating — keep in sync with App Store Connect. */
const SCHEMA_AGGREGATE_RATING_VALUE = 4.6;
const SCHEMA_AGGREGATE_RATING_COUNT = 12;
const SOFTWARE_APPLICATION_AGGREGATE_RATING = {
    '@type': 'AggregateRating',
    ratingValue: SCHEMA_AGGREGATE_RATING_VALUE,
    ratingCount: SCHEMA_AGGREGATE_RATING_COUNT,
    bestRating: 5,
    worstRating: 1
};

const APP_ICON_URL = `${SITE_URL}img/app-icon-512.webp`;

/**
 * The date the pages stated before automatic dates: the first `website-deploy build` starts from it
 * (then build/content-dates.json keeps a date per page and this constant is no longer read).
 */
const SITE_CONTENT_UPDATED_ISO = '2026-10-09';

/** Values every page gets as `meta.<name>` (website-deploy: SHARED_SITE_META). */
const SHARED_SITE_META = {
    og_image_width: '1200',
    og_image_height: '630',
    app_store_id: APP_ID,
    ms_validate: MS_VALIDATE,
    brand_short: 'Grab Frame',
    support_url: SUPPORT_MAILTO_URL,
    app_version: APP_VERSION,
    app_file_size: APP_FILE_SIZE,
    app_min_ios: APP_MIN_IOS,
    rating_value: SCHEMA_AGGREGATE_RATING_VALUE,
    rating_count: SCHEMA_AGGREGATE_RATING_COUNT
};

/**
 * JSON-LD shared by every language (website-deploy: STRUCTURED_DATA). The locale JSON adds the localized
 * part of the app (`seo.structured_data.software_application`: alternateName, category, priceCurrency, featureList).
 */
const STRUCTURED_DATA = {
    organization: {
        '@type': 'Organization',
        '@id': `${SITE_URL}#organization`,
        name: APP_PUBLISHER,
        url: SITE_URL,
        logo: APP_ICON_URL,
        sameAs: [APP_STORE_URL]
    },
    software_application: {
        operatingSystem: `iOS ${APP_MIN_IOS} or later`,
        image: APP_ICON_URL,
        offers: { '@type': 'Offer', price: '0', availability: 'https://schema.org/InStock' },
        author: { '@type': 'Person', name: DEVELOPER_NAME },
        installUrl: APP_STORE_URL,
        softwareVersion: APP_VERSION,
        fileSize: APP_FILE_SIZE
    },
    webpage: { primaryImageOfPage: `${SITE_URL}site_preview.png` },
    howto: { totalTime: 'PT1M' }
};

/*
 * Guides. Content: `build/guides/<slug>.json` (en) and `build/guides/<lang>/<slug>.json`; pages are written to
 * /guides/<slug>/ and /<lang>/guides/<slug>/. A translated guide has its own slug and names the English guide
 * in `translation_of`: that is what pairs the language versions for hreflang.
 * The names below are the guide API read by the website-deploy standard generator (same in every site).
 */
const GUIDES_PATH = 'guides/';
const GUIDES_DIR = path.join(__dirname, 'guides');
const GUIDE_LANGUAGES = LANGUAGES;
/**
 * Guide languages that are built but not offered to search engines: `noindex, follow`, no hreflang, not in the
 * sitemap, no guide cards on their home page. Picked 2026-12-13 from Search Console (90 days): 0 clicks and
 * under 35 impressions for all guides of the language. Remove a language here to announce its guides again.
 */
const GUIDE_NOINDEX_LANGUAGES = ['ta', 'bn', 'te', 'ml'];
const GUIDES_INDEXED_LANGUAGES = GUIDE_LANGUAGES.filter((lang) => !GUIDE_NOINDEX_LANGUAGES.includes(lang));
const guidesPathFor = (lang) => (lang === DEFAULT_LANGUAGE ? GUIDES_PATH : `${lang}/${GUIDES_PATH}`);
const guidesDirFor = (lang) => (lang === DEFAULT_LANGUAGE ? GUIDES_DIR : path.join(GUIDES_DIR, lang));
const guideSlugsCache = new Map();
/** Slugs of a language = the JSON files in its guides folder (display order is `priority` in the guide). */
const getGuideSlugs = (lang = DEFAULT_LANGUAGE) => {
    if (!guideSlugsCache.has(lang)) {
        const dir = guidesDirFor(lang);
        const slugs = fs.existsSync(dir) ? fs.readdirSync(dir).filter((name) => name.endsWith('.json')).map((name) => name.slice(0, -5)).sort() : [];
        guideSlugsCache.set(lang, slugs);
    }
    return guideSlugsCache.get(lang);
};
const guideHubUrl = (lang = DEFAULT_LANGUAGE) => `${SITE_URL}${guidesPathFor(lang)}`;
const guideUrlForSlug = (slug, lang = DEFAULT_LANGUAGE) => `${guideHubUrl(lang)}${slug}/`;
const guideHubOutputPath = (lang = DEFAULT_LANGUAGE) => path.join(ROOT_DIR, guidesPathFor(lang), 'index.html');
const guideOutputPathFor = (slug, lang = DEFAULT_LANGUAGE) => path.join(ROOT_DIR, guidesPathFor(lang), slug, 'index.html');
const GUIDES_HUB_URL = guideHubUrl();
/** A guide is announced with the same hreflang as the home page of its language. */
const hreflangOf = (lang) => URLS.find(({ code }) => code === lang).hreflang;
const getGuideHubAlternates = () =>
    GUIDES_INDEXED_LANGUAGES.filter((lang) => getGuideSlugs(lang).length > 0).map((lang) => ({ lang, hreflang: hreflangOf(lang), url: guideHubUrl(lang) }));
let guideGroups = null;
/** English slug → the versions of that guide, one per indexed language. */
const getGuideGroups = () => {
    if (!guideGroups) {
        guideGroups = new Map();
        for (const lang of GUIDES_INDEXED_LANGUAGES) {
            for (const slug of getGuideSlugs(lang)) {
                const key = lang === DEFAULT_LANGUAGE
                    ? slug
                    : JSON.parse(fs.readFileSync(path.join(guidesDirFor(lang), `${slug}.json`), 'utf8')).translation_of;
                if (!key) continue;
                if (!guideGroups.has(key)) guideGroups.set(key, []);
                guideGroups.get(key).push({ lang, slug });
            }
        }
    }
    return guideGroups;
};
const getGuideAlternates = (slug, lang = DEFAULT_LANGUAGE) => {
    const group = [...getGuideGroups().values()].find((versions) => versions.some((v) => v.lang === lang && v.slug === slug));
    return (group || [{ lang, slug }]).map((v) => ({ lang: v.lang, hreflang: hreflangOf(v.lang), url: guideUrlForSlug(v.slug, v.lang) }));
};
const GUIDE_HUBS = GUIDES_INDEXED_LANGUAGES.filter((lang) => getGuideSlugs(lang).length > 0).map((lang) => ({ lang, url: guideHubUrl(lang), outputPath: guideHubOutputPath(lang) }));
const GUIDE_URLS = GUIDES_INDEXED_LANGUAGES.flatMap((lang) =>
    getGuideSlugs(lang).map((slug) => ({ slug, lang, url: guideUrlForSlug(slug, lang), outputPath: guideOutputPathFor(slug, lang) }))
);

module.exports = {
    SITE_URL,
    URLS,
    DEFAULT_LANGUAGE,
    LANGUAGES,
    INDEX_NOW_KEY,
    ADDITIONAL_URLS,
    EXPECTED_JSON_LD_TYPES,
    EXPECTED_GUIDE_JSON_LD_TYPES,
    EXPECTED_GUIDES_HUB_JSON_LD_TYPES,
    APP_ID,
    APP_STORE_URL,
    APP_STORE_CAMPAIGN_URL,
    SOFTWARE_APPLICATION_AGGREGATE_RATING,
    STRUCTURED_DATA,
    FOOTER_PRIVACY_URL,
    FOOTER_TERMS_URL,
    SITE_CONTENT_UPDATED_ISO,
    SHARED_SITE_META,
    DEVELOPER_NAME,
    AUTHOR_URL,
    APP_ICON_URL,
    GUIDES_DIR,
    GUIDE_LANGUAGES,
    GUIDE_NOINDEX_LANGUAGES,
    GUIDE_HUBS,
    GUIDE_URLS,
    GUIDES_HUB_URL,
    getGuideSlugs,
    guideHubUrl,
    guideUrlForSlug,
    guideHubOutputPath,
    guideOutputPathFor,
    getGuideHubAlternates,
    getGuideAlternates
};
