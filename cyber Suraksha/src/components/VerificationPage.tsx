import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Building2, Shield, CheckCircle, XCircle } from 'lucide-react';
import { TRAINING_SENTENCES } from '../data/sentences';
import { TypingAnalyzer } from '../utils/typingAnalysis';
import { apiService } from '../utils/api';

const VerificationPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const username = location.state?.username;

  const [currentSentence, setCurrentSentence] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [typingAnalyzer, setTypingAnalyzer] = useState<TypingAnalyzer | null>(null);
  const [verificationData, setVerificationData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<'pending' | 'success' | 'failure'>('pending');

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
    const newVerificationData = [...verificationData, metrics];
    setVerificationData(newVerificationData);

    // Move to next sentence or complete verification
    if (currentSentence < TRAINING_SENTENCES.length - 1) {
      setCurrentSentence(currentSentence + 1);
      setTypedText('');
      setTypingAnalyzer(new TypingAnalyzer(TRAINING_SENTENCES[currentSentence + 1]));
    } else {
      // Verification complete
      await completeVerification(newVerificationData);
    }
  };

  const completeVerification = async (finalData: any[]) => {
    setLoading(true);
    try {
      const response = await apiService.verifyUser(username, finalData);
      setResult(response.verified ? 'success' : 'failure');
      
      if (response.verified) {
        setTimeout(() => {
          navigate('/dashboard', { state: { username } });
        }, 2000);
      }
    } catch (error) {
      console.error('Verification failed:', error);
      setResult('failure');
    } finally {
      setLoading(false);
    }
  };

  const retryVerification = () => {
    setCurrentSentence(0);
    setTypedText('');
    setVerificationData([]);
    setResult('pending');
    setTypingAnalyzer(new TypingAnalyzer(TRAINING_SENTENCES[0]));
  };

  if (result === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-orange-100">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Verification Successful!</h2>
            <p className="text-gray-600 mb-6">
              Your typing pattern has been verified. Redirecting to dashboard...
            </p>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full animate-pulse" style={{ width: '100%' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (result === 'failure') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-orange-100">
            <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Verification Failed</h2>
            <p className="text-gray-600 mb-6">
              Your typing pattern doesn't match our records. Please try again.
            </p>
            <button
              onClick={retryVerification}
              className="bg-orange-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-orange-700 transition-all mr-4"
            >
              Try Again
            </button>
            <button
              onClick={() => navigate('/')}
              className="bg-gray-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700 transition-all"
            >
              Back to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  const progress = ((currentSentence) / TRAINING_SENTENCES.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-orange-600 p-3 rounded-full">
              <Shield className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-orange-800 mb-2">Identity Verification</h1>
          <p className="text-gray-600">Verifying your typing pattern for secure access</p>
        </div>

        {/* Progress */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-orange-100 mb-6">
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">
                Sentence {currentSentence + 1} of {TRAINING_SENTENCES.length}
              </span>
              <span className="text-sm text-gray-500">
                Verification in progress...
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
            <h4 className="font-semibold text-blue-800 mb-2">Verification Instructions:</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Type each sentence exactly as shown</li>
              <li>• Use your natural typing rhythm</li>
              <li>• Complete all {TRAINING_SENTENCES.length} sentences for verification</li>
              <li>• The system will analyze your typing behavior</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerificationPage;