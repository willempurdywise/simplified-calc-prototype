import React from 'react';
import { X } from 'lucide-react';
import Button from './Button';

const imgReplaceableContent = "https://www.figma.com/api/mcp/asset/c9a93608-51c1-4ec9-b304-0bf1fccb5c95";

interface YoungExplorerCardProps {
  onDismiss?: () => void;
  onGetCard?: () => void;
}

export default function YoungExplorerCard({ onDismiss, onGetCard }: YoungExplorerCardProps) {
  return (
    <div
      className="relative w-full h-[440px] rounded-[35px] overflow-hidden"
      style={{ backgroundColor: '#260a2f' }}
    >
      {/* Background Image */}
      <div className="absolute flex h-[492px] items-center justify-center left-[-100px] top-[61px] w-[643px]">
        <div className="rotate-[5.69deg]">
          <div className="h-[435px] relative w-[603px]">
            <img
              alt=""
              className="absolute inset-0 max-w-none object-cover pointer-events-none size-full"
              src={imgReplaceableContent}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="absolute left-0 top-0 w-full px-6 pt-6 z-10">
        <div className="flex flex-col gap-2" style={{ maxWidth: '260px' }}>
          <h2
            className="text-white uppercase leading-[0.85] font-wise"
            style={{
              fontFamily: 'WiseSans, sans-serif',
              fontSize: '44px',
              fontWeight: 900
            }}
          >
            Young explorer
          </h2>
          <p
            className="font-semibold text-[#e8ebe6] leading-[1.5] tracking-[-0.011em]"
            style={{ fontSize: '17.6px' }}
          >
            A card for 6-17 year olds, managed by you.
          </p>
        </div>
      </div>

      {/* Close Button */}
      <div className="absolute right-4 top-4 z-20">
        <button
          onClick={onDismiss}
          className="bg-white bg-opacity-10 hover:bg-opacity-20 rounded-full p-2 transition-all"
          aria-label="Close"
        >
          <X className="h-4 w-4 text-white" />
        </button>
      </div>

      {/* Get a card Button */}
      <div className="absolute bottom-4 right-4 z-20">
        <button
          onClick={onGetCard}
          className="px-4 py-2 rounded-full font-semibold backdrop-blur-md transition-all"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.3)',
            color: '#260a2f'
          }}
        >
          Get a card
        </button>
      </div>
    </div>
  );
}
