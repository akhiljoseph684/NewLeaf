'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Edit,
  Image as ImageIcon,
  Loader2,
  X,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';
import { CloudinaryImageUpload } from '@/components/media/CloudinaryImageUpload';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export default function ProjectDetailRoomsPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params?.id as string;

  const [project, setProject] = useState<any | null>(null);
  const [roomTypes, setRoomTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<
    | { type: 'room'; roomId: string; title: string }
    | { type: 'photo'; room: any; imgIndex: number }
    | null
  >(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Room Modal State
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<any | null>(null);
  const [roomForm, setRoomForm] = useState({
    roomType: '',
    title: '',
    description: '',
    isPublished: true,
  });

  // Image Modal State
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<any | null>(null);
  const [imageForm, setImageForm] = useState({
    url: '',
    altText: '',
    caption: '',
    isCover: false,
  });

  const [saving, setSaving] = useState(false);

  const fetchProjectData = async () => {
    try {
      setLoading(true);
      const [projRes, rtRes] = await Promise.all([
        api.get(`/admin/projects/${projectId}`),
        api.get('/admin/room-types'),
      ]);
      if (projRes.data?.success) {
        setProject(projRes.data.data);
      }
      if (rtRes.data?.success) {
        setRoomTypes(rtRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load project details', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projectId) {
      fetchProjectData();
    }
  }, [projectId]);

  const openAddRoom = () => {
    setEditingRoom(null);
    setRoomForm({
      roomType: roomTypes[0]?._id || '',
      title: '',
      description: '',
      isPublished: true,
    });
    setIsRoomModalOpen(true);
  };

  const openEditRoom = (room: any) => {
    setEditingRoom(room);
    setRoomForm({
      roomType: room.roomType?._id || room.roomType,
      title: room.title || '',
      description: room.description || '',
      isPublished: room.isPublished !== false,
    });
    setIsRoomModalOpen(true);
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingRoom) {
        await api.put(`/admin/projects/${projectId}/rooms/${editingRoom._id}`, roomForm);
      } else {
        await api.post(`/admin/projects/${projectId}/rooms`, roomForm);
      }
      setIsRoomModalOpen(false);
      fetchProjectData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to save room shoot');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      if (deleteTarget.type === 'room') {
        await api.delete(`/admin/projects/${projectId}/rooms/${deleteTarget.roomId}`);
        fetchProjectData();
      } else if (deleteTarget.type === 'photo') {
        const updatedImages = deleteTarget.room.images.filter((_: any, idx: number) => idx !== deleteTarget.imgIndex);
        await api.put(`/admin/projects/${projectId}/rooms/${deleteTarget.room._id}`, {
          images: updatedImages,
        });
        fetchProjectData();
      }
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.response?.data?.message || (deleteTarget.type === 'room' ? 'Failed to delete room' : 'Failed to remove image'));
    } finally {
      setIsDeleting(false);
    }
  };

  const openAddImage = (room: any) => {
    setSelectedRoom(room);
    setImageForm({
      url: '',
      altText: `${room.title} interior design in ${project?.location || 'Kochi'}`,
      caption: '',
      isCover: (room.images?.length || 0) === 0,
    });
    setIsImageModalOpen(true);
  };

  const handleAddImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom || !imageForm.url) return;
    setSaving(true);

    try {
      const updatedImages = [
        ...(selectedRoom.images || []),
        { ...imageForm, displayOrder: (selectedRoom.images?.length || 0) + 1 },
      ];
      await api.put(`/admin/projects/${projectId}/rooms/${selectedRoom._id}`, {
        images: updatedImages,
      });
      setIsImageModalOpen(false);
      fetchProjectData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to add image');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteImage = async (room: any, imgIndex: number) => {
    setDeleteTarget({ type: 'photo', room, imgIndex });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-[#1D3124]" />
        <p className="text-xs font-semibold uppercase tracking-wider text-[#8A7B6A]">Loading Project Rooms...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-8 text-center text-sm text-[#8A7B6A]">
        Project not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/projects"
            className="p-2 rounded-xl border border-[#D5C9B3] hover:bg-[#F8F5EF] text-[#1D3124]"
            title="Back to Projects"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-serif font-bold text-[#1D3124]">
              {project.showOwnerName && project.ownerName ? `${project.ownerName} Residence` : project.propertyType}
            </h1>
            <p className="text-xs text-[#6B5E4F] mt-0.5">
              {project.location} &bull; {project.propertyType} &bull; {project.status}
            </p>
          </div>
        </div>

        <button
          onClick={openAddRoom}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3124] text-white text-xs font-semibold hover:bg-[#284231] shadow transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Room Shoot</span>
        </button>
      </div>

      {/* Room Collections */}
      <div className="space-y-6">
        {(!project.rooms || project.rooms.length === 0) ? (
          <div className="bg-white rounded-2xl border border-[#EAE3D2] p-12 text-center text-xs text-[#8A7B6A]">
            No room shoots configured yet for this residence. Click &quot;Add Room Shoot&quot; to begin.
          </div>
        ) : (
          project.rooms.map((room: any) => (
            <div
              key={room._id}
              className="bg-white rounded-2xl border border-[#EAE3D2] p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#EAE3D2] gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif font-bold text-base text-[#1D3124]">{room.title}</h3>
                    <span className="px-2 py-0.5 rounded-full bg-[#FAF8F5] border border-[#EAE3D2] text-[10px] text-[#4E4438] font-semibold">
                      {room.roomType?.name || 'Room Category'}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#8A7B6A] mt-0.5">
                    slug: <code className="font-mono">{room.slug}</code> &bull; {room.images?.length || 0} Photographs
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <button
                    onClick={() => openAddImage(room)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D5C9B3] hover:bg-[#FAF8F5] text-xs font-semibold text-[#1D3124]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Photo</span>
                  </button>
                  <button
                    onClick={() => openEditRoom(room)}
                    className="p-1.5 rounded-lg border border-[#D5C9B3] hover:bg-[#FAF8F5] text-[#1D3124]"
                    title="Edit Room Shoot"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteTarget({ type: 'room', roomId: room._id, title: room.title })}
                    className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600"
                    title="Delete Room Shoot"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Photographs Grid */}
              {(!room.images || room.images.length === 0) ? (
                <div className="p-6 rounded-xl border border-dashed border-[#D5C9B3] text-center text-xs text-[#8A7B6A]">
                  No photographs uploaded for this room. Click &quot;Add Photo&quot; to upload images via Cloudinary.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {room.images.map((img: any, idx: number) => (
                    <div
                      key={img._id || idx}
                      className="group relative rounded-xl overflow-hidden border border-[#D5C9B3] bg-black aspect-4/3"
                    >
                      <img
                        src={img.url}
                        alt={img.altText || room.title}
                        className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      />
                      {img.isCover && (
                        <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-[#1D3124] text-[#E7DEC8] text-[9px] font-bold uppercase tracking-wider">
                          Cover
                        </span>
                      )}
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleDeleteImage(room, idx)}
                          className="p-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700 shadow"
                          title="Remove Photograph"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Room Modal */}
      {isRoomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#D5C9B3] my-8">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE3D2]">
              <h3 className="font-serif font-bold text-base text-[#1D3124]">
                {editingRoom ? 'Edit Room Shoot' : 'Add Room Shoot'}
              </h3>
              <button onClick={() => setIsRoomModalOpen(false)} className="p-1 text-[#8A7B6A] hover:text-[#1D3124]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveRoom} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">Room Shoot Title</label>
                <input
                  type="text"
                  required
                  value={roomForm.title}
                  onChange={(e) => setRoomForm({ ...roomForm, title: e.target.value })}
                  placeholder="e.g. Master Bedroom & Dressing Suite"
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">Architectural Category</label>
                <select
                  value={roomForm.roomType}
                  onChange={(e) => setRoomForm({ ...roomForm, roomType: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] bg-white focus:ring-2 focus:ring-[#1D3124]"
                >
                  {roomTypes.map((rt) => (
                    <option key={rt._id} value={rt._id}>
                      {rt.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">Description / Shoot Notes</label>
                <textarea
                  rows={2}
                  value={roomForm.description}
                  onChange={(e) => setRoomForm({ ...roomForm, description: e.target.value })}
                  placeholder="Highlight specific joinery details, false ceiling features..."
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="roomPublished"
                  checked={roomForm.isPublished}
                  onChange={(e) => setRoomForm({ ...roomForm, isPublished: e.target.checked })}
                  className="rounded text-[#1D3124] focus:ring-[#1D3124]"
                />
                <label htmlFor="roomPublished" className="font-semibold text-[#4E4438] cursor-pointer">
                  Publish this room shoot to public website
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#EAE3D2]">
                <button
                  type="button"
                  onClick={() => setIsRoomModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D5C9B3] text-[#4E4438] hover:bg-[#F8F5EF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#1D3124] text-white font-semibold hover:bg-[#284231] shadow disabled:opacity-50"
                >
                  {saving ? 'Saving...' : editingRoom ? 'Save Changes' : 'Create Room Shoot'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Upload Modal via Cloudinary (Requirement 5) */}
      {isImageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#D5C9B3] my-8">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE3D2]">
              <h3 className="font-serif font-bold text-base text-[#1D3124]">
                Add Photograph to {selectedRoom?.title}
              </h3>
              <button onClick={() => setIsImageModalOpen(false)} className="p-1 text-[#8A7B6A] hover:text-[#1D3124]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddImage} className="space-y-4 mt-4 text-xs">
              <CloudinaryImageUpload
                label="Select Room Photograph"
                value={imageForm.url}
                onChange={(url) => setImageForm({ ...imageForm, url })}
                folder={`newleaf/projects/${project?.slug || 'gallery'}`}
                aspectHint="High resolution photo"
              />

              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">Accessibility Alt Text</label>
                <input
                  type="text"
                  required
                  value={imageForm.altText}
                  onChange={(e) => setImageForm({ ...imageForm, altText: e.target.value })}
                  placeholder="e.g. Bespoke fluted timber headboard with ambient lighting"
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">Caption (Optional)</label>
                <input
                  type="text"
                  value={imageForm.caption}
                  onChange={(e) => setImageForm({ ...imageForm, caption: e.target.value })}
                  placeholder="e.g. Crafted in seasoned teak wood"
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="imgCover"
                  checked={imageForm.isCover}
                  onChange={(e) => setImageForm({ ...imageForm, isCover: e.target.checked })}
                  className="rounded text-[#1D3124] focus:ring-[#1D3124]"
                />
                <label htmlFor="imgCover" className="font-semibold text-[#4E4438] cursor-pointer">
                  Set as primary room cover photograph
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#EAE3D2]">
                <button
                  type="button"
                  onClick={() => setIsImageModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D5C9B3] text-[#4E4438] hover:bg-[#F8F5EF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !imageForm.url}
                  className="px-5 py-2 rounded-lg bg-[#1D3124] text-white font-semibold hover:bg-[#284231] shadow disabled:opacity-50"
                >
                  {saving ? 'Uploading...' : 'Save Photograph'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title={deleteTarget?.type === 'room' ? 'Delete Room Shoot?' : 'Remove Photograph?'}
        message={
          deleteTarget?.type === 'room' ? (
            <>
              Are you sure you want to delete <span className="font-semibold text-[#1D3124]">&ldquo;{deleteTarget.title}&rdquo;</span> and all its photographs? This action cannot be undone.
            </>
          ) : (
            'Are you sure you want to remove this photograph from the room?'
          )
        }
        confirmText={deleteTarget?.type === 'room' ? 'Delete Room Shoot' : 'Remove Photograph'}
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
