
export interface FeatureAnalysis {
  feature: string;
  analysis: string;
}

export interface AnalysisResult {
  percentage: number;
  explanation: string;
  featureAnalysis: FeatureAnalysis[];
}

export type AppStatus = 'idle' | 'loading' | 'success' | 'error';
