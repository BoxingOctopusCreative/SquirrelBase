import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { ManageError, createSpace } from '#lib/server/spaces/manage.ts';

export const load: PageServerLoad = ({ locals }) => {
	if (!locals.user) return redirect(303, '/sign-in');
	return {};
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const form = await request.formData();
		try {
			const created = await createSpace({
				name: String(form.get('name') ?? ''),
				visibility: String(form.get('visibility') ?? 'public'),
				creatorId: locals.user.id
			});
			return redirect(303, `/s/${created.slug}`);
		} catch (error) {
			if (error instanceof ManageError) return fail(400, { message: error.message });
			throw error;
		}
	}
};
