import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { ManageError, createGroup } from '#lib/server/spaces/manage.ts';

export const load: PageServerLoad = ({ locals }) => {
	if (!locals.user) return redirect(303, '/sign-in');
	return {};
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const form = await request.formData();
		try {
			const created = await createGroup({
				name: String(form.get('name') ?? ''),
				creatorId: locals.user.id
			});
			return redirect(303, `/groups/${created.id}`);
		} catch (error) {
			if (error instanceof ManageError) return fail(400, { message: error.message });
			throw error;
		}
	}
};
