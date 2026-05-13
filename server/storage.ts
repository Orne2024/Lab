import * as Minio from "minio";
import { ENV } from "./_core/env";
import crypto from "node:crypto";

let minioClient: Minio.Client | null = null;

export function getMinioClient() {
  if (!minioClient) {
    minioClient = new Minio.Client({
      endPoint: ENV.minio.endpoint,
      port: ENV.minio.port,
      useSSL: ENV.minio.useSSL,
      accessKey: ENV.minio.accessKey,
      secretKey: ENV.minio.secretKey,
    });
  }
  return minioClient;
}

/**
 * Initialize storage: check if bucket exists, create it if not.
 * This should be called at server startup.
 */
export async function initStorage() {
  const client = getMinioClient();
  const bucket = ENV.minio.bucket;

  try {
    const exists = await client.bucketExists(bucket);
    if (!exists) {
      console.log(`[Storage] Bucket "${bucket}" does not exist. Creating it...`);
      await client.makeBucket(bucket);
      
      // Optional: Set bucket policy to public read for development
      const policy = {
        Version: "2012-10-17",
        Statement: [
          {
            Effect: "Allow",
            Principal: { AWS: ["*"] },
            Action: ["s3:GetObject"],
            Resource: [`arn:aws:s3:::${bucket}/*`],
          },
        ],
      };
      await client.setBucketPolicy(bucket, JSON.stringify(policy));
      console.log(`[Storage] Bucket "${bucket}" created and policy set to public read.`);
    } else {
      console.log(`[Storage] Bucket "${bucket}" is ready.`);
    }
  } catch (error) {
    console.error("[Storage] Failed to initialize MinIO bucket:", error);
    // Don't throw, let the app start but log the error
  }
}

function normalizeKey(relKey: string): string {
  return relKey.replace(/^\/+/, "");
}

function appendHashSuffix(relKey: string): string {
  const hash = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const lastDot = relKey.lastIndexOf(".");
  if (lastDot === -1) return `${relKey}_${hash}`;
  return `${relKey.slice(0, lastDot)}_${hash}${relKey.slice(lastDot)}`;
}

/**
 * Put a file into MinIO storage
 */
export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType = "application/octet-stream",
): Promise<{ key: string; url: string }> {
  const client = getMinioClient();
  const bucket = ENV.minio.bucket;
  const key = appendHashSuffix(normalizeKey(relKey));

  const buffer = typeof data === "string" ? Buffer.from(data) : Buffer.from(data);

  await client.putObject(bucket, key, buffer, buffer.length, {
    "Content-Type": contentType,
  });

  return { 
    key, 
    url: `/manus-storage/${key}` 
  };
}

/**
 * Get a file path/url
 */
export async function storageGet(relKey: string): Promise<{ key: string; url: string }> {
  const key = normalizeKey(relKey);
  return { key, url: `/manus-storage/${key}` };
}

/**
 * Get a temporary signed URL for private access
 */
export async function storageGetSignedUrl(relKey: string): Promise<string> {
  const client = getMinioClient();
  const bucket = ENV.minio.bucket;
  const key = normalizeKey(relKey);

  // Valid for 1 hour
  return await client.presignedGetObject(bucket, key, 3600);
}
