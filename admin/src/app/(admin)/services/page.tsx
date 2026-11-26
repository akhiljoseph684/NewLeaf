'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Wrench, Plus, Edit, Trash2, CheckCircle2, XCircle, Loader2, X, ListPlus, Trash, AlertCircle } from 'lucide-react';
import { CloudinaryImageUpload } from '@/components/media/CloudinaryImageUpload';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export default function ServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [slugError, setSlugError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    coverImage: '',
    overview: '',
    features: [''],
    deliverables: [''],
    matchingRoomTypeSlugs: [] as string[],
    isActive: true,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [srvRes, rtRes] = await Promise.all([
        api.get('/admin/services'),
        api.get('/admin/room-types'),
      ]);

      if (srvRes.data?.success) {
        setServices(srvRes.data.data);
      }
      if (rtRes.data?.success) {
        setRoomTypes(rtRes.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch services or room types', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingService(null);
    setFormData({
      name: '',
      description: '',
      coverImage: '',
      overview: '',
      features: [''],
      deliverables: [''],
      matchingRoomTypeSlugs: [],
      isActive: true,
    });
    setFormError('');
    setSlugError('');
    setIsModalOpen(true);
  };

  const openEditModal = (s: any) => {
    setEditingService(s);
    setFormData({
      name: s.name || '',
      description: s.description || '',
      coverImage: s.coverImage || '',
      overview: s.content?.overview || '',
      features: (s.content?.features && s.content.features.length > 0) ? s.content.features : [''],
      deliverables: (s.content?.deliverables && s.content.deliverables.length > 0) ? s.content.deliverables : [''],
      matchingRoomTypeSlugs: s.matchingRoomTypeSlugs || [],
      isActive: s.isActive !== false,
    });
    setFormError('');
    setSlugError('');
    setIsModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/admin/services/${deleteTarget.id}`);
      setServices((prev) => prev.filter((s) => s._id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to delete service');
    } finally {
      setIsDeleting(false);
    }
  };

  // Feature list modifiers
  const handleFeatureChange = (index: number, val: string) => {
    const updated = [...formData.features];
    updated[index] = val;
    setFormData({ ...formData, features: updated });
  };

  const addFeature = () => {
    setFormData({ ...formData, features: [...formData.features, ''] });
  };

  const removeFeature = (index: number) => {
    const updated = formData.features.filter((_, i) => i !== index);
    setFormData({ ...formData, features: updated.length > 0 ? updated : [''] });
  };

  // Deliverables list modifiers
  const handleDeliverableChange = (index: number, val: string) => {
    const updated = [...formData.deliverables];
    updated[index] = val;
    setFormData({ ...formData, deliverables: updated });
  };

  const addDeliverable = () => {
    setFormData({ ...formData, deliverables: [...formData.deliverables, ''] });
  };

  const removeDeliverable = (index: number) => {
    const updated = formData.deliverables.filter((_, i) => i !== index);
    setFormData({ ...formData, deliverables: updated.length > 0 ? updated : [''] });
  };

  // Multi-select toggle for Room Type slugs
  const toggleRoomType = (slug: string) => {
    const current = formData.matchingRoomTypeSlugs;
    if (current.includes(slug)) {
      setFormData({ ...formData, matchingRoomTypeSlugs: current.filter((s) => s !== slug) });
    } else {
      setFormData({ ...formData, matchingRoomTypeSlugs: [...current, slug] });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSlugError('');
    setSaving(true);

    const payload = {
      name: formData.name,
      description: formData.description,
      coverImage: formData.coverImage,
      isActive: formData.isActive,
      matchingRoomTypeSlugs: formData.matchingRoomTypeSlugs,
      content: {
        overview: formData.overview,
        features: formData.features.map((f) => f.trim()).filter(Boolean),
        deliverables: formData.deliverables.map((d) => d.trim()).filter(Boolean),
      },
    };

    try {
      if (editingService) {
        await api.put(`/admin/services/${editingService._id}`, payload);
      } else {
        await api.post('/admin/services', payload);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to save service';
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
          <h1 className="text-2xl font-serif font-bold text-[#1D3124]">Services Management</h1>
          <p className="text-xs text-[#6B5E4F] mt-0.5">
            Manage comprehensive interior design offerings, features, deliverables, and room category associations.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3124] text-white text-xs font-semibold hover:bg-[#284231] shadow transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Service</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#EAE3D2] overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-16 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#1D3124]" />
          </div>
        ) : services.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#8A7B6A]">No services created yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EAE3D2] bg-[#FAF8F5] text-[#4E4438] font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Service Offering</th>
                  <th className="py-3.5 px-4">Matching Room Categories</th>
                  <th className="py-3.5 px-4">Key Features</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE3D2]/70 text-[#2C241D]">
                {services.map((s) => (
                  <tr key={s._id} className="hover:bg-[#FAF8F5]/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={s.coverImage}
                          alt={s.name}
                          className="w-12 h-10 object-cover rounded-lg border border-[#D5C9B3] shrink-0"
                        />
                        <div>
                          <span className="font-semibold text-sm text-[#1D3124] block">{s.name}</span>
                          <span className="text-[11px] text-[#8A7B6A] line-clamp-1 max-w-xs">{s.description}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {(s.matchingRoomTypeSlugs || []).length > 0 ? (
                          s.matchingRoomTypeSlugs.map((slug: string) => (
                            <span key={slug} className="px-1.5 py-0.5 rounded bg-[#EAE3D2] text-[10px] text-[#4E4438] font-medium">
                              {slug}
                            </span>
                          ))
                        ) : (
                          <span className="text-[10px] text-stone-400 italic">No room associations</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-[11px] text-[#4E4438]">
                        {s.content?.features?.length || 0} features &bull; {s.content?.deliverables?.length || 0} deliverables
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {s.isActive ? (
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
                          onClick={() => openEditModal(s)}
                          className="p-1.5 rounded-lg border border-[#D5C9B3] text-[#1D3124] hover:bg-[#F8F5EF]"
                          title="Edit Service"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteTarget({ id: s._id, name: s.name })}
                          className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                          title="Delete Service"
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

      {/* Service Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-[#D5C9B3] max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE3D2]">
              <h3 className="font-serif font-bold text-base text-[#1D3124]">
                {editingService ? 'Edit Service Details' : 'Create New Service'}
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
                <label className="block font-semibold text-[#4E4438] mb-1">Service Offering Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    if (slugError) setSlugError('');
                  }}
                  placeholder="e.g. Modular Kitchen Design"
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
                <label className="block font-semibold text-[#4E4438] mb-1">Brief Summary Description</label>
                <textarea
                  rows={2}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="High-performance modular kitchens engineered for tropical durability..."
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              {/* Cloudinary Image Upload Widget */}
              <div>
                <CloudinaryImageUpload
                  label="Service Cover Photograph"
                  value={formData.coverImage}
                  onChange={(url) => setFormData({ ...formData, coverImage: url })}
                  folder="newleaf/services"
                  aspectHint="16:9 Landscape recommended"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">Comprehensive Overview</label>
                <textarea
                  rows={3}
                  value={formData.overview}
                  onChange={(e) => setFormData({ ...formData, overview: e.target.value })}
                  placeholder="In-depth narrative explaining New Leaf Interiors' approach, material standards, and workflow..."
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              {/* Dynamic Features List */}
              <div className="space-y-2 pt-2 border-t border-[#EAE3D2]">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-[#4E4438]">Key Features (Bullet points)</label>
                  <button
                    type="button"
                    onClick={addFeature}
                    className="inline-flex items-center gap-1 text-[11px] text-[#1D3124] font-semibold hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Feature</span>
                  </button>
                </div>
                {formData.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={feature}
                      onChange={(e) => handleFeatureChange(idx, e.target.value)}
                      placeholder={`Feature ${idx + 1} (e.g. Blum Soft-Close Mechanisms)`}
                      className="flex-1 p-2 rounded-lg border border-[#D5C9B3]"
                    />
                    <button
                      type="button"
                      onClick={() => removeFeature(idx)}
                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                      title="Remove feature"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Dynamic Deliverables List */}
              <div className="space-y-2 pt-2 border-t border-[#EAE3D2]">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-[#4E4438]">Deliverables & Guarantees</label>
                  <button
                    type="button"
                    onClick={addDeliverable}
                    className="inline-flex items-center gap-1 text-[11px] text-[#1D3124] font-semibold hover:underline"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Deliverable</span>
                  </button>
                </div>
                {formData.deliverables.map((deliv, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={deliv}
                      onChange={(e) => handleDeliverableChange(idx, e.target.value)}
                      placeholder={`Deliverable ${idx + 1} (e.g. 2D Electrical Layouts)`}
                      className="flex-1 p-2 rounded-lg border border-[#D5C9B3]"
                    />
                    <button
                      type="button"
                      onClick={() => removeDeliverable(idx)}
                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg"
                      title="Remove deliverable"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Matching Room Types Multi-select (Requirement 9) */}
              <div className="pt-2 border-t border-[#EAE3D2]">
                <label className="block font-semibold text-[#4E4438] mb-1.5">
                  Associate Matching Room Categories
                </label>
                <p className="text-[11px] text-[#8A7B6A] mb-2">
                  Select which room collections should automatically showcase photos under this service portfolio.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {roomTypes.map((rt) => {
                    const selected = formData.matchingRoomTypeSlugs.includes(rt.slug);
                    return (
                      <button
                        type="button"
                        key={rt._id}
                        onClick={() => toggleRoomType(rt.slug)}
                        className={`p-2 rounded-xl border text-left flex items-center justify-between transition-all ${
                          selected
                            ? 'bg-[#1D3124] text-white border-[#1D3124] shadow-xs'
                            : 'bg-[#FAF8F5] text-[#2C241D] border-[#D5C9B3] hover:border-[#1D3124]'
                        }`}
                      >
                        <span className="font-semibold text-xs truncate">{rt.name}</span>
                        {selected && <CheckCircle2 className="w-3.5 h-3.5 shrink-0 ml-1 text-[#E7DEC8]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="srvActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded text-[#1D3124] focus:ring-[#1D3124]"
                />
                <label htmlFor="srvActive" className="font-semibold text-[#4E4438] cursor-pointer">
                  Service is active and visible on public website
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
                  {saving ? 'Saving...' : editingService ? 'Save Changes' : 'Create Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Service?"
        message={
          <>
            Are you sure you want to delete <span className="font-semibold text-[#1D3124]">&ldquo;{deleteTarget?.name}&rdquo;</span>? Please ensure no existing projects depend on this service.
          </>
        }
        confirmText="Delete Service"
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
