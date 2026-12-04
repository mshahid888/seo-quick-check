'use strict';

/**
 * SEO Quick Check — page analysis.
 *
 * Pure function: takes a Document-like object and a Location-like object
 * and returns the page metrics plus a 0–100 score. All analysis runs
 * locally in the browser. Nothing is collected, stored or sent anywhere.
 *
 * Scoring rules (maximum 100 points):
 *  - Title: present and 30-60 characters = 20; present but outside that
 *    range = 10; missing = 0.
 *  - Meta description: present and 50-160 characters = 20; present but
 *    outside that range = 10; missing = 0.
 *  - H1: exactly one = 15; two or more = 7; none = 0.
 *  - H2: at least one = 5; none = 0.
 *  - Images: no images on the page, or every image has a non-empty alt
 *    attribute = 10; half or fewer of the images missing alt = 5;
 *    more than half missing alt = 0.
 *  - Canonical link present = 10; missing = 0.
 *  - Viewport meta tag present = 10; missing = 0.
 * Word count and internal/external link counts are reported for
 * information only and are not scored.
 */

function scoreMetrics(m) {
  var checks = [];

  // Title
  if (!m.title) {
    checks.push({ label: 'Title tag', detail: 'Missing', points: 0, max: 20, status: 'fail' });
  } else if (m.titleLength >= 30 && m.titleLength <= 60) {
    checks.push({ label: 'Title tag', detail: m.titleLength + ' characters (30-60 is ideal)', points: 20, max: 20, status: 'pass' });
  } else {
    checks.push({ label: 'Title tag', detail: m.titleLength + ' characters (30-60 is ideal)', points: 10, max: 20, status: 'warn' });
  }

  // Meta description
  if (!m.metaDescription) {
    checks.push({ label: 'Meta description', detail: 'Missing', points: 0, max: 20, status: 'fail' });
  } else if (m.metaDescriptionLength >= 50 && m.metaDescriptionLength <= 160) {
    checks.push({ label: 'Meta description', detail: m.metaDescriptionLength + ' characters (50-160 is ideal)', points: 20, max: 20, status: 'pass' });
  } else {
    checks.push({ label: 'Meta description', detail: m.metaDescriptionLength + ' characters (50-160 is ideal)', points: 10, max: 20, status: 'warn' });
  }

  // H1
  if (m.h1Count === 1) {
    checks.push({ label: 'H1 heading', detail: 'Exactly one H1', points: 15, max: 15, status: 'pass' });
  } else if (m.h1Count > 1) {
    checks.push({ label: 'H1 heading', detail: m.h1Count + ' H1s found (one is ideal)', points: 7, max: 15, status: 'warn' });
  } else {
    checks.push({ label: 'H1 heading', detail: 'No H1 found', points: 0, max: 15, status: 'fail' });
  }

  // H2
  if (m.h2Count >= 1) {
    checks.push({ label: 'H2 headings', detail: m.h2Count + ' found', points: 5, max: 5, status: 'pass' });
  } else {
    checks.push({ label: 'H2 headings', detail: 'No H2 found', points: 0, max: 5, status: 'fail' });
  }

  // Images / alt text
  if (m.imageCount === 0) {
    checks.push({ label: 'Image alt text', detail: 'No images on this page', points: 10, max: 10, status: 'pass' });
  } else if (m.imagesMissingAlt === 0) {
    checks.push({ label: 'Image alt text', detail: 'All ' + m.imageCount + ' images have alt text', points: 10, max: 10, status: 'pass' });
  } else if (m.imagesMissingAlt * 2 <= m.imageCount) {
    checks.push({ label: 'Image alt text', detail: m.imagesMissingAlt + ' of ' + m.imageCount + ' images missing alt text', points: 5, max: 10, status: 'warn' });
  } else {
    checks.push({ label: 'Image alt text', detail: m.imagesMissingAlt + ' of ' + m.imageCount + ' images missing alt text', points: 0, max: 10, status: 'fail' });
  }

  // Canonical
  checks.push({
    label: 'Canonical tag',
    detail: m.hasCanonical ? 'Present' : 'Missing',
    points: m.hasCanonical ? 10 : 0,
    max: 10,
    status: m.hasCanonical ? 'pass' : 'fail'
  });

  // Viewport
  checks.push({
    label: 'Viewport meta tag',
    detail: m.hasViewport ? 'Present' : 'Missing',
    points: m.hasViewport ? 10 : 0,
    max: 10,
    status: m.hasViewport ? 'pass' : 'fail'
  });

  var score = checks.reduce(function (sum, c) { return sum + c.points; }, 0);
  return { score: score, checks: checks };
}

function analyzePage(doc, loc) {
  var title = (doc.title || '').trim();

  var metaEl = doc.querySelector('meta[name="description"]');
  var metaDescription = metaEl ? (metaEl.getAttribute('content') || '').trim() : '';

  var h1s = Array.prototype.slice.call(doc.querySelectorAll('h1'))
    .map(function (h) { return (h.textContent || '').trim(); })
    .filter(function (t) { return t.length > 0; });

  var h2Count = doc.querySelectorAll('h2').length;

  var images = Array.prototype.slice.call(doc.querySelectorAll('img'));
  var imagesMissingAlt = images.filter(function (img) {
    var alt = img.getAttribute('alt');
    return alt === null || alt.trim() === '';
  }).length;

  var links = Array.prototype.slice.call(doc.querySelectorAll('a[href]'));
  var internalLinks = 0;
  var externalLinks = 0;
  links.forEach(function (a) {
    var href = a.getAttribute('href') || '';
    try {
      var url = new URL(href, loc.href);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') { return; }
      if (url.hostname === loc.hostname) { internalLinks++; }
      else { externalLinks++; }
    } catch (e) {
      // Unparseable href (e.g. javascript:) — ignore it.
    }
  });

  var canonicalEl = doc.querySelector('link[rel="canonical"]');
  var hasCanonical = !!canonicalEl;
  var canonicalHref = canonicalEl ? (canonicalEl.getAttribute('href') || '') : '';

  var hasViewport = !!doc.querySelector('meta[name="viewport"]');

  var bodyText = '';
  if (doc.body) {
    bodyText = doc.body.innerText || doc.body.textContent || '';
  }
  var wordCount = bodyText.trim() === ''
    ? 0
    : bodyText.trim().split(/\s+/).filter(function (w) { return w.length > 0; }).length;

  var metrics = {
    url: loc.href,
    title: title,
    titleLength: title.length,
    metaDescription: metaDescription,
    metaDescriptionLength: metaDescription.length,
    h1Count: h1s.length,
    h1Texts: h1s,
    h2Count: h2Count,
    imageCount: images.length,
    imagesMissingAlt: imagesMissingAlt,
    internalLinks: internalLinks,
    externalLinks: externalLinks,
    hasCanonical: hasCanonical,
    canonicalHref: canonicalHref,
    hasViewport: hasViewport,
    wordCount: wordCount
  };

  var scored = scoreMetrics(metrics);
  metrics.score = scored.score;
  metrics.checks = scored.checks;
  return metrics;
}

// When injected into a page as a content script, run the analysis
// immediately and store the result where the popup can read it.
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  try {
    window.__SEO_QUICK_CHECK__ = analyzePage(document, window.location);
  } catch (err) {
    window.__SEO_QUICK_CHECK__ = { error: String((err && err.message) || err) };
  }
}

// Export for Node-based tests.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { analyzePage: analyzePage, scoreMetrics: scoreMetrics };
}
