/**
 * This site for the shared `website-deploy` tool: page generation, sitemap, validators, previews,
 * IndexNow, Google Indexing API, Search Console (see website-deploy/README.md). Everything is derived
 * from build/constants.js; templates, partials, locale JSON and guides live in build/.
 */
const site = require('./build/constants');

module.exports = {
    build: {
        site,
        siteName: 'Grab Frame from Video Clips',
        ogLogo: site.APP_ICON_URL,
        // Every locale JSON is complete: a missing key means "not on this page", not "use English".
        localeFallback: false,
        // Who writes the guides: the byline and Article.author in JSON-LD.
        author: { name: site.DEVELOPER_NAME, url: site.AUTHOR_URL },
        // Japanese, Chinese, Korean and Thai are written without spaces: reading time by characters.
        readingTime: { cjkCharsPerMinute: 500, thaiCharsPerMinute: 500, minMinutes: 2 },
        // llms.txt is a short index; llms-full.txt has the guide texts, the guides of all 38 languages and the Q&A.
        llmsFull: true,
        // site.webmanifest is written by hand.
        webManifest: false
    }
};
