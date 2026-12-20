import React from 'react';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { ContactInquiry } from '../../data/types';
import { formatDate } from '../../utils/formatters';

export const AdminInquiriesPage: React.FC = () => {
  const { inquiries, updateInquiry } = useStoreData();
  const { showToast } = useToast();

  const handleStatusChange = (inq: ContactInquiry, status: ContactInquiry['status']) => {
    updateInquiry({ ...inq, status });
    showToast(`Inquiry from ${inq.fullName} marked ${status}`, 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#C58917] mb-1">Customer Support Queue</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
          Contact Inquiries ({inquiries.length})
        </h1>
      </div>

      <div className="space-y-4">
        {inquiries.map((inq) => (
          <div
            key={inq.id}
            className="bg-white border border-[#2E5126]/10 rounded-xl p-5 space-y-3"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-semibold text-base text-[#2E5126]">{inq.subject}</h2>
                <p className="text-xs text-[#53654D]">
                  {inq.fullName} · {inq.email} ·{' '}
                  <span className="font-mono-tabular">+91 {inq.mobile}</span> ·{' '}
                  <span className="font-mono-tabular">{formatDate(inq.date)}</span>
                </p>
              </div>

              <select
                aria-label={`Status for inquiry ${inq.id}`}
                value={inq.status}
                onChange={(e) =>
                  handleStatusChange(inq, e.target.value as ContactInquiry['status'])
                }
                className="px-3 py-1.5 rounded-lg border border-[#2E5126]/20 text-xs font-medium bg-white self-start sm:self-auto"
              >
                <option value="New">New</option>
                <option value="In Review">In Review</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>

            <p className="text-sm text-[#2E5126] leading-relaxed bg-[#F7F9F4]/50 p-4 rounded-lg">
              {inq.message}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
