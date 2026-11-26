'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Video, Plus, Trash2, Edit, CheckCircle2, XCircle, Loader2, X, Play } from 'lucide-react';
import { CloudinaryVideoUpload } from '@/components/media/CloudinaryVideoUpload';
import { CloudinaryImageUpload } from '@/components/media/CloudinaryImageUpload';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export default function ReelsAdminPage() {
  const [reels, setReels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReel, setEditingReel] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form State according to simplified Reel model (Requirement 4)
  const [formData, setFormData] = useState({
    title: '',
    caption: '',
    videoUrl: '',
    thumbnailUrl: '',
    isPublished: true,
  });

  const fetchReels = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/reels');
      if (res.data?.success) {
        setReels(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load reels', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReels();
  }, []);

  const openCreateModal = () => {
    setEditingReel(null);
    setFormData({
      title: '',
      caption: '',
      videoUrl: '',
      thumbnailUrl: '',
      isPublished: true,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (r: any) => {
    setEditingReel(r);
    setFormData({
      title: r.title || '',
      caption: r.caption || '',
      videoUrl: r.videoUrl || '',
      thumbnailUrl: r.thumbnailUrl || '',
      isPublished: r.isPublished !== false,
    });
    setFormError('');
    setIsModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/admin/reels/${deleteTarget.id}`);
      setReels((prev) => prev.filter((r) => r._id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete reel');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');

    try {
      if (editingReel) {
        await api.put(`/admin/reels/${editingReel._id}`, formData);
      } else {
        await api.post('/admin/reels', formData);
      }
      setIsModalOpen(false);
      fetchReels();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to save reel');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1D3124]">Spaces in Motion &mdash; Reels</h1>
          <p className="text-xs text-[#6B5E4F] mt-0.5">
            Manage vertical 9:16 walkthrough clips and carpentry craftsmanship stories (ordered latest first).
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3124] text-white text-xs font-semibold hover:bg-[#284231] shadow transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Reel</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#EAE3D2] overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-16 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#1D3124]" />
          </div>
        ) : reels.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#8A7B6A]">No video reels uploaded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EAE3D2] bg-[#FAF8F5] text-[#4E4438] font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Clip Preview</th>
                  <th className="py-3.5 px-4">Title & Story Note</th>
                  <th className="py-3.5 px-4">Uploaded Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE3D2]/70 text-[#2C241D]">
                {reels.map((r) => (
                  <tr key={r._id} className="hover:bg-[#FAF8F5]/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="w-12 h-16 rounded-lg overflow-hidden bg-black relative border border-[#D5C9B3] shrink-0">
                        {r.thumbnailUrl ? (
                          <img src={r.thumbnailUrl} alt={r.title} className="w-full h-full object-cover" />
                        ) : (
                          <video src={r.videoUrl} className="w-full h-full object-cover" muted />
                        )}
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-white">
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-sm text-[#1D3124]">{r.title}</div>
                      {r.caption && (
                        <div className="text-[11px] text-[#8A7B6A] line-clamp-1 max-w-sm">{r.caption}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-[#8A7B6A] text-[11px]">
                      {new Date(r.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4">
                      {r.isPublished ? (
                        <span className="text-emerald-700 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Published
                        </span>
                      ) : (
                        <span className="text-stone-400 font-medium flex items-center gap-1">
                          <XCircle className="w-3.5 h-3.5" /> Draft
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(r)}
                          className="p-1.5 rounded-lg border border-[#D5C9B3] text-[#1D3124] hover:bg-[#F8F5EF]"
                          title="Edit Reel"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget({ id: r._id, title: r.title })}
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                          title="Delete Reel"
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

      {/* Reel Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#D5C9B3] my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE3D2]">
              <h3 className="font-serif font-bold text-base text-[#1D3124]">
                {editingReel ? 'Edit Video Reel' : 'Add New Video Reel'}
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
                <label className="block font-semibold text-[#4E4438] mb-1">Reel Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. Blum Hardware Soft-Close Calibration"
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">Caption / Story Note</label>
                <textarea
                  rows={2}
                  value={formData.caption}
                  onChange={(e) => setFormData((prev) => ({ ...prev, caption: e.target.value }))}
                  placeholder="e.g. Fine-tuning soft-close Blum hinges and tandem drawer runners on location."
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              {/* Cloudinary Video Upload Widget (Requirement 5) */}
              <div>
                <CloudinaryVideoUpload
                  label="Reel Video File (Cloudinary Signed Upload)"
                  value={formData.videoUrl}
                  onChange={(url) => setFormData((prev) => ({ ...prev, videoUrl: url }))}
                  folder="newleaf/reels"
                />
              </div>

              {/* Optional Poster Thumbnail Upload */}
              <div>
                <CloudinaryImageUpload
                  label="Poster Thumbnail Photograph (Optional)"
                  value={formData.thumbnailUrl}
                  onChange={(url) => setFormData((prev) => ({ ...prev, thumbnailUrl: url }))}
                  folder="newleaf/reels/thumbnails"
                  aspectHint="Vertical 9:16 recommended"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="reelPub"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData((prev) => ({ ...prev, isPublished: e.target.checked }))}
                  className="rounded text-[#1D3124] focus:ring-[#1D3124]"
                />
                <label htmlFor="reelPub" className="font-semibold text-[#4E4438] cursor-pointer">
                  Publish to homepage &quot;Spaces in Motion&quot; carousel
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
                  disabled={saving || !formData.videoUrl}
                  className="px-5 py-2 rounded-lg bg-[#1D3124] text-white font-semibold hover:bg-[#284231] shadow disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingReel ? 'Save Changes' : 'Create Reel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Reel?"
        message={
          <>
            Are you sure you want to delete <span className="font-semibold text-[#1D3124]">&ldquo;{deleteTarget?.title}&rdquo;</span>? This action cannot be undone.
          </>
        }
        confirmText="Delete Reel"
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
