import React from 'react';
import { Link } from 'react-router-dom';
import { HoneyDropIcon } from '../../assets/icons/HoneyIcons';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) => {
  return (
    <div className="bg-white border border-[#2E5126]/10 rounded-xl px-6 py-14 text-center max-w-lg mx-auto">
      <div className="w-12 h-12 rounded-full bg-[#F7F9F4] text-[#C58917] flex items-center justify-center mx-auto mb-4">
        <HoneyDropIcon className="w-6 h-6" />
      </div>
      <h3 className="font-display text-2xl font-semibold text-[#2E5126] mb-2">{title}</h3>
      <p className="text-sm text-[#53654D] leading-relaxed mb-6">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium rounded-lg bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors whitespace-nowrap"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center justify-center px-6 py-2.5 text-sm font-medium rounded-lg bg-[#2E5126] text-[#F7F9F4] hover:bg-[#C58917] transition-colors whitespace-nowrap"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
