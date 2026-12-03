import type { PageServerLoad } from './$types';
import { listReadableSpaces } from '#lib/server/access/can-read.ts';

export const load: PageServerLoad = async ({ locals }) => {
	const spaces = await listReadableSpaces(locals.user?.id ?? null);
	return { spaces };
};
