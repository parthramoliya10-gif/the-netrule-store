import React from 'react';
import { evaluatePasswordStrength } from '../../utils/validators';

interface PasswordStrengthMeterProps {
  password: string;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ password }) => {
  if (!password) return null;
  const { score, label, colorClass } = evaluatePasswordStrength(password);

  return (
    <div className="mt-2">
      <div className="grid grid-cols-4 gap-1.5 mb-1">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors ${
              step <= score ? colorClass : 'bg-[#2E5126]/10'
            }`}
          />
        ))}
      </div>
      <p className="text-xs text-[#53654D]">
        Password strength: <span className="font-medium text-[#2E5126]">{label}</span>
      </p>
    </div>
  );
};
