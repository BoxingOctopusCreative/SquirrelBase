import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { passwordAccepted, validUsername } from '#lib/server/auth/identity.ts';
import { createAdmin, setupRequired } from '#lib/server/auth/setup.ts';

export const load: PageServerLoad = async () => {
	if (!(await setupRequired())) return redirect(303, '/');
	return {};
};

export const actions: Actions = {
	default: async ({ request }) => {
		if (!(await setupRequired())) return redirect(303, '/');
		const form = await request.formData();
		const username = String(form.get('username') ?? '').trim();
		const email = String(form.get('email') ?? '').trim();
		const password = String(form.get('password') ?? '');
		if (!validUsername(username)) {
			return fail(400, {
				message:
					'Usernames are 3 to 32 characters, start with a letter, and use letters, numbers, and hyphens.'
			});
		}
		if (!passwordAccepted(password)) {
			return fail(400, { message: 'Passwords need at least 12 characters and cannot be only spaces.' });
		}
		const result = await createAdmin({ username, email, password });
		if (!result.created) {
			if ('message' in result && result.message) return fail(400, { message: result.message });
			return redirect(303, '/sign-in');
		}
		return redirect(303, '/');
	}
};
