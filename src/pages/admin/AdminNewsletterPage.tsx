import React, { useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/formatters';

export const AdminNewsletterPage: React.FC = () => {
  const { subscribers, deleteSubscriber } = useStoreData();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');

  const filtered = subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  const exportCsv = () => {
    const header = 'Email,Subscribed Date,Source\n';
    const rows = subscribers
      .map((s) => `"${s.email}","${s.subscribedDate}","${s.source}"`)
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'natural-store-subscribers.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Exported subscribers CSV', 'success');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#C58917] mb-1">Seasonal Harvest Mailing List</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
            Newsletter Subscribers ({subscribers.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] self-start"
        >
          <Download className="w-4 h-4" />
          <span>Download CSV</span>
        </button>
      </div>

      <div className="bg-white border border-[#2E5126]/10 rounded-xl p-4">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#53654D] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subscriber email..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#2E5126]/15 text-sm focus:outline-none focus:border-[#C58917]"
          />
        </div>
      </div>

      <div className="bg-white border border-[#2E5126]/10 rounded-xl overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F7F5F0] text-[#53654D] border-b border-[#2E5126]/10">
            <tr>
              <th className="px-5 py-3.5 font-medium">Email Address</th>
              <th className="px-5 py-3.5 font-medium">Source</th>
              <th className="px-5 py-3.5 font-medium">Subscribed Date</th>
              <th className="px-5 py-3.5 font-medium text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2E5126]/8">
            {filtered.map((sub) => (
              <tr key={sub.id} className="hover:bg-[#F7F9F4]/40">
                <td className="px-5 py-3.5 font-medium text-[#2E5126]">{sub.email}</td>
                <td className="px-5 py-3.5 text-[#53654D]">{sub.source}</td>
                <td className="px-5 py-3.5 font-mono-tabular text-[#53654D]">
                  {formatDate(sub.subscribedDate)}
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      deleteSubscriber(sub.id);
                      showToast('Subscriber removed', 'info');
                    }}
                    aria-label={`Remove ${sub.email}`}
                    className="p-1.5 text-[#53654D] hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
