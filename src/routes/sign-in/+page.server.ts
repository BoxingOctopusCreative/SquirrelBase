import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '#lib/server/auth/auth.ts';
import {
	cancelledMessage,
	failureMessage,
	looksLikeEmail
} from '#lib/server/auth/identity.ts';
import {
	clearPasswordFailures,
	findUserByEmail,
	findUserByUsername,
	passwordPaused,
	recordPasswordFailure
} from '#lib/server/auth/lockout.ts';

export const load: PageServerLoad = ({ locals, url }) => {
	if (locals.user) return redirect(303, '/');
	const cancelled = url.searchParams.get('error') === 'access_denied';
	return { message: cancelled ? cancelledMessage : '' };
};

export const actions: Actions = {
	default: async ({ request }) => {
		const form = await request.formData();
		const identifier = String(form.get('identifier') ?? '').trim();
		const password = String(form.get('password') ?? '');
		const account = looksLikeEmail(identifier)
			? await findUserByEmail(identifier)
			: await findUserByUsername(identifier);
		if (account && (await passwordPaused(account.id))) return fail(400, { message: failureMessage });
		try {
			if (looksLikeEmail(identifier)) {
				await auth.api.signInEmail({ body: { email: identifier, password } });
			} else {
				await auth.api.signInUsername({ body: { username: identifier, password } });
			}
		} catch (error) {
			if (account && error instanceof APIError) await recordPasswordFailure(account.id);
			return fail(400, { message: failureMessage });
		}
		if (account) await clearPasswordFailures(account.id);
		return redirect(303, '/');
	}
};
