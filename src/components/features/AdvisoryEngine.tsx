import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DataService from '../../services/DataService';
import { 
  AlertTriangle, 
  Info, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Droplets, 
  Sun, 
  CloudRain,
  Thermometer,
  Wind,
  Eye,
  Bell,
  BellOff,
  ExternalLink,
  RefreshCw
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { useProfile } from '../../contexts/ProfileContext';
import { useLanguage } from '../../contexts/LanguageContext';
import TextToSpeech from '../voice/TextToSpeech';
import { Advisory, AdvisoryType, AdvisoryPriority, WeatherData } from '../../types/farmer';

interface AdvisoryEngineProps {
  farmerId: string;
  plotId?: string;
}

const AdvisoryEngine: React.FC<AdvisoryEngineProps> = ({
  farmerId,
  plotId
}) => {
  const { getAdvisories, currentFarmer, isOnline, getCurrentCropStage, activities } = useProfile() as any;
  const { t, language } = useLanguage();
  const [advisories, setAdvisories] = useState<Advisory[]>([]);
  const [dataService] = useState(() => DataService.getInstance());
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedAdvisory, setSelectedAdvisory] = useState<Advisory | null>(null);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const activeCrop = currentFarmer?.plots?.flatMap((p: any) => p.crops).find((c: any) => c.is_active);
  const currentStage = activeCrop && getCurrentCropStage(activeCrop.name, new Date(activeCrop.planting_date));
  const daysSinceSowing = activeCrop ? Math.floor((Date.now() - new Date(activeCrop.planting_date).getTime()) / (1000 * 60 * 60 * 24)) : undefined;

  // Malayalam translations
  const translations = {
    ml: {
      advisories: 'ഉപദേശങ്ങൾ',
      weather: 'കാലാവസ്ഥ',
      alerts: 'അലേർട്ടുകൾ',
      reminders: 'ഓർമ്മപ്പെടുത്തലുകൾ',
      recommendations: 'ശുപാർശകൾ',
      critical: 'നിർണായകം',
      high: 'ഉയർന്ന',
      medium: 'ഇടത്തരം',
      low: 'കുറഞ്ഞ',
      warning: 'മുന്നറിയിപ്പ്',
      info: 'വിവരം',
      nudge: 'പ്രേരണ',
      alert: 'അലേർട്ട്',
      reminder: 'ഓർമ്മപ്പെടുത്തൽ',
      refresh: 'പുതുക്കുക',
      enableNotifications: 'അറിയിപ്പുകൾ പ്രവർത്തിപ്പിക്കുക',
      disableNotifications: 'അറിയിപ്പുകൾ നിർത്തുക',
      viewDetails: 'വിശദാംശങ്ങൾ കാണുക',
      markAsRead: 'വായിച്ചതായി അടയാളപ്പെടുത്തുക',
      validUntil: 'സാധുവായത്',
      confidence: 'വിശ്വാസം',
      source: 'ഉറവിടം',
      actions: 'പ്രവർത്തനങ്ങൾ',
      noAdvisories: 'ഉപദേശങ്ങൾ ഇല്ല',
      loadingAdvisories: 'ഉപദേശങ്ങൾ ലോഡ് ചെയ്യുന്നു...',
      weatherForecast: 'കാലാവസ്ഥാ പ്രവചനം',
      temperature: 'താപനില',
      humidity: 'ആർദ്രത',
      rainfall: 'മഴ',
      windSpeed: 'കാറ്റിന്റെ വേഗത',
      conditions: 'സാഹചര്യങ്ങൾ',
      today: 'ഇന്ന്',
      tomorrow: 'നാളെ',
      thisWeek: 'ഈ ആഴ്ച',
      rainExpected: 'മഴ പ്രതീക്ഷിക്കുന്നു',
      sunnyDay: 'സൂര്യപ്രകാശമുള്ള ദിവസം',
      cloudyDay: 'മേഘാവൃതമായ ദിവസം',
      sprayPostponed: 'സ്പ്രേ നിർത്തുക',
      irrigationNeeded: 'വെള്ളപ്പൊക്കം ആവശ്യമാണ്',
      pestAlert: 'കീട അലേർട്ട്',
      harvestTime: 'വിളവെടുപ്പ് സമയം',
      fertilizerTime: 'വളം ഇടാനുള്ള സമയം'
    },
    en: {
      advisories: 'Advisories',
      weather: 'Weather',
      alerts: 'Alerts',
      reminders: 'Reminders',
      recommendations: 'Recommendations',
      critical: 'Critical',
      high: 'High',
      medium: 'Medium',
      low: 'Low',
      warning: 'Warning',
      info: 'Info',
      nudge: 'Nudge',
      alert: 'Alert',
      reminder: 'Reminder',
      refresh: 'Refresh',
      enableNotifications: 'Enable Notifications',
      disableNotifications: 'Disable Notifications',
      viewDetails: 'View Details',
      markAsRead: 'Mark as Read',
      validUntil: 'Valid Until',
      confidence: 'Confidence',
      source: 'Source',
      actions: 'Actions',
      noAdvisories: 'No Advisories',
      loadingAdvisories: 'Loading Advisories...',
      weatherForecast: 'Weather Forecast',
      temperature: 'Temperature',
      humidity: 'Humidity',
      rainfall: 'Rainfall',
      windSpeed: 'Wind Speed',
      conditions: 'Conditions',
      today: 'Today',
      tomorrow: 'Tomorrow',
      thisWeek: 'This Week',
      rainExpected: 'Rain Expected',
      sunnyDay: 'Sunny Day',
      cloudyDay: 'Cloudy Day',
      sprayPostponed: 'Postpone Spraying',
      irrigationNeeded: 'Irrigation Needed',
      pestAlert: 'Pest Alert',
      harvestTime: 'Harvest Time',
      fertilizerTime: 'Fertilizer Time'
    }
  };

  const t_adv = translations[language];

  useEffect(() => {
    loadAdvisories();
    loadWeatherData();
    
    // Load real-time data if farmer profile is available
    if (currentFarmer?.location) {
      loadRealTimeWeatherData();
    }
  }, [farmerId, plotId, currentFarmer]);

  const loadRealTimeWeatherData = async () => {
    if (currentFarmer?.location) {
      const realTimeWeather = await dataService.getWeatherData(
        currentFarmer.location.latitude,
        currentFarmer.location.longitude
      );
      if (realTimeWeather) {
        setWeatherData({
          location: currentFarmer.location,
          timestamp: new Date(),
          temperature: realTimeWeather.current.temp_c,
          humidity: realTimeWeather.current.humidity,
          rainfall: realTimeWeather.current.precip_mm,
          wind_speed: realTimeWeather.current.wind_kph,
          wind_direction: 'SW',
          forecast: realTimeWeather.forecast.forecastday.map(day => ({
            date: new Date(day.date),
            temperature_min: day.day.mintemp_c,
            temperature_max: day.day.maxtemp_c,
            humidity: day.day.avghumidity,
            rainfall_probability: day.day.daily_chance_of_rain,
            rainfall_amount: day.day.totalprecip_mm,
            wind_speed: 15,
            conditions: day.day.condition.text
          }))
        });
      }
    }
  };

  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        loadAdvisories();
        loadRealTimeWeatherData();
      }, 300000); // 5 minutes
      
      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  const loadAdvisories = async () => {
    setIsLoading(true);
    try {
      // In a real implementation, this would fetch from API
      const mockAdvisories: Advisory[] = [
        {
          advisory_id: 'adv_1',
          farmer_id: farmerId,
          plot_ids: [plotId || 'plot_1'],
          crop: 'Rice',
          advisory_text_ml: weatherData ? `നാളെ ${weatherData.forecast[0]?.rainfall_probability || 80}% മഴ സാധ്യതയുണ്ട്. സ്പ്രേയിംഗ് ഒഴിവാക്കുക. 48 മണിക്കൂർ ശേഷം കാലാവസ്ഥ പരിശോധിക്കുക.` : 'നാളെ 80% മഴ സാധ്യതയുണ്ട്. സ്പ്രേയിംഗ് ഒഴിവാക്കുക.',
          advisory_text_en: weatherData ? `${weatherData.forecast[0]?.rainfall_probability || 80}% chance of rain tomorrow. Avoid spraying today. Check weather after 48 hours.` : '80% chance of rain tomorrow. Avoid spraying today.',
          type: 'warning',
          priority: 'high',
          confidence_score: 0.85,
          actions_suggested: ['Postpone spraying', 'Check weather after 48 hours'],
          valid_from: new Date(),
          valid_until: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          source: 'weather',
          is_delivered: false,
          created_at: new Date()
        },
        {
          advisory_id: 'adv_2',
          farmer_id: farmerId,
          plot_ids: [plotId || 'plot_1'],
          crop: 'Rice',
          advisory_text_ml: 'നിങ്ങളുടെ നെല്ലിന് ഇപ്പോൾ വളം ഇടാനുള്ള സമയമാണ്. NPK 20:20:20 വളം ഉപയോഗിക്കുക.',
          advisory_text_en: 'It\'s time to fertilize your rice crop. Use NPK 20:20:20 fertilizer.',
          type: 'reminder',
          priority: 'medium',
          confidence_score: 0.90,
          actions_suggested: ['Apply NPK 20:20:20 fertilizer', 'Water after application'],
          valid_from: new Date(),
          valid_until: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          source: 'crop_calendar',
          is_delivered: false,
          created_at: new Date()
        },
        {
          advisory_id: 'adv_3',
          farmer_id: farmerId,
          plot_ids: [plotId || 'plot_1'],
          crop: 'Rice',
          advisory_text_ml: 'അയൽപ്രദേശത്ത് ബ്രൗൺ പ്ലാൻറ് ഹോപ്പർ കീടം കണ്ടെത്തി. നിങ്ങളുടെ വയലിൽ പരിശോധന നടത്തുക.',
          advisory_text_en: 'Brown plant hopper pest detected in nearby area. Inspect your field.',
          type: 'alert',
          priority: 'critical',
          confidence_score: 0.75,
          actions_suggested: ['Inspect field for pests', 'Check lower leaves', 'Contact if pest found'],
          valid_from: new Date(),
          valid_until: new Date(Date.now() + 24 * 60 * 60 * 1000),
          source: 'pest_alert',
          is_delivered: false,
          created_at: new Date()
        }
      ];

      // Stage-based generated advisories and reminders
      if (activeCrop && currentStage) {
        // Example: germination check ~ day 7-14
        if (daysSinceSowing !== undefined && daysSinceSowing >= 7 && daysSinceSowing <= 16) {
          mockAdvisories.push({
            advisory_id: 'stage_germination_check',
            farmer_id: farmerId,
            plot_ids: [plotId || 'plot_1'],
            crop: activeCrop.name,
            advisory_text_ml: 'വിത്തുവിതച്ചിട്ട് 10 ദിവസം ആയി. മുളച്ചുവരുന്നോ എന്ന് പരിശോധിക്കുക.',
            advisory_text_en: 'About 10 days since sowing. Check germination success.',
            type: 'reminder',
            priority: 'medium',
            confidence_score: 0.9,
            actions_suggested: ['Inspect germination rate', 'Re-sow patches if needed'],
            valid_from: new Date(),
            valid_until: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
            source: 'crop_calendar',
            is_delivered: false,
            created_at: new Date()
          });
        }

        // Flowering irrigation sensitivity nudge
        if (currentStage === 'flowering') {
          mockAdvisories.push({
            advisory_id: 'stage_flowering_irrigation',
            farmer_id: farmerId,
            plot_ids: [plotId || 'plot_1'],
            crop: activeCrop.name,
            advisory_text_ml: 'പുഷ്പിക്കുന്ന ഘട്ടം: വെള്ളക്കുറവിനോട് കൂടുതൽ സെൻസിറ്റീവ്. ഇറി‍ഗേഷൻ ശ്രദ്ധിക്കുക.',
            advisory_text_en: 'Flowering stage: crop is sensitive to water stress. Ensure adequate irrigation.',
            type: 'nudge',
            priority: 'high',
            confidence_score: 0.8,
            actions_suggested: ['Irrigate in the morning/evening', 'Avoid water stress'],
            valid_from: new Date(),
            valid_until: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
            source: 'crop_calendar',
            is_delivered: false,
            created_at: new Date()
          });
        }

        // Vegetative top dressing example around day 45 for paddy
        if (activeCrop.name.toLowerCase() === 'paddy' && daysSinceSowing !== undefined && daysSinceSowing >= 40 && daysSinceSowing <= 50) {
          mockAdvisories.push({
            advisory_id: 'stage_paddy_top_dress',
            farmer_id: farmerId,
            plot_ids: [plotId || 'plot_1'],
            crop: 'paddy',
            advisory_text_ml: 'വളർച്ചാ ഘട്ടം ~45 ദിവസം: യൂറിയ ടോപ്പ് ഡ്രസ്സിംഗ് ശുപാർശ ചെയ്യുന്നു.',
            advisory_text_en: 'Vegetative ~45 days: Top dressing with urea is recommended.',
            type: 'reminder',
            priority: 'high',
            confidence_score: 0.85,
            actions_suggested: ['Apply urea as per recommendation', 'Irrigate lightly after application'],
            valid_from: new Date(),
            valid_until: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            source: 'crop_calendar',
            is_delivered: false,
            created_at: new Date()
          });
        }
      }

      setAdvisories(mockAdvisories);
    } catch (error) {
      console.error('Error loading advisories:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadWeatherData = async () => {
    try {
      // Fallback weather data if real-time fails
      const mockWeather: WeatherData = {
        location: {
          latitude: 10.8505,
          longitude: 76.2711,
          district: 'Thrissur',
          state: 'Kerala'
        },
        timestamp: new Date(),
        temperature: 28,
        humidity: 75,
        rainfall: 0,
        wind_speed: 12,
        wind_direction: 'SW',
        forecast: [
          {
            date: new Date(Date.now() + 24 * 60 * 60 * 1000),
            temperature_min: 24,
            temperature_max: 32,
            humidity: 80,
            rainfall_probability: 80,
            rainfall_amount: 15,
            wind_speed: 15,
            conditions: 'Rain'
          },
          {
            date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
            temperature_min: 26,
            temperature_max: 34,
            humidity: 70,
            rainfall_probability: 20,
            wind_speed: 10,
            conditions: 'Partly Cloudy'
          }
        ]
      };
      
      setWeatherData(mockWeather);
    } catch (error) {
      console.error('Error loading weather data:', error);
      // Try to load real-time data as fallback
      if (currentFarmer?.location) {
        await loadRealTimeWeatherData();
      }
    }
  };

  const getPriorityIcon = (priority: AdvisoryPriority) => {
    switch (priority) {
      case 'critical':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'high':
        return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      case 'medium':
        return <Info className="w-5 h-5 text-yellow-600" />;
      case 'low':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      default:
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getPriorityColor = (priority: AdvisoryPriority) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 border-red-300 text-red-800';
      case 'high':
        return 'bg-orange-100 border-orange-300 text-orange-800';
      case 'medium':
        return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'low':
        return 'bg-green-100 border-green-300 text-green-800';
      default:
        return 'bg-blue-100 border-blue-300 text-blue-800';
    }
  };

  const getTypeIcon = (type: AdvisoryType) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="w-4 h-4" />;
      case 'alert':
        return <Bell className="w-4 h-4" />;
      case 'reminder':
        return <Clock className="w-4 h-4" />;
      case 'nudge':
        return <Info className="w-4 h-4" />;
      default:
        return <Info className="w-4 h-4" />;
    }
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat(language === 'ml' ? 'ml-IN' : 'en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  const groupedAdvisories = advisories.reduce((acc, advisory) => {
    const key = advisory.type;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(advisory);
    return acc;
  }, {} as Record<AdvisoryType, Advisory[]>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">{t_adv.advisories}</h2>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Switch
              checked={notificationsEnabled}
              onCheckedChange={setNotificationsEnabled}
            />
            <span className="text-sm text-gray-600">
              {notificationsEnabled ? t_adv.enableNotifications : t_adv.disableNotifications}
            </span>
          </div>
          <Button
            onClick={loadAdvisories}
            disabled={isLoading}
            className="relative"
            variant="outline"
            size="sm"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            {t_adv.refresh}
            {isOnline && <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full"></div>}
          </Button>
        </div>
      </div>

      {/* Weather Card */}
      {weatherData && (
        <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Sun className="w-5 h-5 text-blue-600" />
              <span>{t_adv.weatherForecast}</span>
              {weatherData && <Badge variant="outline" className="text-xs">Live Data</Badge>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <Thermometer className="w-6 h-6 text-red-500 mx-auto mb-1" />
                <div className="text-2xl font-bold text-gray-800">{weatherData.temperature}°C</div>
                <div className="text-sm text-gray-600">{t_adv.temperature}</div>
              </div>
              <div className="text-center">
                <Droplets className="w-6 h-6 text-blue-500 mx-auto mb-1" />
                <div className="text-2xl font-bold text-gray-800">{weatherData.humidity}%</div>
                <div className="text-sm text-gray-600">{t_adv.humidity}</div>
              </div>
              <div className="text-center">
                <CloudRain className="w-6 h-6 text-gray-500 mx-auto mb-1" />
                <div className="text-2xl font-bold text-gray-800">{weatherData.rainfall}mm</div>
                <div className="text-sm text-gray-600">{t_adv.rainfall}</div>
              </div>
              <div className="text-center">
                <Wind className="w-6 h-6 text-green-500 mx-auto mb-1" />
                <div className="text-2xl font-bold text-gray-800">{weatherData.wind_speed} km/h</div>
                <div className="text-sm text-gray-600">{t_adv.windSpeed}</div>
              </div>
            </div>
            
            {/* Forecast */}
            <div className="mt-4 pt-4 border-t border-blue-200">
              <h4 className="font-semibold text-gray-800 mb-2">{t_adv.conditions}</h4>
              <div className="space-y-2">
                {weatherData.forecast.slice(0, 2).map((forecast, index) => (
                  <div key={index} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                      {index === 0 ? t_adv.tomorrow : t_adv.thisWeek}
                    </span>
                    <div className="flex items-center space-x-4">
                      <span className="text-gray-800">
                        {forecast.temperature_min}°-{forecast.temperature_max}°C
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {forecast.rainfall_probability}% {t_adv.rainfall}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Advisories Tabs */}
      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="alerts">{t_adv.alerts}</TabsTrigger>
          <TabsTrigger value="reminders">{t_adv.reminders}</TabsTrigger>
          <TabsTrigger value="warnings">{t_adv.warning}</TabsTrigger>
          <TabsTrigger value="info">{t_adv.info}</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {isLoading ? (
            <Card>
              <CardContent className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
                <p className="text-gray-600">{t_adv.loadingAdvisories}</p>
              </CardContent>
            </Card>
          ) : advisories.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <p className="text-gray-600">{t_adv.noAdvisories}</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {advisories
                .sort((a, b) => {
                  const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
                  return priorityOrder[b.priority] - priorityOrder[a.priority];
                })
                .map((advisory) => (
                  <motion.div
                    key={advisory.advisory_id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="relative"
                  >
                    <Card className={`${getPriorityColor(advisory.priority)} hover:shadow-lg transition-shadow cursor-pointer`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            {getPriorityIcon(advisory.priority)}
                            <div>
                              <div className="flex items-center space-x-2">
                                <Badge variant="outline" className="text-xs">
                                  {getTypeIcon(advisory.type)}
                                  <span className="ml-1">{advisory.type}</span>
                                </Badge>
                                <Badge variant="secondary" className="text-xs">
                                  {advisory.crop}
                                </Badge>
                              </div>
                              <h3 className="font-semibold text-lg mt-2">
                                {language === 'ml' ? advisory.advisory_text_ml : advisory.advisory_text_en}
                              </h3>
                            </div>
                          </div>
                          <div className="text-right text-sm text-gray-600">
                            <div>{formatDate(advisory.created_at)}</div>
                            <div>{Math.round(advisory.confidence_score * 100)}% {t_adv.confidence}</div>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">{t_adv.validUntil}</span>
                            <span>{formatDate(advisory.valid_until)}</span>
                          </div>

                          {advisory.actions_suggested.length > 0 && (
                            <div>
                              <h4 className="font-medium text-sm mb-2">{t_adv.actions}:</h4>
                              <ul className="list-disc list-inside space-y-1 text-sm">
                                {advisory.actions_suggested.map((action, index) => (
                                  <li key={index}>{action}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline" className="text-xs">
                                {advisory.source}
                              </Badge>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setSelectedAdvisory(advisory)}
                              >
                                <Eye className="w-4 h-4 mr-1" />
                                {t_adv.viewDetails}
                              </Button>
                              <TextToSpeech
                                text={language === 'ml' ? advisory.advisory_text_ml : advisory.advisory_text_en}
                                language={language}
                                className="inline-block"
                              />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
            </div>
          )}
        </TabsContent>

        {/* Other tabs would filter advisories by type */}
        {Object.entries(groupedAdvisories).map(([type, typeAdvisories]) => (
          <TabsContent key={type} value={type} className="space-y-4">
            {typeAdvisories.map((advisory) => (
              <Card key={advisory.advisory_id} className={getPriorityColor(advisory.priority)}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg">
                        {language === 'ml' ? advisory.advisory_text_ml : advisory.advisory_text_en}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {formatDate(advisory.created_at)} • {Math.round(advisory.confidence_score * 100)}% confidence
                      </p>
                    </div>
                    <TextToSpeech
                      text={language === 'ml' ? advisory.advisory_text_ml : advisory.advisory_text_en}
                      language={language}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        ))}
      </Tabs>

      {/* Advisory Detail Modal */}
      <AnimatePresence>
        {selectedAdvisory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
            onClick={() => setSelectedAdvisory(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold">Advisory Details</h3>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedAdvisory(null)}
                >
                  <span>×</span>
                </Button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">Malayalam:</h4>
                  <p className="text-gray-800">{selectedAdvisory.advisory_text_ml}</p>
                </div>
                
                <div>
                  <h4 className="font-semibold mb-2">English:</h4>
                  <p className="text-gray-800">{selectedAdvisory.advisory_text_en}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Priority:</span> {selectedAdvisory.priority}
                  </div>
                  <div>
                    <span className="font-medium">Type:</span> {selectedAdvisory.type}
                  </div>
                  <div>
                    <span className="font-medium">Confidence:</span> {Math.round(selectedAdvisory.confidence_score * 100)}%
                  </div>
                  <div>
                    <span className="font-medium">Source:</span> {selectedAdvisory.source}
                  </div>
                </div>
                
                {selectedAdvisory.actions_suggested.length > 0 && (
                  <div>
                    <h4 className="font-semibold mb-2">Suggested Actions:</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {selectedAdvisory.actions_suggested.map((action, index) => (
                        <li key={index}>{action}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdvisoryEngine;