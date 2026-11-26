'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Boxes, Plus, Edit, Trash2, CheckCircle2, XCircle, Loader2, X, AlertCircle } from 'lucide-react';
import { CloudinaryImageUpload } from '@/components/media/CloudinaryImageUpload';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export default function RoomTypesPage() {
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoomType, setEditingRoomType] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [slugError, setSlugError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    coverImage: '',
    isActive: true,
  });

  const fetchRoomTypes = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/room-types');
      if (res.data?.success) {
        setRoomTypes(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch room types', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoomTypes();
  }, []);

  const openCreateModal = () => {
    setEditingRoomType(null);
    setFormData({
      name: '',
      description: '',
      coverImage: '',
      isActive: true,
    });
    setFormError('');
    setSlugError('');
    setIsModalOpen(true);
  };

  const openEditModal = (rt: any) => {
    setEditingRoomType(rt);
    setFormData({
      name: rt.name || '',
      description: rt.description || '',
      coverImage: rt.coverImage || '',
      isActive: rt.isActive !== false,
    });
    setFormError('');
    setSlugError('');
    setIsModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/admin/room-types/${deleteTarget.id}`);
      setRoomTypes((prev) => prev.filter((r) => r._id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete room type');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSlugError('');
    setSaving(true);

    try {
      if (editingRoomType) {
        await api.put(`/admin/room-types/${editingRoomType._id}`, formData);
      } else {
        await api.post('/admin/room-types', formData);
      }
      setIsModalOpen(false);
      fetchRoomTypes();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to save room type';
      if (err.response?.status === 409 || msg.toLowerCase().includes('slug')) {
        setSlugError(msg);
      } else {
        setFormError(msg);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1D3124]">Room Categories</h1>
          <p className="text-xs text-[#6B5E4F] mt-0.5">
            Manage architectural room spaces (Living Room, Modular Kitchen, Wardrobes, Bedroom, etc.).
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3124] text-white text-xs font-semibold hover:bg-[#284231] shadow transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Room Category</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#EAE3D2] overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-16 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#1D3124]" />
          </div>
        ) : roomTypes.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#8A7B6A]">No room categories added yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EAE3D2] bg-[#FAF8F5] text-[#4E4438] font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Room Category</th>
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE3D2]/70 text-[#2C241D]">
                {roomTypes.map((rt) => (
                  <tr key={rt._id} className="hover:bg-[#FAF8F5]/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={rt.coverImage}
                          alt={rt.name}
                          className="w-12 h-10 object-cover rounded-lg border border-[#D5C9B3] shrink-0"
                        />
                        <div>
                          <span className="font-semibold text-sm text-[#1D3124] block">{rt.name}</span>
                          <span className="text-[10px] text-[#8A7B6A] font-mono">slug: {rt.slug}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 max-w-sm">
                      <span className="text-[11px] text-[#4E4438] line-clamp-1">{rt.description || '—'}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      {rt.isActive ? (
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Active
                        </span>
                      ) : (
                        <span className="text-stone-400 font-medium flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> Inactive
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(rt)}
                          className="p-1.5 rounded-lg border border-[#D5C9B3] text-[#1D3124] hover:bg-[#F8F5EF]"
                          title="Edit Category"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget({ id: rt._id, name: rt.name })}
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                          title="Delete Category"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Room Type Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#D5C9B3] my-8">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE3D2]">
              <h3 className="font-serif font-bold text-base text-[#1D3124]">
                {editingRoomType ? 'Edit Room Category' : 'Create Room Category'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1 text-[#8A7B6A] hover:text-[#1D3124]">
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mt-3 p-2.5 rounded-lg bg-red-50 text-red-700 text-xs border border-red-200">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">Room Category Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (slugError) setSlugError('');
                  }}
                  placeholder="e.g. Modular Kitchen"
                  className={`w-full p-2.5 rounded-lg border ${
                    slugError ? 'border-red-500 ring-1 ring-red-500 bg-red-50/20' : 'border-[#D5C9B3]'
                  } focus:ring-2 focus:ring-[#1D3124]`}
                />
                {slugError && (
                  <p className="text-red-600 text-xs mt-1 font-medium flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{slugError}</span>
                  </p>
                )}
                <p className="text-[10px] text-[#8A7B6A] mt-1">Slug will be automatically generated from name.</p>
              </div>

              <div>
                <CloudinaryImageUpload
                  label="Category Cover Photograph"
                  value={formData.coverImage}
                  onChange={(url) => setFormData({ ...formData, coverImage: url })}
                  folder="newleaf/rooms"
                  aspectHint="16:9 Landscape recommended"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Ergonomic layouts, heat-resistant counter surfaces..."
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="rtActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded text-[#1D3124] focus:ring-[#1D3124]"
                />
                <label htmlFor="rtActive" className="font-semibold text-[#4E4438] cursor-pointer">
                  Category is active and visible in gallery filter
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#EAE3D2]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D5C9B3] text-[#4E4438] hover:bg-[#F8F5EF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !formData.coverImage}
                  className="px-5 py-2 rounded-lg bg-[#1D3124] text-white font-semibold hover:bg-[#284231] shadow disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingRoomType ? 'Save Changes' : 'Create Room Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Room Type?"
        message={
          <>
            Are you sure you want to delete <span className="font-semibold text-[#1D3124]">&ldquo;{deleteTarget?.name}&rdquo;</span>?
          </>
        }
        confirmText="Delete Room Type"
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
