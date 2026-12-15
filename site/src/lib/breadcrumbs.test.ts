import { describe, it, expect } from 'vitest';
import { crumbsFor } from './breadcrumbs';

describe('crumbsFor', () => {
	it('leads back up from each kind of page', () => {
		expect(crumbsFor('/')).toEqual([]);
		expect(crumbsFor('/week/2')).toEqual([]);
		expect(crumbsFor('/week/2/materials/')).toEqual([{ label: 'Week 2', href: '/week/2' }, { label: 'Materials' }]);
		expect(crumbsFor('/notebooks/probes')).toEqual([
			{ label: 'Week 2', href: '/week/2' },
			{ label: 'Lecture 4', href: '/week/2/materials#lecture-4' },
			{ label: 'Notebook' }
		]);
		expect(crumbsFor('/notebooks/automated-causal-interpretability').at(-1)).toEqual({ label: 'Notebook 2' });
		expect(crumbsFor('/notebooks/sparse-autoencoders')).toEqual([
			{ label: 'Extras', href: '/extras' },
			{ label: 'Topic 2', href: '/extras#topic-2' },
			{ label: 'Notebook' }
		]);
		expect(crumbsFor('/closing')).toEqual([]);
		expect(crumbsFor('/extras')).toEqual([]);
	});
});
