import { robotsTxt, siteOrigin } from '../../lib/agents';

// Written to the build as a plain file, for crawlers and AI agents (see lib/agents.ts).
export const prerender = true;

export function GET() {
	return new Response(robotsTxt(siteOrigin(import.meta.env.VITE_NOINDEX === '1')), {
		headers: { 'content-type': 'text/plain; charset=utf-8' }
	});
}
