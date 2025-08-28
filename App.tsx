
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { AppStep, StorySegment, SavedStoryState, Difficulty } from './types';
import { getStoryContinuation, generateStoryImage } from './services/geminiService';
import { saveStoryProgress, loadStoryProgress, clearStoryProgress } from './services/storageService';
import { UserInputForm } from './components/UserInputForm';
import { StoryDisplay } from './components/StoryDisplay';
import { ChoiceButtons } from './components/ChoiceButtons';
import { LoadingSpinner } from './components/LoadingSpinner';
import { ErrorDisplay } from './components/ErrorDisplay';

const App: React.FC = () => {
  const [appStep, setAppStep] = useState<AppStep>(AppStep.INPUT);
  const [protagonistName, setProtagonistName] = useState('');
  const [setting, setSetting] = useState('');
  const [storyHistory, setStoryHistory] = useState<StorySegment[]>([]);
  const [choices, setChoices] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.MEDIUM);

  const [savedData, setSavedData] = useState<SavedStoryState | null>(null);
  const [isInitialCheck, setIsInitialCheck] = useState(true);
  const [saveMessage, setSaveMessage] = useState('');
  
  // State to hold the history of story states for the "Go Back" feature
  const [undoStack, setUndoStack] = useState<{ storyHistory: StorySegment[], choices: string[] }[]>([]);

  const storyEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    storyEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [storyHistory]);

  useEffect(() => {
    const data = loadStoryProgress();
    if (data && data.storyHistory.length > 0) {
      setSavedData(data);
    }
    setIsInitialCheck(false);
  }, []);

  const handleStartStory = useCallback(async (name: string, setting: string) => {
    setIsLoading(true);
    setError(null);
    clearStoryProgress();
    setProtagonistName(name);
    setSetting(setting);
    setStoryHistory([]);
    setUndoStack([]); // Clear undo history for new story

    try {
      const storyData = await getStoryContinuation({ protagonistName: name, setting: setting, difficulty });
      if (!storyData) throw new Error("Failed to generate story introduction.");

      const imageUrl = await generateStoryImage(storyData.story_part);
      if (!imageUrl) throw new Error("Failed to generate illustration for the story.");

      setStoryHistory([{ text: storyData.story_part, imageUrl }]);
      setChoices(storyData.choices);
      setAppStep(AppStep.STORY);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
      setAppStep(AppStep.INPUT); // Revert to input screen on error
    } finally {
      setIsLoading(false);
    }
  }, [difficulty]);

  const handleChoiceSelected = useCallback(async (choice: string) => {
    // Push the current state to the undo stack before making changes
    setUndoStack(prev => [...prev, { storyHistory, choices }]);
    
    setIsLoading(true);
    setError(null);
    setChoices([]); // Hide old choices immediately

    try {
      const currentStory = storyHistory.map(segment => segment.text).join('\n\n');
      const storyData = await getStoryContinuation({ currentStory, userChoice: choice, difficulty });
       if (!storyData) throw new Error("Failed to generate story continuation.");

      const imageUrl = await generateStoryImage(storyData.story_part);
      if (!imageUrl) throw new Error("Failed to generate illustration for the continuation.");
      
      setStoryHistory(prev => [...prev, { text: storyData.story_part, imageUrl }]);
      setChoices(storyData.choices);
    } catch (err)      {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [storyHistory, choices, difficulty]);

  const handleRestart = () => {
    clearStoryProgress();
    setAppStep(AppStep.INPUT);
    setProtagonistName('');
    setSetting('');
    setStoryHistory([]);
    setChoices([]);
    setError(null);
    setIsLoading(false);
    setUndoStack([]);
    setDifficulty(Difficulty.MEDIUM);
  }

  const handleSave = () => {
    if (appStep !== AppStep.STORY || storyHistory.length === 0) return;
    const stateToSave: SavedStoryState = {
        appStep,
        protagonistName,
        setting,
        storyHistory,
        choices,
        difficulty,
    };
    saveStoryProgress(stateToSave);
    setSaveMessage('Story Saved!');
    setTimeout(() => {
        setSaveMessage('');
    }, 2500);
  };

  const handleResume = () => {
    if (savedData) {
      setProtagonistName(savedData.protagonistName);
      setSetting(savedData.setting);
      setStoryHistory(savedData.storyHistory);
      setChoices(savedData.choices);
      setAppStep(savedData.appStep);
      setDifficulty(savedData.difficulty || Difficulty.MEDIUM);
      setSavedData(null);
      setUndoStack([]); // Can't undo past a resume point
    }
  };
  
  const handleStartNew = () => {
    clearStoryProgress();
    setSavedData(null);
  };

  const handleGoBack = () => {
    if (isLoading || undoStack.length === 0) return;

    const prevState = undoStack[undoStack.length - 1];
    setStoryHistory(prevState.storyHistory);
    setChoices(prevState.choices);
    setUndoStack(prev => prev.slice(0, -1)); // Pop from stack
    setError(null); // Clear any existing errors on go back
  };

  const renderContent = () => {
    if (appStep === AppStep.INPUT) {
      return <UserInputForm 
        onStart={handleStartStory} 
        isLoading={isLoading} 
        difficulty={difficulty}
        onDifficultyChange={setDifficulty}
      />;
    }

    return (
      <div className="w-full">
        <StoryDisplay storyHistory={storyHistory} protagonistName={protagonistName} />
        {isLoading && <LoadingSpinner />}
        {!isLoading && choices.length > 0 && (
          <ChoiceButtons choices={choices} onChoiceSelected={handleChoiceSelected} />
        )}
        <div ref={storyEndRef} />
      </div>
    );
  };
  
  const renderMain = () => {
    if (isInitialCheck) {
      return <LoadingSpinner />;
    }

    if (savedData) {
      return (
        <div className="text-center animate-fade-in w-full max-w-lg">
          <h2 className="text-2xl font-semibold text-slate-300 mb-4">Welcome Back!</h2>
          <p className="text-slate-400 mb-8">You have a story in progress. Would you like to resume your adventure with {savedData.protagonistName}?</p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button onClick={handleResume} className="bg-gradient-to-r from-purple-600 to-cyan-500 text-white font-bold py-3 px-8 rounded-lg text-lg hover:from-purple-700 hover:to-cyan-600 transition-all duration-300">
                  Resume Adventure
              </button>
              <button onClick={handleStartNew} className="bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors duration-300">
                  Start New Story
              </button>
          </div>
        </div>
      );
    }

    return (
      <>
        {error && <ErrorDisplay message={error} onClear={() => setError(null)} />}
        {!error && renderContent()}
      </>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans flex flex-col items-center p-4 sm:p-6 md:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8 relative">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400 pb-2">
            Illustrated Story Buildup
          </h1>
          <p className="text-slate-400 text-lg">Your adventure, shaped by your choices.</p>
          {appStep === AppStep.STORY && (
            <div className="absolute top-0 right-0 mt-2 flex items-center gap-2">
              {saveMessage && (
                <span className="text-green-400 animate-fade-in transition-opacity duration-300 hidden sm:inline">{saveMessage}</span>
              )}
              <button
                onClick={handleGoBack}
                disabled={isLoading || undoStack.length === 0}
                className="bg-slate-600 hover:bg-slate-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Go back to previous choice"
              >
                Back
              </button>
              <button
                onClick={handleSave}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Save story progress"
              >
                Save
              </button>
              <button 
                onClick={handleRestart}
                className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300"
              >
                Restart
              </button>
            </div>
          )}
        </header>
        
        <main className="bg-slate-800/50 rounded-2xl shadow-2xl shadow-purple-500/10 p-4 sm:p-6 md:p-8 flex justify-center">
            {renderMain()}
        </main>
      </div>
    </div>
  );
};

export default App;