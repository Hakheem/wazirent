"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import cloudinary, { FOLDERS, type UploadFolder } from "@/lib/cloudinary";

const SIZE_LIMITS: Record<UploadFolder, number> = {
  agents:   5  * 1024 * 1024,
  listings: 10 * 1024 * 1024,
};

export type UploadResult =
  | { ok: true;  url: string; publicId: string }
  | { ok: false; error: string };

export async function uploadImageAction(
  formData: FormData,
  folder: UploadFolder
): Promise<UploadResult> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false, error: "Unauthorized." };

  const file = formData.get("file") as File | null;
  if (!file) return { ok: false, error: "No file provided." };

  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type))
    return { ok: false, error: "Only JPG, PNG or WebP images are accepted." };

  if (file.size > SIZE_LIMITS[folder]) {
    const mb = SIZE_LIMITS[folder] / 1024 / 1024;
    return { ok: false, error: `Max file size is ${mb}MB.` };
  }

  try {
    const buffer  = Buffer.from(await file.arrayBuffer());
    const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: FOLDERS[folder],
      ...(folder === "agents" && {
        transformation: [
          { width: 400, height: 400, crop: "fill", gravity: "face", quality: "auto" },
          { fetch_format: "auto" },
        ],
      }),
      ...(folder === "listings" && {
        transformation: [
          { width: 1200, crop: "limit", quality: "auto" },
          { fetch_format: "auto" },
        ],
      }),
    });

    return { ok: true, url: result.secure_url, publicId: result.public_id };
  } catch (err) {
    console.error("[uploadImageAction]", err);
    return { ok: false, error: "Upload failed. Please try again." };
  }
}

