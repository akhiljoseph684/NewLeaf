import { MetadataRoute } from 'next';
import { BUSINESS_INFO } from '@/lib/constants';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = BUSINESS_INFO.domain.replace(/\/$/, '');

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}

