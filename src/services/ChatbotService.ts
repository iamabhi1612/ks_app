import DataService from './DataService';
import { FarmerProfile } from '../types/farmer';

export interface ChatQuery {
  text: string;
  language: 'ml' | 'en';
  farmer_profile?: FarmerProfile;
}

export interface ChatResponse {
  response_ml: string;
  response_en: string;
  data_sources: string[];
  confidence: number;
  actions: string[];
  has_real_time_data: boolean;
  fallback_reason?: string;
}

export interface QueryIntent {
  intent: 'irrigation' | 'pest_inquiry' | 'market_price' | 'government_scheme' | 'crop_advice' | 'weather' | 'general';
  crop?: string;
  timeframe?: 'today' | 'tomorrow' | 'this_week' | 'next_week';
  location?: {
    lat: number;
    lon: number;
    district: string;
  };
  confidence: number;
}

class ChatbotService {
  private static instance: ChatbotService;
  private dataService: DataService;

  constructor() {
    this.dataService = DataService.getInstance();
  }

  static getInstance(): ChatbotService {
    if (!ChatbotService.instance) {
      ChatbotService.instance = new ChatbotService();
    }
    return ChatbotService.instance;
  }

  async processQuery(query: ChatQuery): Promise<ChatResponse> {
    try {
      // Parse the query to understand intent
      const intent = await this.parseIntent(query);
      
      // Gather real-time data based on intent
      const realTimeData = await this.gatherRealTimeData(intent, query.farmer_profile);
      
      // Generate grounded response
      const response = await this.generateGroundedResponse(intent, realTimeData, query);
      
      return response;
    } catch (error) {
      console.error('Chatbot processing error:', error);
      return this.getFallbackResponse(query.language);
    }
  }

  private async parseIntent(query: ChatQuery): Promise<QueryIntent> {
    const text = query.text.toLowerCase();
    
    // Malayalam keyword patterns
    const patterns = {
      irrigation: {
        ml: ['വെള്ളം', 'ജലസേചനം', 'വെള്ളമിടാമോ', 'നനയ്ക്കാമോ'],
        en: ['water', 'irrigate', 'irrigation', 'watering']
      },
      pest_inquiry: {
        ml: ['കീടം', 'പുഴു', 'രോഗം', 'കീടങ്ങൾ', 'ആക്രമണം'],
        en: ['pest', 'insect', 'disease', 'bug', 'attack', 'infestation']
      },
      market_price: {
        ml: ['വില', 'വിലയെത്ര', 'മാർക്കറ്റ്', 'വിപണി'],
        en: ['price', 'cost', 'market', 'rate', 'selling']
      },
      government_scheme: {
        ml: ['സർക്കാർ', 'സബ്സിഡി', 'സ്കീം', 'സഹായം', 'അപേക്ഷ'],
        en: ['government', 'subsidy', 'scheme', 'assistance', 'application']
      },
      weather: {
        ml: ['കാലാവസ്ഥ', 'മഴ', 'വെയിൽ', 'കാറ്റ്', 'നാളെ'],
        en: ['weather', 'rain', 'sun', 'wind', 'tomorrow', 'forecast']
      }
    };

    // Crop detection
    const crops = {
      ml: {
        'നെല്ല്': 'paddy',
        'തക്കാളി': 'tomato',
        'കപ്പ': 'cassava',
        'മുളക്': 'chili',
        'വാഴ': 'banana'
      },
      en: {
        'paddy': 'paddy',
        'rice': 'paddy',
        'tomato': 'tomato',
        'cassava': 'cassava',
        'chili': 'chili',
        'banana': 'banana'
      }
    };

    // Timeframe detection
    const timeframes = {
      ml: {
        'ഇന്ന്': 'today',
        'നാളെ': 'tomorrow',
        'ഈ ആഴ്ച': 'this_week',
        'അടുത്ത ആഴ്ച': 'next_week'
      },
      en: {
        'today': 'today',
        'tomorrow': 'tomorrow',
        'this week': 'this_week',
        'next week': 'next_week'
      }
    };

    let detectedIntent: QueryIntent['intent'] = 'general';
    let confidence = 0.5;

    // Intent detection logic
    for (const [intentKey, keywords] of Object.entries(patterns)) {
      const allKeywords = [...keywords.ml, ...keywords.en];
      const matches = allKeywords.filter(keyword => text.includes(keyword));
      if (matches.length > 0) {
        detectedIntent = intentKey as QueryIntent['intent'];
        confidence = Math.min(0.9, 0.6 + (matches.length * 0.1));
        break;
      }
    }

    // Crop detection
    let detectedCrop: string | undefined;
    const allCrops = { ...crops.ml, ...crops.en };
    for (const [cropName, cropKey] of Object.entries(allCrops)) {
      if (text.includes(cropName.toLowerCase())) {
        detectedCrop = cropKey;
        break;
      }
    }

    // Timeframe detection
    let detectedTimeframe: QueryIntent['timeframe'] | undefined;
    const allTimeframes = { ...timeframes.ml, ...timeframes.en };
    for (const [timeText, timeKey] of Object.entries(allTimeframes)) {
      if (text.includes(timeText.toLowerCase())) {
        detectedTimeframe = timeKey as QueryIntent['timeframe'];
        break;
      }
    }

    return {
      intent: detectedIntent,
      crop: detectedCrop,
      timeframe: detectedTimeframe,
      location: query.farmer_profile?.location ? {
        lat: query.farmer_profile.location.latitude,
        lon: query.farmer_profile.location.longitude,
        district: query.farmer_profile.location.district
      } : undefined,
      confidence
    };
  }

