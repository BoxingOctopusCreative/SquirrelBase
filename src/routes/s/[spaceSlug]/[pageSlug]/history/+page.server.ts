import { desc, eq } from 'drizzle-orm';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import { revision } from '#lib/server/db/schema.ts';
import { findReadablePage } from '#lib/server/access/can-read.ts';
import { notFound } from '#lib/server/access/not-found.ts';
import { authorName } from '#lib/server/auth/identity.ts';
import { restoreRevision } from '#lib/server/pages/save.ts';

export const load: PageServerLoad = async ({ params, locals }) => {
	const found = await findReadablePage(params.spaceSlug, params.pageSlug, locals.user?.id ?? null);
	if (!found) return notFound();
	const rows = await db
		.select()
		.from(revision)
		.where(eq(revision.pageId, found.page.id))
		.orderBy(desc(revision.version));
	return { space: found.space, page: found.page, revisions: rows };
};

export const actions: Actions = {
	restore: async ({ request, locals, params }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await findReadablePage(params.spaceSlug, params.pageSlug, locals.user.id);
		if (!found) return notFound();
		const form = await request.formData();
		const version = Number(form.get('version'));
		const name = authorName(locals.user);
		const result = await restoreRevision(found.page.id, version, name);
		if (!result || result.conflict) return fail(409, { message: 'That version could not be restored.' });
		return redirect(303, `/s/${found.space.slug}/${found.page.slug}`);
	}
};
