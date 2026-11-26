'use client';

import React, { useState, useRef } from 'react';
import { api } from '@/lib/api';
import { UploadCloud, X, Loader2, Image as ImageIcon, AlertCircle } from 'lucide-react';
import axios from 'axios';

interface CloudinaryImageUploadProps {
  value?: string;
  onChange: (url: string, publicId?: string) => void;
  folder?: string;
  label?: string;
  aspectHint?: string;
  maxSizeMB?: number;
}

export const CloudinaryImageUpload: React.FC<CloudinaryImageUploadProps> = ({
  value,
  onChange,
  folder = 'newleaf',
  label = 'Upload Image',
  aspectHint,
  maxSizeMB = 10,
}) => {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    // Validate mime type
    if (!file.type.startsWith('image/')) {
      setError('Selected file is not an image. Please choose a JPEG, PNG, or WebP image.');
      return;
    }

    // Validate size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`Image size exceeds the maximum allowed limit of ${maxSizeMB}MB.`);
      return;
    }

    try {
      setUploading(true);
      setProgress(5);

      // 1. Request signed parameters from backend
      const sigRes = await api.post('/admin/media/upload-signature', {
        folder,
        resourceType: 'image',
      });

      if (!sigRes.data?.success || !sigRes.data?.data) {
        throw new Error(sigRes.data?.message || 'Failed to acquire upload signature from server.');
      }
      
      const { signature, timestamp, apiKey, cloudName } = sigRes.data.data;
      setProgress(20);

      // 2. Direct signed upload to Cloudinary
      const formData = new FormData();
      formData.append('file', file);
      formData.append('api_key', apiKey);
      formData.append('timestamp', timestamp.toString());
      formData.append('signature', signature);
      formData.append('folder', folder);

      const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;

      const uploadRes = await axios.post(cloudinaryUrl, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percent = Math.round(20 + (progressEvent.loaded / progressEvent.total) * 75);
            setProgress(percent);
          }
        },
      });

      const secureUrl = uploadRes.data?.secure_url || uploadRes.data?.url;
      const publicId = uploadRes.data?.public_id;

      if (!secureUrl) {
        throw new Error('Cloudinary response did not return a valid URL.');
      }

      setProgress(100);
      onChangeRef.current(secureUrl, publicId);
    } catch (err: any) {
      console.error('Image upload failed', err);
      setError(
        err.response?.data?.error?.message ||
        err.response?.data?.message ||
        err.message ||
        'Image upload failed. Please verify credentials or try again.'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('', '');
    setError(null);
  };

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <div className="flex items-center justify-between">
          <label className="block font-semibold text-[#4E4438] text-xs">{label}</label>
          {aspectHint && <span className="text-[10px] text-[#8A7B6A]">{aspectHint}</span>}
        </div>
      )}

      {error && (
        <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp,image/jpg"
        className="hidden"
      />

      {value ? (
        <div className="relative group rounded-xl overflow-hidden border border-[#D5C9B3] bg-[#FAF8F5] max-h-56">
          <img
            src={value}
            alt="Preview"
            className="w-full h-44 object-cover transition-transform group-hover:scale-102"
          />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="px-3 py-1.5 rounded-lg bg-white/90 text-[#1D3124] text-xs font-semibold hover:bg-white shadow"
            >
              Replace Image
            </button>
            <button
              type="button"
              onClick={handleRemove}
              disabled={uploading}
              className="p-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 shadow"
              title="Remove image"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={`border-2 border-dashed border-[#D5C9B3] hover:border-[#1D3124] rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all bg-[#FAF8F5]/50 hover:bg-[#FAF8F5] ${
            uploading ? 'pointer-events-none opacity-80' : ''
          }`}
        >
          {uploading ? (
            <div className="flex flex-col items-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-[#1D3124]" />
              <div className="w-32 bg-[#EAE3D2] rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-[#1D3124] h-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-[11px] text-[#4E4438] font-medium">
                Uploading to Cloudinary... {progress}%
              </span>
            </div>
          ) : (
            <div className="flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-full bg-[#1D3124]/10 text-[#1D3124] flex items-center justify-center mb-2">
                <UploadCloud className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-[#1D3124]">
                Click to browse and upload image
              </p>
              <p className="text-[10px] text-[#8A7B6A] mt-0.5">
                PNG, JPG, or WebP up to {maxSizeMB}MB
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
