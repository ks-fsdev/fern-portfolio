import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Ask Cloudinary for a resized, compressed version of an uploaded image or
 * video instead of the full-size original. Other URLs are returned unchanged.
 */
export function optimizeCloudinaryUrl(url: string, width = 960) {
  if (!url?.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  const isVideo = url.includes("/video/upload/");
  const transform = isVideo
    ? `q_auto,w_${width},c_limit`
    : `f_auto,q_auto,w_${width},c_limit`;
  return url.replace("/upload/", `/upload/${transform}/`);
}
