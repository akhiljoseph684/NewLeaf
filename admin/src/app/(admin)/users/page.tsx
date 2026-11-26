'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Users, Plus, Trash2, Shield, Loader2, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<any | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    role: 'ADMIN',
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/users');
      if (res.data?.success) {
        setUsers(res.data.data);
      }
    } catch (err: any) {
      console.error('Failed to load admin users', err);
      setActionError(err.response?.data?.message || 'Failed to load administrative users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openCreateModal = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      role: 'ADMIN',
    });
    setFormError('');
    setIsModalOpen(true);
  };

  // Requirement 17: Super Admin Role Protection & Safe User Refresh
  const handleRoleChange = async (targetUser: any, newRole: string) => {
    if (targetUser.role === 'SUPER_ADMIN') {
      alert('Security policy violation: Protected SUPER_ADMIN accounts cannot be demoted.');
      return;
    }

    setActionError('');
    setActionSuccess('');

    try {
      const res = await api.put(`/admin/users/${targetUser._id}`, { role: newRole });
      if (res.data?.success && res.data.data) {
        const updated = res.data.data;
        // Reliably update the list without blanking out users
        setUsers((prev) => prev.map((u) => (u._id === targetUser._id ? updated : u)));
        setActionSuccess(`Role for ${targetUser.username} updated to ${newRole}.`);
        setTimeout(() => setActionSuccess(''), 4000);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to update user role.';
      setActionError(msg);
      // Keep existing users in state; re-fetch silently if desired
      fetchUsers();
    }
  };

  const handleDelete = (targetUser: any) => {
    if (targetUser.role === 'SUPER_ADMIN') {
      alert('Security policy violation: Protected SUPER_ADMIN accounts cannot be deleted.');
      return;
    }
    setDeleteTarget(targetUser);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setActionError('');
    setActionSuccess('');

    try {
      await api.delete(`/admin/users/${deleteTarget._id}`);
      setUsers((prev) => prev.filter((u) => u._id !== deleteTarget._id));
      setActionSuccess(`User ${deleteTarget.username} removed successfully.`);
      setTimeout(() => setActionSuccess(''), 4000);
      setDeleteTarget(null);
    } catch (err: any) {
      setActionError(err.response?.data?.message || 'Failed to delete user.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    try {
      await api.post('/admin/users', formData);
      setIsModalOpen(false);
      fetchUsers();
      setActionSuccess(`Administrator account "${formData.username}" created successfully.`);
      setTimeout(() => setActionSuccess(''), 4000);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Failed to create admin user');
    } finally {
      setSaving(false);
    }
  };

  if (currentUser?.role !== 'SUPER_ADMIN') {
    return (
      <div className="p-8 text-center text-sm text-[#8A7B6A] bg-white rounded-2xl border border-[#EAE3D2]">
        Access restricted. Only authenticated SUPER_ADMIN accounts have privilege to manage administrators.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#1D3124]">Admin Users & Access Control</h1>
          <p className="text-xs text-[#6B5E4F] mt-0.5">
            Manage administrative personnel, roles (SUPER_ADMIN, ADMIN, EDITOR), and enforce role protection.
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D3124] text-white text-xs font-semibold hover:bg-[#284231] shadow transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Admin User</span>
        </button>
      </div>

      {actionSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-[#EAE3D2] overflow-hidden shadow-xs">
        {loading ? (
          <div className="p-16 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#1D3124]" />
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#8A7B6A]">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#EAE3D2] bg-[#FAF8F5] text-[#4E4438] font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Role & Permissions</th>
                  <th className="py-3.5 px-4">Joined Date</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE3D2]/70 text-[#2C241D]">
                {users.map((u) => {
                  const isSuperAdmin = u.role === 'SUPER_ADMIN';

                  return (
                    <tr key={u._id} className="hover:bg-[#FAF8F5]/60 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#1D3124] text-[#E7DEC8] flex items-center justify-center font-bold text-xs shrink-0">
                            {u.username[0].toUpperCase()}
                          </div>
                          <div>
                            <span className="font-semibold text-sm text-[#1D3124] block">{u.username}</span>
                            {u._id === currentUser?._id && (
                              <span className="text-[10px] text-emerald-700 font-semibold">(Your Current Session)</span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#4E4438]">{u.email}</td>
                      <td className="py-3.5 px-4">
                        {isSuperAdmin ? (
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1D3124] text-[#E7DEC8] text-[10px] font-bold uppercase tracking-wider shadow-xs">
                            <Shield className="w-3 h-3 text-amber-400" />
                            <span>SUPER_ADMIN (Protected)</span>
                          </div>
                        ) : (
                          <select
                            value={u.role}
                            onChange={(e) => handleRoleChange(u, e.target.value)}
                            className="px-2.5 py-1 rounded-lg border border-[#D5C9B3] text-xs font-semibold bg-white focus:outline-none focus:ring-1 focus:ring-[#1D3124]"
                          >
                            <option value="ADMIN">ADMIN</option>
                            <option value="EDITOR">EDITOR</option>
                          </select>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-[#8A7B6A]">{formatDate(u.createdAt)}</td>
                      <td className="py-3.5 px-4 text-right">
                        {!isSuperAdmin ? (
                          <button
                            onClick={() => handleDelete(u)}
                            disabled={u._id === currentUser?._id}
                            className="p-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-30 disabled:cursor-not-allowed"
                            title="Remove Administrator"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <span className="text-[11px] text-stone-400 italic">Protected</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#D5C9B3] my-8">
            <div className="flex items-center justify-between pb-3 border-b border-[#EAE3D2]">
              <h3 className="font-serif font-bold text-base text-[#1D3124]">Create Administrator</h3>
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
                <label className="block font-semibold text-[#4E4438] mb-1">Username</label>
                <input
                  type="text"
                  required
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="e.g. manu_designer"
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="e.g. staff@newleaf-interior.in"
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">Password</label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Min 8 characters"
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] focus:ring-2 focus:ring-[#1D3124]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#4E4438] mb-1">Administrative Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-[#D5C9B3] bg-white focus:ring-2 focus:ring-[#1D3124]"
                >
                  <option value="ADMIN">ADMIN (Full Content & Portfolio Control)</option>
                  <option value="EDITOR">EDITOR (Drafts & Enquiries)</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN (All Access + User Admin)</option>
                </select>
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
                  disabled={saving}
                  className="px-5 py-2 rounded-lg bg-[#1D3124] text-white font-semibold hover:bg-[#284231] shadow disabled:opacity-50"
                >
                  {saving ? 'Creating...' : 'Create Administrator'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Delete Admin User?"
        message={
          <>
            Are you sure you want to delete administrator <span className="font-semibold text-[#1D3124]">&ldquo;{deleteTarget?.username}&rdquo;</span>? They will lose access to the administrative dashboard.
          </>
        }
        confirmText="Delete User"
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
