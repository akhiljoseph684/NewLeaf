import { MetadataRoute } from 'next';
import { getServerSettings } from '@/lib/serverSettings';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getServerSettings();
  const domain = settings?.domain || process.env.NEXT_PUBLIC_SITE_URL || 'https://newleaf-interior.in';
  const baseUrl = domain.replace(/\/$/, '');

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
