const automatedClient = /\b(?:headlesschrome|phantomjs|scrapy|python-requests|python-urllib|curl|wget|libwww-perl|go-http-client|httpie|axios|undici|facebookexternalhit|meta-externalagent|meta-externalfetcher|slurp|googleother|google-inspectiontool|anthropic-ai|chatgpt-user|perplexity-user|feedfetcher)\b/i;
const crawlerName = /(?:bots?|crawlers?|spiders?|scrapers?|archivers?)$/i;

export function isCrawler(userAgent: string | null): boolean {
  if (!userAgent?.trim()) return true;
  return automatedClient.test(userAgent)
    || userAgent.split(/[^a-z0-9]+/i).some((token) => crawlerName.test(token));
}
