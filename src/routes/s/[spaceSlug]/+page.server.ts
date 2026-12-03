import { desc, eq } from 'drizzle-orm';
import type { PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import { page } from '#lib/server/db/schema.ts';
import { findReadableSpace } from '#lib/server/access/can-read.ts';
import { notFound } from '#lib/server/access/not-found.ts';

export const load: PageServerLoad = async ({ params, locals }) => {
	const found = await findReadableSpace(params.spaceSlug, locals.user?.id ?? null);
	if (!found) return notFound();
	const pages = await db
		.select()
		.from(page)
		.where(eq(page.spaceId, found.id))
		.orderBy(desc(page.updatedAt));
	return { space: found, pages };
};
