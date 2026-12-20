import React from 'react';
import { Star, Trash2 } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import { useToast } from '../../context/ToastContext';
import { CustomerReview } from '../../data/types';
import { formatDate } from '../../utils/formatters';

export const AdminReviewsPage: React.FC = () => {
  const { reviews, updateReview, deleteReview } = useStoreData();
  const { showToast } = useToast();

  const setStatus = (rev: CustomerReview, status: CustomerReview['status']) => {
    updateReview({ ...rev, status });
    showToast(`Review by ${rev.customerName} marked ${status}`, 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold text-[#C58917] mb-1">Social Proof Moderation</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2E5126]">
          Customer Reviews ({reviews.length})
        </h1>
      </div>

      <div className="space-y-4">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="bg-white border border-[#2E5126]/10 rounded-xl p-5 flex flex-col md:flex-row md:items-start justify-between gap-4"
          >
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#53654D]">
                <span className="font-semibold text-sm text-[#2E5126]">{rev.customerName}</span>
                <span>·</span>
                <span>{rev.location}</span>
                <span>·</span>
                <span className="font-mono-tabular">{formatDate(rev.date)}</span>
                <span>·</span>
                <span
                  className={`font-medium ${
                    rev.status === 'Approved'
                      ? 'text-[#4F773E]'
                      : rev.status === 'Pending'
                      ? 'text-[#C58917]'
                      : 'text-[#53654D]'
                  }`}
                >
                  {rev.status}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {Array.from({ length: rev.rating }).map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-[#E6A817] text-[#E6A817]" />
                ))}
                <span className="text-xs text-[#C58917] ml-2 font-medium">{rev.productName}</span>
              </div>
              <p className="text-sm text-[#2E5126] leading-relaxed">“{rev.comment}”</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {rev.status !== 'Approved' && (
                <button
                  type="button"
                  onClick={() => setStatus(rev, 'Approved')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#4F773E] text-white hover:opacity-90"
                >
                  Approve
                </button>
              )}
              {rev.status !== 'Hidden' && (
                <button
                  type="button"
                  onClick={() => setStatus(rev, 'Hidden')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-[#2E5126]/20 text-[#2E5126] hover:bg-[#F7F9F4]"
                >
                  Hide
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  deleteReview(rev.id);
                  showToast('Review removed', 'info');
                }}
                aria-label="Delete review"
                className="p-2 text-[#53654D] hover:text-red-700"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
