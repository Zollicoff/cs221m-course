import { colabUrl, extras, lectureLabel, slidesUrl, weeks, type Lecture, type Reading } from './course';
import { notebookPages } from './notebooks';

/** Files for crawlers and AI agents (robots.txt, sitemap.xml, llms.txt), built from the course data so
 *  they list exactly the pages the site has. Nobody browsing the site sees them. */

/** The site's own address: the live site, or the temporary preview copy. */
export function siteOrigin(preview: boolean): string {
	return preview ? 'https://rkapur102.github.io/cs221m-course' : 'https://cs221m.github.io';
}

/** Every page of the site, in course order. */
export function sitePaths(): string[] {
	return [
		'/',
		...weeks.flatMap((w) => [`/week/${w.n}`, `/week/${w.n}/materials`]),
		'/extras',
		'/closing',
		...notebookPages.map((p) => p.href)
	];
}

/** AI crawlers and agents, named one by one so the welcome is explicit (the * rule already covers them). */
export const aiAgents = [
	'ClaudeBot',
	'Claude-User',
	'Claude-SearchBot',
	'anthropic-ai',
	'GPTBot',
	'ChatGPT-User',
	'OAI-SearchBot',
	'PerplexityBot',
	'Perplexity-User',
	'Google-Extended',
	'Applebot-Extended',
	'CCBot',
	'Meta-ExternalAgent',
	'Amazonbot',
	'DuckAssistBot',
	'MistralAI-User'
];

export function robotsTxt(origin: string): string {
	const groups = ['*', ...aiAgents].map((agent) => `User-agent: ${agent}\nAllow: /`);
	return [
		'# CS 221M: every page is open to search engines, AI crawlers and AI agents.',
		'# A guide to the course for AI agents: /llms.txt',
		'',
		groups.join('\n\n'),
		'',
		`Sitemap: ${origin}/sitemap.xml`,
		''
	].join('\n');
}

export function sitemapXml(origin: string): string {
	const urls = sitePaths().map((path) => `  <url><loc>${origin}${path === '/' ? '/' : path}</loc></url>`);
	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls,
		'</urlset>',
		''
	].join('\n');
}

/** A link that may be relative to the site (slides and papers it serves itself) made absolute. */
function absolute(origin: string, url: string): string {
	return url.startsWith('/') ? `${origin}${url}` : url;
}

function readingLine(origin: string, r: Reading): string {
	return `  - ${r.authors} (${r.year}), [${r.title}](${absolute(origin, r.url)})`;
}

function lectureLines(origin: string, lec: Lecture): string[] {
	const lines = [`- **${lectureLabel(lec)}: ${lec.title}**`];
	for (const page of notebookPages.filter((p) => p.lecture === lec)) {
		const name = lec.notebooks.length > 1 ? `Notebook: ${page.title}` : 'Notebook';
		lines.push(`  - [${name}](${origin}${page.href}) (read on the site) · [open in Colab](${colabUrl(page.file)})`);
	}
	if (lec.slides) lines.push(`  - [Slides (PDF)](${absolute(origin, slidesUrl(lec.num))})`);
	if (lec.readings.length) {
		lines.push('  - Suggested readings:');
		lines.push(...lec.readings.map((r) => `  ${readingLine(origin, r)}`));
	}
	return lines;
}

export function llmsTxt(origin: string): string {
	const out: string[] = [
		'# CS 221M: Mechanistic Interpretability',
		'',
		"> Stanford's course on mechanistic interpretability of language models, first taught in Spring 2026 and",
		'> now open for self-paced learning. Five weeks of lectures with slides, exercise notebooks and suggested',
		'> readings, from probing and steering to causal mediation, causal abstraction and automated causal',
		'> interpretability.',
		'',
		'AI agents are welcome to read and cite any page of this site.',
		'',
		'- Every page is plain HTML with its full text, so it reads without JavaScript.',
		"- Each notebook page is a read-only copy of the notebook with its saved outputs. The Colab link opens the",
		'  same notebook to run on a free GPU.',
		'- The notebooks and slides are also on GitHub: https://github.com/rkapur102/cs221m-course',
		'',
		'## Start here',
		'',
		`- [Homepage](${origin}/): course overview, schedule, staff and FAQ`,
		`- [Sitemap](${origin}/sitemap.xml): every page`,
		''
	];
	for (const w of weeks) {
		out.push(`## Week ${w.n}`, '');
		out.push(
			w.n === 1
				? `- [Lead-in](${origin}/week/1): an introduction to the course and its first week`
				: `- [Lead-in](${origin}/week/${w.n}): what the course has covered so far and where this week goes`
		);
		out.push(`- [Materials](${origin}/week/${w.n}/materials): this week's lectures on one page`);
		for (const lec of w.lectures) out.push(...lectureLines(origin, lec));
		out.push('');
	}
	out.push('## Extras', '', `- [Extras](${origin}/extras): special topics beyond the five weeks`);
	for (const lec of extras) out.push(...lectureLines(origin, lec));
	out.push('', '## Closing', '', `- [Closing](${origin}/closing): a thank-you, and pointers to the extra notebooks`, '');
	return out.join('\n');
}
