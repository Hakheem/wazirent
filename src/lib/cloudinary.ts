import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key:    process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
  secure:     true,
});

export default cloudinary;

export const FOLDERS = {
  agents:   "wazirent/agents",
  listings: "wazirent/listings",
} as const;

export type UploadFolder = keyof typeof FOLDERS;

