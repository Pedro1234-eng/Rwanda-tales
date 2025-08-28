import React, { useState } from 'react';
import type { QuizItem } from '../types';
import { CheckCircleIcon, XCircleIcon } from './Icons';

interface QuizProps {
  items: QuizItem[];
}

export const Quiz: React.FC<QuizProps> = ({ items }) => {
  const [answers, setAnswers] = useState<(string | null)[]>(Array(items.length).fill(null));
  const [submitted, setSubmitted] = useState(false);

  const handleAnswerChange = (questionIndex: number, answer: string) => {
    if (submitted) return;
    const newAnswers = [...answers];
    newAnswers[questionIndex] = answer;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    setSubmitted(true);
  };

  const getOptionClass = (questionIndex: number, option: string) => {
    if (!submitted) {
      return 'border-gray-300 hover:border-brand-blue hover:bg-blue-50';
    }
    const isCorrect = option === items[questionIndex].correctAnswer;
    const isSelected = option === answers[questionIndex];

    if (isCorrect) {
      return 'border-green-500 bg-green-100 text-green-800 font-bold';
    }
    if (isSelected && !isCorrect) {
      return 'border-red-500 bg-red-100 text-red-800 font-bold';
    }
    return 'border-gray-300 bg-gray-50';
  };
  
  const allAnswered = answers.every(a => a !== null);

  return (
    <div className="space-y-6">
      {items.map((item, qIndex) => (
        <div key={qIndex} className="bg-gray-50/50 p-4 rounded-lg border border-gray-200">
          <p className="font-bold text-lg mb-3">{qIndex + 1}. {item.question}</p>
          <div className="space-y-2">
            {item.options.map((option, oIndex) => (
              <label key={oIndex} className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-all ${getOptionClass(qIndex, option)}`}>
                <input
                  type="radio"
                  name={`question-${qIndex}`}
                  value={option}
                  checked={answers[qIndex] === option}
                  onChange={() => handleAnswerChange(qIndex, option)}
                  disabled={submitted}
                  className="hidden"
                />
                <div className={`w-5 h-5 rounded-full border-2 ${answers[qIndex] === option ? 'bg-brand-blue border-brand-blue' : 'border-gray-400'}`}></div>
                <span className="flex-1">{option}</span>
                {submitted && (
                    <>
                        {option === items[qIndex].correctAnswer && <CheckCircleIcon className="h-6 w-6 text-green-600" />}
                        {answers[qIndex] === option && option !== items[qIndex].correctAnswer && <XCircleIcon className="h-6 w-6 text-red-600" />}
                    </>
                )}
              </label>
            ))}
          </div>
        </div>
      ))}
       {!submitted && (
        <div className="text-center pt-2">
          <button
            onClick={handleSubmit}
            disabled={!allAnswered}
            className="bg-brand-blue hover:bg-blue-700 text-white font-bold py-2 px-8 rounded-lg shadow-md transition-all disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            Check Answers
          </button>
        </div>
      )}
    </div>
  );
};