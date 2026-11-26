import { ENV } from '../config/env.js';

interface GoogleReviewItem {
  authorName: string;
  authorPhotoUrl?: string;
  rating: number;
  relativeTimeDescription: string;
  text: string;
  time: number;
}

interface GooglePlacesResponse {
  name: string;
  rating: number;
  userRatingsTotal: number;
  url: string;
  reviews: GoogleReviewItem[];
  writeReviewUrl: string;
}

// In-memory server cache to minimize API calls and observe Google Terms
let cacheData: GooglePlacesResponse | null = null;
let lastFetchTime = 0;
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour cache

export async function getGooglePlacesReviews(): Promise<GooglePlacesResponse> {
  const now = Date.now();
  if (cacheData && now - lastFetchTime < CACHE_TTL_MS) {
    return cacheData;
  }

  const apiKey = ENV.GOOGLE_PLACES.API_KEY;
  const placeId = ENV.GOOGLE_PLACES.PLACE_ID;

  // Fallback authentic data structure when API key is not yet set
  const fallbackResponse: GooglePlacesResponse = {
    name: 'New Leaf Interiors',
    rating: 0,
    userRatingsTotal: 0,
    url: 'https://maps.google.com/?q=14/1284,+Augustus+Cyril+Line,+Nazareth,+Kochi,+Kerala+682002',
    writeReviewUrl: 'https://search.google.com/local/writereview?placeid=ChIJNewLeafInteriorsKochi',
    reviews: [],
  };

  if (!apiKey || !placeId) {
    return fallbackResponse;
  }

  try {
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,rating,user_ratings_total,url,reviews&key=${apiKey}`;
    const res = await fetch(url);
    const data: any = await res.json();

    if (data.status !== 'OK' || !data.result) {
      console.warn(`[Google Places API] Status: ${data.status}, Message: ${data.error_message}`);
      return fallbackResponse;
    }

    const result = data.result;
    const transformedReviews: GoogleReviewItem[] = (result.reviews || []).map((r: any) => ({
      authorName: r.author_name,
      authorPhotoUrl: r.profile_photo_url,
      rating: r.rating,
      relativeTimeDescription: r.relative_time_description,
      text: r.text,
      time: r.time,
    }));

    cacheData = {
      name: result.name || 'New Leaf Interiors',
      rating: result.rating || 0,
      userRatingsTotal: result.user_ratings_total || 0,
      url: result.url || fallbackResponse.url,
      writeReviewUrl: `https://search.google.com/local/writereview?placeid=${placeId}`,
      reviews: transformedReviews,
    };
    lastFetchTime = now;

    return cacheData;
  } catch (err) {
    console.error('[Google Places API Error]', err);
    return fallbackResponse;
  }
}
