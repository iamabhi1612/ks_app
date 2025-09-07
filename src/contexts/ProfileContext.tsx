import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { FarmerProfile, ActivityLog, Advisory, OfflineSync, ConsentFlags } from '../types/farmer';

// Legacy interface for backward compatibility
interface LegacyProfile {
  id: string;
  name: string;
  age: number;
  contact: string;
  location: string;
  landSize: string;
  cropType: string;
  soilType: string;
  irrigationMethod: string;
  createdAt: Date;
}

interface ProfileContextType {
  // Legacy support
  profiles: LegacyProfile[];
  addProfile: (profile: Omit<LegacyProfile, 'id' | 'createdAt'>) => void;
  updateProfile: (id: string, profile: Omit<LegacyProfile, 'id' | 'createdAt'>) => void;
  deleteProfile: (id: string) => void;
  selectedProfile: LegacyProfile | null;
  setSelectedProfile: (profile: LegacyProfile | null) => void;
  
  // Enhanced farmer profiles
  farmerProfiles: FarmerProfile[];
  currentFarmer: FarmerProfile | null;
  activities: ActivityLog[];
  advisories: Advisory[];
  offlineSync: OfflineSync | null;
  
  // Enhanced methods
  createFarmerProfile: (profile: Partial<FarmerProfile>) => Promise<string>;
  updateFarmerProfile: (farmerId: string, updates: Partial<FarmerProfile>) => Promise<void>;
  logActivity: (activity: Omit<ActivityLog, 'event_id' | 'timestamp'>) => Promise<void>;
  getAdvisories: (farmerId: string) => Advisory[];
  syncOfflineData: () => Promise<void>;
  setConsent: (farmerId: string, consent: Partial<ConsentFlags>) => Promise<void>;
  
  // Offline capabilities
  isOnline: boolean;
  pendingSyncCount: number;
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined);

