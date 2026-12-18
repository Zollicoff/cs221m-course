import { describe, expect, it } from 'vitest';
import { clock, lessonPath, parseTranscript, renderGuide, videoAsset, videoId } from './companion';
import { extras, weeks } from './course';

describe('video companion', () => {
	it('maps every course lecture and extra to its matching page anchor', () => {
		const ids = new Set<string>();
		for (const week of weeks) {
			for (const lecture of week.lectures) {
				const id = videoId(lecture)!;
				expect(lessonPath(id)).toBe(`/week/${week.n}/materials#video-${id}`);
				ids.add(id);
			}
		}
		expect(ids.size).toBe(10);
		expect(extras.map(videoId)).toEqual(['A', 'B']);
		expect(lessonPath('A')).toBe('/extras#video-A');
		expect(lessonPath('B')).toBe('/extras#video-B');
		expect(lessonPath('00')).toBe('/#video-00');
		expect(() => lessonPath('11')).toThrow();
	});

	it('serves video assets from this site by default and supports an optional base override', () => {
		expect(videoAsset('02.mp4')).toBe('/materials/videos/02.mp4');
		expect(videoAsset('lessons.json', '   ')).toBe('/materials/videos/lessons.json');
		expect(videoAsset('02.mp4', 'https://cdn.example.edu/cs221m/')).toBe(
			'https://cdn.example.edu/cs221m/02.mp4'
		);
	});

	it('preserves precise seek points for multiline subtitle cues', () => {
		const text =
			'1\r\n00:01:15,307 --> 00:01:20,000\r\nLine one\r\ncontinued\r\n\r\n2\r\n00:01:20,000 --> 00:01:25,000\r\nNext';
		expect(parseTranscript(text)).toEqual([
			[75.307, 'Line one continued'],
			[80, 'Next']
		]);
		expect(clock(75.307)).toBe('1:15');
		expect(parseTranscript('')).toEqual([]);
	});

	it('renders lesson guides with site-local material links', () => {
		const md =
			'Based on [slides](https://github.com/rkapur102/cs221m-course/blob/7411dc5/materials/01_slides.pdf).';
		const html = renderGuide(md, '/cs221m-course');
		expect(html).toContain('href="/cs221m-course/materials/01_slides.pdf"');
		expect(html).toContain('target="_blank" rel="noopener"');
	});
});
