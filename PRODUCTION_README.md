# Krishi Sakhi - Production-Grade AI Assistant for Farmers

## Overview

Krishi Sakhi is a production-grade, multilingual (Malayalam-first) AI assistant designed specifically for smallholder farmers in Kerala. The system provides voice + text interaction, farmer & farm profiling, activity logging, proactive contextual advisory, reminders/alerts, and continuous learning capabilities.

## Key Features

### 🌾 Core Functionality
- **Voice-First Interface**: Malayalam STT/TTS with offline capabilities
- **Farmer Profiling**: Comprehensive farm and farmer data management
- **Activity Logging**: Simple voice/text logging with offline sync
- **Proactive Advisory**: Weather-aware, pest alerts, operational guidance
- **Multi-Channel Delivery**: App, SMS, IVR fallbacks for non-smartphone users
- **Offline-First**: Works without internet, syncs when online
- **Privacy-First**: Encrypted data, minimal PII, explicit consent

### 🎯 Target Users
- Smallholder farmers in Kerala (Malayalam speaking)
- Variable literacy levels
- Limited smartphones or intermittent connectivity
- Need for simple, voice-driven interface

## Architecture

### Frontend (React + TypeScript)
```
src/
├── components/
│   ├── features/
│   │   ├── ActivityLogger.tsx      # Voice/text activity logging
│   │   ├── AdvisoryEngine.tsx      # Weather-aware advisory system
│   │   ├── EnhancedProfileForm.tsx # Privacy-first profile creation
│   │   └── SMSIVRSystem.tsx        # SMS/IVR fallback system
│   ├── voice/
│   │   ├── VoiceRecorder.tsx       # Malayalam STT component
│   │   └── TextToSpeech.tsx        # Malayalam TTS component
│   ├── admin/
│   │   └── AdminDashboard.tsx      # Admin management interface
│   └── EnhancedFarmerDashboard.tsx # Main farmer interface
├── contexts/
│   ├── LanguageContext.tsx         # Malayalam/English support
│   └── ProfileContext.tsx          # Enhanced profile management
└── types/
    └── farmer.ts                   # Comprehensive data schemas
```

### Data Schema

#### Farmer Profile
```typescript
interface FarmerProfile {
  farmer_id: string;
  name?: string; // Optional for privacy
  phone?: string; // Optional for privacy
  consent_flags: ConsentFlags;
  location: LocationData;
  land_total_hectares: number;
  plots: Plot[];
  languages: string[]; // ["ml", "en"]
  preferred_contact: ContactMethod[];
  is_anonymous: boolean;
}
```

#### Activity Log
```typescript
interface ActivityLog {
  event_id: string;
  farmer_id: string;
  plot_id?: string;
  timestamp: Date;
  event_type: ActivityType;
  event_text_raw: string; // Malayalam
  event_text_en: string; // Auto-translated
  media_urls: string[];
  metadata: ActivityMetadata;
  is_offline: boolean;
  synced_at?: Date;
}
```

#### Advisory System
```typescript
interface Advisory {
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
}
```

## Installation & Setup

### Prerequisites
- Node.js 18+
- npm or yarn
- Modern browser with WebRTC support

### Installation
```bash
# Clone the repository
git clone <repository-url>
cd Krishi_Sakhi

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Environment Variables
```env
# API Configuration
VITE_API_BASE_URL=https://api.krishisakhi.com
VITE_WEATHER_API_KEY=your_weather_api_key
VITE_SMS_GATEWAY_URL=your_sms_gateway_url
VITE_IVR_GATEWAY_URL=your_ivr_gateway_url

# AI Services
VITE_STT_API_KEY=your_speech_to_text_key
VITE_TTS_API_KEY=your_text_to_speech_key
VITE_LLM_API_KEY=your_llm_api_key

