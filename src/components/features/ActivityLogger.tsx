import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, 
  MicOff, 
  Camera, 
  MapPin, 
  Calendar, 
  Droplets, 
  Bug, 
  Leaf, 
  Wheat,
  Save,
  X,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProfile } from '../../contexts/ProfileContext';
import { useLanguage } from '../../contexts/LanguageContext';
import VoiceRecorder from '../voice/VoiceRecorder';
import TextToSpeech from '../voice/TextToSpeech';
import { ActivityType, ActivityMetadata } from '../../types/farmer';

interface ActivityLoggerProps {
  farmerId: string;
  plotId?: string;
  onActivityLogged?: (activityId: string) => void;
}

const ActivityLogger: React.FC<ActivityLoggerProps> = ({
  farmerId,
  plotId,
  onActivityLogged
}) => {
  const { logActivity, isOnline, getCurrentCropStage, currentFarmer } = useProfile();
  const { t, language } = useLanguage();
  const [isRecording, setIsRecording] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');
  const [confidence, setConfidence] = useState(0);
  const [showVoiceInput, setShowVoiceInput] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activityDate, setActivityDate] = useState<string>(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });

  // Form state
  const [formData, setFormData] = useState({
    eventType: '' as ActivityType,
    eventText: '',
    quantity: '',
    unit: '',
    inputName: '',
    agent: '',
    weatherCondition: '',
    temperature: '',
    humidity: '',
    rainfall: '',
    pestName: '',
    diseaseName: '',
    severity: 'low' as 'low' | 'medium' | 'high',
    notes: ''
  });

  // Activity type configurations
  const activityTypes = {
    sowing: { icon: Wheat, color: 'bg-green-500', label: 'Sowing' },
    irrigation: { icon: Droplets, color: 'bg-blue-500', label: 'Irrigation' },
    fertilizer_application: { icon: Leaf, color: 'bg-yellow-500', label: 'Fertilizer' },
    spraying: { icon: Bug, color: 'bg-red-500', label: 'Spraying' },
    harvest: { icon: Wheat, color: 'bg-orange-500', label: 'Harvest' },
    pest_sighting: { icon: Bug, color: 'bg-red-600', label: 'Pest Sighting' },
    disease_sighting: { icon: AlertCircle, color: 'bg-red-700', label: 'Disease' },
    weather_observation: { icon: Info, color: 'bg-sky-500', label: 'Weather' },
    market_visit: { icon: MapPin, color: 'bg-purple-500', label: 'Market' },
    photo: { icon: Camera, color: 'bg-pink-500', label: 'Photo' },
    voice_note: { icon: Mic, color: 'bg-indigo-500', label: 'Voice Note' },
    general_observation: { icon: Info, color: 'bg-gray-500', label: 'General' }
  };

  // Malayalam translations
  const translations = {
    ml: {
      logActivity: 'പ്രവർത്തനം രേഖപ്പെടുത്തുക',
      voiceInput: 'വോയ്സ് ഇൻപുട്ട്',
      textInput: 'ടെക്സ്റ്റ് ഇൻപുട്ട്',
      eventType: 'പ്രവർത്തന തരം',
      eventText: 'പ്രവർത്തന വിവരണം',
      quantity: 'അളവ്',
      unit: 'യൂണിറ്റ്',
      inputName: 'ഇൻപുട്ട് പേര്',
      agent: 'ഏജന്റ്',
      weatherCondition: 'കാലാവസ്ഥ',
      temperature: 'താപനില',
      humidity: 'ആർദ്രത',
      rainfall: 'മഴ',
      pestName: 'കീട പേര്',
      diseaseName: 'രോഗ പേര്',
      severity: 'തീവ്രത',
      notes: 'കുറിപ്പുകൾ',
      save: 'സേവ് ചെയ്യുക',
      cancel: 'റദ്ദാക്കുക',
      success: 'വിജയകരമായി രേഖപ്പെടുത്തി',
      error: 'പിശക് സംഭവിച്ചു',
      offline: 'ഓഫ്ലൈൻ മോഡ്',
      online: 'ഓൺലൈൻ മോഡ്',
      low: 'കുറഞ്ഞ',
      medium: 'ഇടത്തരം',
      high: 'ഉയർന്ന',
      startRecording: 'റെക്കോർഡിംഗ് ആരംഭിക്കുക',
      stopRecording: 'റെക്കോർഡിംഗ് നിർത്തുക',
      processing: 'പ്രോസസ്സിംഗ്...',
      speakNow: 'ഇപ്പോൾ സംസാരിക്കുക'
    },
    en: {
      logActivity: 'Log Activity',
      voiceInput: 'Voice Input',
      textInput: 'Text Input',
      eventType: 'Activity Type',
      eventText: 'Activity Description',
      quantity: 'Quantity',
      unit: 'Unit',
      inputName: 'Input Name',
      agent: 'Agent',
      weatherCondition: 'Weather Condition',
      temperature: 'Temperature',
      humidity: 'Humidity',
      rainfall: 'Rainfall',
      pestName: 'Pest Name',
      diseaseName: 'Disease Name',
      severity: 'Severity',
      notes: 'Notes',
      save: 'Save',
      cancel: 'Cancel',
      success: 'Successfully logged',
      error: 'An error occurred',
      offline: 'Offline Mode',
      online: 'Online Mode',
      low: 'Low',
      medium: 'Medium',
      high: 'High',
      startRecording: 'Start Recording',
      stopRecording: 'Stop Recording',
      processing: 'Processing...',
      speakNow: 'Speak Now'
    }
  };

  const t_activity = translations[language];

  const handleVoiceTranscription = (text: string, confidence: number) => {
    setTranscribedText(text);
    setConfidence(confidence);
    setFormData(prev => ({ ...prev, eventText: text }));
    setShowVoiceInput(false);
  };

  const handleVoiceError = (error: string) => {
    setError(error);
    setShowVoiceInput(false);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.eventType || !formData.eventText.trim()) {
      setError('Please select activity type and provide description');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const metadata: ActivityMetadata = {
        quantity: formData.quantity ? parseFloat(formData.quantity) : undefined,
        unit: formData.unit || undefined,
        input_name: formData.inputName || undefined,
        agent: formData.agent || undefined,
        weather_condition: formData.weatherCondition || undefined,
        temperature: formData.temperature ? parseFloat(formData.temperature) : undefined,
        humidity: formData.humidity ? parseFloat(formData.humidity) : undefined,
        rainfall: formData.rainfall ? parseFloat(formData.rainfall) : undefined,
        pest_name: formData.pestName || undefined,
        disease_name: formData.diseaseName || undefined,
        severity: formData.severity as 'low' | 'medium' | 'high'
      };

      const activeCrop = currentFarmer?.plots?.flatMap(p => p.crops).find(c => c.is_active);
      const referenceDate = new Date(activityDate);
      const associatedStage = activeCrop ? getCurrentCropStage(activeCrop.name, new Date(activeCrop.planting_date), referenceDate) : undefined;

      await logActivity({
        farmer_id: farmerId,
        plot_id: plotId,
        event_type: formData.eventType,
        event_text_raw: formData.eventText,
        event_text_en: formData.eventText, // In real implementation, this would be translated
        media_urls: [],
        metadata,
        confidence_score: confidence,
        is_offline: !isOnline,
        activity_date: referenceDate,
        crop_name: activeCrop?.name,
        associated_crop_stage: associatedStage
      });

      setShowSuccess(true);
      setFormData({
        eventType: '' as ActivityType,
        eventText: '',
        quantity: '',
        unit: '',
        inputName: '',
        agent: '',
        weatherCondition: '',
        temperature: '',
        humidity: '',
        rainfall: '',
        pestName: '',
        diseaseName: '',
        severity: 'low',
        notes: ''
      });
      setTranscribedText('');
      setConfidence(0);
      setActivityDate(() => {
        const d = new Date();
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
      });

      onActivityLogged?.(`activity_${Date.now()}`);

      setTimeout(() => {
        setShowSuccess(false);
      }, 3000);

    } catch (error) {
      console.error('Error logging activity:', error);
      setError('Failed to log activity');
    } finally {
      setIsProcessing(false);
    }
  };

  const getActivityIcon = (type: ActivityType) => {
    const config = activityTypes[type];
    const IconComponent = config.icon;
    return <IconComponent className="w-5 h-5" />;
  };

  const getActivityColor = (type: ActivityType) => {
    return activityTypes[type]?.color || 'bg-gray-500';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">{t_activity.logActivity}</h2>
        <div className="flex items-center space-x-2">
          <Badge variant={isOnline ? "default" : "secondary"}>
            {isOnline ? t_activity.online : t_activity.offline}
          </Badge>
        </div>
      </div>

      {/* Success Message */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="text-green-800 font-medium">{t_activity.success}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Message */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="bg-red-50 border-red-200">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <span className="text-red-800 font-medium">{error}</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input Methods */}
      <Tabs defaultValue="text" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="text">{t_activity.textInput}</TabsTrigger>
          <TabsTrigger value="voice">{t_activity.voiceInput}</TabsTrigger>
        </TabsList>

        <TabsContent value="text" className="space-y-4">
          <Card>
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="activityDate">Date</Label>
                  <Input
                    id="activityDate"
                    type="date"
                    value={activityDate}
                    onChange={(e) => setActivityDate(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="eventType">{t_activity.eventType}</Label>
                  <Select onValueChange={(value) => handleInputChange('eventType', value)}>
                    <SelectTrigger className="mt-2">
                      <SelectValue placeholder="Select activity type" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(activityTypes).map(([key, config]) => (
                        <SelectItem key={key} value={key}>
                          <div className="flex items-center space-x-2">
                            <div className={`w-3 h-3 rounded-full ${config.color}`}></div>
                            <span>{config.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="eventText">{t_activity.eventText}</Label>
                  <Textarea
                    id="eventText"
                    value={formData.eventText}
                    onChange={(e) => handleInputChange('eventText', e.target.value)}
                    placeholder={language === 'ml' 
                      ? 'പ്രവർത്തനത്തിന്റെ വിവരണം എഴുതുക...' 
                      : 'Describe the activity...'
                    }
                    className="mt-2 min-h-[100px]"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="voice" className="space-y-4">
          <Card>
            <CardContent className="p-6">
              {!showVoiceInput ? (
                <div className="text-center space-y-4">
                  <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto">
                    <Mic className="w-12 h-12 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                      {t_activity.speakNow}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {language === 'ml' 
                        ? 'മലയാളത്തിൽ സംസാരിച്ച് നിങ്ങളുടെ പ്രവർത്തനം രേഖപ്പെടുത്തുക' 
                        : 'Speak in Malayalam to log your activity'
                      }
                    </p>
                    <Button
                      onClick={() => setShowVoiceInput(true)}
                      className="bg-green-500 hover:bg-green-600 text-white"
                    >
                      <Mic className="w-4 h-4 mr-2" />
                      {t_activity.startRecording}
                    </Button>
                  </div>
                </div>
              ) : (
                <VoiceRecorder
                  onTranscription={handleVoiceTranscription}
                  onError={handleVoiceError}
                  isRecording={isRecording}
                  onRecordingChange={setIsRecording}
                  language={language}
                />
              )}

              {transcribedText && (
                <div className="mt-4">
                  <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <Badge variant="outline">Transcribed</Badge>
                        <Badge variant="secondary">
                          {Math.round(confidence * 100)}% confidence
                        </Badge>
                      </div>
                      <p className="text-gray-800">{transcribedText}</p>
                    </CardContent>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Additional Details */}
      {formData.eventType && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              {getActivityIcon(formData.eventType)}
              <span>Additional Details</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="quantity">{t_activity.quantity}</Label>
                <Input
                  id="quantity"
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => handleInputChange('quantity', e.target.value)}
                  placeholder="e.g., 5"
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="unit">{t_activity.unit}</Label>
                <Select onValueChange={(value) => handleInputChange('unit', value)}>
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="kg">kg</SelectItem>
                    <SelectItem value="liters">Liters</SelectItem>
                    <SelectItem value="acres">Acres</SelectItem>
                    <SelectItem value="bags">Bags</SelectItem>
                    <SelectItem value="ml">ml</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {(formData.eventType === 'pest_sighting' || formData.eventType === 'disease_sighting') && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="pestName">{t_activity.pestName}</Label>
                  <Input
                    id="pestName"
                    value={formData.pestName}
                    onChange={(e) => handleInputChange('pestName', e.target.value)}
                    placeholder="Pest name"
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label htmlFor="severity">{t_activity.severity}</Label>
                  <Select onValueChange={(value) => handleInputChange('severity', value)}>
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">{t_activity.low}</SelectItem>
                      <SelectItem value="medium">{t_activity.medium}</SelectItem>
                      <SelectItem value="high">{t_activity.high}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            <div>
              <Label htmlFor="notes">{t_activity.notes}</Label>
              <Textarea
                id="notes"
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="Additional notes..."
                className="mt-2"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submit Button */}
      <div className="flex justify-end space-x-4">
        <Button
          variant="outline"
          onClick={() => {
            setFormData({
              eventType: '' as ActivityType,
              eventText: '',
              quantity: '',
              unit: '',
              inputName: '',
              agent: '',
              weatherCondition: '',
              temperature: '',
              humidity: '',
              rainfall: '',
              pestName: '',
              diseaseName: '',
              severity: 'low',
              notes: ''
            });
            setTranscribedText('');
            setError(null);
          }}
        >
          <X className="w-4 h-4 mr-2" />
          {t_activity.cancel}
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={!formData.eventType || !formData.eventText.trim() || isProcessing}
          className="bg-green-500 hover:bg-green-600 text-white"
        >
          {isProcessing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              {t_activity.processing}
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              {t_activity.save}
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default ActivityLogger;