  private async gatherRealTimeData(intent: QueryIntent, farmerProfile?: FarmerProfile) {
    const data: any = {};

    try {
      switch (intent.intent) {
        case 'irrigation':
        case 'weather':
          if (intent.location) {
            data.weather = await this.dataService.getWeatherData(
              intent.location.lat,
              intent.location.lon
            );
          }
          break;

        case 'pest_inquiry':
          if (intent.location && intent.crop) {
            data.pestAlerts = await this.dataService.getPestAlerts(
              intent.location.district,
              intent.crop
            );
          }
          break;

        case 'market_price':
          if (intent.crop) {
            data.marketPrices = await this.dataService.getMarketPrices(intent.crop);
          }
          break;

        case 'government_scheme':
          data.schemes = await this.dataService.getGovernmentSchemes();
          break;

        case 'crop_advice':
          if (intent.crop && farmerProfile) {
            const activeCrop = farmerProfile.plots
              .flatMap(p => p.crops)
              .find(c => c.is_active && c.name.toLowerCase() === intent.crop?.toLowerCase());
            
            if (activeCrop) {
              data.cropCalendar = await this.dataService.getCropCalendar(
                intent.crop,
                activeCrop.current_stage
              );
            }
          }
          break;
      }
    } catch (error) {
      console.error('Error gathering real-time data:', error);
    }

    return data;
  }

  private async generateGroundedResponse(
    intent: QueryIntent,
    realTimeData: any,
    query: ChatQuery
  ): Promise<ChatResponse> {
    const dataSources: string[] = [];
    let hasRealTimeData = false;
    let fallbackReason: string | undefined;

    switch (intent.intent) {
      case 'irrigation':
        return this.generateIrrigationResponse(intent, realTimeData, query.language);
      
      case 'pest_inquiry':
        return this.generatePestResponse(intent, realTimeData, query.language);
      
      case 'market_price':
        return this.generateMarketPriceResponse(intent, realTimeData, query.language);
      
      case 'government_scheme':
        return this.generateSchemeResponse(intent, realTimeData, query.language);
      
      case 'weather':
        return this.generateWeatherResponse(intent, realTimeData, query.language);
      
      default:
        return this.generateGeneralResponse(query.language);
    }
  }

