import { eq } from 'drizzle-orm';
import { redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import { page as pageTable, pageImage } from '#lib/server/db/schema.ts';
import { findReadablePage, findReadableSpace } from '#lib/server/access/can-read.ts';
import { notFound } from '#lib/server/access/not-found.ts';
import { renderMarkdown } from '#lib/server/render/markdown.ts';
import { deleteObject } from '#lib/server/storage/s3.ts';

export const load: PageServerLoad = async ({ params, locals }) => {
	const userId = locals.user?.id ?? null;
	const found = await findReadablePage(params.spaceSlug, params.pageSlug, userId);
	if (found) {
		return {
			space: found.space,
			page: found.page,
			html: renderMarkdown(found.page.body, found.space.slug),
			missing: false,
			titleHint: found.page.title
		};
	}
	const readable = await findReadableSpace(params.spaceSlug, userId);
	if (!readable) return notFound();
	return { space: readable, page: null, html: '', missing: true, titleHint: params.pageSlug };
};

export const actions: Actions = {
	delete: async ({ params, locals }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await findReadablePage(params.spaceSlug, params.pageSlug, locals.user.id);
		if (!found) return notFound();
		const images = await db.select().from(pageImage).where(eq(pageImage.pageId, found.page.id));
		for (const image of images) await deleteObject(image.objectKey);
		await db.delete(pageTable).where(eq(pageTable.id, found.page.id));
		return redirect(303, `/s/${params.spaceSlug}`);
	}
};
