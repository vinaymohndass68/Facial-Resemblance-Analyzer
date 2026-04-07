
import React, { useState, useRef } from 'react';
import ReactCrop, {
  centerCrop,
  makeAspectCrop,
  type Crop,
  type PixelCrop,
} from 'react-image-crop';

interface ImageCropperModalProps {
  imageSrc: string;
  originalFileName: string;
  onCropComplete: (croppedImage: { file: File; preview: string }) => void;
  onCancel: () => void;
}

function getCroppedImg(
  image: HTMLImageElement,
  crop: PixelCrop,
  fileName: string
): Promise<{ file: File; preview: string }> {
  const canvas = document.createElement('canvas');
  const scaleX = image.naturalWidth / image.width;
  const scaleY = image.naturalHeight / image.height;
  canvas.width = crop.width;
  canvas.height = crop.height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return Promise.reject(new Error('Canvas context not available'));
  }

  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = crop.width * pixelRatio;
  canvas.height = crop.height * pixelRatio;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.imageSmoothingQuality = 'high';

  ctx.drawImage(
    image,
    crop.x * scaleX,
    crop.y * scaleY,
    crop.width * scaleX,
    crop.height * scaleY,
    0,
    0,
    crop.width,
    crop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas is empty'));
          return;
        }
        const file = new File([blob], fileName, { type: 'image/png' });
        const preview = URL.createObjectURL(blob);
        resolve({ file, preview });
      },
      'image/png',
      1
    );
  });
}

export const ImageCropperModal: React.FC<ImageCropperModalProps> = ({
  imageSrc,
  originalFileName,
  onCropComplete,
  onCancel,
}) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [isProcessing, setIsProcessing] = useState(false);

  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    const crop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        1,
        width,
        height
      ),
      width,
      height
    );
    setCrop(crop);
  }

  const handleCrop = async () => {
    if (imgRef.current && completedCrop) {
      setIsProcessing(true);
      try {
        const croppedImage = await getCroppedImg(imgRef.current, completedCrop, originalFileName);
        onCropComplete(croppedImage);
      } catch (e) {
        console.error("Error cropping image:", e);
        setIsProcessing(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 animate-fade-in-fast">
      <div className="bg-gray-800 rounded-2xl shadow-xl p-6 w-full max-w-lg flex flex-col items-center gap-6">
        <h2 className="text-2xl font-bold text-teal-400">Crop Image</h2>
        <div className="max-h-[60vh] overflow-hidden rounded-lg">
          <ReactCrop
            crop={crop}
            onChange={(_, percentCrop) => setCrop(percentCrop)}
            onComplete={(c) => setCompletedCrop(c)}
            aspect={1}
            circularCrop
            className="w-full"
          >
            <img
              ref={imgRef}
              alt="Crop me"
              src={imageSrc}
              onLoad={onImageLoad}
              style={{ maxHeight: '60vh' }}
            />
          </ReactCrop>
        </div>
        <div className="flex justify-center gap-4 w-full mt-2">
          <button
            onClick={onCancel}
            disabled={isProcessing}
            className="px-6 py-3 bg-gray-600 text-white font-bold text-base rounded-full hover:bg-gray-700 focus:outline-none focus:ring-4 focus:ring-gray-500/50 transition-all duration-300"
          >
            Cancel
          </button>
          <button
            onClick={handleCrop}
            disabled={!completedCrop || isProcessing}
            className="px-6 py-3 bg-cyan-500 text-white font-bold text-base rounded-full hover:bg-cyan-600 focus:outline-none focus:ring-4 focus:ring-cyan-500/50 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            {isProcessing ? 'Processing...' : 'Crop & Save'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Add keyframes for modal fade-in animation
const style = document.createElement('style');
style.innerHTML = `
  @keyframes fade-in-fast {
    0% { opacity: 0; }
    100% { opacity: 1; }
  }
  .animate-fade-in-fast {
    animation: fade-in-fast 0.3s ease-out forwards;
  }
`;
document.head.appendChild(style);
