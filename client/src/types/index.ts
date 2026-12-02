export interface RoomImage {
  _id?: string;
  url: string;
  thumbnailUrl?: string;
  altText: string;
  caption?: string;
  displayOrder: number;
  isCover?: boolean;
}

export interface RoomType {
  _id: string;
  name: string;
  slug: string;
  description: string;
  coverImage: string;
  isActive: boolean;
  totalProjects?: number;
  totalImages?: number;
  previewImages?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectRoom {
  _id: string;
  project: string;
  roomType: RoomType | string;
  title: string;
  slug: string;
  description?: string;
  images: RoomImage[];
  displayOrder: number;
  isPublished: boolean;
}

export interface ProjectServiceRef {
  _id: string;
  name: string;
  slug: string;
}

export interface Project {
  _id: string;
  ownerName?: string;
  showOwnerName: boolean;
  displayTitle: string;
  slug: string;
  projectCategory?: string;
  projectServices?: Array<ProjectServiceRef | Service | string>;
  propertyType: string;
  location: string;
  description: string;
  startDate?: string;
  completionDate?: string;
  coverImage: string;
  isFeatured: boolean;
  status: 'draft' | 'published' | 'archived';
  rooms?: ProjectRoom[];
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  _id: string;
  name: string;
  slug: string;
  description: string;
  content: {
    overview?: string;
    features: string[];
    deliverables?: string[];
  };
  coverImage: string;
  matchingRoomTypeSlugs?: string[];
  isActive: boolean;
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
    keywords?: string[];
  };
}

export interface AggregatedPhotograph {
  id: string;
  url: string;
  altText: string;
  caption?: string;
  roomTitle: string;
  roomTypeSlug?: string;
  project: {
    slug: string;
    title: string;
    location: string;
    propertyType?: string;
  };
}

export interface ServiceDetailResponse {
  service: Service;
  projects: Array<{
    _id: string;
    slug: string;
    displayTitle: string;
    location: string;
    propertyType: string;
    coverImage: string;
  }>;
  photographs: AggregatedPhotograph[];
  totalPhotographs: number;
}

export interface RoomGalleryResponse {
  roomType: RoomType;
  images: AggregatedPhotograph[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  relatedCategories: Array<{
    name: string;
    slug: string;
    coverImage: string;
  }>;
}

export interface DaySchedule {
  isOpen: boolean;
  openingTime: string;
  closingTime: string;
}

export interface BusinessHours {
  monday?: DaySchedule;
  tuesday?: DaySchedule;
  wednesday?: DaySchedule;
  thursday?: DaySchedule;
  friday?: DaySchedule;
  saturday?: DaySchedule;
  sunday?: DaySchedule;
  weekdays?: string;
}

export interface SettingsAddress {
  line1?: string;
  area?: string;
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  fullAddress?: string;
  googleMapsUrl?: string;
  writeReviewUrl?: string;
}

export interface Settings {
  _id?: string;
  businessName: string;
  founderName: string;
  tagline?: string;
  description?: string;
  address: SettingsAddress;
  phoneNumber?: string;
  phone?: string;
  whatsappNumber?: string;
  whatsapp?: string;
  instagram?: string;
  domain?: string;
  businessHours: BusinessHours;
}

export interface EnquiryFormValues {
  name: string;
  phone: string;
  email?: string;
  interestedService?: string;
  projectLocation: string;
  message: string;
}

export interface EnquiryResponse {
  success: boolean;
  message: string;
  data?: {
    referenceNumber: string;
    name: string;
    createdAt: string;
  };
}

export interface ComparisonImageMedia {
  url: string;
  publicId?: string;
}

export interface Comparison {
  _id: string;
  title: string;
  description?: string;
  beforeImage: string | ComparisonImageMedia;
  afterImage: string | ComparisonImageMedia;
  isPublished?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type Transformation = Comparison;

export interface Reel {
  _id: string;
  title: string;
  caption?: string;
  videoUrl: string;
  thumbnailUrl?: string;
  isPublished: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface GoogleReviewItem {
  authorName: string;
  authorPhotoUrl?: string;
  rating: number;
  relativeTimeDescription: string;
  text: string;
  time: number;
}

export interface GooglePlacesData {
  name: string;
  rating: number;
  userRatingsTotal: number;
  url: string;
  reviews: GoogleReviewItem[];
  writeReviewUrl: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

