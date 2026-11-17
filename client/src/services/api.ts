import axios from 'axios';
import {
  Project,
  Service,
  RoomType,
  ServiceDetailResponse,
  RoomGalleryResponse,
  AggregatedPhotograph,
  Settings,
  EnquiryFormValues,
  EnquiryResponse,
  ApiResponse,
} from '../types';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Projects
export const fetchProjects = async (params?: {
  category?: string;
  propertyType?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<ApiResponse<Project[]>> => {
  const response = await apiClient.get<ApiResponse<Project[]>>('/projects', {
    params,
  });
  return response.data;
};

export const fetchFeaturedProjects = async (): Promise<Project[]> => {
  const response = await apiClient.get<ApiResponse<Project[]>>('/projects/featured');
  return response.data.data;
};

export const fetchProjectBySlug = async (slug: string): Promise<Project> => {
  const response = await apiClient.get<ApiResponse<Project>>(`/projects/${slug}`);
  return response.data.data;
};

// Services
export const fetchServices = async (): Promise<Service[]> => {
  const response = await apiClient.get<ApiResponse<Service[]>>('/services');
  return response.data.data;
};

export const fetchServiceBySlug = async (slug: string): Promise<Service> => {
  const response = await apiClient.get<ApiResponse<Service>>(`/services/${slug}`);
  return response.data.data;
};

export const fetchServiceProjects = async (
  slug: string
): Promise<ServiceDetailResponse> => {
  const response = await apiClient.get<ApiResponse<ServiceDetailResponse>>(
    `/services/${slug}/projects`
  );
  return response.data.data;
};

// Room Types & Gallery
export const fetchRoomTypes = async (): Promise<RoomType[]> => {
  const response = await apiClient.get<ApiResponse<RoomType[]>>('/room-types');
  return response.data.data;
};

export const fetchGalleryRooms = async (): Promise<RoomType[]> => {
  const response = await apiClient.get<ApiResponse<RoomType[]>>('/gallery/rooms');
  return response.data.data;
};

export const fetchGalleryByRoomSlug = async (
  slug: string,
  page: number = 1,
  limit: number = 18
): Promise<RoomGalleryResponse> => {
  const response = await apiClient.get<ApiResponse<RoomGalleryResponse>>(
    `/gallery/rooms/${slug}`,
    { params: { page, limit } }
  );
  return response.data.data;
};

export const fetchFeaturedGallery = async (): Promise<AggregatedPhotograph[]> => {
  const response = await apiClient.get<ApiResponse<AggregatedPhotograph[]>>(
    '/gallery/featured'
  );
  return response.data.data;
};

// Enquiries
export const submitEnquiry = async (
  data: EnquiryFormValues
): Promise<EnquiryResponse> => {
  const response = await apiClient.post<EnquiryResponse>('/enquiries', data);
  return response.data;
};

// Settings
export const fetchPublicSettings = async (): Promise<Settings> => {
  const response = await apiClient.get<ApiResponse<Settings>>('/settings/public');
  return response.data.data;
};

