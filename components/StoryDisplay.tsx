import React, { useState, useEffect, useRef, forwardRef } from 'react';
import type { StoryData, Language } from '../types';
import { Quiz } from './Quiz';
import { PlayIcon, PauseIcon, DownloadIcon } from './Icons';

interface StoryDisplayProps {
  storyData: StoryData;
  imageUrl: string | null;
  language: Language;
}

// Global declaration for jsPDF and html2canvas
declare const jspdf: any;
declare const html2canvas: any;

export const StoryDisplay = forwardRef<HTMLDivElement, StoryDisplayProps>(({ storyData, imageUrl, language }, ref) => {
  const { title, story, moral, quiz } = storyData;
  const [isNarrating, setIsNarrating] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const langCodeMap: { [key in Language]: string } = {
    'English': 'en-US',
    'French': 'fr-FR',
    'Portuguese': 'pt-BR',
  };

  const handleToggleNarration = () => {
    if (isNarrating) {
      window.speechSynthesis.cancel();
      setIsNarrating(false);
    } else {
      const textToSpeak = `${title}. ${story}. Moral of the story: ${moral}.`;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = langCodeMap[language] || 'en-US';
      utterance.onend = () => setIsNarrating(false);
      utterance.onerror = (e) => {
        console.error('Speech synthesis error', e);
        setIsNarrating(false);
      };
      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
      setIsNarrating(true);
    }
  };

  const handleDownloadPdf = async () => {
    const storyElement = (ref as React.RefObject<HTMLDivElement>)?.current;
    if (!storyElement || typeof jspdf === 'undefined' || typeof html2canvas === 'undefined') {
        alert("PDF generation is not available right now.");
        return;
    }
    
    try {
        const { jsPDF } = jspdf;
        const canvas = await html2canvas(storyElement, {
            scale: 2,
            useCORS: true, 
            backgroundColor: '#F8F9FA'
        });
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
            orientation: 'p',
            unit: 'mm',
            format: 'a4'
        });
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const ratio = canvasWidth / canvasHeight;
        
        const imgWidth = pdfWidth - 20; // with margin
        const imgHeight = imgWidth / ratio;
        
        let heightLeft = imgHeight;
        let position = 10; // top margin
        
        pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
        heightLeft -= (pdfHeight - 20);

        while (heightLeft > 0) {
            position = -heightLeft;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 10, position, imgWidth, imgHeight);
            heightLeft -= (pdfHeight - 20);
        }

        pdf.save(`${title.replace(/ /g, '_')}.pdf`);
    } catch (err: unknown) {
        console.error("Error generating PDF:", err);
        alert("Could not generate PDF. See console for details.");
    }
  };

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-lg p-6 md:p-10 border border-gray-200 animate-fade-in" ref={ref}>
      <div className="flex justify-between items-start mb-6">
        <h2 className="text-3xl md:text-4xl font-kalam font-bold text-brand-dark pr-4">{title}</h2>
        <div className="flex gap-2">
            <button onClick={handleToggleNarration} className="p-2 rounded-full bg-brand-blue/10 text-brand-blue hover:bg-brand-blue/20 transition-colors">
                {isNarrating ? <PauseIcon className="h-6 w-6"/> : <PlayIcon className="h-6 w-6"/>}
            </button>
            <button onClick={handleDownloadPdf} className="p-2 rounded-full bg-brand-green/10 text-brand-green hover:bg-brand-green/20 transition-colors">
                <DownloadIcon className="h-6 w-6"/>
            </button>
        </div>
      </div>
      
      {imageUrl && (
        <div className="mb-6 rounded-lg overflow-hidden shadow-md">
          <img src={imageUrl} alt={`Illustration for ${title}`} className="w-full h-auto object-cover" />
        </div>
      )}

      <div className="prose prose-lg max-w-none text-brand-dark font-nunito leading-relaxed whitespace-pre-wrap">
        {story}
      </div>

      <div className="mt-8 bg-yellow-100/50 border-l-4 border-brand-yellow text-brand-dark p-4 rounded-r-lg">
        <h3 className="font-kalam text-xl font-bold mb-2">Moral of the Story</h3>
        <p className="font-nunito">{moral}</p>
      </div>
      
      {quiz && quiz.length > 0 && (
        <div className="mt-8">
            <h3 className="font-kalam text-2xl font-bold mb-4 text-center">Mini Quiz!</h3>
            <Quiz items={quiz} />
        </div>
      )}
    </div>
  );
});
