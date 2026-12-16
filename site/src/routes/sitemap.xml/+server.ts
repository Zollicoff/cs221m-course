import { sitemapXml, siteOrigin } from '../../lib/agents';

// Written to the build as a plain file, for crawlers and AI agents (see lib/agents.ts).
export const prerender = true;

export function GET() {
	return new Response(sitemapXml(siteOrigin(import.meta.env.VITE_NOINDEX === '1')), {
		headers: { 'content-type': 'application/xml; charset=utf-8' }
	});
}