export const ProfileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Legacy state for backward compatibility
  const [profiles, setProfiles] = useState<LegacyProfile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<LegacyProfile | null>(null);
  
  // Enhanced state
  const [farmerProfiles, setFarmerProfiles] = useState<FarmerProfile[]>([]);
  const [currentFarmer, setCurrentFarmer] = useState<FarmerProfile | null>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [advisories, setAdvisories] = useState<Advisory[]>([]);
  const [offlineSync, setOfflineSync] = useState<OfflineSync | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load data from localStorage on mount
  useEffect(() => {
    loadStoredData();
  }, []);

  // Auto-sync when coming online
  useEffect(() => {
    if (isOnline && pendingSyncCount > 0) {
      syncOfflineData();
    }
  }, [isOnline, pendingSyncCount]);

  const loadStoredData = useCallback(() => {
    try {
      const storedProfiles = localStorage.getItem('krishi_sakhi_farmer_profiles');
      const storedActivities = localStorage.getItem('krishi_sakhi_activities');
      const storedAdvisories = localStorage.getItem('krishi_sakhi_advisories');
      const storedSync = localStorage.getItem('krishi_sakhi_offline_sync');
      
      if (storedProfiles) {
        setFarmerProfiles(JSON.parse(storedProfiles));
      }
      if (storedActivities) {
        setActivities(JSON.parse(storedActivities));
      }
      if (storedAdvisories) {
        setAdvisories(JSON.parse(storedAdvisories));
      }
      if (storedSync) {
        setOfflineSync(JSON.parse(storedSync));
      }
    } catch (error) {
      console.error('Error loading stored data:', error);
    }
  }, []);

  const saveToStorage = useCallback((key: string, data: any) => {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Error saving ${key} to storage:`, error);
    }
  }, []);

  // Legacy methods for backward compatibility
  const addProfile = (profileData: Omit<LegacyProfile, 'id' | 'createdAt'>) => {
    const newProfile: LegacyProfile = {
      ...profileData,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date(),
    };
    setProfiles(prev => [...prev, newProfile]);
    setSelectedProfile(newProfile);
  };

  const updateProfile = (id: string, profileData: Omit<LegacyProfile, 'id' | 'createdAt'>) => {
    setProfiles(prev => prev.map(profile => 
      profile.id === id 
        ? { ...profile, ...profileData }
        : profile
    ));
    if (selectedProfile?.id === id) {
      setSelectedProfile({ ...selectedProfile, ...profileData });
    }
  };

  const deleteProfile = (id: string) => {
    setProfiles(prev => prev.filter(profile => profile.id !== id));
    if (selectedProfile?.id === id) {
      setSelectedProfile(null);
    }
  };

  // Enhanced methods
  const createFarmerProfile = async (profileData: Partial<FarmerProfile>): Promise<string> => {
    const farmerId = `farmer_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const newProfile: FarmerProfile = {
      farmer_id: farmerId,
      name: profileData.name || '',
      phone: profileData.phone || '',
      consent_flags: {
        data_collection: false,
        voice_recording: false,
        data_sharing: false,
        sms_notifications: false,
        ivr_calls: false,
        analytics: false,
        marketing: false,
        ...profileData.consent_flags
      },
      location: profileData.location || {
        latitude: 0,
        longitude: 0,
        district: '',
        state: 'Kerala'
      },
      land_total_hectares: profileData.land_total_hectares || 0,
      plots: profileData.plots || [],
      languages: profileData.languages || ['ml'],
      preferred_contact: profileData.preferred_contact || ['app'],
      created_at: new Date(),
      updated_at: new Date(),
      last_active: new Date(),
      is_anonymous: profileData.is_anonymous || false,
      ...profileData
    };

    setFarmerProfiles(prev => [...prev, newProfile]);
    setCurrentFarmer(newProfile);
    saveToStorage('krishi_sakhi_farmer_profiles', [...farmerProfiles, newProfile]);
    
    return farmerId;
  };

  const updateFarmerProfile = async (farmerId: string, updates: Partial<FarmerProfile>) => {
    const updatedProfiles = farmerProfiles.map(profile => 
      profile.farmer_id === farmerId 
        ? { ...profile, ...updates, updated_at: new Date() }
        : profile
    );
    
    setFarmerProfiles(updatedProfiles);
    if (currentFarmer?.farmer_id === farmerId) {
      setCurrentFarmer({ ...currentFarmer, ...updates, updated_at: new Date() });
    }
    saveToStorage('krishi_sakhi_farmer_profiles', updatedProfiles);
  };

  const logActivity = async (activityData: Omit<ActivityLog, 'event_id' | 'timestamp'>) => {
    const activity: ActivityLog = {
      ...activityData,
      event_id: `activity_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date(),
      is_offline: !isOnline
    };

    setActivities(prev => [...prev, activity]);
    saveToStorage('krishi_sakhi_activities', [...activities, activity]);
    
    if (!isOnline) {
      setPendingSyncCount(prev => prev + 1);
    }
  };

  const getAdvisories = (farmerId: string): Advisory[] => {
    return advisories.filter(advisory => advisory.farmer_id === farmerId);
  };

  const syncOfflineData = async () => {
    if (!isOnline) return;
    
    try {
      setOfflineSync(prev => prev ? { ...prev, sync_status: 'in_progress' } : null);
      
      // Simulate API calls for offline data sync
      const pendingActivities = activities.filter(activity => activity.is_offline && !activity.synced_at);
      
      // In a real implementation, this would make API calls to sync data
      const updatedActivities = activities.map(activity => 
        activity.is_offline ? { ...activity, synced_at: new Date() } : activity
      );
      
      setActivities(updatedActivities);
      setPendingSyncCount(0);
      saveToStorage('krishi_sakhi_activities', updatedActivities);
      
      setOfflineSync(prev => prev ? { ...prev, sync_status: 'completed', last_sync: new Date() } : null);
    } catch (error) {
      console.error('Sync failed:', error);
      setOfflineSync(prev => prev ? { ...prev, sync_status: 'failed', error_message: error.message } : null);
    }
  };

  const setConsent = async (farmerId: string, consent: Partial<ConsentFlags>) => {
    const farmer = farmerProfiles.find(p => p.farmer_id === farmerId);
    if (farmer) {
      await updateFarmerProfile(farmerId, {
        consent_flags: { ...farmer.consent_flags, ...consent }
      });
    }
  };

  return (
    <ProfileContext.Provider value={{ 
      // Legacy
      profiles, 
      addProfile, 
      updateProfile, 
      deleteProfile, 
      selectedProfile, 
      setSelectedProfile,
      // Enhanced
      farmerProfiles,
      currentFarmer,
      activities,
      advisories,
      offlineSync,
      createFarmerProfile,
      updateFarmerProfile,
      logActivity,
      getAdvisories,
      syncOfflineData,
      setConsent,
      isOnline,
      pendingSyncCount
    }}>
      {children}
    </ProfileContext.Provider>
  );
};

export const useProfile = () => {
  const context = useContext(ProfileContext);
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider');
  }
  return context;
};