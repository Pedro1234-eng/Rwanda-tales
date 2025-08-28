import React from 'react';
import type { AgeGroup, Language, StoryLength } from '../types';
import { AGE_GROUPS, LANGUAGES, STORY_LENGTHS } from '../constants';
import { MagicWandIcon } from './Icons';

interface StoryFormProps {
  topic: string;
  setTopic: (topic: string) => void;
  ageGroup: AgeGroup;
  setAgeGroup: (ageGroup: AgeGroup) => void;
  language: Language;
  setLanguage: (language: Language) => void;
  storyLength: StoryLength;
  setStoryLength: (storyLength: StoryLength) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export const StoryForm: React.FC<StoryFormProps> = ({
  topic, setTopic, ageGroup, setAgeGroup, language, setLanguage, storyLength, setStoryLength, onSubmit, isLoading
}) => {
  const commonSelectClass = "w-full p-3 bg-white/50 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-brand-blue focus:border-brand-blue transition duration-150 ease-in-out";
  const commonLabelClass = "block text-sm font-bold text-brand-gray mb-1";

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="topic" className={commonLabelClass}>
          Enter your desired topic for the fairy tale
        </label>
        <textarea
          id="topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g., Bravery, forest animals, magic"
          className="w-full p-3 bg-white/50 border border-gray-300 rounded-lg shadow-sm focus:ring-2 focus:ring-brand-blue focus:border-brand-blue transition duration-150 ease-in-out h-24"
          disabled={isLoading}
        />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <label htmlFor="ageGroup" className={commonLabelClass}>Age Group</label>
          <select id="ageGroup" value={ageGroup} onChange={(e) => setAgeGroup(e.target.value as AgeGroup)} className={commonSelectClass} disabled={isLoading}>
            {AGE_GROUPS.map(ag => <option key={ag.value} value={ag.value}>{ag.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="language" className={commonLabelClass}>Language</label>
          <select id="language" value={language} onChange={(e) => setLanguage(e.target.value as Language)} className={commonSelectClass} disabled={isLoading}>
            {LANGUAGES.map(lang => <option key={lang.value} value={lang.value}>{lang.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="storyLength" className={commonLabelClass}>Story Length</label>
          <select id="storyLength" value={storyLength} onChange={(e) => setStoryLength(e.target.value as StoryLength)} className={commonSelectClass} disabled={isLoading}>
            {STORY_LENGTHS.map(len => <option key={len.value} value={len.value}>{len.label}</option>)}
          </select>
        </div>
      </div>
      <div className="pt-2">
        <button
          onClick={onSubmit}
          disabled={isLoading || !topic.trim()}
          className="w-full flex items-center justify-center gap-3 bg-brand-green hover:bg-green-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg transform hover:scale-105 transition-all duration-300 ease-in-out disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none"
        >
          {isLoading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Generating your magical tale...</span>
            </>
          ) : (
            <>
              <MagicWandIcon className="h-6 w-6" />
              <span>Generate Tale</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};