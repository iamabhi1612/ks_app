// Enhanced farmer profile schema for production-grade AI assistant
export interface FarmerProfile {
  farmer_id: string;
  name?: string; // Optional for privacy
  phone?: string; // Optional for privacy
  consent_flags: ConsentFlags;
  location: LocationData;
  land_total_hectares: number;
  plots: Plot[];
  languages: string[]; // ["ml", "en"]
  preferred_contact: ContactMethod[];
  created_at: Date;
  updated_at: Date;
  last_active: Date;
  is_anonymous: boolean;
}

export interface ConsentFlags {
  data_collection: boolean;
  voice_recording: boolean;
  data_sharing: boolean;
  sms_notifications: boolean;
  ivr_calls: boolean;
  analytics: boolean;
  marketing: boolean;
}

export interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
  district: string;
  state: string;
  pincode?: string;
  local_admin_unit?: string;
}

export interface Plot {
  plot_id: string;
  area_hectares: number;
  crops: Crop[];
  soil_type: SoilType;
  irrigation_type: IrrigationType;
  planting_dates: Date[];
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Crop {
  crop_id: string;
  name: string;
  variety?: string;
  planting_date: Date;
  expected_harvest_date?: Date;
  current_stage: CropStage;
  is_active: boolean;
}

export type SoilType = 'clay' | 'sandy' | 'loamy' | 'rocky' | 'laterite' | 'red_soil' | 'black_soil';
export type IrrigationType = 'drip' | 'sprinkler' | 'flood' | 'rainwater' | 'manual' | 'borewell';
export type CropStage = 'preparation' | 'sowing' | 'germination' | 'vegetative' | 'flowering' | 'fruiting' | 'harvest' | 'post_harvest';
export type ContactMethod = 'app' | 'sms' | 'ivr' | 'whatsapp';

// Activity logging schema
export interface ActivityLog {
  event_id: string;
  farmer_id: string;
  plot_id?: string;
  timestamp: Date;
  event_type: ActivityType;
  event_text_raw: string; // Malayalam
  event_text_en: string; // Auto-translated
  media_urls: string[];
  metadata: ActivityMetadata;
  confidence_score?: number;
  is_offline: boolean;
  synced_at?: Date;
  // Stage-aware enhancements
  crop_name?: string;
  activity_date?: Date; // explicitly provided by farmer; defaults to timestamp
  associated_crop_stage?: CropStage;
}

export type ActivityType = 
  | 'sowing' 
  | 'irrigation' 
  | 'fertilizer_application' 
  | 'spraying' 
  | 'harvest' 
  | 'pest_sighting' 
  | 'disease_sighting'
  | 'weather_observation'
  | 'market_visit'
  | 'photo'
  | 'voice_note'
  | 'general_observation';

export interface ActivityMetadata {
  quantity?: number;
  unit?: string;
  input_name?: string;
  agent?: string; // Who performed the activity
  weather_condition?: string;
  temperature?: number;
  humidity?: number;
  rainfall?: number;
  pest_name?: string;
  disease_name?: string;
  severity?: 'low' | 'medium' | 'high';
  location?: {
    latitude: number;
    longitude: number;
  };
}

// Crop stage dictionary types
export interface CropStageDefinition {
  name: CropStage;
  days_range: [number, number]; // inclusive range since sowing
}

export interface CropStageDictionaryEntry {
  crop: string; // lowercased crop name key
  stages: CropStageDefinition[];
}

export type CropStageDictionary = CropStageDictionaryEntry[];

// Advisory system schema
export interface Advisory {
  advisory_id: string;
  farmer_id: string;
  plot_ids: string[];
  crop: string;
  advisory_text_ml: string;
  advisory_text_en: string;
  type: AdvisoryType;
  priority: AdvisoryPriority;
  confidence_score: number;
  actions_suggested: string[];
  valid_from: Date;
  valid_until: Date;
  source: AdvisorySource;
  is_delivered: boolean;
  delivery_method?: ContactMethod;
  delivered_at?: Date;
  farmer_response?: 'accepted' | 'rejected' | 'ignored';
  created_at: Date;
}

export type AdvisoryType = 'nudge' | 'warning' | 'info' | 'alert' | 'reminder';
export type AdvisoryPriority = 'low' | 'medium' | 'high' | 'critical';
export type AdvisorySource = 'weather' | 'pest_alert' | 'crop_calendar' | 'market' | 'expert' | 'ai_analysis';

// Weather data schema
export interface WeatherData {
  location: LocationData;
  timestamp: Date;
  temperature: number;
  humidity: number;
  rainfall: number;
  wind_speed: number;
  wind_direction: string;
  forecast: WeatherForecast[];
}

export interface WeatherForecast {
  date: Date;
  temperature_min: number;
  temperature_max: number;
  humidity: number;
  rainfall_probability: number;
  rainfall_amount?: number;
  wind_speed: number;
  conditions: string;
}

// Market price schema
export interface MarketPrice {
  crop_name: string;
  market_name: string;
  price_per_kg: number;
  unit: string;
  date: Date;
  quality_grade?: string;
  source: string;
}

// Voice interaction schema
export interface VoiceInteraction {
  interaction_id: string;
  farmer_id: string;
  timestamp: Date;
  input_type: 'voice' | 'text';
  input_text: string;
  input_audio_url?: string;
  intent: string;
  entities: Record<string, any>;
  response_text: string;
  response_audio_url?: string;
  confidence_score: number;
  processing_time_ms: number;
  is_offline: boolean;
}

// Offline sync schema
export interface OfflineSync {
  sync_id: string;
  farmer_id: string;
  last_sync: Date;
  pending_activities: ActivityLog[];
  pending_advisories: Advisory[];
  sync_status: 'pending' | 'in_progress' | 'completed' | 'failed';
  error_message?: string;
}

// Analytics and monitoring schema
export interface FarmerAnalytics {
  farmer_id: string;
  date: Date;
  activities_logged: number;
  advisories_received: number;
  advisories_accepted: number;
  voice_interactions: number;
  offline_sessions: number;
  engagement_score: number;
  satisfaction_rating?: number;
}

// Admin and system management
export interface AdvisoryRule {
  rule_id: string;
  name: string;
  description: string;
  conditions: RuleCondition[];
  actions: RuleAction[];
  priority: number;
  is_active: boolean;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export interface RuleCondition {
  field: string;
  operator: 'equals' | 'greater_than' | 'less_than' | 'contains' | 'in_range';
  value: any;
  crop_specific?: boolean;
  location_specific?: boolean;
}

export interface RuleAction {
  type: 'send_advisory' | 'send_reminder' | 'escalate' | 'log_event';
  parameters: Record<string, any>;
  delay_minutes?: number;
}

// Error and logging schema
export interface SystemLog {
  log_id: string;
  timestamp: Date;
  level: 'debug' | 'info' | 'warn' | 'error' | 'critical';
  component: string;
  message: string;
  farmer_id?: string;
  metadata?: Record<string, any>;
  stack_trace?: string;
}
