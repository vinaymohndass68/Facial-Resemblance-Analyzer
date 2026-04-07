
import React, { useState } from 'react';
import { XCircleIcon } from './icons/XCircleIcon';
import { UploadCloudIcon } from './icons/UploadCloudIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { PercentIcon } from './icons/PercentIcon';

interface TutorialModalProps {
  onClose: () => void;
}

const tutorialSteps = [
  {
    icon: <UploadCloudIcon className="w-16 h-16 mx-auto text-cyan-400" />,
    title: 'Step 1: Upload & Crop',
    description: 'Click on each circle to upload a photo. A cropper will appear, allowing you to focus perfectly on the face.',
  },
  {
    icon: <SparklesIcon className="w-16 h-16 mx-auto text-cyan-400" />,
    title: 'Step 2: Start Analysis',
    description: "Once both images are ready, hit the 'Analyze Resemblance' button. Our AI will get to work comparing the facial features.",
  },
  {
    icon: <PercentIcon className="w-16 h-16 mx-auto text-cyan-400" />,
    title: 'Step 3: See The Results',
    description: "You'll get a percentage score indicating the level of resemblance, and a brief explanation. You can even download a shareable image of your results!",
  },
];


export const TutorialModal: React.FC<TutorialModalProps> = ({ onClose }) => {
  const [step, setStep] = useState(0);
  const isLastStep = step === tutorialSteps.length - 1;
  const currentStep = tutorialSteps[step];

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 animate-fade-in-fast">
      <div className="bg-gray-800 rounded-2xl shadow-xl p-6 w-full max-w-md flex flex-col items-center gap-4 relative border border-gray-700">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1 text-gray-500 hover:text-white transition-colors z-10"
          aria-label="Close tutorial"
        >
          <XCircleIcon className="w-7 h-7" />
        </button>
        
        <h2 className="text-2xl font-bold text-teal-400 mt-4">How It Works</h2>
        
        <div className="text-center p-4">
            {currentStep.icon}
            <h3 className="text-xl font-semibold text-gray-200 mt-4 mb-2">{currentStep.title}</h3>
            <p className="text-gray-400">{currentStep.description}</p>
        </div>

        <div className="flex items-center justify-center gap-2 my-2">
            {tutorialSteps.map((_, index) => (
                <div key={index} className={`w-3 h-3 rounded-full transition-colors ${step === index ? 'bg-teal-400' : 'bg-gray-600'}`}></div>
            ))}
        </div>

        <div className="flex justify-between items-center w-full mt-4">
            <button
                onClick={() => setStep(s => s - 1)}
                disabled={step === 0}
                className="px-5 py-2 bg-gray-600 text-white font-bold text-base rounded-full hover:bg-gray-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
                Prev
            </button>
            <button
                onClick={isLastStep ? onClose : () => setStep(s => s + 1)}
                className="px-5 py-2 bg-cyan-500 text-white font-bold text-base rounded-full hover:bg-cyan-600 focus:outline-none focus:ring-4 focus:ring-cyan-500/50 transition-all"
            >
                {isLastStep ? "Got It!" : "Next"}
            </button>
        </div>

      </div>
    </div>
  );
};
