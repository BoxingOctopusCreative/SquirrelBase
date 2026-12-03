import { eq } from 'drizzle-orm';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import { space, spaceGroup, spaceInvite, user, group } from '#lib/server/db/schema.ts';
import { notFound } from '#lib/server/access/not-found.ts';
import {
	clearGroup,
	deleteSpace,
	inviteUser,
	selectGroup,
	setVisibility,
	uninviteUser
} from '#lib/server/spaces/manage.ts';

export const load: PageServerLoad = async ({ params, locals }) => {
	if (!locals.user) return redirect(303, '/sign-in');
	const rows = await db.select().from(space).where(eq(space.slug, params.spaceSlug)).limit(1);
	const found = rows[0];
	if (!found || found.creatorId !== locals.user.id) return notFound();
	const invites = await db
		.select({ id: user.id, username: user.username })
		.from(spaceInvite)
		.innerJoin(user, eq(user.id, spaceInvite.userId))
		.where(eq(spaceInvite.spaceId, found.id));
	const groups = await db
		.select({ id: group.id, name: group.name })
		.from(spaceGroup)
		.innerJoin(group, eq(group.id, spaceGroup.groupId))
		.where(eq(spaceGroup.spaceId, found.id));
	return { space: found, invites, groups };
};

async function owned(slug: string, userId: string) {
	const rows = await db.select().from(space).where(eq(space.slug, slug)).limit(1);
	if (!rows[0] || rows[0].creatorId !== userId) return null;
	return rows[0];
}

export const actions: Actions = {
	invite: async ({ request, locals, params }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await owned(params.spaceSlug, locals.user.id);
		if (!found) return fail(400, { message: 'Only the creator can change access.' });
		const form = await request.formData();
		const username = String(form.get('username') ?? '').trim().toLowerCase();
		const people = await db.select().from(user).where(eq(user.username, username)).limit(1);
		if (!people[0]) return fail(400, { message: 'No account has that username.' });
		await inviteUser(found.id, people[0].id);
		return { message: 'Invite saved.' };
	},
	uninvite: async ({ request, locals, params }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await owned(params.spaceSlug, locals.user.id);
		if (!found) return fail(400, { message: 'Only the creator can change access.' });
		const form = await request.formData();
		await uninviteUser(found.id, String(form.get('userId') ?? ''));
		return { message: 'Invite removed.' };
	},
	visibility: async ({ request, locals, params }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await owned(params.spaceSlug, locals.user.id);
		if (!found) return fail(400, { message: 'Only the creator can change access.' });
		const form = await request.formData();
		await setVisibility(found.id, String(form.get('visibility') ?? ''), locals.user.id);
		return { message: 'Visibility saved.' };
	},
	select: async ({ request, locals, params }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await owned(params.spaceSlug, locals.user.id);
		if (!found) return fail(400, { message: 'Only the creator can change access.' });
		const form = await request.formData();
		await selectGroup(found.id, String(form.get('groupId') ?? ''));
		return { message: 'Group selected.' };
	},
	clear: async ({ request, locals, params }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await owned(params.spaceSlug, locals.user.id);
		if (!found) return fail(400, { message: 'Only the creator can change access.' });
		const form = await request.formData();
		await clearGroup(found.id, String(form.get('groupId') ?? ''));
		return { message: 'Group removed.' };
	},
	delete: async ({ locals, params }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await owned(params.spaceSlug, locals.user.id);
		if (!found) return fail(400, { message: 'Only the creator can delete this space.' });
		await deleteSpace(found.id);
		return redirect(303, '/');
	}
};