  private generateIrrigationResponse(intent: QueryIntent, realTimeData: any, language: 'ml' | 'en'): ChatResponse {
    const weather = realTimeData.weather;
    const dataSources: string[] = [];
    let hasRealTimeData = false;

    if (weather) {
      hasRealTimeData = true;
      dataSources.push('Weather API');
      
      const tomorrowForecast = weather.forecast.forecastday[0];
      const rainChance = tomorrowForecast.day.daily_chance_of_rain;
      const rainAmount = tomorrowForecast.day.totalprecip_mm;

      if (rainChance > 70 || rainAmount > 10) {
        return {
          response_ml: `നാളെ ${rainChance}% മഴ സാധ്യത (${rainAmount}mm പ്രതീക്ഷിക്കുന്നു). അതിനാൽ വെള്ളം ഇടേണ്ടതില്ല; 2 ദിവസത്തിന് ശേഷം മണ്ണിന്റെ ഈർപ്പം പരിശോധിക്കുക.`,
          response_en: `${rainChance}% chance of rain tomorrow (${rainAmount}mm expected). Therefore, no need to irrigate; check soil moisture after 2 days.`,
          data_sources: dataSources,
          confidence: 0.9,
          actions: ['Skip irrigation', 'Check soil moisture in 2 days'],
          has_real_time_data: hasRealTimeData
        };
      } else {
        return {
          response_ml: `നാളെ മഴ സാധ്യത കുറവ് (${rainChance}%). മണ്ണിന്റെ ഈർപ്പം പരിശോധിച്ച് ആവശ്യമെങ്കിൽ വെള്ളം കൊടുക്കുക. രാവിലെ അല്ലെങ്കിൽ വൈകുന്നേരം നനയ്ക്കുക.`,
          response_en: `Low chance of rain tomorrow (${rainChance}%). Check soil moisture and irrigate if needed. Water in morning or evening.`,
          data_sources: dataSources,
          confidence: 0.9,
          actions: ['Check soil moisture', 'Irrigate if dry', 'Water in morning/evening'],
          has_real_time_data: hasRealTimeData
        };
      }
    }

    return {
      response_ml: 'ഇപ്പോൾ കാലാവസ്ഥാ ഡാറ്റ ലഭ്യമല്ല. മണ്ണിന്റെ ഈർപ്പം പരിശോധിച്ച് തീരുമാനിക്കുക.',
      response_en: 'Weather data not available now. Check soil moisture and decide accordingly.',
      data_sources: [],
      confidence: 0.5,
      actions: ['Check soil moisture manually'],
      has_real_time_data: false,
      fallback_reason: 'Weather API unavailable'
    };
  }

  private generatePestResponse(intent: QueryIntent, realTimeData: any, language: 'ml' | 'en'): ChatResponse {
    const pestAlerts = realTimeData.pestAlerts || [];
    const dataSources: string[] = [];
    let hasRealTimeData = false;

    if (pestAlerts.length > 0) {
      hasRealTimeData = true;
      dataSources.push('Pest Alert System');
      
      const nearestAlert = pestAlerts[0];
      return {
        response_ml: `നിങ്ങളുടെ പ്രദേശത്ത് ${nearestAlert.pest_name_ml} ${nearestAlert.location.distance_km} km അകലെ റിപ്പോർട്ട് ചെയ്യപ്പെട്ടിട്ടുണ്ട് (${nearestAlert.reported_date.toLocaleDateString()}). ${nearestAlert.recommended_action_ml}`,
        response_en: `${nearestAlert.pest_name_en} reported ${nearestAlert.location.distance_km} km away from your area (${nearestAlert.reported_date.toLocaleDateString()}). ${nearestAlert.recommended_action_en}`,
        data_sources: dataSources,
        confidence: 0.85,
        actions: nearestAlert.recommended_action_en.split(',').map(a => a.trim()),
        has_real_time_data: hasRealTimeData
      };
    }

    return {
      response_ml: 'നിങ്ങളുടെ പ്രദേശത്ത് ഇപ്പോൾ കീട റിപ്പോർട്ടുകൾ ഇല്ല. പതിവായി വിള പരിശോധിക്കുക.',
      response_en: 'No pest reports in your area currently. Continue regular crop monitoring.',
      data_sources: [],
      confidence: 0.7,
      actions: ['Regular crop inspection', 'Monitor for early signs'],
      has_real_time_data: false,
      fallback_reason: 'No current pest alerts'
    };
  }

