import { v2 as cloudinary } from "cloudinary";
import streamifier from "streamifier";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || "dsmkxcczo",
  api_key: process.env.CLOUDINARY_API_KEY || "759426355929188",
  api_secret: process.env.CLOUDINARY_API_SECRET || "Or1Jzn2eOpg7uGNu0gTOXkT7zho",
});

/**
 * Upload buffer to Cloudinary with compression and high visual quality:
 * q_auto:good / q_auto:best balances size & razor-sharp clarity, f_auto delivers modern WebP/AVIF.
 */
export const uploadToCloudinary = (fileBuffer, folder = "chowdhury_consultants") => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        quality: "auto:good", // Auto-compression while preserving high quality
        fetch_format: "auto", // Automatically serves WebP / AVIF
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    streamifier.createReadStream(fileBuffer).pipe(uploadStream);
  });
};

/**
 * Upload a video buffer to Cloudinary with auto compression:
 * q_auto compresses while keeping the original resolution,
 * f_auto serves WebM to browsers that support it, MP4 otherwise.
 */
export const uploadVideoToCloudinary = (fileBuffer, folder = "chowdhury_consultants") => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "video",
        quality: "auto", // Auto-compression
        fetch_format: "auto", // WebM / MP4 depending on the browser
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    streamifier.createReadStream(fileBuffer).pipe(uploadStream);
  });
};

export default cloudinary;
