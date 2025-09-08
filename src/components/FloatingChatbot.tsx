import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Mic, MicOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLanguage } from '../contexts/LanguageContext';
import VoiceRecorder from './voice/VoiceRecorder';
import TextToSpeech from './voice/TextToSpeech';
import ChatbotService, { ChatQuery } from '../services/ChatbotService';
import { useProfile } from '../contexts/ProfileContext';

const FloatingChatbot: React.FC = () => {
  const { t, language } = useLanguage();
  const { currentFarmer, isOnline } = useProfile();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'bot',
      message: language === 'ml' 
        ? 'നമസ്കാരം! ഞാൻ നിങ്ങളുടെ കൃഷി സഖി AI അസിസ്റ്റന്റ് ആണ്. ഇന്ന് നിങ്ങളുടെ കൃഷിയിൽ എങ്ങനെ സഹായിക്കാം?'
        : 'Hello! I\'m your Krishi Sakhi AI assistant. How can I help you with your farming today?',
      time: new Date(),
      data_sources: [],
      has_real_time_data: true,
      confidence: 1.0,
      actions: []
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [chatbotService] = useState(() => ChatbotService.getInstance());

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const newMessage = {
      id: messages.length + 1,
      type: 'user',
      message: inputMessage,
      time: new Date(),
      data_sources: [],
      has_real_time_data: false,
      confidence: 1.0,
      actions: []
    };

    setMessages(prev => [...prev, newMessage]);
    setInputMessage('');
    setIsTyping(true);

    // Use real-time grounded chatbot service
    setTimeout(() => {
      chatbotService.processQuery({
        text: inputMessage,
        language: language,
        farmer_profile: currentFarmer
      }).then(response => {
        const botResponse = {
          id: messages.length + 2,
          type: 'bot',
          message: language === 'ml' ? response.response_ml : response.response_en,
          time: new Date(),
          data_sources: response.data_sources,
          has_real_time_data: response.has_real_time_data,
          confidence: response.confidence,
          actions: response.actions
        };
        setMessages(prev => [...prev, botResponse]);
        setIsTyping(false);
      }).catch(() => {
        // Fallback response
        const botResponse = {
          id: messages.length + 2,
          type: 'bot',
          message: language === 'ml' 
            ? 'നന്ദി! നിങ്ങളുടെ ചോദ്യത്തിന് ഞാൻ ഉത്തരം തരാം. കൂടുതൽ വിവരങ്ങൾക്ക് ദയവായി പ്രൊഫൈൽ സെക്ഷനിൽ പോകുക.'
            : 'Thank you! I\'ll help you with that. For more detailed assistance, please visit the Profile section.',
          time: new Date(),
          data_sources: ['Fallback System'],
          has_real_time_data: false,
          confidence: 0.5,
          actions: ['Visit Profile', 'Ask specific question']
        };
        setMessages(prev => [...prev, botResponse]);
        setIsTyping(false);
      });
    }, 2000);
  };

  const handleVoiceTranscription = (text: string, confidence: number) => {
    setInputMessage(text);
    setIsListening(false);
  };

  const handleVoiceError = (error: string) => {
    console.error('Voice error:', error);
    setIsListening(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.div
        className="fixed bottom-6 right-6 z-50"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 2 }}
      >
        <Button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 rounded-full bg-green-500 hover:bg-green-600 text-white shadow-lg"
        >
          {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
        </Button>
      </motion.div>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 right-6 z-50 w-80 h-96"
          >
            <Card className="h-full flex flex-col shadow-xl border-0">
              <CardHeader className="bg-green-500 text-white p-4">
                <CardTitle className="text-lg flex items-center space-x-2">
                  <MessageCircle className={`w-5 h-5 ${isOnline ? '' : 'opacity-50'}`} />
                  <span>Krishi Sakhi AI</span>
                  {!isOnline && <span className="text-xs">(Offline)</span>}
                </CardTitle>
              </CardHeader>
              
              <CardContent className="flex-1 flex flex-col p-4">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto space-y-3 mb-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] p-3 rounded-lg ${
                          message.type === 'user'
                            ? 'bg-green-500 text-white'
                            : `bg-gray-100 text-gray-800 ${message.has_real_time_data ? 'border-l-2 border-green-400' : 'border-l-2 border-yellow-400'}`
                        }`}
                      >
                        <p className="text-sm">{message.message}</p>
                        
                        {/* Data quality indicator */}
                        {message.type === 'bot' && (
                          <div className="flex items-center space-x-1 mt-1">
                            <div className={`w-1 h-1 rounded-full ${message.has_real_time_data ? 'bg-green-400' : 'bg-yellow-400'}`}></div>
                            <span className="text-xs text-gray-500">
                              {message.has_real_time_data ? 'Live data' : 'Cached data'}
                            </span>
                          </div>
                        )}
                        
                        <p className="text-xs opacity-70 mt-1">
                          {message.time.toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 text-gray-800 p-3 rounded-lg">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Voice Input */}
                {isListening && (
                  <div className="mb-4">
                    <VoiceRecorder
                      onTranscription={handleVoiceTranscription}
                      onError={handleVoiceError}
                      isRecording={isListening}
                      onRecordingChange={setIsListening}
                      language={language}
                    />
                  </div>
                )}

                {/* Input Area */}
                <div className="flex space-x-2">
                  <Input
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder={language === 'ml' ? 'സന്ദേശം ടൈപ്പ് ചെയ്യുക...' : 'Type your message...'}
                    className="flex-1"
                  />
                  <Button
                    onClick={() => setIsListening(!isListening)}
                    variant="outline"
                    size="sm"
                    className="px-3"
                  >
                    {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </Button>
                  <Button
                    onClick={handleSendMessage}
                    disabled={!inputMessage.trim()}
                    size="sm"
                    className="bg-green-500 hover:bg-green-600"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FloatingChatbot;