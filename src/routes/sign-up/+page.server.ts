import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '#lib/server/auth/auth.ts';
import { passwordAccepted, validUsername } from '#lib/server/auth/identity.ts';

export const load: PageServerLoad = ({ locals }) => {
	if (locals.user) return redirect(303, '/');
	return {};
};

export const actions: Actions = {
	default: async ({ request }) => {
		const form = await request.formData();
		const username = String(form.get('username') ?? '').trim();
		const email = String(form.get('email') ?? '').trim();
		const password = String(form.get('password') ?? '');
		if (!validUsername(username)) {
			return fail(400, { message: 'Usernames are 3 to 32 characters, start with a letter, and use letters, numbers, and hyphens.' });
		}
		if (!passwordAccepted(password)) {
			return fail(400, { message: 'Passwords need at least 12 characters and cannot be only spaces.' });
		}
		try {
			await auth.api.signUpEmail({
				body: {
					email,
					password,
					name: username,
					username,
					displayUsername: username
				}
			});
		} catch (error) {
			if (error instanceof APIError) return fail(400, { message: 'That email or username is already in use.' });
			throw error;
		}
		return redirect(303, '/');
	}
};
