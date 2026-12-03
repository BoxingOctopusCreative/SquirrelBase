import { error } from '@sveltejs/kit';
import { and, eq } from 'drizzle-orm';
import type { RequestHandler } from './$types';
import { db } from '#lib/server/db/index.ts';
import { page, pageImage, space } from '#lib/server/db/schema.ts';
import { readableWhere } from '#lib/server/access/can-read.ts';
import { getObject } from '#lib/server/storage/s3.ts';

export const GET: RequestHandler = async ({ params, locals }) => {
	const rows = await db
		.select({ image: pageImage })
		.from(pageImage)
		.innerJoin(page, eq(page.id, pageImage.pageId))
		.innerJoin(space, eq(space.id, page.spaceId))
		.where(
			and(eq(space.slug, params.spaceSlug), eq(pageImage.id, params.imageId), readableWhere(locals.user?.id ?? null))
		)
		.limit(1);
	const image = rows[0]?.image;
	if (!image) return error(404, 'Not found');
	const bytes = await getObject(image.objectKey);
	if (!bytes) return error(404, 'Not found');
	return new Response(Buffer.from(bytes), {
		headers: { 'content-type': image.contentType, 'cache-control': 'private, max-age=60' }
	});
};
