import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { user, userSecurity } from '#lib/server/db/schema.ts';

const pauseMs = 15 * 60 * 1000;
const failureLimit = 5;

export async function passwordPaused(userId: string, now = new Date()): Promise<boolean> {
	const rows = await db
		.select()
		.from(userSecurity)
		.where(eq(userSecurity.userId, userId))
		.limit(1);
	const until = rows[0]?.passwordLockedUntil;
	return until != null && until.getTime() > now.getTime();
}

export async function recordPasswordFailure(userId: string, now = new Date()): Promise<void> {
	const rows = await db
		.select()
		.from(userSecurity)
		.where(eq(userSecurity.userId, userId))
		.limit(1);
	const current = rows[0];
	const count = (current?.passwordFailedCount ?? 0) + 1;
	const locked = count >= failureLimit;
	const next = {
		passwordFailedCount: locked ? 0 : count,
		passwordLockedUntil: locked ? new Date(now.getTime() + pauseMs) : null
	};
	if (!current) {
		await db.insert(userSecurity).values({ userId, ...next });
		return;
	}
	await db.update(userSecurity).set(next).where(eq(userSecurity.userId, userId));
}

export async function clearPasswordFailures(userId: string): Promise<void> {
	await db
		.update(userSecurity)
		.set({ passwordFailedCount: 0, passwordLockedUntil: null })
		.where(eq(userSecurity.userId, userId));
}

export async function findUserByEmail(email: string) {
	const rows = await db.select().from(user).where(eq(user.email, email.toLowerCase())).limit(1);
	return rows[0] ?? null;
}

export async function findUserByUsername(name: string) {
	const rows = await db.select().from(user).where(eq(user.username, name.toLowerCase())).limit(1);
	return rows[0] ?? null;
}
