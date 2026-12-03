import {
	DeleteObjectCommand,
	GetObjectCommand,
	PutObjectCommand,
	S3Client
} from '@aws-sdk/client-s3';
import {
	S3_ACCESS_KEY_ID,
	S3_BUCKET,
	S3_ENDPOINT,
	S3_REGION,
	S3_SECRET_ACCESS_KEY
} from '$app/env/private';
import { sniffImage } from '#lib/server/storage/image-type.ts';

export { sniffImage };

function client(): S3Client {
	return new S3Client({
		region: S3_REGION || 'us-east-1',
		endpoint: S3_ENDPOINT || undefined,
		forcePathStyle: Boolean(S3_ENDPOINT),
		credentials:
			S3_ACCESS_KEY_ID && S3_SECRET_ACCESS_KEY
				? { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY }
				: undefined
	});
}

export async function putObject(key: string, body: Uint8Array, contentType: string): Promise<void> {
	if (!S3_BUCKET) throw new Error('S3_BUCKET is not set');
	await client().send(
		new PutObjectCommand({
			Bucket: S3_BUCKET,
			Key: key,
			Body: body,
			ContentType: contentType
		})
	);
}

export async function getObject(key: string): Promise<Uint8Array | null> {
	if (!S3_BUCKET) return null;
	const result = await client().send(new GetObjectCommand({ Bucket: S3_BUCKET, Key: key }));
	if (!result.Body) return null;
	return result.Body.transformToByteArray();
}

export async function deleteObject(key: string): Promise<void> {
	if (!S3_BUCKET) return;
	await client().send(new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: key }));
}
