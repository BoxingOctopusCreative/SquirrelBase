import { eq } from 'drizzle-orm';
import { db } from '#lib/server/db/index.ts';
import { pageImage } from '#lib/server/db/schema.ts';
import { newId } from '#lib/server/slug.ts';
import { deleteObject, putObject, sniffImage } from '#lib/server/storage/s3.ts';

export async function storePageImage(pageId: string, bytes: Uint8Array) {
	const contentType = sniffImage(bytes);
	if (!contentType) return null;
	const id = newId();
	const objectKey = newId();
	await putObject(objectKey, bytes, contentType);
	await db.insert(pageImage).values({
		id,
		pageId,
		objectKey,
		contentType,
		byteSize: bytes.byteLength
	});
	return { id, contentType };
}

export async function deletePageImages(pageId: string) {
	const rows = await db.select().from(pageImage).where(eq(pageImage.pageId, pageId));
	for (const row of rows) await deleteObject(row.objectKey);
	await db.delete(pageImage).where(eq(pageImage.pageId, pageId));
}
