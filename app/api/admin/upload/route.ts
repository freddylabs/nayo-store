import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { isAdminRequest } from "@/app/lib/admin-auth";

// Vercel refuses request bodies above 4.5 MB.
const MAX_BYTES = 4 * 1024 * 1024;

/** Reads the real image type from the file's first bytes, not its name. */
function imageType(bytes: Buffer): { ext: string; mime: string } | null {
  if (bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  if (bytes.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) {
    return { ext: "png", mime: "image/png" };
  }
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") {
    return { ext: "webp", mime: "image/webp" };
  }
  if (bytes.toString("latin1", 0, 4) === "GIF8") return { ext: "gif", mime: "image/gif" };
  return null;
}

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

export async function POST(request: Request) {
  if (!(await isAdminRequest())) return fail("Please sign in.", 401);

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || !file.size) return fail("Please choose a photo.", 400);
  if (file.size > MAX_BYTES) return fail("That photo is too big. Please use one under 4 MB.", 413);

  const bytes = Buffer.from(await file.arrayBuffer());
  const type = imageType(bytes);
  if (!type) return fail("Please use a JPG, PNG, WebP or GIF photo.", 400);
  const name = `item-${randomUUID()}.${type.ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {
    try {
      const blob = await put(`products/${name}`, bytes, {
        access: "public",
        contentType: type.mime,
      });
      return NextResponse.json({ url: blob.url });
    } catch (error) {
      console.error("[upload] Vercel Blob failed", error);
      return fail("Could not save that photo. Please try again.", 502);
    }
  }

  // Vercel's disk is read-only, so saving locally only works during development.
  if (process.env.NODE_ENV === "production") {
    return fail("Photo storage is not set up yet. Connect a Vercel Blob store to this project.", 503);
  }
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), bytes);
  return NextResponse.json({ url: `/uploads/${name}` });
}
