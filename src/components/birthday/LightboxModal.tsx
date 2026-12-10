import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { MemoryItem } from '../../types/birthday';

interface LightboxModalProps {
  memories: MemoryItem[];
  currentIndex: number;
  resolveImageSrc: (memory: MemoryItem) => string | undefined;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export const LightboxModal: React.FC<LightboxModalProps> = ({
  memories,
  currentIndex,
  resolveImageSrc,
  onClose,
  onNavigate,
}) => {
  const current = memories[currentIndex];

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && memories.length > 1) {
        onNavigate((currentIndex + 1) % memories.length);
      }
      if (e.key === 'ArrowLeft' && memories.length > 1) {
        onNavigate((currentIndex - 1 + memories.length) % memories.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentIndex, memories.length, onClose, onNavigate]);

  if (!current) return null;
  const src = resolveImageSrc(current);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#3E2431]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Memory photograph lightbox"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl bg-white rounded-2xl p-4 sm:p-6 shadow-2xl border border-[#F8C8DC]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#FCE4EC]">
          <div className="text-sm text-[#8A6174] tabular-nums">
            Memory {currentIndex + 1} of {memories.length}
            {current.date ? ` · ${current.date}` : ''}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photograph viewer"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full text-[#694657] hover:bg-[#FCE4EC] transition-colors focus-visible:outline-2 focus-visible:outline-[#B85F83]"
          >
            <X size={20} />
          </button>
        </div>

        <div className="relative mt-4 flex items-center justify-center bg-[#FFF8FA] rounded-xl overflow-hidden min-h-[260px] max-h-[65vh]">
          {src ? (
            <img
              src={src}
              alt={current.caption || 'Shared memory photograph'}
              referrerPolicy="no-referrer"
              className="max-h-[62vh] w-auto object-contain rounded-lg"
            />
          ) : (
            <div className="py-16 px-6 text-center text-[#8A6174]">
              This photograph could not be loaded.
            </div>
          )}

          {memories.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  onNavigate((currentIndex - 1 + memories.length) % memories.length)
                }
                aria-label="Previous memory"
                className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/90 text-[#694657] shadow-md hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-[#B85F83]"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate((currentIndex + 1) % memories.length)}
                aria-label="Next memory"
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/90 text-[#694657] shadow-md hover:bg-white transition-colors focus-visible:outline-2 focus-visible:outline-[#B85F83]"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}
        </div>

        <div className="mt-4 text-center px-2">
          <p className="font-heading text-lg sm:text-xl text-[#694657]">
            {current.caption || 'A special moment'}
          </p>
        </div>
      </div>
    </div>
  );
};
