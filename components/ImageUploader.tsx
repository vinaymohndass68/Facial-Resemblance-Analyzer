import React, { useRef, useState } from 'react';
import { UserIcon } from './icons/UserIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import { ZoomInIcon } from './icons/ZoomInIcon';
import { ImagePreviewModal } from './ImagePreviewModal';

interface ImageUploaderProps {
  id: string;
  title: string;
  imagePreview: string | null;
  onImageChange: (file: File) => void;
  onImageClear: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ id, title, imagePreview, onImageChange, onImageClear }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageChange(file);
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <>
      <div className="flex flex-col items-center gap-4 w-full">
        <h3 className="text-xl font-semibold text-gray-300">{title}</h3>
        <div className="relative w-64 h-64 rounded-full border-4 border-dashed border-gray-600 flex items-center justify-center bg-gray-800/50 overflow-hidden group transition-all duration-300 hover:border-teal-400">
          {imagePreview ? (
            <>
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button
                  onClick={onImageClear}
                  className="p-1 bg-black/50 rounded-full text-white hover:bg-red-500/80 transition-colors"
                  aria-label="Remove image"
                >
                  <XCircleIcon className="w-8 h-8" />
                </button>
                <button
                  onClick={() => setIsZoomed(true)}
                  className="p-1 bg-black/50 rounded-full text-white hover:bg-blue-500/80 transition-colors"
                  aria-label="Zoom image"
                >
                  <ZoomInIcon className="w-8 h-8" />
                </button>
              </div>
            </>
          ) : (
            <div onClick={handleClick} className="text-center cursor-pointer p-4 text-gray-400">
              <UserIcon className="w-24 h-24 mx-auto" />
              <p className="mt-2 font-medium">Click to upload</p>
            </div>
          )}
          <input
            type="file"
            id={id}
            ref={inputRef}
            className="hidden"
            accept="image/png, image/jpeg, image/webp"
            onChange={handleFileChange}
          />
        </div>
      </div>
      {isZoomed && imagePreview && (
        <ImagePreviewModal imageSrc={imagePreview} onClose={() => setIsZoomed(false)} />
      )}
    </>
  );
};
