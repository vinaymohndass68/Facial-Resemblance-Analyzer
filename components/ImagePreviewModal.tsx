import React from 'react';
import { XCircleIcon } from './icons/XCircleIcon';

interface ImagePreviewModalProps {
  imageSrc: string;
  onClose: () => void;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({ imageSrc, onClose }) => {
  // The fade-in animation `animate-fade-in-fast` is already defined globally by ImageCropperModal.tsx
  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 animate-fade-in-fast"
      onClick={onClose}
    >
      <div 
        className="relative bg-gray-800 rounded-2xl shadow-xl p-4 w-full max-w-3xl flex flex-col items-center"
        onClick={(e) => e.stopPropagation()} // Prevent closing modal when clicking inside
      >
        <button
          onClick={onClose}
          className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white hover:bg-red-500/80 transition-colors z-10"
          aria-label="Close preview"
        >
          <XCircleIcon className="w-8 h-8" />
        </button>
        <img 
          src={imageSrc} 
          alt="Image preview" 
          className="max-w-full max-h-[80vh] rounded-lg object-contain"
        />
      </div>
    </div>
  );
};
