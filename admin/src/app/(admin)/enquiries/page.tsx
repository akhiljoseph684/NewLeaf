"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import {
  Mail,
  Search,
  Trash2,
  CheckCircle2,
  Loader2,
  Phone,
  MapPin,
  Eye,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedEnquiry, setSelectedEnquiry] = useState<any | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (statusFilter !== "all") params.status = statusFilter;
      if (search.trim()) params.search = search.trim();

      const res = await api.get("/admin/enquiries", { params });
      if (res.data?.success) {
        setEnquiries(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load enquiries", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, [statusFilter]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await api.put(`/admin/enquiries/${id}`, { status: newStatus });
      setEnquiries((prev) =>
        prev.map((e) => (e._id === id ? { ...e, status: newStatus } : e)),
      );
      if (selectedEnquiry?._id === id) {
        setSelectedEnquiry((prev: any) => ({ ...prev, status: newStatus }));
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update enquiry status");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api.delete(`/admin/enquiries/${deleteTarget.id}`);
      setEnquiries((prev) => prev.filter((e) => e._id !== deleteTarget.id));
      if (selectedEnquiry?._id === deleteTarget.id) setSelectedEnquiry(null);
      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete enquiry");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1D3124]">
            Customer Enquiries
          </h1>
          <p className="text-xs text-[#6B5E4F] mt-0.5">
            Review design consultation requests, track follow-ups, and update
            lead pipeline status.
          </p>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white p-4 rounded-2xl border border-[#EAE3D2] flex flex-col md:flex-row gap-4 justify-between items-center shadow-xs">
        <div className="relative w-full md:w-96">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchEnquiries()}
            placeholder="Search by client name, phone, or location..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-[#D5C9B3] text-xs focus:outline-none focus:ring-2 focus:ring-[#1D3124]"
          />
          <Search className="w-4 h-4 text-[#8A7B6A] absolute left-3 top-2.5" />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <span className="text-xs font-semibold text-[#8A7B6A]">
            Pipeline Stage:
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-[#D5C9B3] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#1D3124] bg-white"
          >
            <option value="all">All Enquiries</option>
            <option value="new">New / Unread</option>
            <option value="contacted">Contacted</option>
            <option value="in_progress">In Progress</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Enquiries Layout (Table + Side Drawer preview) */}

      {/* Enquiries Layout (Responsive Table + Details) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-6">
        {/* Enquiries List */}
        <div className="lg:col-span-2 min-w-0 bg-white rounded-2xl border border-[#EAE3D2] shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-16 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#1D3124]" />
            </div>
          ) : enquiries.length === 0 ? (
            <div className="p-12 text-center text-sm text-[#8A7B6A]">
              <Mail className="w-8 h-8 mx-auto mb-3 opacity-40" />
              No enquiries found.
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#EAE3D2] bg-[#FAF8F5] text-[#4E4438] font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-4 px-5">Client</th>
                      <th className="py-4 px-5">Location</th>
                      <th className="py-4 px-5">Service</th>
                      <th className="py-4 px-5">Stage</th>
                      <th className="py-4 px-5 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#EAE3D2]/70 text-[#2C241D]">
                    {enquiries.map((e) => (
                      <tr
                        key={e._id}
                        onClick={() => setSelectedEnquiry(e)}
                        className={`cursor-pointer transition-colors hover:bg-[#FAF8F5] ${
                          selectedEnquiry?._id === e._id
                            ? "bg-[#F4EFE6]"
                            : "bg-white"
                        }`}
                      >
                        <td className="py-4 px-5">
                          <span className="font-semibold text-sm text-[#1D3124] block">
                            {e.name}
                          </span>
                          <span className="text-[11px] text-[#8A7B6A] font-mono">
                            {formatDate(e.createdAt)}
                          </span>
                        </td>

                        <td className="py-4 px-5 text-xs font-medium text-[#4E4438] max-w-[150px]">
                          <span className="line-clamp-2">
                            {e.projectLocation}
                          </span>
                        </td>

                        <td className="py-4 px-5 text-xs text-[#4E4438] max-w-[150px]">
                          <span className="line-clamp-2">
                            {e.interestedService || "General Consultation"}
                          </span>
                        </td>

                        <td className="py-4 px-5">
                          <select
                            value={e.status}
                            onClick={(evt) => evt.stopPropagation()}
                            onChange={(evt) =>
                              handleStatusChange(e._id, evt.target.value)
                            }
                            className="w-full max-w-[130px] px-2 py-2 rounded-lg border border-[#D5C9B3] text-[11px] font-semibold bg-white outline-none focus:ring-2 focus:ring-[#1D3124]/20"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="in_progress">In Progress</option>
                            <option value="closed">Closed</option>
                          </select>
                        </td>

                        <td className="py-4 px-5 text-right">
                          <button
                            onClick={(evt) => {
                              evt.stopPropagation();
                              setDeleteTarget({ id: e._id, name: e.name });
                            }}
                            className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                            aria-label={`Delete enquiry from ${e.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Enquiry Cards */}
              <div className="md:hidden divide-y divide-[#EAE3D2]/70">
                {enquiries.map((e) => (
                  <div
                    key={e._id}
                    onClick={() => setSelectedEnquiry(e)}
                    className={`p-4 cursor-pointer transition-colors ${
                      selectedEnquiry?._id === e._id
                        ? "bg-[#F4EFE6]"
                        : "bg-white hover:bg-[#FAF8F5]"
                    }`}
                  >
                    {/* Client Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-sm text-[#1D3124] truncate">
                          {e.name}
                        </h3>
                        <p className="text-[11px] text-[#8A7B6A] mt-1 font-mono">
                          {formatDate(e.createdAt)}
                        </p>
                      </div>

                      <button
                        onClick={(evt) => {
                          evt.stopPropagation();
                          setDeleteTarget({ id: e._id, name: e.name });
                        }}
                        className="shrink-0 p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                        aria-label={`Delete enquiry from ${e.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Client Information */}
                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider font-bold text-[#8A7B6A] mb-1">
                          Location
                        </p>
                        <p className="text-xs text-[#2C241D] break-words">
                          {e.projectLocation}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider font-bold text-[#8A7B6A] mb-1">
                          Service
                        </p>
                        <p className="text-xs text-[#4E4438] break-words">
                          {e.interestedService || "General Consultation"}
                        </p>
                      </div>
                    </div>

                    {/* Status */}
                    <div
                      onClick={(evt) => evt.stopPropagation()}
                      className="mt-4 pt-3 border-t border-[#EAE3D2]"
                    >
                      <label className="block text-[10px] uppercase tracking-wider font-bold text-[#8A7B6A] mb-2">
                        Enquiry Stage
                      </label>

                      <select
                        value={e.status}
                        onChange={(evt) =>
                          handleStatusChange(e._id, evt.target.value)
                        }
                        className="w-full px-3 py-2.5 rounded-lg border border-[#D5C9B3] text-xs font-semibold bg-white outline-none focus:ring-2 focus:ring-[#1D3124]/20"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="in_progress">In Progress</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>

                    {/* View Details */}
                    <div className="flex items-center justify-end gap-1 mt-3 text-[11px] font-semibold text-[#1D3124]">
                      <Eye className="w-3.5 h-3.5" />
                      View Details
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Selected Enquiry Details Card */}
        <div className="bg-white rounded-2xl border border-[#EAE3D2] p-5 sm:p-6 shadow-xs h-fit space-y-4 min-w-0">
          <div className="flex items-center justify-between pb-3 border-b border-[#EAE3D2]">
            <h2 className="font-serif font-bold text-base text-[#1D3124]">
              Enquiry Inspection
            </h2>

            {selectedEnquiry && (
              <span className="text-[10px] font-semibold text-[#1D3124] bg-[#F4EFE6] px-2.5 py-1 rounded-full">
                Selected
              </span>
            )}
          </div>

          {selectedEnquiry ? (
            <div className="space-y-4 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#8A7B6A] block mb-1">
                  Reference Code
                </span>
                <span className="font-mono text-sm font-bold text-[#1D3124]">
                  {selectedEnquiry.referenceNumber}
                </span>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#8A7B6A] block mb-1">
                  Client Name
                </span>
                <span className="text-sm font-semibold text-[#2C241D]">
                  {selectedEnquiry.name}
                </span>
              </div>

              <div className="flex items-start gap-2 min-w-0">
                <Phone className="w-3.5 h-3.5 text-[#1D3124] shrink-0 mt-0.5" />
                <a
                  href={`tel:${selectedEnquiry.phone}`}
                  className="font-medium text-[#1D3124] hover:underline break-all"
                >
                  {selectedEnquiry.phone}
                </a>
              </div>

              {selectedEnquiry.email && (
                <div className="flex items-start gap-2 min-w-0">
                  <Mail className="w-3.5 h-3.5 text-[#1D3124] shrink-0 mt-0.5" />
                  <a
                    href={`mailto:${selectedEnquiry.email}`}
                    className="font-medium text-[#1D3124] hover:underline break-all"
                  >
                    {selectedEnquiry.email}
                  </a>
                </div>
              )}

              <div className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#1D3124] shrink-0 mt-0.5" />
                <span className="text-[#4E4438] break-words">
                  {selectedEnquiry.projectLocation}
                </span>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#8A7B6A] block mb-2">
                  Client Message
                </span>
                <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#EAE3D2] text-[#4E4438] whitespace-pre-wrap leading-relaxed break-words">
                  {selectedEnquiry.message}
                </div>
              </div>

              <div className="pt-3 border-t border-[#EAE3D2] text-[11px] text-[#8A7B6A]">
                Received on: {formatDate(selectedEnquiry.createdAt)}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center">
              <Eye className="w-8 h-8 mx-auto mb-3 text-[#D5C9B3]" />
              <p className="text-xs text-[#8A7B6A] leading-relaxed">
                Select an enquiry from the list to view its complete
                consultation details.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Enquiry?"
        message={
          <>
            Are you sure you want to delete the enquiry from <span className="font-semibold text-[#1D3124]">&ldquo;{deleteTarget?.name}&rdquo;</span>? This action cannot be undone.
          </>
        }
        confirmText="Delete Enquiry"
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