  private generateMarketPriceResponse(intent: QueryIntent, realTimeData: any, language: 'ml' | 'en'): ChatResponse {
    const marketPrices = realTimeData.marketPrices || [];
    const dataSources: string[] = [];
    let hasRealTimeData = false;

    if (marketPrices.length > 0) {
      hasRealTimeData = true;
      dataSources.push('Market Price API');
      
      const price = marketPrices[0];
      const trendText = {
        ml: { up: 'വർദ്ധിച്ചു', down: 'കുറഞ്ഞു', stable: 'സ്ഥിരം' },
        en: { up: 'increased', down: 'decreased', stable: 'stable' }
      };

      return {
        response_ml: `${price.crop_name_ml} ഇന്ന് ${price.price_per_kg.toFixed(0)} ₹/kg ${price.market_name}ൽ (${price.date.toLocaleDateString()}). കഴിഞ്ഞ ആഴ്ച ശരാശരി ${price.previous_week_avg} ₹/kg - വില ${trendText.ml[price.trend]}.`,
        response_en: `${price.crop_name} today ₹${price.price_per_kg.toFixed(0)}/kg at ${price.market_name} (${price.date.toLocaleDateString()}). Last week average ₹${price.previous_week_avg}/kg - price has ${trendText.en[price.trend]}.`,
        data_sources: dataSources,
        confidence: 0.9,
        actions: price.trend === 'up' ? ['Consider selling', 'Monitor for peak price'] : ['Hold if possible', 'Check other markets'],
        has_real_time_data: hasRealTimeData
      };
    }

    return {
      response_ml: 'ഇപ്പോൾ വിപണി വില ഡാറ്റ ലഭ്യമല്ല. പ്രാദേശിക മാർക്കറ്റിൽ നിന്ന് അന്വേഷിക്കുക.',
      response_en: 'Market price data not available now. Please check with local market.',
      data_sources: [],
      confidence: 0.5,
      actions: ['Contact local market', 'Check with other farmers'],
      has_real_time_data: false,
      fallback_reason: 'Market API unavailable'
    };
  }

