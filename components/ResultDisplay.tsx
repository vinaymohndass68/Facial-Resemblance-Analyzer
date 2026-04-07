import React, { useState, useEffect, useCallback } from 'react';
import type { AnalysisResult } from '../types';
import { Spinner } from './Spinner';
import { EyeIcon } from './icons/EyeIcon';
import { JawIcon } from './icons/JawIcon';
import { MouthIcon } from './icons/MouthIcon';
import { NoseIcon } from './icons/NoseIcon';
import { SparklesIcon } from './icons/SparklesIcon';

interface ResultDisplayProps {
  result: AnalysisResult;
  image1Src: string;
  image2Src: string;
}

const AnimatedCircularProgress: React.FC<{ percentage: number }> = ({ percentage }) => {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const animation = requestAnimationFrame(() => setProgress(percentage));
        return () => cancelAnimationFrame(animation);
    }, [percentage]);


    const radius = 90;
    const stroke = 18;
    const normalizedRadius = radius - stroke * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
        <div className="relative w-56 h-56">
            <svg
                height="100%"
                width="100%"
                viewBox="0 0 200 200"
                className="transform -rotate-90"
            >
                <circle
                    stroke="#374151"
                    fill="transparent"
                    strokeWidth={stroke}
                    r={normalizedRadius}
                    cx={radius + stroke}
                    cy={radius + stroke}
                />
                <circle
                    stroke="#2dd4bf"
                    fill="transparent"
                    strokeWidth={stroke}
                    strokeDasharray={circumference + ' ' + circumference}
                    style={{ strokeDashoffset, transition: 'stroke-dashoffset 1.5s ease-out' }}
                    r={normalizedRadius}
                    cx={radius + stroke}
                    cy={radius + stroke}
                    strokeLinecap="round"
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-5xl font-bold text-teal-300">{Math.round(progress)}%</span>
            </div>
        </div>
    );
};

const getIconForFeature = (feature: string) => {
    const lowerFeature = feature.toLowerCase();
    if (lowerFeature.includes('eye')) return <EyeIcon className="w-8 h-8 text-cyan-400 flex-shrink-0" />;
    if (lowerFeature.includes('nose')) return <NoseIcon className="w-8 h-8 text-cyan-400 flex-shrink-0" />;
    if (lowerFeature.includes('mouth') || lowerFeature.includes('lip')) return <MouthIcon className="w-8 h-8 text-cyan-400 flex-shrink-0" />;
    if (lowerFeature.includes('jaw') || lowerFeature.includes('face') || lowerFeature.includes('chin')) return <JawIcon className="w-8 h-8 text-cyan-400 flex-shrink-0" />;
    return <SparklesIcon className="w-8 h-8 text-cyan-400 flex-shrink-0" />;
};

const calculateWrappedTextHeight = (
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  lineHeight: number
): number => {
  const words = text.split(' ');
  if (!text || words.length === 0) return 0;

  let line = '';
  let lineCount = 1;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = context.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      lineCount++;
      line = words[n] + ' ';
    } else {
      line = testLine;
    }
  }
  return lineCount * lineHeight;
};


const wrapText = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) => {
  const words = text.split(' ');
  let line = '';
  let testY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = context.measureText(testLine);
    const testWidth = metrics.width;
    if (testWidth > maxWidth && n > 0) {
      context.fillText(line.trim(), x, testY);
      line = words[n] + ' ';
      testY += lineHeight;
    } else {
      line = testLine;
    }
  }
  context.fillText(line.trim(), x, testY);
};