# Database
VITE_DATABASE_URL=your_database_url
VITE_REDIS_URL=your_redis_url
```

## Usage

### For Farmers

#### 1. Profile Creation
- Navigate to `/farmer/new`
- Complete multi-step profile creation
- Set privacy preferences and consent
- Add farm details and plots

#### 2. Activity Logging
- Use voice input for natural Malayalam logging
- Text input as fallback
- Offline logging with automatic sync
- Rich metadata capture

#### 3. Advisory System
- Proactive weather-based alerts
- Pest and disease warnings
- Crop calendar reminders
- Market price updates

#### 4. SMS/IVR Fallback
- For non-smartphone users
- Voice-based interaction
- SMS notifications
- IVR call system

### For Administrators

#### 1. Admin Dashboard
- Navigate to `/admin`
- Monitor system health
- Manage advisory rules
- View farmer analytics
- System performance metrics

#### 2. Advisory Management
- Create/edit advisory rules
- Monitor delivery success
- Analyze farmer engagement
- Manage content in Malayalam

## API Integration

### Weather Service
```typescript
// Weather data integration
interface WeatherData {
  location: LocationData;
  timestamp: Date;
  temperature: number;
  humidity: number;
  rainfall: number;
  wind_speed: number;
  forecast: WeatherForecast[];
}
```

### SMS Gateway
```typescript
// SMS delivery
const sendSMS = async (phone: string, message: string, language: 'ml' | 'en') => {
  // Implementation for SMS gateway
};
```

### IVR System
```typescript
// IVR call management
const initiateIVR = async (phone: string, farmerId: string) => {
  // Implementation for IVR system
};
```

## Offline Capabilities

### Data Storage
- LocalStorage for offline data
- IndexedDB for larger datasets
- Service Worker for background sync
- Conflict resolution strategies

### Sync Strategy
```typescript
const syncOfflineData = async () => {
  const pendingActivities = getOfflineActivities();
  const pendingAdvisories = getOfflineAdvisories();
  
  // Batch sync to server
  await syncToServer(pendingActivities, pendingAdvisories);
  
  // Update local storage
  updateLocalStorage();
};
```

## Privacy & Security

### Data Protection
- End-to-end encryption for sensitive data
- Minimal PII collection
- Explicit consent management
- Data retention policies
- Right to deletion

### Consent Management
```typescript
interface ConsentFlags {
  data_collection: boolean;
  voice_recording: boolean;
  data_sharing: boolean;
  sms_notifications: boolean;
  ivr_calls: boolean;
  analytics: boolean;
  marketing: boolean;
}
```

## Testing

### Unit Tests
```bash
npm run test
```

### Integration Tests
```bash
npm run test:integration
```

### E2E Tests
```bash
npm run test:e2e
```

### UAT with Farmers
- 30 farmers across 3 districts
- Malayalam language validation
- Voice interaction testing
- Offline functionality verification

## Deployment

### Production Build
```bash
npm run build
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Kubernetes Deployment
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: krishi-sakhi
spec:
  replicas: 3
  selector:
    matchLabels:
      app: krishi-sakhi
  template:
    metadata:
      labels:
        app: krishi-sakhi
    spec:
      containers:
      - name: krishi-sakhi
        image: krishi-sakhi:latest
        ports:
        - containerPort: 3000
```

## Monitoring & Analytics

### Key Metrics
- NLU accuracy (F1 ≥ 0.90)
- Advisory relevance (≥ 85% acceptability)
- User engagement (DAU, retention)
- System performance (response time < 3s)
- Delivery success rate (≥ 98%)

### Monitoring Stack
- Application Performance Monitoring (APM)
- Error tracking and logging
- User analytics
- System health monitoring
- Cost optimization tracking

## Cost Optimization

### AI Services
- Cache TTS/STT responses
- Batch processing
- Hybrid open/cloud models
- Offline fallbacks

### Infrastructure
- Serverless for spiky traffic
- Reserved compute for baseline
- CDN for static assets
- Database optimization

## Localization

### Malayalam Support
- Complete UI translation
- Voice interaction in Malayalam
- Cultural context awareness
- Regional dialect support

### Translation Files
```typescript
const translations = {
  ml: {
    'app.name': 'കൃഷി സഖി',
    'app.tagline': 'നിങ്ങളുടെ AI-പവർ ചെയ്ത കൃഷി കൂട്ടാളി',
    // ... complete Malayalam translations
  },
  en: {
    'app.name': 'Krishi Sakhi',
    'app.tagline': 'Your AI-powered farming companion',
    // ... English translations
  }
};
```

## Roadmap

### Phase 1 (Current)
- ✅ Core voice/text interface
- ✅ Farmer profiling system
- ✅ Activity logging
- ✅ Basic advisory engine
- ✅ Offline capabilities
- ✅ SMS/IVR fallback

### Phase 2 (Next 3 months)
- 🔄 Advanced ML models
- 🔄 Satellite imagery integration
- 🔄 Market price predictions
- 🔄 Community features
- 🔄 Advanced analytics

### Phase 3 (6 months)
- 📋 Multi-state expansion
- 📋 Advanced AI capabilities
- 📋 IoT sensor integration
- 📋 Blockchain for traceability
- 📋 Advanced reporting

## Support & Documentation

### Developer Documentation
- API documentation
- Component library
- Integration guides
- Deployment procedures

### User Documentation
- Farmer training materials (Malayalam)
- Quick start videos/audio
- Troubleshooting guides
- Best practices

### Support Channels
- In-app help system
- SMS/IVR support
- Community forums
- Direct support line

## Contributing

### Development Setup
1. Fork the repository
2. Create feature branch
3. Follow coding standards
4. Add tests
5. Submit pull request

### Code Standards
- TypeScript strict mode
- ESLint configuration
- Prettier formatting
- Component documentation
- Test coverage > 80%

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Contact

- Project Lead: [Your Name]
- Email: [your.email@example.com]
- Phone: [Your Phone]
- Website: [Project Website]

---

**Note**: This is a production-grade system designed for real-world deployment. All components have been built with scalability, security, and user experience in mind, specifically tailored for the needs of Malayalam-speaking farmers in Kerala.