  private generateSchemeResponse(intent: QueryIntent, realTimeData: any, language: 'ml' | 'en'): ChatResponse {
    const schemes = realTimeData.schemes || [];
    const dataSources: string[] = [];
    let hasRealTimeData = false;

    if (schemes.length > 0) {
      hasRealTimeData = true;
      dataSources.push('Government Scheme Database');
      
      const activeSchemes = schemes.filter(s => s.is_active && s.deadline > new Date());
      if (activeSchemes.length > 0) {
        const scheme = activeSchemes[0];
        const daysLeft = Math.ceil((scheme.deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        
        return {
          response_ml: `${scheme.scheme_name_ml} അപേക്ഷിക്കാം ${scheme.deadline.toLocaleDateString()} വരെ (${daysLeft} ദിവസം ബാക്കി). ${scheme.description_ml} - സബ്സിഡി: ₹${scheme.subsidy_amount}`,
          response_en: `${scheme.scheme_name_en} applications open until ${scheme.deadline.toLocaleDateString()} (${daysLeft} days left). ${scheme.description_en} - Subsidy: ₹${scheme.subsidy_amount}`,
          data_sources: dataSources,
          confidence: 0.9,
          actions: ['Apply online', 'Gather required documents', 'Contact agriculture office'],
          has_real_time_data: hasRealTimeData
        };
      }
    }

    return {
      response_ml: 'ഇപ്പോൾ സജീവമായ സ്കീമുകൾ ഇല്ല. കൃഷി ഓഫീസിൽ നിന്ന് അന്വേഷിക്കുക.',
      response_en: 'No active schemes currently. Please check with agriculture office.',
      data_sources: [],
      confidence: 0.6,
      actions: ['Contact agriculture office', 'Check government website'],
      has_real_time_data: false,
      fallback_reason: 'No active schemes'
    };
  }

  private generateWeatherResponse(intent: QueryIntent, realTimeData: any, language: 'ml' | 'en'): ChatResponse {
    const weather = realTimeData.weather;
    const dataSources: string[] = [];
    let hasRealTimeData = false;

    if (weather) {
      hasRealTimeData = true;
      dataSources.push('Weather API');
      
      const current = weather.current;
      const tomorrow = weather.forecast.forecastday[0];

      return {
        response_ml: `ഇന്ന്: ${current.temp_c.toFixed(0)}°C, ${current.humidity}% ആർദ്രത, ${current.condition.text}. നാളെ: ${tomorrow.day.mintemp_c}-${tomorrow.day.maxtemp_c}°C, ${tomorrow.day.daily_chance_of_rain}% മഴ സാധ്യത.`,
        response_en: `Today: ${current.temp_c.toFixed(0)}°C, ${current.humidity}% humidity, ${current.condition.text}. Tomorrow: ${tomorrow.day.mintemp_c}-${tomorrow.day.maxtemp_c}°C, ${tomorrow.day.daily_chance_of_rain}% rain chance.`,
        data_sources: dataSources,
        confidence: 0.9,
        actions: tomorrow.day.daily_chance_of_rain > 70 ? ['Prepare for rain', 'Cover crops if needed'] : ['Normal farming activities'],
        has_real_time_data: hasRealTimeData
      };
    }

    return {
      response_ml: 'കാലാവസ്ഥാ ഡാറ്റ ലഭ്യമല്ല. പ്രാദേശിക കാലാവസ്ഥാ റിപ്പോർട്ട് പരിശോധിക്കുക.',
      response_en: 'Weather data not available. Check local weather reports.',
      data_sources: [],
      confidence: 0.5,
      actions: ['Check local weather', 'Monitor sky conditions'],
      has_real_time_data: false,
      fallback_reason: 'Weather API unavailable'
    };
  }

  private generateGeneralResponse(language: 'ml' | 'en'): ChatResponse {
    return {
      response_ml: 'ക്ഷമിക്കണം, നിങ്ങളുടെ ചോദ്യം മനസ്സിലായില്ല. കൃഷി, കാലാവസ്ഥ, വിപണി വില, സർക്കാർ സ്കീമുകൾ എന്നിവയെ കുറിച്ച് ചോദിക്കാം.',
      response_en: 'Sorry, I didn\'t understand your question. You can ask about farming, weather, market prices, or government schemes.',
      data_sources: [],
      confidence: 0.3,
      actions: ['Rephrase question', 'Ask specific farming question'],
      has_real_time_data: false
    };
  }

  private getFallbackResponse(language: 'ml' | 'en'): ChatResponse {
    return {
      response_ml: 'ക്ഷമിക്കണം, ഇപ്പോൾ സിസ്റ്റത്തിൽ പ്രശ്നമുണ്ട്. കുറച്ച് സമയത്തിന് ശേഷം വീണ്ടും ശ്രമിക്കുക.',
      response_en: 'Sorry, there\'s a system issue right now. Please try again after some time.',
      data_sources: [],
      confidence: 0.1,
      actions: ['Try again later', 'Contact support'],
      has_real_time_data: false,
      fallback_reason: 'System error'
    };
  }
}

export default ChatbotService;