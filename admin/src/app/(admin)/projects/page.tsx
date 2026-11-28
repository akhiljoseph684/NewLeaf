"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import {
  Plus,
  Search,
  Trash2,
  Edit,
  Loader2,
  CheckCircle,
  X,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";
import { CloudinaryImageUpload } from "@/components/media/CloudinaryImageUpload";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useRouter } from "next/navigation";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Modal State for Create/Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const router = useRouter();

  // Form Fields (Requirement 12 & 13: projectServices multi-select, no projectCategory, no dates)
  const [formData, setFormData] = useState({
    ownerName: "",
    showOwnerName: true,
    projectServices: [] as string[],
    propertyType: "3BHK Luxury Apartment",
    location: "Kochi, Kerala",
    description: "",
    coverImage: "",
    isFeatured: false,
    status: "published",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (statusFilter !== "all") params.status = statusFilter;
      if (search.trim()) params.search = search.trim();

      const [projRes, srvRes] = await Promise.all([
        api.get("/admin/projects", { params }),
        api.get("/admin/services"),
      ]);

      if (projRes.data?.success) {
        setProjects(projRes.data.data);
      }
      if (srvRes.data?.success) {
        setServices(srvRes.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch projects", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const openCreateModal = () => {
    setEditingProject(null);
    setFormData({
      ownerName: "",
      showOwnerName: true,
      projectServices: [],
      propertyType: "",
      location: "",
      description: "",
      coverImage: "",
      isFeatured: false,
      status: "published",
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (p: any) => {
    setEditingProject(p);
    // Extract service IDs (handle populated objects or ID strings)
    const existingServiceIds = (p.projectServices || []).map((s: any) =>
      typeof s === "object" ? s._id : s,
    );

    setFormData({
      ownerName: p.ownerName || "",
      showOwnerName: p.showOwnerName !== false,
      projectServices: existingServiceIds,
      propertyType: p.propertyType || "",
      location: p.location || "",
      description: p.description || "",
      coverImage: p.coverImage || "",
      isFeatured: Boolean(p.isFeatured),
      status: p.status || "published",
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const toggleService = (serviceId: string) => {
    const current = formData.projectServices;
    if (current.includes(serviceId)) {
      setFormData({
        ...formData,
        projectServices: current.filter((id) => id !== serviceId),
      });
    } else {
      setFormData({ ...formData, projectServices: [...current, serviceId] });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/admin/projects/${deleteTarget.id}`);
      setProjects((prev) => prev.filter((p) => p._id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete project");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    try {
      if (editingProject) {
        await api.put(`/admin/projects/${editingProject._id}`, formData);
      } else {
        await api.post("/admin/projects", formData);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      setFormError(err.response?.data?.message || "Failed to save project");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1D3124]">
            Projects Management
          </h1>
          <p className="text-xs text-[#6B5E4F] mt-0.5">
            Create, edit, organize room collections, and associate portfolio
            projects with design offerings.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#1D3124] text-white text-xs font-semibold hover:bg-[#284231] shadow transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Project</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 sm:p-4 rounded-2xl border border-[#EAE3D2] flex flex-col sm:flex-row gap-3 sm:gap-4 justify-between items-stretch sm:items-center shadow-xs">
        <form
          onSubmit={handleSearchSubmit}
          className="relative w-full sm:flex-1 sm:max-w-md"
        >
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by owner, property, or location..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#D5C9B3] text-xs focus:outline-none focus:ring-2 focus:ring-[#1D3124]"
          />
          <Search className="w-4 h-4 text-[#8A7B6A] absolute left-3 top-3" />
        </form>
        <div className="flex items-center justify-between sm:justify-start gap-3 w-full sm:w-auto">
          <span className="text-xs font-semibold text-[#8A7B6A]">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-none min-w-0 sm:min-w-[140px] px-3 py-2.5 rounded-xl border border-[#D5C9B3] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#1D3124] bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Projects Display */}
      {loading ? (
        <div className="p-16 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#1D3124]" />
        </div>
      ) : projects.length === 0 ? (
        <div className="p-12 text-center text-sm text-[#8A7B6A]">
          No projects matched the search criteria.
        </div>
      ) : (
        <>
          {/* Mobile Card Grid (Requirement 8 responsive fix) */}
          <div className="grid grid-cols-1 gap-3 sm:gap-4 md:hidden">
            {projects.map((p) => (
              <div
                key={p._id}
                className="bg-white rounded-xl sm:rounded-2xl border border-[#EAE3D2] p-3 sm:p-4 shadow-sm flex flex-col gap-3 min-w-0 hover:bg-[#F8F5EF] cursor-pointer"
                onClick={() => router.push(`/projects/${p._id}`)}
              >
                <div className="flex items-center gap-3">
                  <img
                    src={p.coverImage}
                    alt={p.ownerName}
                    className="w-14 h-14 sm:w-16 sm:h-14 object-cover rounded-lg sm:rounded-xl border border-[#D5C9B3] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm text-[#1D3124] truncate">
                      {p.showOwnerName
                        ? `${p.ownerName} Residence`
                        : `${p.propertyType}`}
                    </div>
                    <div className="text-[11px] text-[#8A7B6A] break-words">
                      {p.location} &bull; {p.propertyType}
                    </div>
                    {!p.showOwnerName && (
                      <span className="text-[10px] text-amber-700 italic block">
                        (Client Name Hidden)
                      </span>
                    )}
                  </div>
                </div>

                {/* Associated Services Pills */}
                <div className="flex flex-wrap gap-1">
                  {(p.projectServices || []).map((s: any) => (
                    <span
                      key={s._id || s}
                      className="px-2 py-0.5 rounded-md bg-[#FAF8F5] border border-[#EAE3D2] text-[10px] text-[#4E4438] font-medium"
                    >
                      {s.name || "Service"}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#EAE3D2]/60 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        p.status === "published"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {p.status}
                    </span>
                    {p.isFeatured && (
                      <span className="text-emerald-700 font-bold text-[10px] flex items-center gap-0.5">
                        <CheckCircle className="w-3 h-3" /> Featured
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditModal(p);
                      }}
                      className="p-1.5 rounded-lg border border-[#D5C9B3] text-[#1D3124] hover:bg-[#F8F5EF]"
                      title="Edit Details"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteTarget({
                          id: p._id,
                          name:
                            p.showOwnerName && p.ownerName
                              ? `${p.ownerName} Residence`
                              : `${p.propertyType} - ${p.location}`,
                        });
                      }}
                      className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                      title="Delete Project"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Table for Desktop */}
          <div className="hidden md:block bg-white rounded-2xl border border-[#EAE3D2] overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#EAE3D2] bg-[#FAF8F5] text-[#4E4438] font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4">Project</th>
                    <th className="py-3.5 px-4">Location</th>
                    <th className="py-3.5 px-4">Associated Services</th>
                    <th className="py-3.5 px-4">Featured</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE3D2]/70 text-[#2C241D]">
                  {projects.map((p) => (
                    <tr
                      key={p._id}
                      className="hover:bg-[#FAF8F5]/60 transition-colors"
                      onClick={() => router.push(`/projects/${p._id}`)}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.coverImage}
                            alt={p.ownerName}
                            className="w-12 h-10 object-cover rounded-lg border border-[#D5C9B3] shrink-0"
                          />
                          <div>
                            <div className="font-semibold text-sm text-[#1D3124]">
                              {p.showOwnerName
                                ? `${p.ownerName} Residence`
                                : `${p.propertyType}`}
                            </div>
                            <div className="text-[11px] text-[#8A7B6A]">
                              {p.propertyType}{" "}
                              {!p.showOwnerName && "(Owner Name Hidden)"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-medium">{p.location}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {(p.projectServices || []).map((s: any) => (
                            <span
                              key={s._id || s}
                              className="px-1.5 py-0.5 rounded bg-[#EAE3D2] text-[10px] text-[#4E4438]"
                            >
                              {s.name || "Service"}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        {p.isFeatured ? (
                          <span className="text-emerald-700 font-bold flex items-center gap-1">
                            <CheckCircle className="w-3.5 h-3.5" /> Yes
                          </span>
                        ) : (
                          <span className="text-[#8A7B6A]">No</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                            p.status === "published"
                              ? "bg-emerald-100 text-emerald-800"
                              : p.status === "draft"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-stone-100 text-stone-700"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(p);
                            }}
                            className="p-1.5 rounded-lg border border-[#D5C9B3] hover:bg-[#F8F5EF] text-[#1D3124]"
                            title="Edit Project Details"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setDeleteTarget({
                                id: p._id,
                                name:
                                  p.showOwnerName && p.ownerName
                                    ? `${p.ownerName} Residence`
                                    : `${p.propertyType} - ${p.location}`,
                              });
                            }}
                            className="p-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-600"
                            title="Delete Project"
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
          </div>
        </>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2 sm:p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-xl sm:rounded-2xl w-full max-w-xl p-3 sm:p-6 shadow-2xl border border-[#D5C9B3] my-2 sm:my-8 max-h-[96dvh] sm:max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#EAE3D2]">
              <h2 className="text-lg font-serif font-bold text-[#1D3124]">
                {editingProject ? "Edit Project" : "Create New Project"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-[#8A7B6A] hover:text-[#1D3124]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 text-red-700 text-xs border border-red-200">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">
                  Owner Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.ownerName}
                  onChange={(e) =>
                    setFormData({ ...formData, ownerName: e.target.value })
                  }
                  placeholder="e.g. Rahul Thomas"
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#4E4438] mb-1">
                    Property Type
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.propertyType}
                    onChange={(e) =>
                      setFormData({ ...formData, propertyType: e.target.value })
                    }
                    placeholder="e.g. 3BHK Luxury Apartment"
                    className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#4E4438] mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.location}
                    onChange={(e) =>
                      setFormData({ ...formData, location: e.target.value })
                    }
                    placeholder="e.g. Kakkanad, Kochi"
                    className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                  />
                </div>
              </div>

              {/* Requirement 12: Services Multi-Select */}
              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">
                  Associated Design Services (Requirement 12)
                </label>
                <p className="text-[11px] text-[#8A7B6A] mb-2">
                  Select which services were rendered for this portfolio
                  residence.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {services.map((srv) => {
                    const isSelected = formData.projectServices.includes(
                      srv._id,
                    );
                    return (
                      <button
                        type="button"
                        key={srv._id}
                        onClick={() => toggleService(srv._id)}
                        className={`p-2.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                          isSelected
                            ? "bg-[#1D3124] text-white border-[#1D3124] shadow-xs"
                            : "bg-[#FAF8F5] text-[#2C241D] border-[#D5C9B3] hover:border-[#1D3124]"
                        }`}
                      >
                        <span className="font-semibold text-xs truncate">
                          {srv.name}
                        </span>
                        {isSelected && (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-[#E7DEC8]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Cloudinary Project Cover Image Upload (Requirement 5) */}
              <div>
                <CloudinaryImageUpload
                  label="Project Cover Image"
                  value={formData.coverImage}
                  onChange={(url) =>
                    setFormData({ ...formData, coverImage: url })
                  }
                  folder="newleaf/projects"
                  aspectHint="16:9 Landscape recommended"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Summary of the design concept, styling choices and client brief..."
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#4E4438] mb-1">
                    Publication Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full p-2.5 rounded-lg border border-[#D5C9B3] bg-white focus:ring-2 focus:ring-[#1D3124]"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div className="space-y-2 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-[#4E4438]">
                    <input
                      type="checkbox"
                      checked={formData.showOwnerName}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          showOwnerName: e.target.checked,
                        })
                      }
                      className="rounded text-[#1D3124] focus:ring-[#1D3124]"
                    />
                    <span>Show Owner Name on Public Site</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-medium text-[#4E4438]">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isFeatured: e.target.checked,
                        })
                      }
                      className="rounded text-[#1D3124] focus:ring-[#1D3124]"
                    />
                    <span>Feature on Homepage</span>
                  </label>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 pt-4 border-t border-[#EAE3D2]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-lg border border-[#D5C9B3] text-[#4E4438] hover:bg-[#F8F5EF]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || !formData.coverImage}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-[#1D3124] text-white font-semibold hover:bg-[#284231] shadow disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingProject
                      ? "Save Changes"
                      : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Project?"
        message={
          <>
            Are you sure you want to delete{" "}
            <span className="font-semibold text-[#1D3124]">
              &ldquo;{deleteTarget?.name}&rdquo;
            </span>
            ? All associated room shoots and photographs will also be
            permanently removed.
          </>
        }
        confirmText="Delete Project"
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
