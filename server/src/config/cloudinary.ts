import { v2 as cloudinary } from 'cloudinary';
import { ENV } from './env.js';

if (ENV.CLOUDINARY.CLOUD_NAME && ENV.CLOUDINARY.API_KEY && ENV.CLOUDINARY.API_SECRET) {
  cloudinary.config({
    cloud_name: ENV.CLOUDINARY.CLOUD_NAME,
    api_key: ENV.CLOUDINARY.API_KEY,
    api_secret: ENV.CLOUDINARY.API_SECRET,
    secure: true,
  });
}

/**
 * Returns a high-performance transformed Cloudinary URL or original CDN URL
 */
export const getOptimizedImageUrl = (
  url: string,
  options?: { width?: number; height?: number; quality?: string | number; format?: string }
): string => {
  if (!url) return '';
  // If it's a Cloudinary URL, apply auto-format and responsive width
  if (url.includes('cloudinary.com') && options) {
    const { width, height, quality = 'auto', format = 'auto' } = options;
    const transforms = [`f_${format}`, `q_${quality}`];
    if (width) transforms.push(`w_${width}`);
    if (height) transforms.push(`h_${height}`, 'c_fill');
    return url.replace('/upload/', `/upload/${transforms.join(',')}/`);
  }
  return url;
};

export { cloudinary };