export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, image1Src, image2Src }) => {
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(true);

  const generateImage = useCallback(async () => {
    setIsGenerating(true);
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsGenerating(false);
      return;
    }

    // Background
    ctx.fillStyle = '#111827'; // bg-gray-900
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const loadImage = (src: string): Promise<HTMLImageElement> => new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
    });

    try {
        const [img1, img2] = await Promise.all([loadImage(image1Src), loadImage(image2Src)]);

        const drawCircularImage = (image: HTMLImageElement, x: number, y: number, radius: number) => {
            ctx.save();
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2, true);
            ctx.closePath();
            ctx.clip();

            const aspect = image.width / image.height;
            let newWidth, newHeight, offsetX, offsetY;
            if (aspect < 1) {
                newWidth = radius * 2;
                newHeight = newWidth / aspect;
                offsetX = x - radius;
                offsetY = y - newHeight / 2;
            } else {
                newHeight = radius * 2;
                newWidth = newHeight * aspect;
                offsetX = x - newWidth / 2;
                offsetY = y - radius;
            }
            ctx.drawImage(image, offsetX, offsetY, newWidth, newHeight);
            
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2, true);
            ctx.lineWidth = 10;
            ctx.strokeStyle = '#374151';
            ctx.stroke();
            ctx.restore();
        };
        
        drawCircularImage(img1, 250, 280, 150);
        drawCircularImage(img2, 950, 280, 150);

        const drawProgress = (percentage: number) => {
            const centerX = canvas.width / 2;
            const centerY = 280;
            const radius = 100;
            const stroke = 22;
            const startAngle = -0.5 * Math.PI;
            const endAngle = startAngle + (percentage / 100) * 2 * Math.PI;
            
            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI, false);
            ctx.lineWidth = stroke;
            ctx.strokeStyle = '#374151';
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(centerX, centerY, radius, startAngle, endAngle, false);
            ctx.lineWidth = stroke;
            ctx.strokeStyle = '#2dd4bf';
            ctx.lineCap = 'round';
            ctx.stroke();

            ctx.fillStyle = '#67e8f9';
            ctx.font = 'bold 72px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(`${Math.round(percentage)}%`, centerX, centerY);
        };

        drawProgress(result.percentage);

        ctx.fillStyle = 'white';
        ctx.font = 'bold 48px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Facial Resemblance Analysis', canvas.width / 2, 80);

        ctx.font = 'italic 32px sans-serif';
        ctx.fillStyle = '#d1d5db';
        wrapText(ctx, `"${result.explanation}"`, canvas.width / 2, 500, 900, 40);
        
        ctx.font = 'bold 40px sans-serif';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('Feature Breakdown', canvas.width / 2, 600);
        
        const features = (result.featureAnalysis || []).slice(0, 4);
        if (features.length > 0) {
            const featureStartY = 680;
            const column1X = 150;
            const column2X = 650;
            const columnWidth = 400;
            const lineHeight = 35;
            const titleHeightWithPadding = 45; // Space for title + padding below it
            const verticalGap = 70; // Vertical gap between items in the same column

            // Calculate heights for all features
            const featureLayouts = features.map(item => {
                ctx.font = '28px sans-serif';
                const analysisHeight = calculateWrappedTextHeight(ctx, item.analysis, columnWidth, lineHeight);
                return {
                    ...item,
                    totalHeight: titleHeightWithPadding + analysisHeight,
                };
            });

            let column1CurrentY = featureStartY;
            let column2CurrentY = featureStartY;

            // Draw features in a two-column layout
            featureLayouts.forEach((item, index) => {
                const isLeftColumn = index % 2 === 0;
                
                const x = isLeftColumn ? column1X : column2X;
                const y = isLeftColumn ? column1CurrentY : column2CurrentY;

                ctx.font = 'bold 32px sans-serif';
                ctx.fillStyle = 'white';
                ctx.textAlign = 'left';
                ctx.textBaseline = 'top';
                ctx.fillText(item.feature, x, y);

                ctx.font = '28px sans-serif';
                ctx.fillStyle = '#d1d5db';
                wrapText(ctx, item.analysis, x, y + titleHeightWithPadding, columnWidth, lineHeight);

                // Update the Y position for the next item in the same column
                if (isLeftColumn) {
                    column1CurrentY += item.totalHeight + verticalGap;
                } else {
                    column2CurrentY += item.totalHeight + verticalGap;
                }
            });
        }


        ctx.font = '20px sans-serif';
        ctx.fillStyle = '#6b7280';
        ctx.textAlign = 'center';
        ctx.fillText('Powered by Gemini API', canvas.width / 2, canvas.height - 30);

        setGeneratedImage(canvas.toDataURL('image/png'));
    } catch(e) {
        console.error("Failed to generate result image", e);
    } finally {
        setIsGenerating(false);
    }
  }, [result, image1Src, image2Src]);

  useEffect(() => {
    if (result && image1Src && image2Src) {
      generateImage();
    }
  }, [result, image1Src, image2Src, generateImage]);

  return (
    <div className="w-full max-w-4xl bg-gray-800 rounded-2xl shadow-lg p-8 flex flex-col items-center gap-6 mt-8 animate-fade-in">
        <h2 className="text-2xl font-bold text-teal-400">Analysis Complete</h2>
        <AnimatedCircularProgress percentage={result.percentage} />
        <p className="text-center text-lg text-gray-300 italic px-4">
          "{result.explanation}"
        </p>

        <div className="w-full border-t border-gray-700 my-4"></div>

        <div className="w-full flex flex-col items-center gap-4">
          <h3 className="text-2xl font-bold text-teal-400 mb-2">Feature Breakdown</h3>
          <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            {(result.featureAnalysis || []).map((item, index) => (
              <div key={index} className="bg-gray-900/50 p-4 rounded-lg flex items-start gap-4 border border-gray-700 hover:border-teal-500/50 transition-colors duration-300">
                {getIconForFeature(item.feature)}
                <div>
                  <h4 className="font-bold text-gray-200 text-lg">{item.feature}</h4>
                  <p className="text-gray-400">{item.analysis}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full border-t border-gray-700 my-4"></div>

        <div className="w-full flex flex-col items-center gap-4">
            <h3 className="text-xl font-bold text-teal-400">Share Your Result</h3>
            {isGenerating && (
                <div className="flex flex-col items-center gap-2 text-gray-400">
                    <Spinner />
                    <p>Generating shareable image...</p>
                </div>
            )}
            {generatedImage && !isGenerating && (
                <div className="w-full max-w-lg flex flex-col items-center gap-4 animate-fade-in">
                    <img src={generatedImage} alt="Resemblance analysis result" className="rounded-lg shadow-lg border-2 border-gray-700" />
                    <a
                        href={generatedImage}
                        download="resemblance-result.png"
                        className="mt-2 px-6 py-3 bg-cyan-500 text-white font-bold text-base rounded-full hover:bg-cyan-600 focus:outline-none focus:ring-4 focus:ring-cyan-500/50 transition-all duration-300 ease-in-out shadow-lg hover:shadow-cyan-500/40"
                    >
                        Download Image
                    </a>
                </div>
            )}
        </div>
    </div>
  );
};

// Add keyframes for fade-in animation in a style tag for broader compatibility
const style = document.createElement('style');
style.innerHTML = `
  @keyframes fade-in {
    0% { opacity: 0; transform: translateY(20px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  .animate-fade-in {
    animation: fade-in 0.7s ease-out forwards;
  }
`;
document.head.appendChild(style);