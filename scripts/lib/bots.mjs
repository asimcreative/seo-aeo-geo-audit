// AI and search crawler tokens, checked against each owner's documentation on
// 2026-12-31. "kind" is what the owner says the token is for:
//   training  content may be used to train models
//   search    builds an index that answers and cites pages
//   user      fetches a page when a person asks (may not follow robots.txt)
//   control   a robots.txt token only; it does not crawl
// Edit this list when an owner changes its docs, and cite the page.

export const BOTS = [
  { token: 'Googlebot', owner: 'Google', kind: 'search', purpose: 'Google Search, including its AI features', docs: 'https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers', classic: true },
  { token: 'Bingbot', owner: 'Microsoft', kind: 'search', purpose: 'Bing search index', docs: 'https://www.bing.com/webmasters/help/which-crawlers-does-bing-use-8c184ec0', classic: true },
  { token: 'OAI-SearchBot', owner: 'OpenAI', kind: 'search', purpose: 'Shows and links pages in ChatGPT search', docs: 'https://developers.openai.com/api/docs/bots' },
  { token: 'ChatGPT-User', owner: 'OpenAI', kind: 'user', purpose: 'Visits a page when a ChatGPT user asks', docs: 'https://developers.openai.com/api/docs/bots' },
  { token: 'GPTBot', owner: 'OpenAI', kind: 'training', purpose: 'Content that may train OpenAI models', docs: 'https://developers.openai.com/api/docs/bots' },
  { token: 'Claude-SearchBot', owner: 'Anthropic', kind: 'search', purpose: 'Improves search results in Claude', docs: 'https://support.claude.com/en/articles/8896518' },
  { token: 'Claude-User', owner: 'Anthropic', kind: 'user', purpose: 'Visits a page when a Claude user asks', docs: 'https://support.claude.com/en/articles/8896518' },
  { token: 'ClaudeBot', owner: 'Anthropic', kind: 'training', purpose: 'Content that may train Anthropic models', docs: 'https://support.claude.com/en/articles/8896518' },
  { token: 'PerplexityBot', owner: 'Perplexity', kind: 'search', purpose: 'Shows and links pages in Perplexity answers', docs: 'https://docs.perplexity.ai/guides/bots' },
  { token: 'Perplexity-User', owner: 'Perplexity', kind: 'user', purpose: 'Visits a page when a Perplexity user asks (generally ignores robots.txt)', docs: 'https://docs.perplexity.ai/guides/bots' },
  { token: 'Google-Extended', owner: 'Google', kind: 'control', purpose: 'Opts out of Gemini training and grounding; Google says it does not affect Search', docs: 'https://developers.google.com/crawling/docs/google-extended' },
  { token: 'Applebot', owner: 'Apple', kind: 'search', purpose: 'Spotlight, Siri and Safari search; may also help train Apple models', docs: 'https://support.apple.com/en-us/119829' },
  { token: 'Applebot-Extended', owner: 'Apple', kind: 'control', purpose: 'Opts out of training Apple generative models; does not crawl', docs: 'https://support.apple.com/en-us/119829' },
  { token: 'meta-webindexer', owner: 'Meta', kind: 'search', purpose: 'Meta AI search results and citations', docs: 'https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/' },
  { token: 'meta-externalagent', owner: 'Meta', kind: 'training', purpose: 'Training Meta AI models and indexing', docs: 'https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/' },
  { token: 'meta-externalfetcher', owner: 'Meta', kind: 'user', purpose: 'Fetches a link when a user asks (may bypass robots.txt)', docs: 'https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/' },
  { token: 'Amzn-SearchBot', owner: 'Amazon', kind: 'search', purpose: 'Search in Alexa and other Amazon products, not training', docs: 'https://developer.amazon.com/amazonbot' },
  { token: 'Amzn-User', owner: 'Amazon', kind: 'user', purpose: 'Fetches live pages for a user request', docs: 'https://developer.amazon.com/amazonbot' },
  { token: 'Amazonbot', owner: 'Amazon', kind: 'training', purpose: 'Improves Amazon products; may train Amazon models', docs: 'https://developer.amazon.com/amazonbot' },
  { token: 'DuckAssistBot', owner: 'DuckDuckGo', kind: 'search', purpose: 'Real-time fetches for cited DuckDuckGo AI answers, not training', docs: 'https://duckduckgo.com/duckduckgo-help-pages/results/duckassistbot' },
  { token: 'MistralAI-Index', owner: 'Mistral', kind: 'search', purpose: 'Index for Mistral search answers, not training', docs: 'https://docs.mistral.ai/robots' },
  { token: 'MistralAI-User', owner: 'Mistral', kind: 'user', purpose: 'Visits a page for a user request', docs: 'https://docs.mistral.ai/robots' },
  { token: 'MistralAI-Training', owner: 'Mistral', kind: 'training', purpose: 'Training datasets for Mistral models', docs: 'https://docs.mistral.ai/robots' },
  { token: 'CCBot', owner: 'Common Crawl', kind: 'training', purpose: 'Open web dataset that many AI projects train on', docs: 'https://commoncrawl.org/ccbot' },
];

/** Bots the bot-response test imitates (search and user fetchers with a published user agent string). */
export const RESPONSE_TEST_BOTS = ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'PerplexityBot'];

/** Evaluates a RobotsTxt for one URL. Returns one row per bot. */
export function botAccess(robots, url) {
  return BOTS.map((b) => {
    const r = robots ? robots.check(url, b.token) : { allowed: true, named: false, rule: null };
    return { token: b.token, owner: b.owner, kind: b.kind, purpose: b.purpose, docs: b.docs, allowed: r.allowed, named: r.named, rule: r.rule };
  });
}

/** Drafts a robots.txt block for a policy: open, search-only or closed. */
export function policyBlock(policy) {
  const by = (kinds) => BOTS.filter((b) => kinds.includes(b.kind) && !b.classic).map((b) => b.token);
  const lines = [`# AI crawler policy: ${policy} (drafted by seo-aeo-geo-audit; review before publishing)`];
  if (policy === 'open') {
    lines.push('# Every crawler may fetch public pages. No AI-specific rules are needed;', '# keep your existing User-agent: * group. This block only documents the choice.');
    for (const t of [...by(['search', 'user']), ...by(['training'])]) lines.push(`User-agent: ${t}`);
    lines.push('Allow: /');
  } else if (policy === 'search-only') {
    lines.push('# Allow search and answer crawlers so pages can be cited with a link.');
    for (const t of by(['search', 'user'])) lines.push(`User-agent: ${t}`);
    lines.push('Allow: /', '', '# Opt out of model training.');
    for (const t of [...by(['training']), ...by(['control'])]) lines.push(`User-agent: ${t}`);
    lines.push('Disallow: /');
  } else if (policy === 'closed') {
    lines.push('# Block AI crawlers. Pages will not be fetched for AI answers or training.', '# User-triggered fetchers may not follow robots.txt; a firewall rule is the only hard block.');
    for (const t of [...by(['search', 'user', 'training', 'control'])]) lines.push(`User-agent: ${t}`);
    lines.push('Disallow: /');
  } else {
    throw new Error(`unknown policy "${policy}" (use open, search-only or closed)`);
  }
  return lines.join('\n');
}

/** The user agent the bot-response test sends: the bot's token plus a note that this is a test. */
export const testUserAgent = (token) => `Mozilla/5.0 (compatible; ${token}/1.0; +https://github.com/asimcreative/seo-aeo-geo-audit bot-access-test)`;
