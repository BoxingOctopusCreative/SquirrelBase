import { and, eq, exists, or } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { groupMember, page, space, spaceGroup, spaceInvite } from '#lib/server/db/schema.ts';

export function readableWhere(userId: string | null) {
	const isPublic = eq(space.visibility, 'public');
	if (!userId) return isPublic;
	return or(
		isPublic,
		and(
			eq(space.visibility, 'private'),
			exists(
				db
					.select({ spaceId: spaceInvite.spaceId })
					.from(spaceInvite)
					.where(and(eq(spaceInvite.spaceId, space.id), eq(spaceInvite.userId, userId)))
			)
		),
		and(
			eq(space.visibility, 'group'),
			exists(
				db
					.select({ spaceId: spaceGroup.spaceId })
					.from(spaceGroup)
					.innerJoin(groupMember, eq(groupMember.groupId, spaceGroup.groupId))
					.where(and(eq(spaceGroup.spaceId, space.id), eq(groupMember.userId, userId)))
			)
		)
	);
}

export async function findReadableSpace(slug: string, userId: string | null) {
	const rows = await db
		.select()
		.from(space)
		.where(and(eq(space.slug, slug), readableWhere(userId)))
		.limit(1);
	return rows[0] ?? null;
}

export async function findReadablePage(spaceSlug: string, pageSlug: string, userId: string | null) {
	const rows = await db
		.select({ page, space })
		.from(page)
		.innerJoin(space, eq(space.id, page.spaceId))
		.where(and(eq(space.slug, spaceSlug), eq(page.slug, pageSlug), readableWhere(userId)))
		.limit(1);
	return rows[0] ?? null;
}

export async function listReadableSpaces(userId: string | null) {
	return db.select().from(space).where(readableWhere(userId)).orderBy(space.updatedAt);
}
