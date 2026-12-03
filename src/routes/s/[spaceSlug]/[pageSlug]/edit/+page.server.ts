import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { findReadablePage } from '#lib/server/access/can-read.ts';
import { notFound } from '#lib/server/access/not-found.ts';
import { PageSaveError, savePage } from '#lib/server/pages/save.ts';
import { storePageImage } from '#lib/server/pages/images.ts';

import { authorName } from '#lib/server/auth/identity.ts';

export const load: PageServerLoad = async ({ params, locals }) => {
	if (!locals.user) return redirect(303, '/sign-in');
	const found = await findReadablePage(params.spaceSlug, params.pageSlug, locals.user.id);
	if (!found) return notFound();
	return { space: found.space, page: found.page };
};

export const actions: Actions = {
	default: async ({ request, locals, params }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await findReadablePage(params.spaceSlug, params.pageSlug, locals.user.id);
		if (!found) return notFound();
		const form = await request.formData();
		const title = String(form.get('title') ?? '');
		const body = String(form.get('body') ?? '');
		const expectedVersion = Number(form.get('version') ?? found.page.version);
		try {
			const result = await savePage({
				pageId: found.page.id,
				title,
				body,
				expectedVersion,
				authorUsername: authorName(locals.user)
			});
			if (result.conflict) {
				return fail(409, {
					message: 'Someone else saved this page. Your draft is still here.',
					title,
					body,
					saved: result.page?.body ?? ''
				});
			}
			return redirect(303, `/s/${found.space.slug}/${result.page?.slug ?? params.pageSlug}`);
		} catch (error) {
			if (error instanceof PageSaveError) return fail(400, { message: error.message, title, body });
			throw error;
		}
	},
	upload: async ({ request, locals, params }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await findReadablePage(params.spaceSlug, params.pageSlug, locals.user.id);
		if (!found) return notFound();
		const form = await request.formData();
		const file = form.get('image');
		const body = String(form.get('body') ?? found.page.body);
		const title = String(form.get('title') ?? found.page.title);
		if (!(file instanceof File)) return fail(400, { message: 'Choose an image.', title, body });
		const bytes = new Uint8Array(await file.arrayBuffer());
		const stored = await storePageImage(found.page.id, bytes);
		if (!stored) return fail(400, { message: 'That file is not a PNG, JPEG, GIF, or WebP under 5 MB.', title, body });
		const markdown = `![image](/s/${found.space.slug}/images/${stored.id})`;
		return { markdown, title, body: `${body}\n${markdown}` };
	}
};
