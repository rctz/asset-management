import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';

export interface ThumbnailOptions {
  width?: number;
  height?: number;
  quality?: number;
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
  suffix?: string;
}

const DEFAULT_THUMBNAIL_OPTIONS: Required<ThumbnailOptions> = {
  width: 300,
  height: 300,
  quality: 80,
  fit: 'cover',
  suffix: '-thumb',
};

/**
 * Generate a thumbnail from an image file
 * @param inputPath - Path to the input image
 * @param outputPath - Path where the thumbnail should be saved (or directory)
 * @param options - Thumbnail generation options
 * @returns Path to the generated thumbnail
 */
export async function generateThumbnail(
  inputPath: string,
  outputPath: string,
  options: ThumbnailOptions = {}
): Promise<string> {
  const opts = { ...DEFAULT_THUMBNAIL_OPTIONS, ...options };

  try {
    // If outputPath is a directory, generate filename from input
    let finalOutputPath = outputPath;
    const stats = await fs.stat(outputPath).catch(() => null);

    if (stats && stats.isDirectory()) {
      const filename = path.basename(inputPath);
      const nameWithoutExt = path.parse(filename).name;
      const ext = path.parse(filename).ext;
      finalOutputPath = path.join(outputPath, `${nameWithoutExt}${opts.suffix}${ext}`);
    }

    // Generate thumbnail using Sharp
    await sharp(inputPath)
      .resize(opts.width, opts.height, {
        fit: opts.fit,
        withoutEnlargement: true, // Don't upscale smaller images
      })
      .jpeg({ quality: opts.quality })
      .toFile(finalOutputPath);

    return finalOutputPath;
  } catch (error) {
    throw new Error(`Failed to generate thumbnail: ${error}`);
  }
}

/**
 * Generate multiple thumbnails of different sizes
 * @param inputPath - Path to the input image
 * @param outputDir - Directory where thumbnails should be saved
 * @param sizes - Array of size configurations
 * @returns Array of generated thumbnail paths
 */
export async function generateMultipleThumbnails(
  inputPath: string,
  outputDir: string,
  sizes: Array<{ width: number; height: number; suffix?: string }>
): Promise<string[]> {
  const thumbnailPromises = sizes.map(size =>
    generateThumbnail(inputPath, outputDir, {
      width: size.width,
      height: size.height,
      suffix: size.suffix || `-${size.width}x${size.height}`,
    })
  );

  return Promise.all(thumbnailPromises);
}

/**
 * Generate a thumbnail from a Buffer
 * @param inputBuffer - Buffer containing image data
 * @param options - Thumbnail generation options
 * @returns Buffer containing thumbnail data
 */
export async function generateThumbnailBuffer(
  inputBuffer: Buffer,
  options: ThumbnailOptions = {}
): Promise<Buffer> {
  const opts = { ...DEFAULT_THUMBNAIL_OPTIONS, ...options };

  try {
    return await sharp(inputBuffer)
      .resize(opts.width, opts.height, {
        fit: opts.fit,
        withoutEnlargement: true,
      })
      .jpeg({ quality: opts.quality })
      .toBuffer();
  } catch (error) {
    throw new Error(`Failed to generate thumbnail buffer: ${error}`);
  }
}

/**
 * Get image metadata (dimensions, size, format)
 * @param imagePath - Path to the image file
 * @returns Image metadata
 */
export async function getImageMetadata(imagePath: string): Promise<{
  width: number;
  height: number;
  format: string;
  size: number;
}> {
  try {
    const metadata = await sharp(imagePath).metadata();
    const stats = await fs.stat(imagePath);

    return {
      width: metadata.width || 0,
      height: metadata.height || 0,
      format: metadata.format || 'unknown',
      size: stats.size,
    };
  } catch (error) {
    throw new Error(`Failed to get image metadata: ${error}`);
  }
}

/**
 * Optimize an image (reduce file size while maintaining quality)
 * @param inputPath - Path to the input image
 * @param outputPath - Path where the optimized image should be saved
 * @param quality - JPEG quality (1-100, default: 85)
 * @returns Path to the optimized image
 */
export async function optimizeImage(
  inputPath: string,
  outputPath: string,
  quality: number = 85
): Promise<string> {
  try {
    await sharp(inputPath)
      .jpeg({ quality, progressive: true })
      .toFile(outputPath);

    return outputPath;
  } catch (error) {
    throw new Error(`Failed to optimize image: ${error}`);
  }
}

/**
 * Convert image to different format
 * @param inputPath - Path to the input image
 * @param outputPath - Path where the converted image should be saved
 * @param format - Target format ('jpeg', 'png', 'webp')
 * @returns Path to the converted image
 */
export async function convertImageFormat(
  inputPath: string,
  outputPath: string,
  format: 'jpeg' | 'png' | 'webp'
): Promise<string> {
  try {
    let pipeline = sharp(inputPath);

    switch (format) {
      case 'jpeg':
        pipeline = pipeline.jpeg({ quality: 85 });
        break;
      case 'png':
        pipeline = pipeline.png({ compressionLevel: 9 });
        break;
      case 'webp':
        pipeline = pipeline.webp({ quality: 85 });
        break;
    }

    await pipeline.toFile(outputPath);

    return outputPath;
  } catch (error) {
    throw new Error(`Failed to convert image format: ${error}`);
  }
}

/**
 * Check if Sharp is properly installed and working
 * @returns True if Sharp is operational
 */
export async function checkSharpInstallation(): Promise<boolean> {
  try {
    const metadata = await sharp({ create: { width: 10, height: 10, channels: 3, background: { r: 0, g: 0, b: 0 } } }).metadata();
    return metadata.width === 10;
  } catch {
    return false;
  }
}

/**
 * Clean up thumbnail directory (remove files older than specified days)
 * @param thumbnailDir - Path to thumbnail directory
 * @param olderThanDays - Remove files older than this many days
 * @returns Number of files deleted
 */
export async function cleanupOldThumbnails(
  thumbnailDir: string,
  olderThanDays: number = 30
): Promise<number> {
  try {
    const files = await fs.readdir(thumbnailDir);
    const now = Date.now();
    const maxAge = olderThanDays * 24 * 60 * 60 * 1000;
    let deletedCount = 0;

    for (const file of files) {
      const filepath = path.join(thumbnailDir, file);
      const stats = await fs.stat(filepath);
      const age = now - stats.mtime.getTime();

      if (age > maxAge) {
        await fs.unlink(filepath);
        deletedCount++;
      }
    }

    return deletedCount;
  } catch (error) {
    console.error('Failed to cleanup old thumbnails:', error);
    return 0;
  }
}
