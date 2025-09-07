import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  User, 
  MapPin, 
  Droplets, 
  Shield, 
  Phone, 
  Mail, 
  Eye, 
  EyeOff,
  CheckCircle,
  AlertCircle,
  Info,
  Camera,
  Navigation,
  Globe,
  Lock,
  Unlock
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useProfile } from '../../contexts/ProfileContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { FarmerProfile, ConsentFlags, LocationData, Plot } from '../../types/farmer';

interface EnhancedProfileFormProps {
  onBack: () => void;
  editProfile?: FarmerProfile;
  onComplete?: (farmerId: string) => void;
}

const EnhancedProfileForm: React.FC<EnhancedProfileFormProps> = ({
  onBack,
  editProfile,
  onComplete
}) => {
  const { createFarmerProfile, updateFarmerProfile, setConsent } = useProfile();
  const { t, language } = useLanguage();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [showConsentDetails, setShowConsentDetails] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [isAnonymous, setIsAnonymous] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    // Basic Info
    name: editProfile?.name || '',
    phone: editProfile?.phone || '',
    email: '',
    
    // Location
    latitude: editProfile?.location?.latitude || 0,
    longitude: editProfile?.location?.longitude || 0,
    address: editProfile?.location?.address || '',
    district: editProfile?.location?.district || '',
    state: editProfile?.location?.state || 'Kerala',
    pincode: editProfile?.location?.pincode || '',
    
    // Farm Details
    land_total_hectares: editProfile?.land_total_hectares || 0,
    
    // Plots
    plots: editProfile?.plots || [],
    
    // Preferences
    languages: editProfile?.languages || ['ml'],
    preferred_contact: editProfile?.preferred_contact || ['app'],
    
    // Consent
    consent_flags: editProfile?.consent_flags || {
      data_collection: false,
      voice_recording: false,
      data_sharing: false,
      sms_notifications: false,
      ivr_calls: false,
      analytics: false,
      marketing: false
    }
  });

  // Malayalam translations
  const translations = {
    ml: {
      createProfile: 'പ്രൊഫൈൽ സൃഷ്ടിക്കുക',
      editProfile: 'പ്രൊഫൈൽ എഡിറ്റ് ചെയ്യുക',
      basicInfo: 'അടിസ്ഥാന വിവരങ്ങൾ',
      location: 'സ്ഥാനം',
      farmDetails: 'കൃഷി വിവരങ്ങൾ',
      consent: 'സമ്മതം',
      farmerName: 'കർഷകന്റെ പേര്',
      phoneNumber: 'ഫോൺ നമ്പർ',
      email: 'ഇമെയിൽ',
      farmLocation: 'കൃഷി സ്ഥാനം',
      landSize: 'നിലം വലിപ്പം',
      primaryCrop: 'പ്രാഥമിക വിള',
      soilType: 'മണ്ണിന്റെ തരം',
      irrigationMethod: 'വെള്ളപ്പൊക്കം രീതി',
      languages: 'ഭാഷകൾ',
      preferredContact: 'ഇഷ്ടപ്പെട്ട ബന്ധപ്പെടൽ',
      dataCollection: 'ഡാറ്റ ശേഖരണം',
      voiceRecording: 'വോയ്സ് റെക്കോർഡിംഗ്',
      dataSharing: 'ഡാറ്റ പങ്കിടൽ',
      smsNotifications: 'SMS അറിയിപ്പുകൾ',
      ivrCalls: 'IVR കോളുകൾ',
      analytics: 'വിശകലനം',
      marketing: 'മാർക്കറ്റിംഗ്',
      anonymous: 'അജ്ഞാത',
      getCurrentLocation: 'നിലവിലെ സ്ഥാനം ലഭിക്കുക',
      addPlot: 'പ്ലോട്ട് ചേർക്കുക',
      removePlot: 'പ്ലോട്ട് നീക്കം ചെയ്യുക',
      plotName: 'പ്ലോട്ട് പേര്',
      plotArea: 'പ്ലോട്ട് വിസ്തീർണ്ണം',
      cropVariety: 'വിള വിവിധത',
      plantingDate: 'നട്ടുപിടിപ്പിക്കൽ തീയതി',
      expectedHarvest: 'പ്രതീക്ഷിച്ച വിളവ്',
      currentStage: 'നിലവിലെ ഘട്ടം',
      save: 'സേവ് ചെയ്യുക',
      next: 'അടുത്തത്',
      back: 'തിരികെ',
      cancel: 'റദ്ദാക്കുക',
      required: 'ആവശ്യമാണ്',
      optional: 'ഓപ്ഷണൽ',
      consentRequired: 'സമ്മതം ആവശ്യമാണ്',
      consentDescription: 'ഞങ്ങളുടെ സേവനങ്ങൾ ഉപയോഗിക്കാൻ, ചില ഡാറ്റ ശേഖരണത്തിന് നിങ്ങളുടെ സമ്മതം ആവശ്യമാണ്.',
      privacyPolicy: 'സ്വകാര്യതാ നയം',
      termsOfService: 'സേവന നിബന്ധനകൾ',
      locationPermission: 'സ്ഥാന അനുമതി',
      locationPermissionDesc: 'നിങ്ങളുടെ കൃഷി സ്ഥാനം ലഭിക്കാൻ സ്ഥാന അനുമതി ആവശ്യമാണ്.',
      success: 'പ്രൊഫൈൽ വിജയകരമായി സൃഷ്ടിച്ചു',
      error: 'പിശക് സംഭവിച്ചു',
      loading: 'ലോഡ് ചെയ്യുന്നു...'
    },
    en: {
      createProfile: 'Create Profile',
      editProfile: 'Edit Profile',
      basicInfo: 'Basic Information',
      location: 'Location',
      farmDetails: 'Farm Details',
      consent: 'Consent',
      farmerName: 'Farmer Name',
      phoneNumber: 'Phone Number',
      email: 'Email',
      farmLocation: 'Farm Location',
      landSize: 'Land Size',
      primaryCrop: 'Primary Crop',
      soilType: 'Soil Type',
      irrigationMethod: 'Irrigation Method',
      languages: 'Languages',
      preferredContact: 'Preferred Contact',
      dataCollection: 'Data Collection',
      voiceRecording: 'Voice Recording',
      dataSharing: 'Data Sharing',
      smsNotifications: 'SMS Notifications',
      ivrCalls: 'IVR Calls',
      analytics: 'Analytics',
      marketing: 'Marketing',
      anonymous: 'Anonymous',
      getCurrentLocation: 'Get Current Location',
      addPlot: 'Add Plot',
      removePlot: 'Remove Plot',
      plotName: 'Plot Name',
      plotArea: 'Plot Area',
      cropVariety: 'Crop Variety',
      plantingDate: 'Planting Date',
      expectedHarvest: 'Expected Harvest',
      currentStage: 'Current Stage',
      save: 'Save',
      next: 'Next',
      back: 'Back',
      cancel: 'Cancel',
      required: 'Required',
      optional: 'Optional',
      consentRequired: 'Consent Required',
      consentDescription: 'To use our services, we need your consent for certain data collection.',
      privacyPolicy: 'Privacy Policy',
      termsOfService: 'Terms of Service',
      locationPermission: 'Location Permission',
      locationPermissionDesc: 'Location permission is required to get your farm location.',
      success: 'Profile created successfully',
      error: 'An error occurred',
      loading: 'Loading...'
    }
  };

  const t_form = translations[language];

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location: LocationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            district: '',
            state: 'Kerala'
          };
          setCurrentLocation(location);
          setFormData(prev => ({
            ...prev,
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }));
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleConsentChange = (field: keyof ConsentFlags, value: boolean) => {
    setFormData(prev => ({
      ...prev,
      consent_flags: {
        ...prev.consent_flags,
        [field]: value
      }
    }));
  };

  const addPlot = () => {
    const newPlot: Plot = {
      plot_id: `plot_${Date.now()}`,
      area_hectares: 0,
      crops: [],
      soil_type: 'loamy',
      irrigation_type: 'rainwater',
      planting_dates: [],
      notes: '',
      created_at: new Date(),
      updated_at: new Date()
    };
    
    setFormData(prev => ({
      ...prev,
      plots: [...prev.plots, newPlot]
    }));
  };

  const removePlot = (plotId: string) => {
    setFormData(prev => ({
      ...prev,
      plots: prev.plots.filter(plot => plot.plot_id !== plotId)
    }));
  };

  const updatePlot = (plotId: string, updates: Partial<Plot>) => {
    setFormData(prev => ({
      ...prev,
      plots: prev.plots.map(plot =>
        plot.plot_id === plotId ? { ...plot, ...updates, updated_at: new Date() } : plot
      )
    }));
  };

  const handleSubmit = async () => {
    if (!isAnonymous && !formData.name.trim()) {
      alert('Please enter farmer name or select anonymous mode');
      return;
    }

    if (!formData.consent_flags.data_collection) {
      alert('Data collection consent is required');
      return;
    }

    setIsLoading(true);

    try {
      const profileData: Partial<FarmerProfile> = {
        name: isAnonymous ? undefined : formData.name,
        phone: isAnonymous ? undefined : formData.phone,
        location: {
          latitude: formData.latitude,
          longitude: formData.longitude,
          address: formData.address,
          district: formData.district,
          state: formData.state,
          pincode: formData.pincode
        },
        land_total_hectares: formData.land_total_hectares,
        plots: formData.plots,
        languages: formData.languages,
        preferred_contact: formData.preferred_contact,
        consent_flags: formData.consent_flags,
        is_anonymous: isAnonymous
      };

      let farmerId: string;
      if (editProfile) {
        await updateFarmerProfile(editProfile.farmer_id, profileData);
        farmerId = editProfile.farmer_id;
      } else {
        farmerId = await createFarmerProfile(profileData);
      }

      onComplete?.(farmerId);
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('Failed to save profile');
    } finally {
      setIsLoading(false);
    }
  };

  const isStepValid = (stepNumber: number) => {
    switch (stepNumber) {
      case 1:
        return isAnonymous || formData.name.trim();
      case 2:
        return formData.latitude !== 0 && formData.longitude !== 0;
      case 3:
        return formData.land_total_hectares > 0;
      case 4:
        return formData.consent_flags.data_collection;
      default:
        return true;
    }
  };

  const totalSteps = 4;

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              onClick={onBack}
              variant="ghost"
              className="p-2 hover:bg-green-50"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {editProfile ? t_form.editProfile : t_form.createProfile}
              </h2>
              <p className="text-gray-600">
                {language === 'ml' 
                  ? 'നിങ്ങളുടെ കൃഷി പ്രൊഫൈൽ സൃഷ്ടിക്കുക' 
                  : 'Create your farming profile'
                }
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Switch
              checked={isAnonymous}
              onCheckedChange={setIsAnonymous}
            />
            <Label className="text-sm">{t_form.anonymous}</Label>
          </div>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center mb-8">
          {Array.from({ length: totalSteps }, (_, i) => (
            <React.Fragment key={i}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                step > i + 1 ? 'bg-green-500 text-white' : 
                step === i + 1 ? 'bg-green-500 text-white' : 'bg-gray-200'
              }`}>
                {step > i + 1 ? <CheckCircle className="w-5 h-5" /> : i + 1}
              </div>
              {i < totalSteps - 1 && (
                <div className={`flex-1 h-1 mx-4 ${
                  step > i + 1 ? 'bg-green-500' : 'bg-gray-200'
                }`}></div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Step Content */}
        <Tabs value={step.toString()} className="w-full">
          <TabsContent value="1">
            <Card className="shadow-lg border-0">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="w-6 h-6 text-green-600" />
                  <span>{t_form.basicInfo}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {!isAnonymous && (
                  <>
                    <div>
                      <Label htmlFor="name">
                        {t_form.farmerName} <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        placeholder={language === 'ml' ? 'കർഷകന്റെ പേര് നൽകുക' : 'Enter farmer name'}
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label htmlFor="phone">{t_form.phoneNumber}</Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder={language === 'ml' ? 'ഫോൺ നമ്പർ നൽകുക' : 'Enter phone number'}
                        className="mt-2"
                      />
                    </div>

                    <div>
                      <Label htmlFor="email">{t_form.email}</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        placeholder={language === 'ml' ? 'ഇമെയിൽ നൽകുക' : 'Enter email address'}
                        className="mt-2"
                      />
                    </div>
                  </>
                )}

                <div>
                  <Label>{t_form.languages}</Label>
                  <div className="flex space-x-4 mt-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.languages.includes('ml')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleInputChange('languages', [...formData.languages, 'ml']);
                          } else {
                            handleInputChange('languages', formData.languages.filter(l => l !== 'ml'));
                          }
                        }}
                      />
                      <span>മലയാളം</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.languages.includes('en')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleInputChange('languages', [...formData.languages, 'en']);
                          } else {
                            handleInputChange('languages', formData.languages.filter(l => l !== 'en'));
                          }
                        }}
                      />
                      <span>English</span>
                    </label>
                  </div>
                </div>

                <div>
                  <Label>{t_form.preferredContact}</Label>
                  <div className="flex space-x-4 mt-2">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.preferred_contact.includes('app')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleInputChange('preferred_contact', [...formData.preferred_contact, 'app']);
                          } else {
                            handleInputChange('preferred_contact', formData.preferred_contact.filter(c => c !== 'app'));
                          }
                        }}
                      />
                      <span>App</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.preferred_contact.includes('sms')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleInputChange('preferred_contact', [...formData.preferred_contact, 'sms']);
                          } else {
                            handleInputChange('preferred_contact', formData.preferred_contact.filter(c => c !== 'sms'));
                          }
                        }}
                      />
                      <span>SMS</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.preferred_contact.includes('ivr')}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleInputChange('preferred_contact', [...formData.preferred_contact, 'ivr']);
                          } else {
                            handleInputChange('preferred_contact', formData.preferred_contact.filter(c => c !== 'ivr'));
                          }
                        }}
                      />
                      <span>IVR</span>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="2">
            <Card className="shadow-lg border-0">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <MapPin className="w-6 h-6 text-green-600" />
                  <span>{t_form.location}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{t_form.locationPermission}</h3>
                    <p className="text-sm text-gray-600">{t_form.locationPermissionDesc}</p>
                  </div>
                  <Button
                    onClick={getCurrentLocation}
                    variant="outline"
                    size="sm"
                  >
                    <Navigation className="w-4 h-4 mr-2" />
                    {t_form.getCurrentLocation}
                  </Button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="latitude">Latitude</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="any"
                      value={formData.latitude}
                      onChange={(e) => handleInputChange('latitude', parseFloat(e.target.value))}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="longitude">Longitude</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="any"
                      value={formData.longitude}
                      onChange={(e) => handleInputChange('longitude', parseFloat(e.target.value))}
                      className="mt-2"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Address</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder={language === 'ml' ? 'വിലാസം നൽകുക' : 'Enter address'}
                    className="mt-2"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="district">District</Label>
                    <Input
                      id="district"
                      value={formData.district}
                      onChange={(e) => handleInputChange('district', e.target.value)}
                      placeholder="District"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="pincode">Pincode</Label>
                    <Input
                      id="pincode"
                      value={formData.pincode}
                      onChange={(e) => handleInputChange('pincode', e.target.value)}
                      placeholder="Pincode"
                      className="mt-2"
                    />
                  </div>
                </div>

                {currentLocation && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="text-green-800 font-medium">Location detected</span>
                    </div>
                    <p className="text-sm text-green-700 mt-1">
                      Lat: {currentLocation.latitude.toFixed(6)}, Lng: {currentLocation.longitude.toFixed(6)}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="3">
            <Card className="shadow-lg border-0">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Droplets className="w-6 h-6 text-green-600" />
                  <span>{t_form.farmDetails}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="landSize">
                    {t_form.landSize} (Hectares) <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="landSize"
                    type="number"
                    step="0.1"
                    value={formData.land_total_hectares}
                    onChange={(e) => handleInputChange('land_total_hectares', parseFloat(e.target.value))}
                    placeholder="0.0"
                    className="mt-2"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold">Plots</h3>
                    <Button
                      onClick={addPlot}
                      size="sm"
                      className="bg-green-500 hover:bg-green-600"
                    >
                      <span>+</span>
                      {t_form.addPlot}
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {formData.plots.map((plot, index) => (
                      <Card key={plot.plot_id} className="border border-gray-200">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between mb-4">
                            <h4 className="font-medium">Plot {index + 1}</h4>
                            <Button
                              onClick={() => removePlot(plot.plot_id)}
                              variant="outline"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                            >
                              <span>×</span>
                            </Button>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Area (Hectares)</Label>
                              <Input
                                type="number"
                                step="0.1"
                                value={plot.area_hectares}
                                onChange={(e) => updatePlot(plot.plot_id, { 
                                  area_hectares: parseFloat(e.target.value) 
                                })}
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <Label>Soil Type</Label>
                              <Select
                                value={plot.soil_type}
                                onValueChange={(value) => updatePlot(plot.plot_id, { soil_type: value as any })}
                              >
                                <SelectTrigger className="mt-1">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="clay">Clay</SelectItem>
                                  <SelectItem value="sandy">Sandy</SelectItem>
                                  <SelectItem value="loamy">Loamy</SelectItem>
                                  <SelectItem value="rocky">Rocky</SelectItem>
                                  <SelectItem value="laterite">Laterite</SelectItem>
                                  <SelectItem value="red_soil">Red Soil</SelectItem>
                                  <SelectItem value="black_soil">Black Soil</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>

                          <div className="mt-4">
                            <Label>Irrigation Method</Label>
                            <Select
                              value={plot.irrigation_type}
                              onValueChange={(value) => updatePlot(plot.plot_id, { irrigation_type: value as any })}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="drip">Drip Irrigation</SelectItem>
                                <SelectItem value="sprinkler">Sprinkler</SelectItem>
                                <SelectItem value="flood">Flood Irrigation</SelectItem>
                                <SelectItem value="rainwater">Rainwater</SelectItem>
                                <SelectItem value="manual">Manual</SelectItem>
                                <SelectItem value="borewell">Borewell</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="mt-4">
                            <Label>Notes</Label>
                            <Textarea
                              value={plot.notes}
                              onChange={(e) => updatePlot(plot.plot_id, { notes: e.target.value })}
                              placeholder="Additional notes about this plot..."
                              className="mt-1"
                            />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="4">
            <Card className="shadow-lg border-0">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="w-6 h-6 text-green-600" />
                  <span>{t_form.consent}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2 mb-2">
                    <Info className="w-5 h-5 text-blue-600" />
                    <span className="font-semibold text-blue-800">{t_form.consentRequired}</span>
                  </div>
                  <p className="text-blue-700 text-sm">{t_form.consentDescription}</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <h4 className="font-semibold">{t_form.dataCollection}</h4>
                      <p className="text-sm text-gray-600">
                        {language === 'ml' 
                          ? 'നിങ്ങളുടെ കൃഷി ഡാറ്റ ശേഖരിക്കാൻ' 
                          : 'To collect your farming data'
                        }
                      </p>
                    </div>
                    <Switch
                      checked={formData.consent_flags.data_collection}
                      onCheckedChange={(checked) => handleConsentChange('data_collection', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <h4 className="font-semibold">{t_form.voiceRecording}</h4>
                      <p className="text-sm text-gray-600">
                        {language === 'ml' 
                          ? 'വോയ്സ് റെക്കോർഡിംഗ് സേവനങ്ങൾക്ക്' 
                          : 'For voice recording services'
                        }
                      </p>
                    </div>
                    <Switch
                      checked={formData.consent_flags.voice_recording}
                      onCheckedChange={(checked) => handleConsentChange('voice_recording', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <h4 className="font-semibold">{t_form.smsNotifications}</h4>
                      <p className="text-sm text-gray-600">
                        {language === 'ml' 
                          ? 'SMS അറിയിപ്പുകൾക്ക്' 
                          : 'For SMS notifications'
                        }
                      </p>
                    </div>
                    <Switch
                      checked={formData.consent_flags.sms_notifications}
                      onCheckedChange={(checked) => handleConsentChange('sms_notifications', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <h4 className="font-semibold">{t_form.ivrCalls}</h4>
                      <p className="text-sm text-gray-600">
                        {language === 'ml' 
                          ? 'IVR കോളുകൾക്ക്' 
                          : 'For IVR calls'
                        }
                      </p>
                    </div>
                    <Switch
                      checked={formData.consent_flags.ivr_calls}
                      onCheckedChange={(checked) => handleConsentChange('ivr_calls', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <h4 className="font-semibold">{t_form.analytics}</h4>
                      <p className="text-sm text-gray-600">
                        {language === 'ml' 
                          ? 'സേവനം മെച്ചപ്പെടുത്താൻ' 
                          : 'To improve our services'
                        }
                      </p>
                    </div>
                    <Switch
                      checked={formData.consent_flags.analytics}
                      onCheckedChange={(checked) => handleConsentChange('analytics', checked)}
                    />
                  </div>
                </div>

                <div className="text-center space-y-2">
                  <p className="text-sm text-gray-600">
                    {language === 'ml' 
                      ? 'സമ്മതം നൽകുന്നതിലൂടെ, നിങ്ങൾ ഞങ്ങളുടെ' 
                      : 'By giving consent, you agree to our'
                    }
                  </p>
                  <div className="flex justify-center space-x-4">
                    <Button variant="link" className="text-blue-600">
                      {t_form.privacyPolicy}
                    </Button>
                    <Button variant="link" className="text-blue-600">
                      {t_form.termsOfService}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <Button
            onClick={() => setStep(step - 1)}
            disabled={step === 1}
            variant="outline"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            {t_form.back}
          </Button>

          <div className="flex space-x-4">
            <Button
              onClick={onBack}
              variant="outline"
            >
              {t_form.cancel}
            </Button>
            
            {step < totalSteps ? (
              <Button
                onClick={() => setStep(step + 1)}
                disabled={!isStepValid(step)}
                className="bg-green-500 hover:bg-green-600"
              >
                {t_form.next}
                <ArrowLeft className="w-4 h-4 ml-2 rotate-180" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={!isStepValid(step) || isLoading}
                className="bg-green-500 hover:bg-green-600"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    {t_form.loading}
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    {t_form.save}
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default EnhancedProfileForm;
