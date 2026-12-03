import { and, eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import {
	group,
	groupMember,
	page,
	space,
	spaceGroup,
	spaceInvite
} from '#lib/server/db/schema.ts';
import { newId, slugify } from '#lib/server/slug.ts';
import { deletePageImages } from '#lib/server/pages/images.ts';

const visibilities = new Set(['public', 'private', 'group']);

export class ManageError extends Error {}

export async function createSpace(input: { name: string; visibility: string; creatorId: string }) {
	const name = input.name.trim();
	if (!name) throw new ManageError('A space needs a name.');
	if (!visibilities.has(input.visibility)) throw new ManageError('Choose public, private, or group.');
	const id = newId();
	await db.transaction(async (tx) => {
		await tx.insert(space).values({
			id,
			name,
			slug: slugify(name),
			visibility: input.visibility,
			creatorId: input.creatorId
		});
		if (input.visibility === 'private') {
			await tx.insert(spaceInvite).values({ spaceId: id, userId: input.creatorId });
		}
	});
	return { id, slug: slugify(name) };
}

export async function createGroup(input: { name: string; creatorId: string }) {
	const name = input.name.trim();
	if (!name) throw new ManageError('A group needs a name.');
	const id = newId();
	await db.transaction(async (tx) => {
		await tx.insert(group).values({ id, name, creatorId: input.creatorId });
		await tx.insert(groupMember).values({ groupId: id, userId: input.creatorId });
	});
	return { id };
}

export async function deleteSpace(spaceId: string) {
	const pages = await db.select({ id: page.id }).from(page).where(eq(page.spaceId, spaceId));
	for (const row of pages) await deletePageImages(row.id);
	await db.delete(space).where(eq(space.id, spaceId));
}

export async function setVisibility(spaceId: string, visibility: string, creatorId: string) {
	if (!visibilities.has(visibility)) throw new ManageError('Choose public, private, or group.');
	await db.update(space).set({ visibility, updatedAt: new Date() }).where(eq(space.id, spaceId));
	if (visibility === 'private') {
		await db
			.insert(spaceInvite)
			.values({ spaceId, userId: creatorId })
			.onConflictDoNothing();
	}
}

export async function inviteUser(spaceId: string, userId: string) {
	await db.insert(spaceInvite).values({ spaceId, userId }).onConflictDoNothing();
}

export async function uninviteUser(spaceId: string, userId: string) {
	await db
		.delete(spaceInvite)
		.where(and(eq(spaceInvite.spaceId, spaceId), eq(spaceInvite.userId, userId)));
}

export async function selectGroup(spaceId: string, groupId: string) {
	await db.insert(spaceGroup).values({ spaceId, groupId }).onConflictDoNothing();
}

export async function clearGroup(spaceId: string, groupId: string) {
	await db
		.delete(spaceGroup)
		.where(and(eq(spaceGroup.spaceId, spaceId), eq(spaceGroup.groupId, groupId)));
}

export async function addMember(groupId: string, userId: string) {
	await db.insert(groupMember).values({ groupId, userId }).onConflictDoNothing();
}

export async function removeMember(groupId: string, userId: string) {
	await db
		.delete(groupMember)
		.where(and(eq(groupMember.groupId, groupId), eq(groupMember.userId, userId)));
}

export async function deleteGroup(groupId: string) {
	await db.delete(group).where(eq(group.id, groupId));
}
