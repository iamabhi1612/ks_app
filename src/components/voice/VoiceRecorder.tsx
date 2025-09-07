import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, VolumeX, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useLanguage } from '../../contexts/LanguageContext';

interface VoiceRecorderProps {
  onTranscription: (text: string, confidence: number) => void;
  onError: (error: string) => void;
  isRecording: boolean;
  onRecordingChange: (recording: boolean) => void;
  maxDuration?: number; // in seconds
  language?: 'ml' | 'en';
}

const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  onTranscription,
  onError,
  isRecording,
  onRecordingChange,
  maxDuration = 30,
  language = 'ml'
}) => {
  const { t, language: currentLanguage } = useLanguage();
  const [isProcessing, setIsProcessing] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Malayalam translations
  const translations = {
    ml: {
      startRecording: 'റെക്കോർഡിംഗ് ആരംഭിക്കുക',
      stopRecording: 'റെക്കോർഡിംഗ് നിർത്തുക',
      processing: 'പ്രോസസ്സിംഗ്...',
      listening: 'കേൾക്കുന്നു...',
      tapToSpeak: 'സംസാരിക്കാൻ ടാപ്പ് ചെയ്യുക',
      recordingTime: 'റെക്കോർഡിംഗ് സമയം',
      playRecording: 'റെക്കോർഡിംഗ് കേൾക്കുക',
      stopPlayback: 'പ്ലേബാക്ക് നിർത്തുക',
      recordAgain: 'വീണ്ടും റെക്കോർഡ് ചെയ്യുക',
      noMicrophone: 'മൈക്രോഫോൺ ലഭ്യമല്ല',
      permissionDenied: 'മൈക്രോഫോൺ അനുമതി നിഷേധിച്ചു',
      recordingError: 'റെക്കോർഡിംഗ് പിശക്',
      transcriptionError: 'ട്രാൻസ്ക്രിപ്ഷൻ പിശക്'
    },
    en: {
      startRecording: 'Start Recording',
      stopRecording: 'Stop Recording',
      processing: 'Processing...',
      listening: 'Listening...',
      tapToSpeak: 'Tap to Speak',
      recordingTime: 'Recording Time',
      playRecording: 'Play Recording',
      stopPlayback: 'Stop Playback',
      recordAgain: 'Record Again',
      noMicrophone: 'Microphone not available',
      permissionDenied: 'Microphone permission denied',
      recordingError: 'Recording error',
      transcriptionError: 'Transcription error'
    }
  };

  const t_voice = translations[language];

  useEffect(() => {
    return () => {
      cleanup();
    };
  }, []);

  const cleanup = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 16000
        } 
      });
      
      streamRef.current = stream;
      
      // Set up audio analysis for visual feedback
      audioContextRef.current = new AudioContext();
      const source = audioContextRef.current.createMediaStreamSource(stream);
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      source.connect(analyserRef.current);
      
      // Start audio level monitoring
      monitorAudioLevel();
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setRecordedAudio(audioBlob);
        processAudio(audioBlob);
      };
      
      mediaRecorder.start();
      onRecordingChange(true);
      setRecordingTime(0);
      
      // Start timer
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => {
          if (prev >= maxDuration) {
            stopRecording();
            return prev;
          }
          return prev + 1;
        });
      }, 1000);
      
    } catch (error) {
      console.error('Error starting recording:', error);
      if (error.name === 'NotAllowedError') {
        onError(t_voice.permissionDenied);
      } else if (error.name === 'NotFoundError') {
        onError(t_voice.noMicrophone);
      } else {
        onError(t_voice.recordingError);
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      onRecordingChange(false);
      
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }
  };

  const monitorAudioLevel = () => {
    if (!analyserRef.current) return;
    
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    
    const updateLevel = () => {
      if (!analyserRef.current) return;
      
      analyserRef.current.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((sum, value) => sum + value, 0) / dataArray.length;
      setAudioLevel(average / 255);
      
      if (isRecording) {
        animationFrameRef.current = requestAnimationFrame(updateLevel);
      }
    };
    
    updateLevel();
  };

  const processAudio = async (audioBlob: Blob) => {
    setIsProcessing(true);
    
    try {
      // In a real implementation, this would call a Malayalam STT service
      // For now, we'll simulate the transcription
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate Malayalam transcription
      const mockTranscriptions = {
        ml: [
          'എന്റെ വയലിൽ പേപ്പർ ഇഞ്ചിരിപ്പിക്കാൻ ഏത് സമയം ആണ്?',
          'പൊട്ടന്‍ ഉരുക്കു കാണുന്നു, എന്ത് ചെയ്യണം?',
          'ഇന്ന് വെള്ളം കൊടുത്തു',
          'എന്റെ കൃഷിയിൽ എങ്ങനെ സഹായിക്കാം?',
          'മഴയുടെ സാധ്യത എന്താണ്?'
        ],
        en: [
          'What time should I spray pesticide on my field?',
          'I see pest damage, what should I do?',
          'I watered today',
          'How can you help with my farming?',
          'What is the chance of rain?'
        ]
      };
      
      const randomText = mockTranscriptions[language][Math.floor(Math.random() * mockTranscriptions[language].length)];
      const confidence = 0.85 + Math.random() * 0.1; // 85-95% confidence
      
      onTranscription(randomText, confidence);
      
    } catch (error) {
      console.error('Transcription error:', error);
      onError(t_voice.transcriptionError);
    } finally {
      setIsProcessing(false);
    }
  };

  const playRecording = () => {
    if (recordedAudio && audioRef.current) {
      const audioUrl = URL.createObjectURL(recordedAudio);
      audioRef.current.src = audioUrl;
      audioRef.current.play();
      setIsPlaying(true);
      
      audioRef.current.onended = () => {
        setIsPlaying(false);
        URL.revokeObjectURL(audioUrl);
      };
    }
  };

  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  const recordAgain = () => {
    setRecordedAudio(null);
    setRecordingTime(0);
    setAudioLevel(0);
    setIsProcessing(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      <audio ref={audioRef} />
      
      {/* Recording Status */}
      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center"
          >
            <Card className="bg-red-50 border-red-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-center space-x-2 mb-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-red-700 font-medium">{t_voice.listening}</span>
                </div>
                <div className="text-2xl font-mono text-red-600">
                  {formatTime(recordingTime)}
                </div>
                <div className="text-sm text-red-600">
                  {t_voice.recordingTime}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Audio Level Visualization */}
      {isRecording && (
        <div className="flex justify-center space-x-1">
          {Array.from({ length: 20 }, (_, i) => (
            <motion.div
              key={i}
              className="w-1 bg-green-400 rounded-full"
              animate={{
                height: audioLevel > (i / 20) ? `${20 + audioLevel * 40}px` : '4px',
                backgroundColor: audioLevel > (i / 20) ? '#10b981' : '#d1d5db'
              }}
              transition={{ duration: 0.1 }}
            />
          ))}
        </div>
      )}

      {/* Processing Status */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span className="text-blue-700">{t_voice.processing}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Control Buttons */}
      <div className="flex justify-center space-x-4">
        {!isRecording && !isProcessing && !recordedAudio && (
          <Button
            onClick={startRecording}
            size="lg"
            className="bg-green-500 hover:bg-green-600 text-white rounded-full w-16 h-16 p-0"
          >
            <Mic className="w-8 h-8" />
          </Button>
        )}

        {isRecording && (
          <Button
            onClick={stopRecording}
            size="lg"
            className="bg-red-500 hover:bg-red-600 text-white rounded-full w-16 h-16 p-0"
          >
            <MicOff className="w-8 h-8" />
          </Button>
        )}

        {recordedAudio && !isProcessing && (
          <>
            <Button
              onClick={isPlaying ? stopPlayback : playRecording}
              variant="outline"
              size="lg"
              className="rounded-full w-16 h-16 p-0"
            >
              {isPlaying ? <VolumeX className="w-8 h-8" /> : <Volume2 className="w-8 h-8" />}
            </Button>
            
            <Button
              onClick={recordAgain}
              variant="outline"
              size="lg"
              className="rounded-full w-16 h-16 p-0"
            >
              <RotateCcw className="w-8 h-8" />
            </Button>
          </>
        )}
      </div>

      {/* Instructions */}
      {!isRecording && !recordedAudio && (
        <div className="text-center text-gray-600">
          <p className="text-lg font-medium">{t_voice.tapToSpeak}</p>
          <p className="text-sm mt-1">
            {language === 'ml' 
              ? 'മലയാളത്തിൽ സംസാരിക്കുക' 
              : 'Speak in Malayalam or English'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default VoiceRecorder;
