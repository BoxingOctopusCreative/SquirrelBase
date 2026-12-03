import { eq } from 'drizzle-orm';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '#lib/server/auth/auth.ts';
import { authorName, validUsername } from '#lib/server/auth/identity.ts';
import { isAdmin } from '#lib/server/auth/setup.ts';
import { db } from '#lib/server/db/index.ts';
import { account, user } from '#lib/server/db/schema.ts';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) return redirect(303, '/sign-in');
	const accounts = await db.select().from(account).where(eq(account.userId, locals.user.id));
	const hasPassword = accounts.some((row) => row.providerId === 'credential');
	const hasDiscord = accounts.some((row) => row.providerId === 'discord');
	return {
		hasPassword,
		hasDiscord,
		username: authorName(locals.user),
		admin: await isAdmin(locals.user.id)
	};
};

export const actions: Actions = {
	signOut: async ({ request }) => {
		await auth.api.signOut({ headers: request.headers });
		return redirect(303, '/');
	},
	username: async ({ request, locals }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const form = await request.formData();
		const username = String(form.get('username') ?? '').trim();
		if (!validUsername(username)) return fail(400, { message: 'That username is not allowed.' });
		await db
			.update(user)
			.set({ username: username.toLowerCase(), username_display: username })
			.where(eq(user.id, locals.user.id));
		return { message: 'Username saved. Older revisions keep the previous name.' };
	}
};
