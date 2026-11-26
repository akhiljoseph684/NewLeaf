'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { CloudinaryImageUpload } from '@/components/media/CloudinaryImageUpload';
import { Plus, Trash2, Edit, Loader2, X, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface ImageMedia {
  url: string;
  publicId?: string;
}

interface Transformation {
  _id: string;
  title: string;
  description?: string;
  beforeImage: ImageMedia | string;
  afterImage: ImageMedia | string;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function ComparisonsPage() {
  const [transformations, setTransformations] = useState<Transformation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    beforeImage: { url: '', publicId: '' },
    afterImage: { url: '', publicId: '' },
    isPublished: true,
  });

  const getImageUrl = (img: ImageMedia | string | undefined): string => {
    if (!img) return '';
    if (typeof img === 'string') return img;
    return img.url || '';
  };

  const getImagePublicId = (img: ImageMedia | string | undefined): string => {
    if (!img || typeof img === 'string') return '';
    return img.publicId || '';
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/comparisons');
      if (res.data?.success) {
        setTransformations(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load transformations', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setFormError(null);
    setFormData({
      title: '',
      description: '',
      beforeImage: { url: '', publicId: '' },
      afterImage: { url: '', publicId: '' },
      isPublished: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (t: Transformation) => {
    setEditingId(t._id);
    setFormError(null);
    setFormData({
      title: t.title || '',
      description: t.description || '',
      beforeImage: {
        url: getImageUrl(t.beforeImage),
        publicId: getImagePublicId(t.beforeImage),
      },
      afterImage: {
        url: getImageUrl(t.afterImage),
        publicId: getImagePublicId(t.afterImage),
      },
      isPublished: t.isPublished !== false,
    });
    setIsModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/admin/comparisons/${deleteTarget.id}`);
      setTransformations((prev) => prev.filter((t) => t._id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete transformation');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleTogglePublish = async (t: Transformation) => {
    try {
      const updated = !t.isPublished;
      await api.put(`/admin/comparisons/${t._id}`, { isPublished: updated });
      setTransformations((prev) =>
        prev.map((item) => (item._id === t._id ? { ...item, isPublished: updated } : item))
      );
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update publication status');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.title.trim()) {
      setFormError('Transformation title is required');
      return;
    }

    if (!formData.beforeImage.url) {
      setFormError('Before image is required. Please upload an image.');
      return;
    }

    if (!formData.afterImage.url) {
      setFormError('After image is required. Please upload an image.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        beforeImage: formData.beforeImage,
        afterImage: formData.afterImage,
        isPublished: formData.isPublished,
      };

      if (editingId) {
        const res = await api.put(`/admin/comparisons/${editingId}`, payload);
        if (res.data?.success) {
          setIsModalOpen(false);
          fetchData();
        }
      } else {
        const res = await api.post('/admin/comparisons', payload);
        if (res.data?.success) {
          setIsModalOpen(false);
          fetchData();
        }
      }
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to save transformation');
    } finally {
      setSaving(false);
    }
  };

  const canSave = Boolean(
    formData.title.trim() && formData.beforeImage.url && formData.afterImage.url && !saving
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1D3124]">
            Before & After Transformations
          </h1>
          <p className="text-xs text-[#6B5E4F] mt-0.5">
            Manage interactive Before & After transformation records showcased on the homepage.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3124] text-white text-xs font-semibold hover:bg-[#284231] shadow transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Transformation</span>
        </button>
      </div>

      {/* Main Content List */}
      {loading ? (
        <div className="p-16 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#1D3124]" />
        </div>
      ) : transformations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAE3D2] p-12 text-center text-sm text-[#8A7B6A] space-y-3">
          <p className="font-medium text-[#4E4438]">No before & after transformations created yet.</p>
          <p className="text-xs text-[#8A7B6A]">
            Create your first transformation with Before and After photos to showcase renovation results on the homepage.
          </p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1D3124] text-white text-xs font-semibold hover:bg-[#284231] shadow transition-all mt-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Transformation</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {transformations.map((t, index) => {
            const beforeUrl = getImageUrl(t.beforeImage);
            const afterUrl = getImageUrl(t.afterImage);
            const dateStr = t.createdAt ? new Date(t.createdAt).toLocaleDateString() : '';

            return (
              <div
                key={t._id}
                className="bg-white rounded-2xl border border-[#EAE3D2] overflow-hidden p-5 shadow-xs space-y-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-serif font-bold text-base text-[#1D3124] line-clamp-1">
                          {t.title}
                        </h3>
                        {index === 0 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#1D3124] text-[#E7DEC8] shrink-0">
                            Latest
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#8A7B6A] mt-0.5">
                        Created: {dateStr || 'Recently'}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleTogglePublish(t)}
                        title={t.isPublished ? 'Published on website' : 'Draft / Hidden'}
                        className={`p-1.5 rounded-lg border text-xs transition-colors ${
                          t.isPublished
                            ? 'border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                            : 'border-amber-200 text-amber-700 bg-amber-50 hover:bg-amber-100'
                        }`}
                      >
                        {t.isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => openEditModal(t)}
                        title="Edit Transformation"
                        className="p-1.5 rounded-lg border border-[#D5C9B3] text-[#4E4438] hover:bg-[#FAF8F5] transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget({ id: t._id, title: t.title })}
                        title="Delete Transformation"
                        className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {t.description && (
                    <p className="text-xs text-[#6B5E4F] line-clamp-2 mb-3">
                      {t.description}
                    </p>
                  )}

                  {/* Side-by-side visual preview */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <div className="rounded-xl overflow-hidden border border-[#D5C9B3] relative aspect-4/3 bg-[#FAF8F5]">
                      {beforeUrl ? (
                        <img src={beforeUrl} alt="Before" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-[#8A7B6A]">
                          No Before Image
                        </div>
                      )}
                      <span className="absolute bottom-1.5 left-1.5 bg-black/75 text-white text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wider">
                        BEFORE
                      </span>
                    </div>

                    <div className="rounded-xl overflow-hidden border border-[#D5C9B3] relative aspect-4/3 bg-[#FAF8F5]">
                      {afterUrl ? (
                        <img src={afterUrl} alt="After" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[10px] text-[#8A7B6A]">
                          No After Image
                        </div>
                      )}
                      <span className="absolute bottom-1.5 left-1.5 bg-[#1D3124] text-[#E7DEC8] text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wider">
                        AFTER
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#EAE3D2] flex items-center justify-between text-[11px] text-[#8A7B6A]">
                  <span>Status: {t.isPublished ? 'Visible on Homepage' : 'Draft (Hidden)'}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#D5C9B3] my-8 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE3D2] shrink-0">
              <h3 className="font-serif font-bold text-lg text-[#1D3124]">
                {editingId ? 'Edit Transformation' : 'New Transformation'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-[#8A7B6A] hover:bg-[#FAF8F5] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 shrink-0">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-5 mt-4 overflow-y-auto pr-1 flex-1 text-xs">
              {/* 1. Transformation Title */}
              <div>
                <label className="block font-semibold text-[#4E4438] mb-1.5">
                  Transformation Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Modern Kitchen Transformation"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#D5C9B3] focus:outline-none focus:ring-2 focus:ring-[#1D3124] focus:border-transparent text-sm bg-white text-[#2C241D]"
                />
              </div>

              {/* 2. Before Image Upload */}
              <div>
                <CloudinaryImageUpload
                  value={formData.beforeImage.url}
                  onChange={(url, publicId) =>
                    setFormData((prev) => ({
                      ...prev,
                      beforeImage: { url, publicId: publicId || '' },
                    }))
                  }
                  label="Before Image"
                  aspectHint="Site condition before renovation"
                  folder="newleaf/transformations"
                />
              </div>

              {/* 3. After Image Upload */}
              <div>
                <CloudinaryImageUpload
                  value={formData.afterImage.url}
                  onChange={(url, publicId) =>
                    setFormData((prev) => ({
                      ...prev,
                      afterImage: { url, publicId: publicId || '' },
                    }))
                  }
                  label="After Image"
                  aspectHint="Completed interior design"
                  folder="newleaf/transformations"
                />
              </div>

              {/* Description (Optional) */}
              <div>
                <label className="block font-semibold text-[#4E4438] mb-1.5">
                  Description <span className="text-[10px] text-[#8A7B6A] font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Briefly describe the key design changes or materials used..."
                  className="w-full px-3.5 py-2 rounded-xl border border-[#D5C9B3] focus:outline-none focus:ring-2 focus:ring-[#1D3124] text-xs bg-white text-[#2C241D]"
                />
              </div>

              {/* Published Switch */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="isPublished"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                  className="rounded border-[#D5C9B3] text-[#1D3124] focus:ring-[#1D3124] w-4 h-4"
                />
                <label htmlFor="isPublished" className="font-semibold text-[#4E4438] cursor-pointer">
                  Publish on public website homepage
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EAE3D2] shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-[#D5C9B3] text-[#4E4438] font-medium hover:bg-[#FAF8F5] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!canSave}
                  className="px-5 py-2 rounded-xl bg-[#1D3124] text-white font-semibold hover:bg-[#284231] transition-all shadow disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{saving ? 'Saving...' : editingId ? 'Update Transformation' : 'Save Transformation'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Transformation?"
        message={
          <>
            Are you sure you want to delete <span className="font-semibold text-[#1D3124]">&ldquo;{deleteTarget?.title}&rdquo;</span>? This action cannot be undone.
          </>
        }
        confirmText="Delete Transformation"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
}
