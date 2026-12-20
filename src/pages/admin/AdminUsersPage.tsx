import React, { useState } from 'react';
import { Eye, Search, X } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { UserProfile } from '../../data/types';
import { formatDate } from '../../utils/formatters';

export const AdminUsersPage: React.FC = () => {
  const { users, orders } = useStoreData();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Inactive'>('all');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchesQ =
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.mobile.includes(q);
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
    return matchesQ && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#C58917] mb-1">Customer Directory</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
          Registered Users ({users.length})
        </h1>
      </div>

      <div className="bg-white border border-[#2E5126]/10 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#53654D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by full name, email, or mobile..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#2E5126]/15 text-sm focus:outline-none focus:border-[#C58917]"
          />
        </div>
        <select
          aria-label="Filter users by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
          className="px-3 py-2 rounded-lg border border-[#2E5126]/15 text-xs font-medium bg-white"
        >
          <option value="all">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      <div className="bg-white border border-[#2E5126]/10 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F5F0] text-[#53654D] border-b border-[#2E5126]/10">
              <tr>
                <th className="px-5 py-3.5 font-medium">User</th>
                <th className="px-5 py-3.5 font-medium">Mobile</th>
                <th className="px-5 py-3.5 font-medium">Role</th>
                <th className="px-5 py-3.5 font-medium">Joined</th>
                <th className="px-5 py-3.5 font-medium">Status</th>
                <th className="px-5 py-3.5 font-medium text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2E5126]/8">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-[#F7F9F4]/40">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-sm text-[#2E5126]">{u.fullName}</p>
                    <p className="text-[11px] text-[#53654D]">{u.email}</p>
                  </td>
                  <td className="px-5 py-3.5 font-mono-tabular">+91 {u.mobile}</td>
                  <td className="px-5 py-3.5 capitalize">{u.role}</td>
                  <td className="px-5 py-3.5 font-mono-tabular text-[#53654D]">
                    {formatDate(u.joinedDate)}
                  </td>
                  <td className="px-5 py-3.5 font-medium">
                    <span className={u.status === 'Active' ? 'text-[#4F773E]' : 'text-[#53654D]'}>
                      {u.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedUser(u)}
                      className="inline-flex items-center gap-1 text-[#C58917] hover:text-[#2E5126] font-medium"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#2E5126]/10">
              <h2 className="font-display text-2xl font-semibold text-[#2E5126]">
                {selectedUser.fullName}
              </h2>
              <button type="button" onClick={() => setSelectedUser(null)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <dl className="space-y-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-[#53654D]">Email</dt>
                <dd className="font-medium">{selectedUser.email}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#53654D]">Mobile</dt>
                <dd className="font-mono-tabular">+91 {selectedUser.mobile}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#53654D]">Date of Birth</dt>
                <dd className="font-mono-tabular">{formatDate(selectedUser.dob)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#53654D]">Joined</dt>
                <dd className="font-mono-tabular">{formatDate(selectedUser.joinedDate)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#53654D]">Orders Placed</dt>
                <dd className="font-mono-tabular font-semibold">
                  {orders.filter((o) => o.userId === selectedUser.id).length}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
};
