import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Building2, Brain, CheckCircle, ArrowRight } from 'lucide-react';
import { TRAINING_SENTENCES, REPETITIONS } from '../data/sentences';
import { TypingAnalyzer } from '../utils/typingAnalysis';
import { apiService } from '../utils/api';

const TrainingPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const username = location.state?.username;

  const [currentSentence, setCurrentSentence] = useState(0);
  const [currentRepetition, setCurrentRepetition] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [typingAnalyzer, setTypingAnalyzer] = useState<TypingAnalyzer | null>(null);
  const [trainingData, setTrainingData] = useState<any[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!username) {
      navigate('/');
      return;
    }
    
    // Initialize typing analyzer for first sentence
    setTypingAnalyzer(new TypingAnalyzer(TRAINING_SENTENCES[0]));
  }, [username, navigate]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (typingAnalyzer) {
      typingAnalyzer.recordKeystroke(e.key, 'keydown');
    }
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setTypedText(value);

    // Check if sentence is complete
    if (value.trim() === TRAINING_SENTENCES[currentSentence].trim()) {
      handleSentenceComplete();
    }
  };

  const handleSentenceComplete = async () => {
    if (!typingAnalyzer) return;

    const metrics = typingAnalyzer.getMetrics(typedText);
    const newTrainingData = [...trainingData, metrics];
    setTrainingData(newTrainingData);

    // Move to next repetition or sentence
    if (currentRepetition < REPETITIONS - 1) {
      setCurrentRepetition(currentRepetition + 1);
      setTypedText('');
      typingAnalyzer.reset();
    } else if (currentSentence < TRAINING_SENTENCES.length - 1) {
      setCurrentSentence(currentSentence + 1);
      setCurrentRepetition(0);
      setTypedText('');
      setTypingAnalyzer(new TypingAnalyzer(TRAINING_SENTENCES[currentSentence + 1]));
    } else {
      // Training complete
      await completeTraining(newTrainingData);
    }
  };

  const completeTraining = async (finalData: any[]) => {
    setLoading(true);
    try {
      await apiService.trainUser(username, finalData);
      setIsComplete(true);
    } catch (error) {
      console.error('Training failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const proceedToVerification = () => {
    navigate('/verify', { state: { username } });
  };

  const progress = ((currentSentence * REPETITIONS + currentRepetition) / (TRAINING_SENTENCES.length * REPETITIONS)) * 100;

  if (isComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-orange-100">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Training Complete!</h2>
            <p className="text-gray-600 mb-6">
              Your typing behavior profile has been successfully created.
            </p>
            <button
              onClick={proceedToVerification}
              className="bg-orange-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-orange-700 transition-all flex items-center justify-center mx-auto"
            >
              Continue to Verification
              <ArrowRight className="ml-2 h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-orange-600 p-3 rounded-full">
              <Brain className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-orange-800 mb-2">Behavioral Training</h1>
          <p className="text-gray-600">Training your typing pattern for secure authentication</p>
        </div>

        {/* Progress */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-orange-100 mb-6">
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">
                Sentence {currentSentence + 1} of {TRAINING_SENTENCES.length}
              </span>
              <span className="text-sm text-gray-500">
                Repetition {currentRepetition + 1} of {REPETITIONS}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-orange-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Current Sentence */}
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Type the following sentence exactly:
            </h3>
            <div className="bg-gray-50 p-4 rounded-lg border-2 border-dashed border-gray-300">
              <p className="text-lg text-gray-700 font-mono leading-relaxed">
                {TRAINING_SENTENCES[currentSentence]}
              </p>
            </div>
          </div>

          {/* Typing Area */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Type here:
            </label>
            <textarea
              value={typedText}
              onChange={handleTextChange}
              onKeyDown={handleKeyPress}
              className="w-full h-32 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent font-mono text-lg resize-none"
              placeholder="Start typing the sentence above..."
              disabled={loading}
            />
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-semibold text-blue-800 mb-2">Instructions:</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Type each sentence exactly as shown</li>
              <li>• Maintain your natural typing rhythm</li>
              <li>• Complete {REPETITIONS} repetitions for each sentence</li>
              <li>• The system will automatically move to the next repetition</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrainingPage;