
import React, { useState, useCallback, useEffect } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ResultDisplay } from './components/ResultDisplay';
import { Spinner } from './components/Spinner';
import { analyzeResemblance } from './services/geminiService';
import type { AnalysisResult, AppStatus } from './types';
import { ImageCropperModal } from './components/ImageCropperModal';
import { TutorialModal } from './components/TutorialModal';
import { HelpCircleIcon } from './components/icons/HelpCircleIcon';

const fileToBase64 = (file: File): Promise<{ base64: string; mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve({ base64, mimeType: file.type });
    };
    reader.onerror = error => reject(error);
  });
};

type CroppedImagePayload = { file: File; preview: string };

const App: React.FC = () => {
  const [image1, setImage1] = useState<CroppedImagePayload | null>(null);
  const [image2, setImage2] = useState<CroppedImagePayload | null>(null);
  const [status, setStatus] = useState<AppStatus>('idle');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    const hasSeenTutorial = localStorage.getItem('hasSeenTutorial');
    if (!hasSeenTutorial) {
      setShowTutorial(true);
    }
  }, []);

  const handleCloseTutorial = () => {
    localStorage.setItem('hasSeenTutorial', 'true');
    setShowTutorial(false);
  };

  const [croppingState, setCroppingState] = useState<{
    src: string;
    originalFile: File;
    imageKey: 'image1' | 'image2';
  } | null>(null);

  const handleFileSelect = useCallback((imageKey: 'image1' | 'image2') => (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      setCroppingState({
        src: reader.result as string,
        originalFile: file,
        imageKey
      });
    };
    reader.readAsDataURL(file);
  }, []);

  const handleCropComplete = (croppedImage: CroppedImagePayload) => {
    if (!croppingState) return;
    
    const setter = croppingState.imageKey === 'image1' ? setImage1 : setImage2;
    setter(croppedImage);
    
    setCroppingState(null); // Close modal
    setStatus('idle');
    setResult(null);
    setError(null);
  };
  
  const handleCropCancel = () => {
    setCroppingState(null);
  };

  const handleImageClear = (setter: React.Dispatch<React.SetStateAction<CroppedImagePayload | null>>) => () => {
    setter(null);
    setStatus('idle');
    setResult(null);
    setError(null);
  };

  const handleAnalyzeClick = useCallback(async () => {
    if (!image1 || !image2) {
      setError("Please upload both images before analyzing.");
      setStatus('error');
      return;
    }

    setStatus('loading');
    setResult(null);
    setError(null);

    try {
      const [img1Data, img2Data] = await Promise.all([
        fileToBase64(image1.file),
        fileToBase64(image2.file)
      ]);
      
      const analysisResult = await analyzeResemblance(img1Data, img2Data);
      setResult(analysisResult);
      setStatus('success');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(`Analysis Failed: ${errorMessage}`);
      setStatus('error');
    }
  }, [image1, image2]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
      
      {croppingState && (
        <ImageCropperModal
          imageSrc={croppingState.src}
          originalFileName={croppingState.originalFile.name}
          onCropComplete={handleCropComplete}
          onCancel={handleCropCancel}
        />
      )}

      {showTutorial && <TutorialModal onClose={handleCloseTutorial} />}

      <main className="w-full max-w-4xl mx-auto flex flex-col items-center text-center">
        <header className="mb-8 w-full relative">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-teal-300 to-cyan-500">
            Facial Resemblance Analyzer
          </h1>
          <p className="mt-3 text-lg text-gray-400 max-w-2xl mx-auto">
            Upload, crop, and let AI determine how much two individuals look alike.
          </p>
           <button 
            onClick={() => setShowTutorial(true)}
            className="absolute top-0 right-0 p-2 text-gray-500 hover:text-teal-400 transition-colors"
            aria-label="Show tutorial"
          >
            <HelpCircleIcon className="w-7 h-7" />
          </button>
        </header>

        <div className="w-full bg-gray-800/50 rounded-2xl shadow-2xl p-6 sm:p-10 border border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-start">
            <ImageUploader
              id="uploader1"
              title="Person 1"
              imagePreview={image1?.preview || null}
              onImageChange={handleFileSelect('image1')}
              onImageClear={handleImageClear(setImage1)}
            />
            <ImageUploader
              id="uploader2"
              title="Person 2"
              imagePreview={image2?.preview || null}
              onImageChange={handleFileSelect('image2')}
              onImageClear={handleImageClear(setImage2)}
            />
          </div>
          <div className="mt-10 flex flex-col items-center">
            <button
              onClick={handleAnalyzeClick}
              disabled={!image1 || !image2 || status === 'loading'}
              className="px-8 py-4 bg-teal-500 text-white font-bold text-lg rounded-full hover:bg-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-500/50 transition-all duration-300 ease-in-out disabled:bg-gray-600 disabled:cursor-not-allowed disabled:text-gray-400 shadow-lg hover:shadow-teal-500/40"
            >
              {status === 'loading' ? 'Analyzing...' : 'Analyze Resemblance'}
            </button>
          </div>
        </div>

        <div className="mt-8 w-full flex justify-center">
          {status === 'loading' && <Spinner />}
          {status === 'error' && error && (
            <div className="bg-red-900/50 border border-red-700 text-red-300 px-6 py-4 rounded-lg max-w-2xl text-center">
              <p className="font-semibold">Oops! Something went wrong.</p>
              <p className="text-sm">{error}</p>
            </div>
          )}
          {status === 'success' && result && image1 && image2 && (
            <ResultDisplay 
              result={result} 
              image1Src={image1.preview} 
              image2Src={image2.preview} 
            />
          )}
        </div>

      </main>
      <footer className="text-center text-gray-500 mt-12 text-sm">
        <p>Powered by Gemini API</p>
      </footer>
    </div>
  );
};

export default App;
