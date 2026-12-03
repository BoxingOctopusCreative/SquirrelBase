import { and, desc, eq, sql } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { page, revision } from '#lib/server/db/schema.ts';
import { newId, slugify } from '#lib/server/slug.ts';
import { readableWhere } from '#lib/server/access/can-read.ts';
import { space } from '#lib/server/db/schema.ts';

const maxTitle = 200;
const maxBody = 200_000;

export class PageSaveError extends Error {
	constructor(message: string) {
		super(message);
	}
}

export async function createPage(input: {
	spaceId: string;
	title: string;
	body: string;
	authorUsername: string;
}) {
	const title = input.title.trim();
	if (title.length < 1 || title.length > maxTitle) throw new PageSaveError('Title must be 1 to 200 characters.');
	if (input.body.length > maxBody) throw new PageSaveError('The page is too long.');
	const id = newId();
	const slug = slugify(title);
	try {
		await db.transaction(async (tx) => {
			await tx.insert(page).values({
				id,
				spaceId: input.spaceId,
				title,
				slug,
				body: input.body,
				version: 1
			});
			await tx.insert(revision).values({
				id: newId(),
				pageId: id,
				body: input.body,
				authorUsername: input.authorUsername,
				version: 1
			});
		});
	} catch {
		throw new PageSaveError('A page with that title already exists in this space.');
	}
	return { id, slug };
}

export async function savePage(input: {
	pageId: string;
	title: string;
	body: string;
	expectedVersion: number;
	authorUsername: string;
}) {
	const title = input.title.trim();
	if (title.length < 1 || title.length > maxTitle) throw new PageSaveError('Title must be 1 to 200 characters.');
	if (input.body.length > maxBody) throw new PageSaveError('The page is too long.');
	const nextVersion = input.expectedVersion + 1;
	const updated = await db
		.update(page)
		.set({ title, slug: slugify(title), body: input.body, version: nextVersion, updatedAt: new Date() })
		.where(and(eq(page.id, input.pageId), eq(page.version, input.expectedVersion)))
		.returning();
	if (updated.length === 0) {
		const current = await db.select().from(page).where(eq(page.id, input.pageId)).limit(1);
		return { conflict: true as const, page: current[0] ?? null };
	}
	await db.insert(revision).values({
		id: newId(),
		pageId: input.pageId,
		body: input.body,
		authorUsername: input.authorUsername,
		version: nextVersion
	});
	return { conflict: false as const, page: updated[0] };
}

export async function restoreRevision(pageId: string, version: number, authorUsername: string) {
	const rows = await db
		.select()
		.from(revision)
		.where(and(eq(revision.pageId, pageId), eq(revision.version, version)))
		.limit(1);
	const older = rows[0];
	if (!older) return null;
	const current = await db.select().from(page).where(eq(page.id, pageId)).limit(1);
	if (!current[0]) return null;
	return savePage({
		pageId,
		title: current[0].title,
		body: older.body,
		expectedVersion: current[0].version,
		authorUsername
	});
}

export async function searchPages(query: string, userId: string | null) {
	const term = query.trim();
	if (!term) return [];
	return db
		.select({
			title: page.title,
			slug: page.slug,
			spaceSlug: space.slug,
			snippet: sql<string>`ts_headline('simple', ${page.body}, plainto_tsquery('simple', ${term}))`
		})
		.from(page)
		.innerJoin(space, eq(space.id, page.spaceId))
		.where(and(sql`${page.searchVector} @@ plainto_tsquery('simple', ${term})`, readableWhere(userId)))
		.orderBy(desc(page.updatedAt))
		.limit(20);
}
