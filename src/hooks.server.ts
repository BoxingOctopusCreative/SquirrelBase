import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { building } from '$app/env';
import { auth } from '#lib/server/auth/auth.ts';
import { setupRequired } from '#lib/server/auth/setup.ts';
import { svelteKitHandler } from 'better-auth/svelte-kit';

const handleBetterAuth: Handle = async ({ event, resolve }) => {
	const path = event.url.pathname;
	const asset =
		path.startsWith('/_app') || path.startsWith('/@') || path.startsWith('/node_modules') || path.startsWith('/src/');
	if (!building && path !== '/setup' && !asset && (await setupRequired())) {
		if (event.request.method === 'GET') return redirect(303, '/setup');
		return new Response('Finish setup first.', { status: 403 });
	}

	const session = await auth.api.getSession({ headers: event.request.headers });

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}

	return svelteKitHandler({ event, resolve, auth, building });
};

export const handle: Handle = handleBetterAuth;
