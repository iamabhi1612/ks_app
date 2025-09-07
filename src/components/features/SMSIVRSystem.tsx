import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Phone, 
  MessageSquare, 
  Mic, 
  MicOff, 
  Send, 
  CheckCircle, 
  AlertCircle, 
  Clock,
  User,
  MapPin,
  Calendar,
  Activity,
  Bell,
  BellOff,
  Settings,
  RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useProfile } from '../../contexts/ProfileContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { FarmerProfile, ActivityLog, Advisory } from '../../types/farmer';

interface SMSIVRSystemProps {
  farmerId: string;
  farmerProfile?: FarmerProfile;
}

const SMSIVRSystem: React.FC<SMSIVRSystemProps> = ({
  farmerId,
  farmerProfile
}) => {
  const { logActivity, getAdvisories, isOnline } = useProfile();
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'sms' | 'ivr'>('sms');
  const [isIVRActive, setIsIVRActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [smsMessage, setSmsMessage] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastSMS, setLastSMS] = useState<string | null>(null);
  const [lastIVR, setLastIVR] = useState<string | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState<'ml' | 'en'>('ml');

  // Malayalam translations
  const translations = {
    ml: {
      smsIVR: 'SMS & IVR സിസ്റ്റം',
      sms: 'SMS',
      ivr: 'IVR',
      phoneNumber: 'ഫോൺ നമ്പർ',
      message: 'സന്ദേശം',
      sendSMS: 'SMS അയയ്ക്കുക',
      startIVR: 'IVR ആരംഭിക്കുക',
      stopIVR: 'IVR നിർത്തുക',
      recordMessage: 'സന്ദേശം റെക്കോർഡ് ചെയ്യുക',
      stopRecording: 'റെക്കോർഡിംഗ് നിർത്തുക',
      sendMessage: 'സന്ദേശം അയയ്ക്കുക',
      notifications: 'അറിയിപ്പുകൾ',
      enableNotifications: 'അറിയിപ്പുകൾ പ്രവർത്തിപ്പിക്കുക',
      disableNotifications: 'അറിയിപ്പുകൾ നിർത്തുക',
      language: 'ഭാഷ',
      malayalam: 'മലയാളം',
      english: 'ഇംഗ്ലീഷ്',
      lastSMS: 'അവസാന SMS',
      lastIVR: 'അവസാന IVR',
      noMessages: 'സന്ദേശങ്ങൾ ഇല്ല',
      sending: 'അയയ്ക്കുന്നു...',
      sent: 'അയച്ചു',
      failed: 'പരാജയപ്പെട്ടു',
      recording: 'റെക്കോർഡിംഗ്...',
      listening: 'കേൾക്കുന്നു...',
      callInProgress: 'കോൾ നടക്കുന്നു',
      callEnded: 'കോൾ അവസാനിച്ചു',
      smsSent: 'SMS വിജയകരമായി അയച്ചു',
      smsFailed: 'SMS അയയ്ക്കാൻ പരാജയപ്പെട്ടു',
      ivrStarted: 'IVR ആരംഭിച്ചു',
      ivrStopped: 'IVR നിർത്തി',
      enterPhoneNumber: 'ഫോൺ നമ്പർ നൽകുക',
      enterMessage: 'സന്ദേശം നൽകുക',
      selectLanguage: 'ഭാഷ തിരഞ്ഞെടുക്കുക',
      quickActions: 'ദ്രുത പ്രവർത്തനങ്ങൾ',
      logActivity: 'പ്രവർത്തനം രേഖപ്പെടുത്തുക',
      getAdvisory: 'ഉപദേശം ലഭിക്കുക',
      emergency: 'അടിയന്തിര സാഹചര്യം',
      weatherUpdate: 'കാലാവസ്ഥാ അപ്ഡേറ്റ്',
      marketPrice: 'വിപണി വില',
      pestAlert: 'കീട അലേർട്ട്',
      irrigationReminder: 'വെള്ളപ്പൊക്കം ഓർമ്മപ്പെടുത്തൽ',
      fertilizerReminder: 'വളം ഓർമ്മപ്പെടുത്തൽ',
      harvestReminder: 'വിളവെടുപ്പ് ഓർമ്മപ്പെടുത്തൽ',
      systemStatus: 'സിസ്റ്റം സ്റ്റാറ്റസ്',
      online: 'ഓൺലൈൻ',
      offline: 'ഓഫ്ലൈൻ',
      connected: 'കണക്റ്റ് ചെയ്തു',
      disconnected: 'കണക്റ്റ് വിച്ഛേദിച്ചു',
      settings: 'സെറ്റിംഗുകൾ',
      refresh: 'പുതുക്കുക',
      help: 'സഹായം',
      support: 'പിന്തുണ'
    },
    en: {
      smsIVR: 'SMS & IVR System',
      sms: 'SMS',
      ivr: 'IVR',
      phoneNumber: 'Phone Number',
      message: 'Message',
      sendSMS: 'Send SMS',
      startIVR: 'Start IVR',
      stopIVR: 'Stop IVR',
      recordMessage: 'Record Message',
      stopRecording: 'Stop Recording',
      sendMessage: 'Send Message',
      notifications: 'Notifications',
      enableNotifications: 'Enable Notifications',
      disableNotifications: 'Disable Notifications',
      language: 'Language',
      malayalam: 'Malayalam',
      english: 'English',
      lastSMS: 'Last SMS',
      lastIVR: 'Last IVR',
      noMessages: 'No Messages',
      sending: 'Sending...',
      sent: 'Sent',
      failed: 'Failed',
      recording: 'Recording...',
      listening: 'Listening...',
      callInProgress: 'Call in Progress',
      callEnded: 'Call Ended',
      smsSent: 'SMS sent successfully',
      smsFailed: 'Failed to send SMS',
      ivrStarted: 'IVR started',
      ivrStopped: 'IVR stopped',
      enterPhoneNumber: 'Enter phone number',
      enterMessage: 'Enter message',
      selectLanguage: 'Select language',
      quickActions: 'Quick Actions',
      logActivity: 'Log Activity',
      getAdvisory: 'Get Advisory',
      emergency: 'Emergency',
      weatherUpdate: 'Weather Update',
      marketPrice: 'Market Price',
      pestAlert: 'Pest Alert',
      irrigationReminder: 'Irrigation Reminder',
      fertilizerReminder: 'Fertilizer Reminder',
      harvestReminder: 'Harvest Reminder',
      systemStatus: 'System Status',
      online: 'Online',
      offline: 'Offline',
      connected: 'Connected',
      disconnected: 'Disconnected',
      settings: 'Settings',
      refresh: 'Refresh',
      help: 'Help',
      support: 'Support'
    }
  };

  const t_sms = translations[language];

  useEffect(() => {
    if (farmerProfile?.phone) {
      setPhoneNumber(farmerProfile.phone);
    }
  }, [farmerProfile]);

  const handleSendSMS = async () => {
    if (!phoneNumber || !smsMessage.trim()) {
      alert('Please enter phone number and message');
      return;
    }

    setIsLoading(true);
    try {
      // Simulate SMS sending
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Log the SMS activity
      await logActivity({
        farmer_id: farmerId,
        event_type: 'voice_note',
        event_text_raw: `SMS sent: ${smsMessage}`,
        event_text_en: `SMS sent: ${smsMessage}`,
        media_urls: [],
        metadata: {
          agent: 'SMS System',
          input_name: 'SMS Message'
        },
        is_offline: false
      });

      setLastSMS(smsMessage);
      setSmsMessage('');
      
      // Show success message
      alert(t_sms.smsSent);
    } catch (error) {
      console.error('Error sending SMS:', error);
      alert(t_sms.smsFailed);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartIVR = async () => {
    if (!phoneNumber) {
      alert('Please enter phone number');
      return;
    }

    setIsIVRActive(true);
    setIsRecording(true);
    
    try {
      // Simulate IVR call
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Log the IVR activity
      await logActivity({
        farmer_id: farmerId,
        event_type: 'voice_note',
        event_text_raw: 'IVR call initiated',
        event_text_en: 'IVR call initiated',
        media_urls: [],
        metadata: {
          agent: 'IVR System',
          input_name: 'IVR Call'
        },
        is_offline: false
      });

      setLastIVR('IVR call completed');
      setIsRecording(false);
      
      alert(t_sms.ivrStarted);
    } catch (error) {
      console.error('Error starting IVR:', error);
      setIsIVRActive(false);
      setIsRecording(false);
    }
  };

  const handleStopIVR = () => {
    setIsIVRActive(false);
    setIsRecording(false);
    alert(t_sms.ivrStopped);
  };

  const handleQuickAction = async (action: string) => {
    const messages = {
      ml: {
        logActivity: 'പ്രവർത്തനം രേഖപ്പെടുത്താൻ ആഗ്രഹിക്കുന്നുണ്ടോ?',
        getAdvisory: 'ഉപദേശം ലഭിക്കാൻ ആഗ്രഹിക്കുന്നുണ്ടോ?',
        emergency: 'അടിയന്തിര സാഹചര്യമാണോ?',
        weatherUpdate: 'കാലാവസ്ഥാ അപ്ഡേറ്റ് ലഭിക്കാൻ ആഗ്രഹിക്കുന്നുണ്ടോ?',
        marketPrice: 'വിപണി വില അറിയാൻ ആഗ്രഹിക്കുന്നുണ്ടോ?',
        pestAlert: 'കീട അലേർട്ട് ലഭിക്കാൻ ആഗ്രഹിക്കുന്നുണ്ടോ?',
        irrigationReminder: 'വെള്ളപ്പൊക്കം ഓർമ്മപ്പെടുത്തൽ ലഭിക്കാൻ ആഗ്രഹിക്കുന്നുണ്ടോ?',
        fertilizerReminder: 'വളം ഓർമ്മപ്പെടുത്തൽ ലഭിക്കാൻ ആഗ്രഹിക്കുന്നുണ്ടോ?',
        harvestReminder: 'വിളവെടുപ്പ് ഓർമ്മപ്പെടുത്തൽ ലഭിക്കാൻ ആഗ്രഹിക്കുന്നുണ്ടോ?'
      },
      en: {
        logActivity: 'Would you like to log an activity?',
        getAdvisory: 'Would you like to get an advisory?',
        emergency: 'Is this an emergency?',
        weatherUpdate: 'Would you like to get weather update?',
        marketPrice: 'Would you like to know market price?',
        pestAlert: 'Would you like to get pest alert?',
        irrigationReminder: 'Would you like to get irrigation reminder?',
        fertilizerReminder: 'Would you like to get fertilizer reminder?',
        harvestReminder: 'Would you like to get harvest reminder?'
      }
    };

    const message = messages[selectedLanguage][action as keyof typeof messages.ml];
    setSmsMessage(message);
  };

  const quickActions = [
    { key: 'logActivity', label: t_sms.logActivity, icon: Activity },
    { key: 'getAdvisory', label: t_sms.getAdvisory, icon: Bell },
    { key: 'weatherUpdate', label: t_sms.weatherUpdate, icon: Calendar },
    { key: 'marketPrice', label: t_sms.marketPrice, icon: MapPin },
    { key: 'pestAlert', label: t_sms.pestAlert, icon: AlertCircle },
    { key: 'irrigationReminder', label: t_sms.irrigationReminder, icon: Activity },
    { key: 'fertilizerReminder', label: t_sms.fertilizerReminder, icon: Activity },
    { key: 'harvestReminder', label: t_sms.harvestReminder, icon: Activity }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">{t_sms.smsIVR}</h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Badge variant={isOnline ? "default" : "secondary"}>
              {isOnline ? t_sms.online : t_sms.offline}
            </Badge>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              checked={notificationsEnabled}
              onCheckedChange={setNotificationsEnabled}
            />
            <span className="text-sm text-gray-600">
              {notificationsEnabled ? t_sms.enableNotifications : t_sms.disableNotifications}
            </span>
          </div>
        </div>
      </div>

      {/* System Status */}
      <Card className="bg-gradient-to-r from-blue-50 to-green-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="font-medium">{t_sms.systemStatus}</span>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <span>{isOnline ? t_sms.connected : t_sms.disconnected}</span>
              <Button variant="outline" size="sm">
                <RefreshCw className="w-4 h-4 mr-2" />
                {t_sms.refresh}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'sms' | 'ivr')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="sms" className="flex items-center space-x-2">
            <MessageSquare className="w-4 h-4" />
            <span>{t_sms.sms}</span>
          </TabsTrigger>
          <TabsTrigger value="ivr" className="flex items-center space-x-2">
            <Phone className="w-4 h-4" />
            <span>{t_sms.ivr}</span>
          </TabsTrigger>
        </TabsList>

        {/* SMS Tab */}
        <TabsContent value="sms" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                <span>{t_sms.sms}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="phoneNumber">{t_sms.phoneNumber}</Label>
                <Input
                  id="phoneNumber"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder={t_sms.enterPhoneNumber}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="message">{t_sms.message}</Label>
                <Input
                  id="message"
                  value={smsMessage}
                  onChange={(e) => setSmsMessage(e.target.value)}
                  placeholder={t_sms.enterMessage}
                  className="mt-2"
                />
              </div>

              <div className="flex items-center space-x-4">
                <div>
                  <Label>{t_sms.language}</Label>
                  <Select value={selectedLanguage} onValueChange={(value: 'ml' | 'en') => setSelectedLanguage(value)}>
                    <SelectTrigger className="w-32 mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ml">{t_sms.malayalam}</SelectItem>
                      <SelectItem value="en">{t_sms.english}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button
                onClick={handleSendSMS}
                disabled={!phoneNumber || !smsMessage.trim() || isLoading}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {t_sms.sending}
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    {t_sms.sendSMS}
                  </>
                )}
              </Button>

              {lastSMS && (
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="font-medium text-green-800">{t_sms.lastSMS}</span>
                    </div>
                    <p className="text-green-700 mt-1">{lastSMS}</p>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* IVR Tab */}
        <TabsContent value="ivr" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Phone className="w-5 h-5 text-green-600" />
                <span>{t_sms.ivr}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="ivrPhoneNumber">{t_sms.phoneNumber}</Label>
                <Input
                  id="ivrPhoneNumber"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder={t_sms.enterPhoneNumber}
                  className="mt-2"
                />
              </div>

              <div className="text-center">
                {!isIVRActive ? (
                  <Button
                    onClick={handleStartIVR}
                    disabled={!phoneNumber}
                    size="lg"
                    className="bg-green-500 hover:bg-green-600 text-white rounded-full w-24 h-24 p-0"
                  >
                    <Phone className="w-8 h-8" />
                  </Button>
                ) : (
                  <Button
                    onClick={handleStopIVR}
                    size="lg"
                    className="bg-red-500 hover:bg-red-600 text-white rounded-full w-24 h-24 p-0"
                  >
                    <Phone className="w-8 h-8" />
                  </Button>
                )}
              </div>

              <div className="text-center">
                <p className="text-sm text-gray-600">
                  {isIVRActive ? t_sms.callInProgress : t_sms.callEnded}
                </p>
                {isRecording && (
                  <div className="flex items-center justify-center space-x-2 mt-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-sm text-red-600">{t_sms.recording}</span>
                  </div>
                )}
              </div>

              {lastIVR && (
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-blue-600" />
                      <span className="font-medium text-blue-800">{t_sms.lastIVR}</span>
                    </div>
                    <p className="text-blue-700 mt-1">{lastIVR}</p>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5 text-purple-600" />
            <span>{t_sms.quickActions}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {quickActions.map((action) => {
              const IconComponent = action.icon;
              return (
                <Button
                  key={action.key}
                  onClick={() => handleQuickAction(action.key)}
                  variant="outline"
                  className="h-auto p-4 flex flex-col items-center space-y-2"
                >
                  <IconComponent className="w-6 h-6" />
                  <span className="text-xs text-center">{action.label}</span>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Help & Support */}
      <Card className="bg-gray-50 border-gray-200">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-800">{t_sms.help}</h3>
              <p className="text-sm text-gray-600">{t_sms.support}</p>
            </div>
            <Button variant="outline" size="sm">
              <User className="w-4 h-4 mr-2" />
              {t_sms.help}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SMSIVRSystem;
