// pa11y-ci configuration: the accessibility gate.
//
// A REGRESSION GUARD, not a conformance test: automated tools catch roughly a
// third of WCAG issues. Every page in the built sitemap is checked.
//
// JS rather than JSON so Chrome resolves in both environments: CI sets
// CHROME_PATH to the runner's Chrome; tools/qa.sh sets it to yours.
const fs = require('fs');

const BASE = process.env.PA11Y_BASE || 'http://localhost:8080';
const chromeLaunchConfig = { args: ['--no-sandbox', '--disable-dev-shm-usage'] };
if (process.env.CHROME_PATH) chromeLaunchConfig.executablePath = process.env.CHROME_PATH;

const sitemap = fs.readFileSync(`${__dirname}/public/sitemap.xml`, 'utf8');
const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((m) => m[1]);
if (paths.length < 40) throw new Error(`Only ${paths.length} pages in the sitemap; expected at least 40`);

// PA11Y_SHARD=2/3 checks the second third of the pages, so that several
// processes can share the work.
const [shard, shards] = (process.env.PA11Y_SHARD || '1/1').split('/').map(Number);
const urls = [...paths, '/news/page/2/', '/404.html']
  .filter((_, i) => i % shards === shard - 1)
  .map((p) => `${BASE}${p}`);

module.exports = {
  defaults: {
    standard: 'WCAG2AA',
    runners: ['axe', 'htmlcs'],
    // Text over the faint page and header texture can't be measured, so axe
    // answers "needs review". Those are warnings; definite failures are still
    // errors. The same text colours are measured for real on the solid cards.
    levelCapWhenNeedsReview: 'warning',
    threshold: 0,
    timeout: 60000,
    wait: 200,
    concurrency: 1, // more than one crashes pa11y-ci 5; run shards instead
    useIncognitoBrowserContext: true,
    chromeLaunchConfig,
  },
  urls,
};
