import { db } from '#lib/server/db/index.ts';
import { page, space } from '#lib/server/db/schema.ts';
import { newId } from '#lib/server/slug.ts';

export async function seed(creatorId: string) {
	const spaceId = newId();
	const pageId = newId();
	await db.insert(space).values({
		id: spaceId,
		name: 'Welcome',
		slug: 'welcome',
		visibility: 'public',
		creatorId
	});
	await db.insert(page).values({
		id: pageId,
		spaceId,
		title: 'Home',
		slug: 'home',
		body: '# Welcome\n\nThis is a public page.',
		version: 1
	});
}
