import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { auth } from '#lib/server/auth/auth.ts';
import { passwordAccepted, resetSentMessage } from '#lib/server/auth/identity.ts';

export const actions: Actions = {
	default: async ({ request }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '').trim();
		try {
			await auth.api.requestPasswordReset({
				body: { email, redirectTo: '/reset-password' }
			});
		} catch {
			// Same confirmation for a missing account.
		}
		return { message: resetSentMessage };
	},
	confirm: async ({ request }) => {
		const form = await request.formData();
		const token = String(form.get('token') ?? '');
		const password = String(form.get('password') ?? '');
		if (!passwordAccepted(password)) {
			return fail(400, { message: 'Passwords need at least 12 characters and cannot be only spaces.' });
		}
		try {
			await auth.api.resetPassword({ body: { token, newPassword: password } });
		} catch {
			return fail(400, { message: 'That reset link is no longer valid.' });
		}
		return { message: 'Password saved. Sign in with the new password.' };
	}
};
