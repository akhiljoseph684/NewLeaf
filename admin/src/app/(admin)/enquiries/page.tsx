"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import {
  Mail,
  Search,
  Trash2,
  Loader2,
  Phone,
  MapPin,
  Eye,
  X,
  CalendarDays,
  Hash,
  User,
  MessageSquare,
  BriefcaseBusiness,
} from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export default function EnquiriesPage() {
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedEnquiry, setSelectedEnquiry] = useState<any | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchEnquiries = async () => {
    try {
      setLoading(true);

      const params: any = {};

      if (statusFilter !== "all") {
        params.status = statusFilter;
      }

      if (search.trim()) {
        params.search = search.trim();
      }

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

  // Close popup using Escape key
  useEffect(() => {
    if (!selectedEnquiry) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedEnquiry(null);
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [selectedEnquiry]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await api.put(`/admin/enquiries/${id}`, {
        status: newStatus,
      });

      setEnquiries((prev) =>
        prev.map((e) => (e._id === id ? { ...e, status: newStatus } : e)),
      );

      if (selectedEnquiry?._id === id) {
        setSelectedEnquiry((prev: any) => ({
          ...prev,
          status: newStatus,
        }));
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

      if (selectedEnquiry?._id === deleteTarget.id) {
        setSelectedEnquiry(null);
      }

      setDeleteTarget(null);
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete enquiry");
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "new":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "contacted":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "in_progress":
        return "bg-purple-50 text-purple-700 border-purple-200";
      case "closed":
        return "bg-green-50 text-green-700 border-green-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const formatStatus = (status: string) => {
    return status
      ?.replace("_", " ")
      .replace(/\b\w/g, (char: string) => char.toUpperCase());
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1D3124]">
            Customer Enquiries
          </h1>

          <p className="text-xs text-[#6B5E4F] mt-1">
            Review design consultation requests, track follow-ups, and update
            lead pipeline status.
          </p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-2xl border border-[#EAE3D2] flex flex-col md:flex-row gap-4 justify-between items-center shadow-xs">
        <div className="relative w-full md:w-96">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchEnquiries()}
            placeholder="Search by client name, phone, or location..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-[#D5C9B3] text-xs focus:outline-none focus:ring-2 focus:ring-[#1D3124]"
          />

          <Search className="w-4 h-4 text-[#8A7B6A] absolute left-3 top-3" />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <span className="text-xs font-semibold text-[#8A7B6A]">
            Pipeline Stage:
          </span>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 md:flex-none px-3 py-2 rounded-xl border border-[#D5C9B3] text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-[#1D3124]"
          >
            <option value="all">All Enquiries</option>
            <option value="new">New / Unread</option>
            <option value="contacted">Contacted</option>
            <option value="in_progress">In Progress</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* Enquiries List */}
      <div className="bg-white rounded-2xl border border-[#EAE3D2] shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-16 flex items-center justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-[#1D3124]" />
          </div>
        ) : enquiries.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#8A7B6A]">
            <Mail className="w-9 h-9 mx-auto mb-3 opacity-40" />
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
                      className="cursor-pointer transition-colors hover:bg-[#FAF8F5]"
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
                            setDeleteTarget({
                              id: e._id,
                              name: e.name,
                            });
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
                  className="p-4 hover:bg-[#FAF8F5] transition-colors"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className="min-w-0 flex-1 cursor-pointer"
                      onClick={() => setSelectedEnquiry(e)}
                    >
                      <h3 className="font-semibold text-sm text-[#1D3124] truncate">
                        {e.name}
                      </h3>

                      <p className="text-[11px] text-[#8A7B6A] mt-1 font-mono">
                        {formatDate(e.createdAt)}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        setDeleteTarget({
                          id: e._id,
                          name: e.name,
                        })
                      }
                      className="shrink-0 p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                      aria-label={`Delete enquiry from ${e.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div
                    className="grid grid-cols-2 gap-4 mt-4 cursor-pointer"
                    onClick={() => setSelectedEnquiry(e)}
                  >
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

                  <div className="mt-4 pt-3 border-t border-[#EAE3D2]">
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

                  <button
                    onClick={() => setSelectedEnquiry(e)}
                    className="flex items-center justify-end gap-1 mt-3 w-full text-[11px] font-semibold text-[#1D3124]"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Details
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ====================================== */}
      {/* ENQUIRY DETAILS POPUP MODAL */}
      {/* ====================================== */}

      {selectedEnquiry && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-3 sm:p-5"
          onClick={() => setSelectedEnquiry(null)}
          role="presentation"
        >
          <div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden bg-white rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="enquiry-modal-title"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 sm:px-7 py-5 border-b border-[#EAE3D2] bg-[#FAF8F5]">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] font-bold text-[#8A7B6A]">
                  New Leaf Interiors
                </p>

                <h2
                  id="enquiry-modal-title"
                  className="text-lg sm:text-xl font-serif font-bold text-[#1D3124] mt-1"
                >
                  Enquiry Details
                </h2>

                <p className="text-[11px] text-[#8A7B6A] mt-1">
                  Complete customer consultation information
                </p>
              </div>

              <button
                onClick={() => setSelectedEnquiry(null)}
                className="p-2.5 rounded-full bg-white border border-[#EAE3D2] text-[#6B5E4F] hover:bg-[#F4EFE6] hover:text-[#1D3124] transition-colors"
                aria-label="Close enquiry details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-5 sm:p-7 space-y-6">
              {/* Reference and Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-bold text-[#8A7B6A] mb-1">
                    Reference Number
                  </p>

                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-[#1D3124]" />

                    <span className="font-mono text-sm font-bold text-[#1D3124]">
                      {selectedEnquiry.referenceNumber || "N/A"}
                    </span>
                  </div>
                </div>

                <span
                  className={`w-fit px-3 py-1.5 rounded-full border text-[10px] font-bold ${getStatusStyle(
                    selectedEnquiry.status,
                  )}`}
                >
                  {formatStatus(selectedEnquiry.status)}
                </span>
              </div>

              {/* Customer Information */}
              <div>
                <h3 className="text-xs uppercase tracking-wider font-bold text-[#1D3124] mb-4 flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Customer Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EAE3D2]">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-[#8A7B6A] mb-2">
                      Full Name
                    </p>

                    <p className="text-sm font-semibold text-[#1D3124] break-words">
                      {selectedEnquiry.name}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EAE3D2]">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-[#8A7B6A] mb-2">
                      Phone Number
                    </p>

                    <a
                      href={`tel:${selectedEnquiry.phone}`}
                      className="flex items-center gap-2 text-sm font-semibold text-[#1D3124] hover:underline break-all"
                    >
                      <Phone className="w-4 h-4 shrink-0" />
                      {selectedEnquiry.phone}
                    </a>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EAE3D2] sm:col-span-2">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-[#8A7B6A] mb-2">
                      Email Address
                    </p>

                    {selectedEnquiry.email ? (
                      <a
                        href={`mailto:${selectedEnquiry.email}`}
                        className="flex items-center gap-2 text-sm font-medium text-[#1D3124] hover:underline break-all"
                      >
                        <Mail className="w-4 h-4 shrink-0" />
                        {selectedEnquiry.email}
                      </a>
                    ) : (
                      <p className="text-sm text-[#8A7B6A]">Not provided</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Project Information */}
              <div>
                <h3 className="text-xs uppercase tracking-wider font-bold text-[#1D3124] mb-4 flex items-center gap-2">
                  <BriefcaseBusiness className="w-4 h-4" />
                  Project Information
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EAE3D2]">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-[#8A7B6A] mb-2">
                      Interested Service
                    </p>

                    <p className="text-sm font-semibold text-[#1D3124] break-words">
                      {selectedEnquiry.interestedService ||
                        "General Consultation"}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAF8F5] border border-[#EAE3D2]">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-[#8A7B6A] mb-2">
                      Project Location
                    </p>

                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#1D3124] shrink-0 mt-0.5" />

                      <p className="text-sm font-medium text-[#4E4438] break-words">
                        {selectedEnquiry.projectLocation || "Not provided"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Customer Message */}
              <div>
                <h3 className="text-xs uppercase tracking-wider font-bold text-[#1D3124] mb-3 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Customer Message
                </h3>

                <div className="p-4 sm:p-5 rounded-xl bg-[#FAF8F5] border border-[#EAE3D2]">
                  <p className="text-sm text-[#4E4438] leading-relaxed whitespace-pre-wrap break-words">
                    {selectedEnquiry.message || "No message provided."}
                  </p>
                </div>
              </div>

              {/* Received Date */}
              <div className="flex items-center gap-2 text-xs text-[#8A7B6A] border-t border-[#EAE3D2] pt-4">
                <CalendarDays className="w-4 h-4" />

                <span>
                  Received on: {formatDate(selectedEnquiry.createdAt)}
                </span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-[#EAE3D2] bg-[#FAF8F5] px-5 sm:px-7 py-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="w-full sm:w-auto">
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-[#8A7B6A] mb-2">
                    Update Enquiry Status
                  </label>

                  <select
                    value={selectedEnquiry.status}
                    onChange={(e) =>
                      handleStatusChange(selectedEnquiry._id, e.target.value)
                    }
                    className="w-full sm:w-48 px-3 py-2.5 rounded-lg border border-[#D5C9B3] bg-white text-xs font-semibold text-[#1D3124] outline-none focus:ring-2 focus:ring-[#1D3124]/20"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="in_progress">In Progress</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <div className="flex items-center gap-2 sm:pt-5">
                  <button
                    onClick={() => {
                      setDeleteTarget({
                        id: selectedEnquiry._id,
                        name: selectedEnquiry.name,
                      });
                    }}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-red-200 text-red-600 text-xs font-semibold hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>

                  <button
                    onClick={() => setSelectedEnquiry(null)}
                    className="flex-1 sm:flex-none px-5 py-2.5 rounded-lg bg-[#1D3124] text-white text-xs font-semibold hover:bg-[#294632] transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Enquiry?"
        message={
          <>
            Are you sure you want to delete the enquiry from{" "}
            <span className="font-semibold text-[#1D3124]">
              &ldquo;{deleteTarget?.name}&rdquo;
            </span>
            ? This action cannot be undone.
          </>
        }
        confirmText="Delete Enquiry"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => {
          if (!isDeleting) {
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
