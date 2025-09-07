import React, { useState, useEffect } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  MapPin, 
  Activity, 
  Bell, 
  Phone, 
  MessageSquare, 
  BarChart3, 
  Droplets,
  Sun,
  Bug,
  Leaf,
  Wheat,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Wifi,
  WifiOff,
  RefreshCw,
  Plus,
  Edit
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useProfile } from '../contexts/ProfileContext';
import { useLanguage } from '../contexts/LanguageContext';
import ActivityLogger from './features/ActivityLogger';
import AdvisoryEngine from './features/AdvisoryEngine';
import SMSIVRSystem from './features/SMSIVRSystem';
import EnhancedProfileForm from './features/EnhancedProfileForm';
// import { FarmerProfile, ActivityLog, Advisory } from '../types/farmer';

interface EnhancedFarmerDashboardProps {
  farmerId: string;
}

const EnhancedFarmerDashboard: React.FC<EnhancedFarmerDashboardProps> = ({
  farmerId
}) => {
  const { 
    currentFarmer, 
    activities, 
    advisories, 
    isOnline, 
    pendingSyncCount,
    syncOfflineData,
    getCurrentCropStage
  } = useProfile();
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [urgentAdvisories, setUrgentAdvisories] = useState<any[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Malayalam translations
  const translations = {
    ml: {
      dashboard: 'ഡാഷ്ബോർഡ്',
      overview: 'അവലോകനം',
      activities: 'പ്രവർത്തനങ്ങൾ',
      advisories: 'ഉപദേശങ്ങൾ',
      profile: 'പ്രൊഫൈൽ',
      smsIVR: 'SMS & IVR',
      settings: 'സെറ്റിംഗുകൾ',
      farmerProfile: 'കർഷക പ്രൊഫൈൽ',
      recentActivities: 'സമീപകാല പ്രവർത്തനങ്ങൾ',
      urgentAdvisories: 'അടിയന്തിര ഉപദേശങ്ങൾ',
      weather: 'കാലാവസ്ഥ',
      farmStats: 'കൃഷി സ്ഥിതിവിവരങ്ങൾ',
      totalPlots: 'മൊത്തം പ്ലോട്ടുകൾ',
      totalArea: 'മൊത്തം വിസ്തീർണ്ണം',
      activeCrops: 'സജീവ വിളകൾ',
      lastActivity: 'അവസാന പ്രവർത്തനം',
      pendingSync: 'സിംക് ചെയ്യാനുള്ളത്',
      syncNow: 'ഇപ്പോൾ സിംക് ചെയ്യുക',
      syncing: 'സിംക് ചെയ്യുന്നു...',
      online: 'ഓൺലൈൻ',
      offline: 'ഓഫ്ലൈൻ',
      editProfile: 'പ്രൊഫൈൽ എഡിറ്റ് ചെയ്യുക',
      viewAll: 'എല്ലാം കാണുക',
      noActivities: 'പ്രവർത്തനങ്ങൾ ഇല്ല',
      noAdvisories: 'ഉപദേഫങ്ങൾ ഇല്ല',
      temperature: 'താപനില',
      humidity: 'ആർദ്രത',
      rainfall: 'മഴ',
      windSpeed: 'കാറ്റിന്റെ വേഗത',
      today: 'ഇന്ന്',
      tomorrow: 'നാളെ',
      thisWeek: 'ഈ ആഴ്ച',
      critical: 'നിർണായകം',
      high: 'ഉയർന്ന',
      medium: 'ഇടത്തരം',
      low: 'കുറഞ്ഞ',
      warning: 'മുന്നറിയിപ്പ്',
      info: 'വിവരം',
      alert: 'അലേർട്ട്',
      reminder: 'ഓർമ്മപ്പെടുത്തൽ',
      addActivity: 'പ്രവർത്തനം ചേർക്കുക',
      viewAdvisories: 'ഉപദേശങ്ങൾ കാണുക',
      sendSMS: 'SMS അയയ്ക്കുക',
      makeCall: 'കോൾ ചെയ്യുക',
      refresh: 'പുതുക്കുക',
      loading: 'ലോഡ് ചെയ്യുന്നു...',
      error: 'പിശക് സംഭവിച്ചു',
      success: 'വിജയകരമായി',
      hectares: 'ഹെക്ടർ',
      plots: 'പ്ലോട്ടുകൾ',
      crops: 'വിളകൾ',
      activitiesLogged: 'പ്രവർത്തനങ്ങൾ രേഖപ്പെടുത്തി',
      advisoriesReceived: 'ഉപദേശങ്ങൾ ലഭിച്ചു',
      lastSync: 'അവസാന സിംക്',
      never: 'ഒരിക്കലും',
      minutesAgo: 'മിനിറ്റുകൾക്ക് മുമ്പ്',
      hoursAgo: 'മണിക്കൂറുകൾക്ക് മുമ്പ്',
      daysAgo: 'ദിവസങ്ങൾക്ക് മുമ്പ്'
    },
    en: {
      dashboard: 'Dashboard',
      overview: 'Overview',
      activities: 'Activities',
      advisories: 'Advisories',
      profile: 'Profile',
      smsIVR: 'SMS & IVR',
      settings: 'Settings',
      farmerProfile: 'Farmer Profile',
      recentActivities: 'Recent Activities',
      urgentAdvisories: 'Urgent Advisories',
      weather: 'Weather',
      farmStats: 'Farm Statistics',
      totalPlots: 'Total Plots',
      totalArea: 'Total Area',
      activeCrops: 'Active Crops',
      lastActivity: 'Last Activity',
      pendingSync: 'Pending Sync',
      syncNow: 'Sync Now',
      syncing: 'Syncing...',
      online: 'Online',
      offline: 'Offline',
      editProfile: 'Edit Profile',
      viewAll: 'View All',
      noActivities: 'No Activities',
      noAdvisories: 'No Advisories',
      temperature: 'Temperature',
      humidity: 'Humidity',
      rainfall: 'Rainfall',
      windSpeed: 'Wind Speed',
      today: 'Today',
      tomorrow: 'Tomorrow',
      thisWeek: 'This Week',
      critical: 'Critical',
      high: 'High',
      medium: 'Medium',
      low: 'Low',
      warning: 'Warning',
      info: 'Info',
      alert: 'Alert',
      reminder: 'Reminder',
      addActivity: 'Add Activity',
      viewAdvisories: 'View Advisories',
      sendSMS: 'Send SMS',
      makeCall: 'Make Call',
      refresh: 'Refresh',
      loading: 'Loading...',
      error: 'An error occurred',
      success: 'Success',
      hectares: 'Hectares',
      plots: 'Plots',
      crops: 'Crops',
      activitiesLogged: 'Activities Logged',
      advisoriesReceived: 'Advisories Received',
      lastSync: 'Last Sync',
      never: 'Never',
      minutesAgo: 'minutes ago',
      hoursAgo: 'hours ago',
      daysAgo: 'days ago'
    }
  };

  const t_dash = translations[language];

  // Active crop and stage calculations
  const activeCrop = currentFarmer?.plots?.flatMap(p => p.crops).find(c => c.is_active);
  const currentStage = activeCrop && getCurrentCropStage(activeCrop.name, new Date(activeCrop.planting_date));
  const daysSinceSowing = activeCrop ? Math.floor((Date.now() - new Date(activeCrop.planting_date).getTime()) / (1000 * 60 * 60 * 24)) : undefined;

  useEffect(() => {
    loadDashboardData();
  }, [farmerId]);

  const loadDashboardData = () => {
    // Load recent activities
    const recent = activities
      .filter(activity => activity.farmer_id === farmerId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 5);
    setRecentActivities(recent);

    // Load urgent advisories
    const urgent = advisories
      .filter(advisory => advisory.farmer_id === farmerId)
      .filter(advisory => advisory.priority === 'critical' || advisory.priority === 'high')
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 3);
    setUrgentAdvisories(urgent);
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      await syncOfflineData();
      loadDashboardData();
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const formatTimeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} ${t_dash.minutesAgo}`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} ${t_dash.hoursAgo}`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} ${t_dash.daysAgo}`;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'sowing':
        return <Wheat className="w-4 h-4" />;
      case 'irrigation':
        return <Droplets className="w-4 h-4" />;
      case 'fertilizer_application':
        return <Leaf className="w-4 h-4" />;
      case 'spraying':
        return <Bug className="w-4 h-4" />;
      case 'harvest':
        return <Wheat className="w-4 h-4" />;
      case 'pest_sighting':
        return <Bug className="w-4 h-4" />;
      case 'weather_observation':
        return <Sun className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  if (showProfileForm) {
    return (
      <EnhancedProfileForm
        onBack={() => setShowProfileForm(false)}
        editProfile={currentFarmer || undefined}
        onComplete={() => setShowProfileForm(false)}
      />
    );
  }

  if (!currentFarmer) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <CardContent>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-gray-600">{t_dash.loading}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">{t_dash.dashboard}</h1>
            <p className="text-gray-600">
              {currentFarmer.is_anonymous 
                ? (language === 'ml' ? 'അജ്ഞാത കർഷകൻ' : 'Anonymous Farmer')
                : currentFarmer.name || 'Farmer'
              }
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              {isOnline ? (
                <Wifi className="w-5 h-5 text-green-600" />
              ) : (
                <WifiOff className="w-5 h-5 text-red-600" />
              )}
              <Badge variant={isOnline ? "default" : "secondary"}>
                {isOnline ? t_dash.online : t_dash.offline}
              </Badge>
            </div>
            
            {pendingSyncCount > 0 && (
              <Button
                onClick={handleSync}
                disabled={isSyncing}
                size="sm"
                variant="outline"
              >
                {isSyncing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                    {t_dash.syncing}
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    {t_dash.syncNow} ({pendingSyncCount})
                  </>
                )}
              </Button>
            )}
            
            <Button
              onClick={() => setShowProfileForm(true)}
              variant="outline"
              size="sm"
            >
              <Edit className="w-4 h-4 mr-2" />
              {t_dash.editProfile}
            </Button>
          </div>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4" />
              <span>{t_dash.overview}</span>
            </TabsTrigger>
            <TabsTrigger value="activities" className="flex items-center space-x-2">
              <Activity className="w-4 h-4" />
              <span>{t_dash.activities}</span>
            </TabsTrigger>
            <TabsTrigger value="advisories" className="flex items-center space-x-2">
              <Bell className="w-4 h-4" />
              <span>{t_dash.advisories}</span>
            </TabsTrigger>
            <TabsTrigger value="smsivr" className="flex items-center space-x-2">
              <Phone className="w-4 h-4" />
              <span>{t_dash.smsIVR}</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center space-x-2">
              <User className="w-4 h-4" />
              <span>{t_dash.profile}</span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Farm Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600">{t_dash.totalPlots}</p>
                      <p className="text-2xl font-bold text-green-800">{currentFarmer.plots.length}</p>
                    </div>
                    <MapPin className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-600">{t_dash.totalArea}</p>
                      <p className="text-2xl font-bold text-blue-800">
                        {currentFarmer.land_total_hectares} {t_dash.hectares}
                      </p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-yellow-600">{t_dash.activeCrops}</p>
                      <p className="text-2xl font-bold text-yellow-800">
                        {currentFarmer.plots.reduce((total, plot) => total + plot.crops.length, 0)}
                      </p>
                    </div>
                    <Wheat className="w-8 h-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>

              {/* Current Crop Stage */}
              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-600">{activeCrop ? (language === 'ml' ? 'നിലവിലെ വിള ഘട്ടം' : 'Current Crop Stage') : (language === 'ml' ? 'സജീവ വിള ഇല്ല' : 'No Active Crop')}</p>
                      <p className="text-2xl font-bold text-purple-800">
                        {activeCrop && currentStage ? `${activeCrop.name}: ${currentStage}` : '-'}
                      </p>
                      {activeCrop && daysSinceSowing !== undefined && (
                        <p className="text-xs text-gray-600 mt-1">{daysSinceSowing} {language === 'ml' ? 'ദിവസങ്ങൾ വിത്തുവിതച്ചിട്ട്' : 'days since sowing'}</p>
                      )}
                    </div>
                    <CheckCircle className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-600">{t_dash.activitiesLogged}</p>
                      <p className="text-2xl font-bold text-purple-800">
                        {activities.filter(a => a.farmer_id === farmerId).length}
                      </p>
                    </div>
                    <Activity className="w-8 h-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activities & Urgent Advisories */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activities */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <Activity className="w-5 h-5 text-green-600" />
                      <span>{t_dash.recentActivities}</span>
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveTab('activities')}
                    >
                      {t_dash.viewAll}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {recentActivities.length === 0 ? (
                    <div className="text-center py-8">
                      <Activity className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">{t_dash.noActivities}</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {recentActivities.map((activity) => (
                        <div key={activity.event_id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                          <div className="flex-shrink-0">
                            {getActivityIcon(activity.event_type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {language === 'ml' ? activity.event_text_raw : activity.event_text_en}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatTimeAgo(activity.timestamp)}
                            </p>
                          </div>
                          {activity.is_offline && (
                            <Badge variant="secondary" className="text-xs">
                              {t_dash.offline}
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Urgent Advisories */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span className="flex items-center space-x-2">
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                      <span>{t_dash.urgentAdvisories}</span>
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveTab('advisories')}
                    >
                      {t_dash.viewAll}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {urgentAdvisories.length === 0 ? (
                    <div className="text-center py-8">
                      <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
                      <p className="text-gray-600">{t_dash.noAdvisories}</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {urgentAdvisories.map((advisory) => (
                        <div key={advisory.advisory_id} className={`p-3 rounded-lg border ${getPriorityColor(advisory.priority)}`}>
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <p className="text-sm font-medium truncate">
                                {language === 'ml' ? advisory.advisory_text_ml : advisory.advisory_text_en}
                              </p>
                              <div className="flex items-center space-x-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  {advisory.type}
                                </Badge>
                                <span className="text-xs text-gray-500">
                                  {formatTimeAgo(advisory.created_at)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button
                    onClick={() => setActiveTab('activities')}
                    className="h-auto p-4 flex flex-col items-center space-y-2"
                    variant="outline"
                  >
                    <Plus className="w-6 h-6" />
                    <span className="text-sm">{t_dash.addActivity}</span>
                  </Button>
                  
                  <Button
                    onClick={() => setActiveTab('advisories')}
                    className="h-auto p-4 flex flex-col items-center space-y-2"
                    variant="outline"
                  >
                    <Bell className="w-6 h-6" />
                    <span className="text-sm">{t_dash.viewAdvisories}</span>
                  </Button>
                  
                  <Button
                    onClick={() => setActiveTab('smsivr')}
                    className="h-auto p-4 flex flex-col items-center space-y-2"
                    variant="outline"
                  >
                    <MessageSquare className="w-6 h-6" />
                    <span className="text-sm">{t_dash.sendSMS}</span>
                  </Button>
                  
                  <Button
                    onClick={() => setActiveTab('smsivr')}
                    className="h-auto p-4 flex flex-col items-center space-y-2"
                    variant="outline"
                  >
                    <Phone className="w-6 h-6" />
                    <span className="text-sm">{t_dash.makeCall}</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Activities Tab */}
          <TabsContent value="activities">
            <ActivityLogger
              farmerId={farmerId}
              onActivityLogged={() => loadDashboardData()}
            />
          </TabsContent>

          {/* Advisories Tab */}
          <TabsContent value="advisories">
            <AdvisoryEngine
              farmerId={farmerId}
            />
          </TabsContent>

          {/* SMS/IVR Tab */}
          <TabsContent value="smsivr">
            <SMSIVRSystem
              farmerId={farmerId}
              farmerProfile={currentFarmer}
            />
          </TabsContent>

          {/* Profile Tab */}
          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="w-5 h-5 text-green-600" />
                  <span>{t_dash.farmerProfile}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold mb-4">Basic Information</h3>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-sm font-medium text-gray-600">Name</Label>
                        <p className="text-gray-900">
                          {currentFarmer.is_anonymous ? 'Anonymous' : currentFarmer.name || 'Not provided'}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-600">Phone</Label>
                        <p className="text-gray-900">
                          {currentFarmer.phone || 'Not provided'}
                        </p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-600">Languages</Label>
                        <div className="flex space-x-2">
                          {currentFarmer.languages.map(lang => (
                            <Badge key={lang} variant="outline">
                              {lang === 'ml' ? 'മലയാളം' : 'English'}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-4">Location</h3>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-sm font-medium text-gray-600">District</Label>
                        <p className="text-gray-900">{currentFarmer.location.district}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-600">State</Label>
                        <p className="text-gray-900">{currentFarmer.location.state}</p>
                      </div>
                      <div>
                        <Label className="text-sm font-medium text-gray-600">Coordinates</Label>
                        <p className="text-gray-900 text-sm">
                          {currentFarmer.location.latitude.toFixed(6)}, {currentFarmer.location.longitude.toFixed(6)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-4">Farm Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Total Land</Label>
                      <p className="text-gray-900">{currentFarmer.land_total_hectares} hectares</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Number of Plots</Label>
                      <p className="text-gray-900">{currentFarmer.plots.length}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Preferred Contact</Label>
                      <div className="flex space-x-2">
                        {currentFarmer.preferred_contact.map(contact => (
                          <Badge key={contact} variant="outline">
                            {contact.toUpperCase()}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-4">Plots</h3>
                  <div className="space-y-4">
                    {currentFarmer.plots.map((plot, index) => (
                      <Card key={plot.plot_id} className="border border-gray-200">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="font-medium">Plot {index + 1}</h4>
                            <Badge variant="outline">{plot.area_hectares} hectares</Badge>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <Label className="text-gray-600">Soil Type</Label>
                              <p className="text-gray-900 capitalize">{plot.soil_type}</p>
                            </div>
                            <div>
                              <Label className="text-gray-600">Irrigation</Label>
                              <p className="text-gray-900 capitalize">{plot.irrigation_type}</p>
                            </div>
                          </div>
                          {plot.crops.length > 0 && (
                            <div className="mt-3">
                              <Label className="text-gray-600">Crops</Label>
                              <div className="flex flex-wrap gap-2 mt-1">
                                {plot.crops.map(crop => (
                                  <Badge key={crop.crop_id} variant="secondary">
                                    {crop.name}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    onClick={() => setShowProfileForm(true)}
                    className="bg-green-500 hover:bg-green-600 text-white"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    {t_dash.editProfile}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default EnhancedFarmerDashboard;
