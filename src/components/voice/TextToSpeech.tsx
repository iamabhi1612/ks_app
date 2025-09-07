import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Volume2, VolumeX, Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '../../contexts/LanguageContext';

interface TextToSpeechProps {
  text: string;
  language?: 'ml' | 'en';
  autoPlay?: boolean;
  onPlayStart?: () => void;
  onPlayEnd?: () => void;
  onError?: (error: string) => void;
  className?: string;
}

const TextToSpeech: React.FC<TextToSpeechProps> = ({
  text,
  language = 'ml',
  autoPlay = false,
  onPlayStart,
  onPlayEnd,
  onError,
  className = ''
}) => {
  const { language: currentLanguage } = useLanguage();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speechSynthesisRef = useRef<SpeechSynthesisUtterance | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Malayalam voice configuration
  const voiceConfig = {
    ml: {
      lang: 'ml-IN',
      rate: 0.9,
      pitch: 1.0,
      volume: 0.8,
      voiceName: 'Malayalam'
    },
    en: {
      lang: 'en-IN',
      rate: 0.9,
      pitch: 1.0,
      volume: 0.8,
      voiceName: 'English (India)'
    }
  };

  useEffect(() => {
    if (autoPlay && text) {
      play();
    }
    
    return () => {
      stop();
    };
  }, [autoPlay, text]);

  const getMalayalamVoice = (): SpeechSynthesisVoice | null => {
    const voices = speechSynthesis.getVoices();
    
    // Try to find Malayalam voice
    let malayalamVoice = voices.find(voice => 
      voice.lang.startsWith('ml') || 
      voice.name.toLowerCase().includes('malayalam') ||
      voice.name.toLowerCase().includes('malayalam')
    );
    
    // Fallback to Indian English voice
    if (!malayalamVoice) {
      malayalamVoice = voices.find(voice => 
        voice.lang === 'en-IN' || 
        voice.name.toLowerCase().includes('india')
      );
    }
    
    // Final fallback to any available voice
    if (!malayalamVoice) {
      malayalamVoice = voices.find(voice => voice.lang.startsWith('en'));
    }
    
    return malayalamVoice || voices[0] || null;
  };

  const play = async () => {
    if (!text.trim()) return;
    
    try {
      setIsLoading(true);
      setError(null);
      
      // Stop any current playback
      stop();
      
      // Create speech synthesis utterance
      const utterance = new SpeechSynthesisUtterance(text);
      const config = voiceConfig[language];
      
      utterance.lang = config.lang;
      utterance.rate = config.rate;
      utterance.pitch = config.pitch;
      utterance.volume = config.volume;
      
      // Try to set Malayalam voice
      const voice = getMalayalamVoice();
      if (voice) {
        utterance.voice = voice;
      }
      
      // Event handlers
      utterance.onstart = () => {
        setIsPlaying(true);
        setIsPaused(false);
        setIsLoading(false);
        onPlayStart?.();
        startProgressTracking();
      };
      
      utterance.onend = () => {
        setIsPlaying(false);
        setIsPaused(false);
        setCurrentTime(0);
        onPlayEnd?.();
        stopProgressTracking();
      };
      
      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
        setError('Speech synthesis failed');
        setIsPlaying(false);
        setIsLoading(false);
        onError?.('Speech synthesis failed');
        stopProgressTracking();
      };
      
      utterance.onpause = () => {
        setIsPaused(true);
        stopProgressTracking();
      };
      
      utterance.onresume = () => {
        setIsPaused(false);
        startProgressTracking();
      };
      
      speechSynthesisRef.current = utterance;
      speechSynthesis.speak(utterance);
      
    } catch (error) {
      console.error('Error starting speech synthesis:', error);
      setError('Failed to start speech synthesis');
      setIsLoading(false);
      onError?.('Failed to start speech synthesis');
    }
  };

  const pause = () => {
    if (speechSynthesisRef.current && isPlaying) {
      speechSynthesis.pause();
    }
  };

  const resume = () => {
    if (speechSynthesisRef.current && isPaused) {
      speechSynthesis.resume();
    }
  };

  const stop = () => {
    speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
    setIsLoading(false);
    setCurrentTime(0);
    stopProgressTracking();
  };

  const startProgressTracking = () => {
    progressIntervalRef.current = setInterval(() => {
      setCurrentTime(prev => prev + 0.1);
    }, 100);
  };

  const stopProgressTracking = () => {
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  };

  const getProgressPercentage = () => {
    if (duration === 0) return 0;
    return Math.min((currentTime / duration) * 100, 100);
  };

  // Estimate duration based on text length (rough approximation)
  const estimatedDuration = text.length * 0.05; // ~50ms per character
  useEffect(() => {
    setDuration(estimatedDuration);
  }, [text, estimatedDuration]);

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {/* Text Display */}
      <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <Badge variant="outline" className="text-xs">
              {language === 'ml' ? 'മലയാളം' : 'English'}
            </Badge>
            {error && (
              <Badge variant="destructive" className="text-xs">
                Error
              </Badge>
            )}
          </div>
          
          <p className="text-gray-800 leading-relaxed">
            {text}
          </p>
          
          {error && (
            <p className="text-red-600 text-sm mt-2">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Progress Bar */}
      {(isPlaying || isPaused) && (
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-gray-500">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <motion.div
              className="bg-green-500 h-2 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${getProgressPercentage()}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </div>
      )}

      {/* Control Buttons */}
      <div className="flex justify-center space-x-3">
        {!isPlaying && !isPaused && !isLoading && (
          <Button
            onClick={play}
            size="lg"
            className="bg-green-500 hover:bg-green-600 text-white rounded-full w-12 h-12 p-0"
          >
            <Play className="w-6 h-6" />
          </Button>
        )}

        {isLoading && (
          <Button
            disabled
            size="lg"
            className="bg-gray-400 text-white rounded-full w-12 h-12 p-0"
          >
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
          </Button>
        )}

        {isPlaying && (
          <Button
            onClick={pause}
            size="lg"
            className="bg-yellow-500 hover:bg-yellow-600 text-white rounded-full w-12 h-12 p-0"
          >
            <Pause className="w-6 h-6" />
          </Button>
        )}

        {isPaused && (
          <Button
            onClick={resume}
            size="lg"
            className="bg-green-500 hover:bg-green-600 text-white rounded-full w-12 h-12 p-0"
          >
            <Play className="w-6 h-6" />
          </Button>
        )}

        {(isPlaying || isPaused) && (
          <Button
            onClick={stop}
            variant="outline"
            size="lg"
            className="rounded-full w-12 h-12 p-0"
          >
            <VolumeX className="w-6 h-6" />
          </Button>
        )}

        {!isPlaying && !isPaused && !isLoading && (
          <Button
            onClick={play}
            variant="outline"
            size="lg"
            className="rounded-full w-12 h-12 p-0"
          >
            <RotateCcw className="w-6 h-6" />
          </Button>
        )}
      </div>

      {/* Status Indicators */}
      <div className="flex justify-center space-x-2">
        {isPlaying && (
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 1 }}
            className="flex items-center space-x-1 text-green-600"
          >
            <Volume2 className="w-4 h-4" />
            <span className="text-sm">Playing</span>
          </motion.div>
        )}
        
        {isPaused && (
          <div className="flex items-center space-x-1 text-yellow-600">
            <Pause className="w-4 h-4" />
            <span className="text-sm">Paused</span>
          </div>
        )}
        
        {isLoading && (
          <div className="flex items-center space-x-1 text-blue-600">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span className="text-sm">Loading</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TextToSpeech;
