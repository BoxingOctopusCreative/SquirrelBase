import { redirect } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { auth } from '#lib/server/auth/auth.ts';

export const GET: RequestHandler = async () => {
	const result = await auth.api.signInSocial({
		body: { provider: 'discord', callbackURL: '/' }
	});
	if (result.url) return redirect(303, result.url);
	return redirect(303, '/sign-in?error=access_denied');
};
