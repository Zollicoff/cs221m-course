import { marked } from 'marked';

const files = import.meta.glob('../../../bridging/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

const byName = new Map(Object.entries(files).map(([path, src]) => [path.split('/').pop()!, src]));

/** The essays link the PDFs on GitHub (so they also work when read there); on the site they open from the site. */
const MATERIALS_ON_GITHUB = 'https://github.com/rkapur102/cs221m-course/blob/main/materials/';

/**
 * Render a bridging essay (from the repo's bridging/ folder) to HTML. `base` is the site's base path,
 * which prefixes the links to the PDFs the site serves.
 */
export function bridgingHtml(filename: string, base = ''): string {
	const src = byName.get(filename);
	if (src === undefined) throw new Error(`Unknown bridging text: ${filename}`);
	return renderBridging(src, base);
}

/** The rendering itself, for any bridging Markdown. Each heading gets an id from its words, to link to. */
export function renderBridging(src: string, base = ''): string {
	const html = marked
		.parse(src, { async: false })
		.replace(/<h2>([\s\S]*?)<\/h2>/g, (_, inner: string) => {
			const id = inner
				.replace(/<[^>]+>|&#?\w+;/g, '')
				.toLowerCase()
				.replace(/[^a-z0-9]+/g, '-')
				.replace(/^-|-$/g, '');
			return `<h2 id="${id}">${inner}</h2>`;
		});
	return html
		.replaceAll(`href="${MATERIALS_ON_GITHUB}`, `href="${base}/materials/`)
		.replace(/<a href="((?:https?:\/\/|[^"]*\/materials\/)[^"]*)"/g, '<a href="$1" target="_blank" rel="noopener"');
}
