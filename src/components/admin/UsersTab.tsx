'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  UserPlus,
  Shield,
  ShieldOff,
  Trash2,
  X,
  Check,
  KeyRound,
} from 'lucide-react';
import { Role } from '@/lib/types';
import { useAuth } from '@/components/AuthContext';
import { useLanguage } from '@/components/LanguageContext';

interface AdminUserRow {
  id: string;
  username: string;
  name: string;
  email: string;
  phone?: string;
  image?: string;
  provider: string;
  role: Role;
  permissions: string[];
  ordersCount: number;
  createdAt: string;
}

export default function UsersTab() {
  const { user: currentUser, isSuperAdmin, refreshUser } = useAuth();
  const { lang } = useLanguage();

  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Create new admin modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<Role>('ADMIN');
  const [newPerms, setNewPerms] = useState<string[]>(['products', 'orders', 'settings']);
  const [creating, setCreating] = useState(false);

  // Own profile editor
  const [myName, setMyName] = useState(currentUser?.name || '');
  const [myUsername, setMyUsername] = useState(currentUser?.username || '');
  const [myPassword, setMyPassword] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users', { cache: 'no-store' });
      const data = await res.json();
      if (data.success) setUsers(data.users || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (currentUser) {
      setMyName(currentUser.name);
      setMyUsername(currentUser.username);
    }
  }, [currentUser]);

  const showToast = (okMsg: string) => {
    setError('');
    setMessage(okMsg);
    setTimeout(() => setMessage(''), 3500);
  };

  const handleRoleChange = async (target: AdminUserRow, nextRole: Role) => {
    setError('');
    const res = await fetch(`/api/admin/users/${target.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role: nextRole,
        permissions:
          nextRole === 'SUPER_ADMIN'
            ? ['products', 'orders', 'settings', 'admins']
            : nextRole === 'ADMIN'
              ? ['products', 'orders', 'settings', 'admins']
              : [],
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setError(data.error || 'Could not update role');
      return;
    }
    showToast(`Updated ${target.name} to ${nextRole}`);
    await loadUsers();
  };

  const handleDeleteUser = async (target: AdminUserRow) => {
    if (!window.confirm(`Remove user "${target.name}" (${target.email})?`)) return;
    setError('');
    const res = await fetch(`/api/admin/users/${target.id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setError(data.error || 'Could not delete user');
      return;
    }
    showToast(`Removed ${target.name}`);
    await loadUsers();
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError('');
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          username: newUsername,
          email: newEmail,
          password: newPassword,
          role: newRole,
          permissions: newPerms,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not create admin account');
      }
      setCreateOpen(false);
      setNewName('');
      setNewUsername('');
      setNewEmail('');
      setNewPassword('');
      showToast(`Created admin account "${data.user.username}"`);
      await loadUsers();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setError('');
    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: myName,
          username: myUsername,
          password: myPassword || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Could not update credentials');
      }
      setMyPassword('');
      await refreshUser();
      await loadUsers();
      showToast('Admin credentials updated');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const togglePerm = (perm: string) => {
    setNewPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl text-ivory">
            {lang === 'ar' ? 'المشرفون والمستخدمون' : 'Admins & registered users'}
          </h2>
          <p className="text-xs text-sand mt-0.5">
            {lang === 'ar'
              ? 'قم بترقية أي مستخدم مسجل (بما في ذلك مستخدمي جوجل) ليصبح مشرفاً أو أنشئ حساب إدارة جديد.'
              : 'Promote any registered customer (including Google sign-in users) to Admin, or create a dedicated admin account.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="btn-gold px-5 py-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>{lang === 'ar' ? 'إنشاء حساب مشرف جديد' : 'Create new admin'}</span>
        </button>
      </div>

      {message && (
        <div className="p-3.5 rounded-md bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-md bg-red-950/40 border border-red-500/40 text-xs text-red-200">
          {error}
        </div>
      )}

      {/* Users & Admins Table */}
      <div className="rounded-lg border border-gold/20 bg-velvet overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead className="border-b border-gold/15 bg-obsidian text-xs text-sand">
            <tr>
              <th className="py-3.5 px-4 text-start font-medium">User</th>
              <th className="py-3.5 px-4 text-start font-medium">Provider</th>
              <th className="py-3.5 px-4 text-start font-medium">Role</th>
              <th className="py-3.5 px-4 text-start font-medium">Orders</th>
              <th className="py-3.5 px-4 text-end font-medium">Admin access</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gold/10">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-10 text-center text-xs text-sand">
                  Loading users...
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const isSelf = u.id === currentUser?.id;
                return (
                  <tr key={u.id} className="hover:bg-atelier/60">
                    <td className="py-3 px-4">
                      <p className="font-medium text-ivory">
                        {u.name} {isSelf && <span className="text-xs text-gold">(You)</span>}
                      </p>
                      <p className="text-xs text-sand" dir="ltr">
                        @{u.username} — {u.email}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-sand capitalize">{u.provider}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded text-xs font-medium ${
                          u.role === 'SUPER_ADMIN'
                            ? 'bg-gold/20 text-gold border border-gold/40'
                            : u.role === 'ADMIN'
                              ? 'bg-sky-950/50 text-sky-300 border border-sky-500/35'
                              : 'bg-obsidian text-sand border border-gold/15'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-ivory">{u.ordersCount}</td>
                    <td className="py-3 px-4 text-end whitespace-nowrap space-x-2 rtl:space-x-reverse">
                      {!isSelf && u.role === 'USER' && (
                        <button
                          type="button"
                          onClick={() => handleRoleChange(u, 'ADMIN')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-gold/35 text-xs text-gold hover:bg-gold hover:text-obsidian transition-colors"
                        >
                          <Shield className="w-3.5 h-3.5" />
                          <span>Make Admin</span>
                        </button>
                      )}

                      {!isSelf && u.role === 'ADMIN' && (
                        <>
                          {isSuperAdmin && (
                            <button
                              type="button"
                              onClick={() => handleRoleChange(u, 'SUPER_ADMIN')}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-gold/30 text-xs text-gold hover:bg-gold hover:text-obsidian"
                            >
                              Super Admin
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRoleChange(u, 'USER')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-amber-500/30 text-xs text-amber-300 hover:bg-amber-950/50"
                          >
                            <ShieldOff className="w-3.5 h-3.5" />
                            <span>Revoke</span>
                          </button>
                        </>
                      )}

                      {!isSelf && u.role === 'SUPER_ADMIN' && isSuperAdmin && (
                        <button
                          type="button"
                          onClick={() => handleRoleChange(u, 'ADMIN')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-amber-500/30 text-xs text-amber-300 hover:bg-amber-950/50"
                        >
                          Demote to Admin
                        </button>
                      )}

                      {!isSelf && (u.role !== 'SUPER_ADMIN' || isSuperAdmin) && (
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u)}
                          className="p-1.5 rounded border border-red-500/25 text-red-300 hover:bg-red-950/50 align-middle"
                          aria-label="Delete user"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Own Admin Profile & Password Update */}
      <form
        onSubmit={handleSaveProfile}
        className="p-6 rounded-lg bg-velvet border border-gold/20 space-y-4 max-w-2xl"
      >
        <div className="flex items-center gap-2 text-gold">
          <KeyRound className="w-4 h-4" />
          <h3 className="font-display text-2xl text-ivory">
            {lang === 'ar' ? 'تعديل بيانات حسابي الإداري' : 'Update my admin credentials'}
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-sand block mb-1">Display Name</label>
            <input
              required
              value={myName}
              onChange={(e) => setMyName(e.target.value)}
              className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
            />
          </div>
          <div>
            <label className="text-xs text-sand block mb-1">Admin Username</label>
            <input
              required
              dir="ltr"
              value={myUsername}
              onChange={(e) => setMyUsername(e.target.value)}
              className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
            />
          </div>
          <div>
            <label className="text-xs text-sand block mb-1">New Password (optional)</label>
            <input
              type="password"
              dir="ltr"
              minLength={6}
              value={myPassword}
              onChange={(e) => setMyPassword(e.target.value)}
              placeholder="Leave blank to keep"
              className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={savingProfile}
          className="btn-gold px-5 py-2.5 rounded-md text-xs font-semibold disabled:opacity-50"
        >
          {savingProfile ? 'Saving...' : 'Save my credentials'}
        </button>
      </form>

      {/* Create New Admin Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-lg bg-velvet border border-gold/30 p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-gold/15 pb-3">
              <h3 className="font-display text-2xl text-ivory">Create new admin account</h3>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1 text-sand hover:text-ivory"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-sand block mb-1">Display Name *</label>
                  <input
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Store Manager"
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="text-xs text-sand block mb-1">Username *</label>
                  <input
                    required
                    dir="ltr"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="manager_areeq"
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-sand block mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    dir="ltr"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
                <div>
                  <label className="text-xs text-sand block mb-1">Password *</label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    dir="ltr"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-sand block mb-1">Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as Role)}
                  className="w-full px-3.5 py-2 rounded bg-obsidian border border-gold/20 text-sm text-ivory"
                >
                  <option value="ADMIN">Admin</option>
                  {isSuperAdmin && <option value="SUPER_ADMIN">Super Admin (Full Control + Backup)</option>}
                </select>
              </div>

              {newRole === 'ADMIN' && (
                <div className="space-y-2">
                  <p className="text-xs text-sand">Permissions</p>
                  <div className="flex flex-wrap gap-3 text-xs text-ivory">
                    {['products', 'orders', 'settings', 'admins'].map((perm) => (
                      <label key={perm} className="inline-flex items-center gap-1.5 cursor-pointer capitalize">
                        <input
                          type="checkbox"
                          checked={newPerms.includes(perm)}
                          onChange={() => togglePerm(perm)}
                          className="accent-gold"
                        />
                        <span>{perm}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2 border-t border-gold/15">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded border border-gold/20 text-xs text-sand"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="btn-gold px-5 py-2 rounded text-xs font-semibold disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
