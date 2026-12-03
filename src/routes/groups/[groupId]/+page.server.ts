import { eq } from 'drizzle-orm';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '#lib/server/db/index.ts';
import { group, groupMember, user } from '#lib/server/db/schema.ts';
import { notFound } from '#lib/server/access/not-found.ts';
import { addMember, deleteGroup, removeMember } from '#lib/server/spaces/manage.ts';

export const load: PageServerLoad = async ({ params, locals }) => {
	if (!locals.user) return redirect(303, '/sign-in');
	const rows = await db.select().from(group).where(eq(group.id, params.groupId)).limit(1);
	const found = rows[0];
	if (!found) return notFound();
	const members = await db
		.select({ id: user.id, username: user.username })
		.from(groupMember)
		.innerJoin(user, eq(user.id, groupMember.userId))
		.where(eq(groupMember.groupId, found.id));
	return { group: found, members, isCreator: found.creatorId === locals.user.id };
};

export const actions: Actions = {
	add: async ({ request, locals, params }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await db.select().from(group).where(eq(group.id, params.groupId)).limit(1);
		if (!found[0] || found[0].creatorId !== locals.user.id) return fail(400, { message: 'Only the creator can change members.' });
		const form = await request.formData();
		const username = String(form.get('username') ?? '').trim().toLowerCase();
		const people = await db.select().from(user).where(eq(user.username, username)).limit(1);
		if (!people[0]) return fail(400, { message: 'No account has that username.' });
		await addMember(found[0].id, people[0].id);
		return { message: 'Member added.' };
	},
	remove: async ({ request, locals, params }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await db.select().from(group).where(eq(group.id, params.groupId)).limit(1);
		if (!found[0] || found[0].creatorId !== locals.user.id) return fail(400, { message: 'Only the creator can change members.' });
		const form = await request.formData();
		await removeMember(found[0].id, String(form.get('userId') ?? ''));
		return { message: 'Member removed.' };
	},
	delete: async ({ locals, params }) => {
		if (!locals.user) return redirect(303, '/sign-in');
		const found = await db.select().from(group).where(eq(group.id, params.groupId)).limit(1);
		if (!found[0] || found[0].creatorId !== locals.user.id) return fail(400, { message: 'Only the creator can delete this group.' });
		await deleteGroup(found[0].id);
		return redirect(303, '/');
	}
};
