import { relations, sql } from 'drizzle-orm';
import {
	customType,
	index,
	boolean,
	integer,
	pgTable,
	primaryKey,
	text,
	timestamp,
	uniqueIndex
} from 'drizzle-orm/pg-core';
import { user } from './auth.schema';

export * from './auth.schema';

const tsvector = customType<{ data: string }>({
	dataType() {
		return 'tsvector';
	}
});

export const userSecurity = pgTable('user_security', {
	userId: text('user_id')
		.primaryKey()
		.references(() => user.id, { onDelete: 'cascade' }),
	passwordFailedCount: integer('password_failed_count').notNull().default(0),
	passwordLockedUntil: timestamp('password_locked_until'),
	isAdmin: boolean('is_admin').notNull().default(false)
});

export const group = pgTable(
	'group',
	{
		id: text('id').primaryKey(),
		name: text('name').notNull(),
		creatorId: text('creator_id')
			.notNull()
			.references(() => user.id),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(table) => [uniqueIndex('group_name_lower').on(sql`lower(${table.name})`)]
);

export const groupMember = pgTable(
	'group_member',
	{
		groupId: text('group_id')
			.notNull()
			.references(() => group.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		createdAt: timestamp('created_at').defaultNow().notNull()
	},
	(table) => [primaryKey({ columns: [table.groupId, table.userId] })]
);

export const space = pgTable(
	'space',
	{
		id: text('id').primaryKey(),
		name: text('name').notNull(),
		slug: text('slug').notNull().unique(),
		visibility: text('visibility').notNull(),
		creatorId: text('creator_id')
			.notNull()
			.references(() => user.id),
		createdAt: timestamp('created_at').defaultNow().notNull(),
		updatedAt: timestamp('updated_at').defaultNow().notNull()
	},
	(table) => [uniqueIndex('space_name_lower').on(sql`lower(${table.name})`)]
);

export const spaceInvite = pgTable(
	'space_invite',
	{
		spaceId: text('space_id')
			.notNull()
			.references(() => space.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' })
	},
	(table) => [primaryKey({ columns: [table.spaceId, table.userId] })]
);

export const spaceGroup = pgTable(
	'space_group',
	{
		spaceId: text('space_id')
			.notNull()
			.references(() => space.id, { onDelete: 'cascade' }),
		groupId: text('group_id')
			.notNull()
			.references(() => group.id, { onDelete: 'cascade' })
	},
	(table) => [primaryKey({ columns: [table.spaceId, table.groupId] })]
);

export const page = pgTable(
	'page',
	{
		id: text('id').primaryKey(),
		spaceId: text('space_id')
			.notNull()
			.references(() => space.id, { onDelete: 'cascade' }),
		title: text('title').notNull(),
		slug: text('slug').notNull(),
		body: text('body').notNull().default(''),
		version: integer('version').notNull().default(1),
		updatedAt: timestamp('updated_at').defaultNow().notNull(),
		searchVector: tsvector('search_vector').generatedAlwaysAs(
			sql`to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(body, ''))`
		)
	},
	(table) => [
		uniqueIndex('page_title_lower').on(table.spaceId, sql`lower(${table.title})`),
		uniqueIndex('page_slug_space').on(table.spaceId, table.slug),
		index('page_search_idx').using('gin', table.searchVector)
	]
);

export const revision = pgTable('revision', {
	id: text('id').primaryKey(),
	pageId: text('page_id')
		.notNull()
		.references(() => page.id, { onDelete: 'cascade' }),
	body: text('body').notNull(),
	authorUsername: text('author_username').notNull(),
	version: integer('version').notNull(),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

export const pageImage = pgTable('page_image', {
	id: text('id').primaryKey(),
	pageId: text('page_id')
		.notNull()
		.references(() => page.id, { onDelete: 'cascade' }),
	objectKey: text('object_key').notNull(),
	contentType: text('content_type').notNull(),
	byteSize: integer('byte_size').notNull(),
	createdAt: timestamp('created_at').defaultNow().notNull()
});

export const groupRelations = relations(group, ({ many, one }) => ({
	creator: one(user, { fields: [group.creatorId], references: [user.id] }),
	members: many(groupMember)
}));

export const spaceRelations = relations(space, ({ many }) => ({
	pages: many(page),
	invites: many(spaceInvite),
	groups: many(spaceGroup)
}));
