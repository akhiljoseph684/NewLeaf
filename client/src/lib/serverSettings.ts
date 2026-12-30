import { Settings } from '@/types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export async function getServerSettings(): Promise<Settings | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);

  try {
    const res = await fetch(`${API_BASE_URL}/settings/public`, {
      next: { revalidate: 60 },
      signal: controller.signal,
    });
    if (!res.ok) {
      return null;
    }
    const data = await res.json();
    return data?.data || null;
  } catch (err) {
    console.error('Failed to fetch server settings for metadata:', err);
    return null;
  } finally {
    clearTimeout(timer);
  }
}
