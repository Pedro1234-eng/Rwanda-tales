import React from 'react';
import { SparklesIcon } from './Icons';

export const Spinner: React.FC = () => (
  <div className="text-center p-8 flex flex-col items-center justify-center gap-4">
    <div className="relative">
      <div className="w-20 h-20 border-4 border-brand-blue border-t-transparent rounded-full animate-spin"></div>
      <SparklesIcon className="h-10 w-10 text-brand-yellow absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
    </div>
    <p className="text-lg font-semibold text-brand-gray animate-pulse">
      Brewing a magical tale for you...
    </p>
  </div>
);