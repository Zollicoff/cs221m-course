import { describe, it, expect } from 'vitest';
import { bridgingHtml, bridgingSections, renderBridging } from './bridging';

describe('bridgingHtml', () => {
	it('renders headings and bold lecture names', () => {
		const html = bridgingHtml('01_week_1_to_week_2.md');
		expect(html).toContain('<h2 id="what-we-did-last-week">What we did last week</h2>');
		expect(html).toMatch(/<strong>Lecture 3:[^<]*<\/strong>/);
	});
	it('renders every bridging text', () => {
		for (const f of ['00_into_week_1.md', '02_week_2_to_week_3.md', '05_out_of_week_5.md'])
			expect(bridgingHtml(f)).toContain('<h2 id=');
	});
	it('opens external links in a new tab', () => {
		const html = renderBridging('See the [textbook](https://www.problang.org/).');
		expect(html).toMatch(/<a [^>]*target="_blank"/);
		expect(html).toContain('rel="noopener"');
	});
	it('links the PDFs the site serves, under its base path', () => {
		const html = renderBridging(
			'The [final project](https://github.com/rkapur102/cs221m-course/blob/main/materials/final-project.pdf).',
			'/cs221m-course'
		);
		expect(html).toContain('href="/cs221m-course/materials/final-project.pdf" target="_blank"');
		expect(html).not.toContain('github.com/rkapur102/cs221m-course/blob');
	});
	it('lists the headings for the rail', () => {
		expect(bridgingSections('02_week_2_to_week_3.md')).toEqual([
			{ id: 'what-we-did-last-week', label: 'What we did last week' },
			{ id: 'what-well-cover-this-week', label: "What we'll cover this week" }
		]);
	});
	it('throws on an unknown file', () => {
		expect(() => bridgingHtml('nope.md')).toThrow();
	});
});
