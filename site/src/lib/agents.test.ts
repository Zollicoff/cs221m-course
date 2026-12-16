import { describe, it, expect } from 'vitest';
import { aiAgents, llmsTxt, robotsTxt, sitemapXml, sitePaths, siteOrigin } from './agents';
import { notebookPages } from './notebooks';

const origin = siteOrigin(false);

describe('files for crawlers and agents', () => {
	it('robots.txt allows everyone, names each AI agent, and points to the sitemap', () => {
		const txt = robotsTxt(origin);
		expect(txt).not.toMatch(/Disallow/);
		for (const agent of ['*', ...aiAgents]) expect(txt).toContain(`User-agent: ${agent}\nAllow: /`);
		expect(txt).toContain('Sitemap: https://cs221m.github.io/sitemap.xml');
	});
	it('the sitemap lists every page once, at the live address', () => {
		const xml = sitemapXml(origin);
		const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
		expect(locs).toHaveLength(new Set(locs).size);
		expect(locs).toContain('https://cs221m.github.io/');
		expect(locs).toContain('https://cs221m.github.io/week/5/materials');
		expect(locs).toContain('https://cs221m.github.io/notebooks/probes');
		expect(locs).toHaveLength(1 + 5 * 2 + 2 + notebookPages.length);
	});
	it('llms.txt links every page in the sitemap, with absolute links', () => {
		const txt = llmsTxt(origin);
		for (const path of sitePaths()) expect(txt).toContain(`](${origin}${path})`);
		expect(txt).not.toMatch(/\]\(\//);
		expect(txt).toContain('https://colab.research.google.com/github/rkapur102/cs221m-course/blob/main/04_probes.ipynb');
		expect(txt).toContain('https://cs221m.github.io/materials/04_slides.pdf');
		expect(txt).not.toContain('—');
	});
	it('the preview copy points at itself', () => {
		expect(robotsTxt(siteOrigin(true))).toContain('Sitemap: https://rkapur102.github.io/cs221m-course/sitemap.xml');
	});
});
