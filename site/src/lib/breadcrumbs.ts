import { lectureAnchor, lectureLabel } from './course';
import { notebookPages } from './notebooks';

export interface Crumb {
	label: string;
	/** Where it leads; the page you are on has none. */
	href?: string;
}

/**
 * The way back up from a page, beside the logo (which is home): Week 2 / Materials, or Week 2 / Lecture 4 /
 * Notebook, each step a link but the page you are on (Michael: a way back at the top of the subpages).
 */
export function crumbsFor(path: string): Crumb[] {
	const p = path.length > 1 ? path.replace(/\/+$/, '') : path;
	let m = p.match(/^\/week\/(\d+)(\/materials)?$/);
	if (m) {
		const week = `Week ${m[1]}`;
		return m[2] ? [{ label: week, href: `/week/${m[1]}` }, { label: 'Materials' }] : [{ label: week }];
	}
	if (p === '/extras') return [{ label: 'Extras' }];
	if (p === '/closing') return [{ label: 'Closing' }];
	m = p.match(/^\/notebooks\/([^/]+)$/);
	const nb = m && notebookPages.find((x) => x.slug === m![1]);
	if (nb) {
		const scope = nb.week === undefined ? { label: 'Extras', href: '/extras' } : { label: `Week ${nb.week}`, href: `/week/${nb.week}` };
		const at = nb.week === undefined ? '/extras' : `/week/${nb.week}/materials`;
		return [
			scope,
			{ label: lectureLabel(nb.lecture), href: `${at}#${lectureAnchor(nb.lecture)}` },
			{ label: nb.label.split(': ')[1] }
		];
	}
	return [];
}
