import { randomUUID } from "node:crypto";
import { storageBucket, supabaseAdmin } from "./supabase";

/**
 * Course files live in a private Supabase Storage bucket. The database keeps
 * paths in the form `/objects/uploads/<uuid>`, which map to `uploads/<uuid>`
 * inside the bucket.
 */

export class ObjectNotFoundError extends Error {
  constructor() {
    super("Object not found");
    this.name = "ObjectNotFoundError";
    Object.setPrototypeOf(this, ObjectNotFoundError.prototype);
  }
}

export type StoredObjectInfo = { size: number; contentType: string | null };

function bucketKey(objectPath: string): string {
  const match = objectPath.match(/^\/objects\/(uploads\/[0-9a-f-]{36})$/i);
  if (!match) throw new ObjectNotFoundError();
  return match[1];
}

function isNotFound(error: { statusCode?: string | number; status?: number; message?: string } | null): boolean {
  if (!error) return false;
  const code = Number(error.statusCode ?? error.status);
  return code === 404 || code === 400 && /not.?found/i.test(error.message ?? "") || /not.?found/i.test(error.message ?? "");
}

export class ObjectStorageService {
  private bucket() {
    return supabaseAdmin().storage.from(storageBucket());
  }

  /** A one-time URL the app PUTs the file to (valid for 2 hours), and the path to save. */
  async createUpload(): Promise<{ uploadURL: string; objectPath: string }> {
    const objectPath = `/objects/uploads/${randomUUID()}`;
    const { data, error } = await this.bucket().createSignedUploadUrl(bucketKey(objectPath));
    if (error || !data) throw error ?? new Error("Supabase did not return an upload URL.");
    return { uploadURL: data.signedUrl, objectPath };
  }

  async getObjectInfo(objectPath: string): Promise<StoredObjectInfo> {
    const { data, error } = await this.bucket().info(bucketKey(objectPath));
    if (error || !data) {
      if (isNotFound(error)) throw new ObjectNotFoundError();
      throw error ?? new ObjectNotFoundError();
    }
    const raw = data as { size?: number; contentType?: string; metadata?: { size?: number; mimetype?: string } };
    return {
      size: Number(raw.size ?? raw.metadata?.size ?? 0),
      contentType: raw.contentType ?? raw.metadata?.mimetype ?? null,
    };
  }

  async deleteObject(objectPath: string): Promise<void> {
    const { data, error } = await this.bucket().remove([bucketKey(objectPath)]);
    if (error) throw error;
    if (!data?.length) throw new ObjectNotFoundError();
  }

  /** A short-lived link to read the file straight from Supabase. */
  async createDownloadURL(objectPath: string, ttlSec = 3600): Promise<string> {
    const key = bucketKey(objectPath);
    const { data, error } = await this.bucket().createSignedUrl(key, ttlSec);
    if (error || !data) {
      if (isNotFound(error)) throw new ObjectNotFoundError();
      throw error ?? new ObjectNotFoundError();
    }
    return data.signedUrl;
  }
}
