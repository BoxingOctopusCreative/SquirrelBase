import type { PageServerLoad } from './$types';
import { searchPages } from '#lib/server/pages/save.ts';

export const load: PageServerLoad = async ({ url, locals }) => {
	const q = url.searchParams.get('q') ?? '';
	const results = q ? await searchPages(q, locals.user?.id ?? null) : [];
	return { q, results };
};
