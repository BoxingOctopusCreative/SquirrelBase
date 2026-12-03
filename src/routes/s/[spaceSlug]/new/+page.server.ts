import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { findReadableSpace } from '#lib/server/access/can-read.ts';
import { notFound } from '#lib/server/access/not-found.ts';
import { PageSaveError, createPage } from '#lib/server/pages/save.ts';

import { authorName } from '#lib/server/auth/identity.ts';

export const load: PageServerLoad = async ({ params, locals, url }) => {
	if (!locals.user) return redirect(303, '/sign-in');
	const found = await findReadableSpace(params.spaceSlug, locals.user.id);
	if (!found) return notFound();
	return { space: found, title: url.searchParams.get('title') ?? '' };
};

export const actions: Actions = {
	default: async ({ request, params, locals }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await findReadableSpace(params.spaceSlug, locals.user.id);
		if (!found) return notFound();
		const form = await request.formData();
		const title = String(form.get('title') ?? '');
		const body = String(form.get('body') ?? '');
		try {
			const created = await createPage({
				spaceId: found.id,
				title,
				body,
				authorUsername: authorName(locals.user)
			});
			return redirect(303, `/s/${found.slug}/${created.slug}`);
		} catch (error) {
			if (error instanceof PageSaveError) return fail(400, { message: error.message, title, body });
			throw error;
		}
	}
};
