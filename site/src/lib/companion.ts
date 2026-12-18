import { marked } from 'marked';
import type { Lecture } from './course';

/** Path (or external URL when VITE_VIDEO_BASE is configured) for a self-hosted video asset. */
export function videoAsset(file: string, configuredBase = ''): string {
	const root = configuredBase.trim().replace(/\/$/, '');
	return root ? `${root}/${file}` : `/materials/videos/${file}`;
}

export function videoId(lecture: Lecture): string | undefined {
	if (lecture.num >= 1 && lecture.num <= 10) return String(lecture.num).padStart(2, '0');
	switch (lecture.notebooks[0]?.file) {
		case 'extra_rsa_pragmatics.ipynb':
			return 'A';
		case 'extra_sparse_autoencoders.ipynb':
			return 'B';
	}
}

export function lessonPath(id: string): string {
	if (id === '00') return '/#video-00';
	if (id === 'A' || id === 'B') return `/extras#video-${id}`;
	if (!/^(0[1-9]|10)$/.test(id)) throw new Error(`Invalid lesson ID: ${id}`);
	return `/week/${Math.ceil(Number(id) / 2)}/materials#video-${id}`;
}

export type Cue = [start: number, label: string];

export function parseTranscript(srt: string): Cue[] {
	const trimmed = srt.trim();
	if (!trimmed) return [];
	return trimmed.split(/\r?\n\r?\n/).flatMap((block) => {
		const [, range, ...lines] = block.split(/\r?\n/);
		if (!range || !range.includes(' --> ')) return [];
		const [hours, minutes, seconds] = range
			.split(' --> ')[0]
			.replace(',', '.')
			.split(':')
			.map(Number);
		return [[hours * 3600 + minutes * 60 + seconds, lines.join(' ')] as Cue];
	});
}

export function clock(seconds: number): string {
	const total = Math.max(0, Math.floor(seconds));
	return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

const MATERIALS_ON_GITHUB =
	/https:\/\/github\.com\/rkapur102\/cs221m-course\/blob\/[^/]+\/materials\//g;

/** Render a lesson guide Markdown document to HTML, pointing course material links at this site. */
export function renderGuide(markdown: string, siteBase = ''): string {
	return marked
		.parse(markdown, { async: false })
		.replace(MATERIALS_ON_GITHUB, `${siteBase}/materials/`)
		.replace(/<a href="/g, '<a target="_blank" rel="noopener" href="');
}
