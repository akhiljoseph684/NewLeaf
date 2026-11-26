import { MetadataRoute } from 'next';
import { fetchProjects, fetchServices, fetchRoomTypes } from '@/services/api';
import { getServerSettings } from '@/lib/serverSettings';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const settings = await getServerSettings();
  const domain = settings?.domain || process.env.NEXT_PUBLIC_SITE_URL || 'https://newleaf-interior.in';
  const baseUrl = domain.replace(/\/$/, '');

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/gallery`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  let projectRoutes: MetadataRoute.Sitemap = [];
  let serviceRoutes: MetadataRoute.Sitemap = [];
  let galleryRoutes: MetadataRoute.Sitemap = [];

  try {
    const [projectsRes, services, roomTypes] = await Promise.all([
      fetchProjects({ limit: 50 }).catch(() => ({ data: [] })),
      fetchServices().catch(() => []),
      fetchRoomTypes().catch(() => []),
    ]);

    projectRoutes = (projectsRes.data || []).map((p) => ({
      url: `${baseUrl}/projects/${p.slug}`,
      lastModified: new Date(p.updatedAt || new Date()),
      changeFrequency: 'monthly',
      priority: 0.85,
    }));

    serviceRoutes = services.map((s) => ({
      url: `${baseUrl}/services/${s.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    }));

    galleryRoutes = roomTypes.map((rt) => ({
      url: `${baseUrl}/gallery/${rt.slug}`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.75,
    }));
  } catch (e) {
    console.error('Error generating dynamic sitemap:', e);
  }

  return [...staticRoutes, ...serviceRoutes, ...projectRoutes, ...galleryRoutes];
}

