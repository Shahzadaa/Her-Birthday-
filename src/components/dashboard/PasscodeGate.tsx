import React, { useState } from 'react';
import { ArrowLeft, Lock } from 'lucide-react';

interface PasscodeGateProps {
  expectedPasscode: string;
  onUnlock: () => void;
  onReturnToBirthday: () => void;
}

export const PasscodeGate: React.FC<PasscodeGateProps> = ({
  expectedPasscode,
  onUnlock,
  onReturnToBirthday,
}) => {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() === expectedPasscode) {
      setError('');
      onUnlock();
    } else {
      setError('Incorrect passcode. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF1F5] text-[#694657] flex items-center justify-center p-5">
      <div className="w-full max-w-md bg-white border border-[#F8C8DC] rounded-2xl p-7 sm:p-9 shadow-sm">
        <div className="w-11 h-11 rounded-full bg-[#FCE4EC] text-[#B85F83] flex items-center justify-center mb-5">
          <Lock size={20} aria-hidden="true" />
        </div>

        <h1 className="font-heading text-2xl font-semibold text-[#694657] mb-2">
          Private Editing Dashboard
        </h1>
        <p className="text-sm text-[#8A6174] leading-relaxed mb-6">
          Enter your editor passcode to customize messages, photographs, and design settings.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="editor-passcode-input"
              className="block text-xs font-medium text-[#694657] mb-1.5"
            >
              Editor Passcode
            </label>
            <input
              id="editor-passcode-input"
              type="password"
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter passcode"
              autoFocus
              className="w-full h-11 px-3.5 rounded-xl border border-[#EFA7C1] bg-[#FFF9FB] text-[#694657] text-sm focus:outline-none focus:ring-2 focus:ring-[#B85F83]"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#B91C1C]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-[#B85F83] hover:bg-[#A34F71] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            Unlock Editing Dashboard
          </button>
        </form>

        <p className="mt-5 text-xs text-[#8A6174] leading-relaxed">
          Note: A client-side passcode acts as a casual barrier so the recipient does not
          stumble into editing mode. Exported birthday HTML files omit the dashboard and
          passcode completely.
        </p>

        <div className="mt-6 pt-5 border-t border-[#FCE4EC]">
          <button
            type="button"
            onClick={onReturnToBirthday}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#694657] hover:text-[#B85F83] cursor-pointer"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Back to Birthday Experience</span>
          </button>
        </div>
      </div>
    </div>
  );
};
