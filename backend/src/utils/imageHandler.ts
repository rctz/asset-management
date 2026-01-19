import { promises as fs } from 'fs';
import path from 'path';

export interface ParsedBase64Image {
  mimeType: string;
  extension: string;
  buffer: Buffer;
}

/**
 * Parse a Base64 string and extract image data
 * @param base64String - Base64 encoded image string (with or without data URI prefix)
 * @returns Parsed image data with mime type, extension, and buffer
 */
export function parseBase64Image(base64String: string): ParsedBase64Image {
  // Remove data URI prefix if present (e.g., "data:image/jpeg;base64,")
  let base64Data = base64String;
  let mimeType = 'image/jpeg'; // Default
  let extension = 'jpg';

  if (base64String.startsWith('data:')) {
    const matches = base64String.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (matches && matches.length === 3) {
      mimeType = matches[1];
      base64Data = matches[2];

      // Map MIME type to file extension
      const mimeToExt: Record<string, string> = {
        'image/jpeg': 'jpg',
        'image/jpg': 'jpg',
        'image/png': 'png',
        'image/gif': 'gif',
        'image/webp': 'webp',
        'image/bmp': 'bmp',
      };

      extension = mimeToExt[mimeType] || 'jpg';
    }
  }

  // Convert base64 to buffer
  const buffer = Buffer.from(base64Data, 'base64');

  return {
    mimeType,
    extension,
    buffer,
  };
}

/**
 * Save a Base64 image to disk
 * @param base64String - Base64 encoded image string
 * @param filename - Desired filename (without extension)
 * @param uploadDir - Directory to save the image
 * @returns Object containing the file paths (original and thumbnail will be saved separately)
 */
export async function saveBase64Image(
  base64String: string,
  filename: string,
  uploadDir: string
): Promise<{
  originalPath: string;
  filename: string;
  mimeType: string;
  size: number;
}> {
  try {
    // Ensure upload directory exists
    await fs.mkdir(uploadDir, { recursive: true });

    // Parse the base64 string
    const { mimeType, extension, buffer } = parseBase64Image(base64String);

    // Generate unique filename
    const timestamp = Date.now();
    const randomStr = Math.random().toString(36).substring(2, 8);
    const finalFilename = `${filename}-${timestamp}-${randomStr}.${extension}`;
    const filepath = path.join(uploadDir, finalFilename);

    // Write the file to disk
    await fs.writeFile(filepath, buffer);

    return {
      originalPath: filepath,
      filename: finalFilename,
      mimeType,
      size: buffer.length,
    };
  } catch (error) {
    throw new Error(`Failed to save base64 image: ${error}`);
  }
}

/**
 * Delete an image file from disk
 * @param filepath - Full path to the image file
 */
export async function deleteImage(filepath: string): Promise<void> {
  try {
    await fs.unlink(filepath);
  } catch (error) {
    console.warn(`Failed to delete image at ${filepath}:`, error);
    // Don't throw error - allow operation to continue even if delete fails
  }
}

/**
 * Delete multiple image files
 * @param filepaths - Array of file paths to delete
 */
export async function deleteImages(filepaths: string[]): Promise<void> {
  await Promise.all(
    filepaths.map(filepath => deleteImage(filepath))
  );
}

/**
 * Validate if a string is a valid base64 image
 * @param base64String - String to validate
 * @returns True if valid base64 image, false otherwise
 */
export function isValidBase64Image(base64String: string): boolean {
  if (!base64String || typeof base64String !== 'string') {
    return false;
  }

  try {
    const { buffer } = parseBase64Image(base64String);

    // Check if buffer is not empty
    if (buffer.length === 0) {
      return false;
    }

    // Simple check for valid image data (should start with common image signatures)
    const firstBytes = buffer.slice(0, 4).toString('hex');
    const validSignatures = [
      'ffd8ffe0', // JPEG
      'ffd8ffe1', // JPEG
      'ffd8ffe2', // JPEG
      '89504e47', // PNG
      '47494638', // GIF
      '52494646', // WEBP
    ];

    return validSignatures.some(sig => firstBytes.toLowerCase().startsWith(sig));
  } catch {
    return false;
  }
}

/**
 * Get file size in human-readable format
 * @param bytes - File size in bytes
 * @returns Formatted string (e.g., "1.5 MB")
 */
export function formatFileSize(bytes: number): string {
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  if (bytes === 0) return '0 Bytes';

  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}
