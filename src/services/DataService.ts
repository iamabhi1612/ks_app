// Real-time data service for grounding chatbot responses
export interface WeatherAPIResponse {
  location: {
    lat: number;
    lon: number;
    name: string;
  };
  current: {
    temp_c: number;
    humidity: number;
    wind_kph: number;
    condition: {
      text: string;
    };
    precip_mm: number;
  };
  forecast: {
    forecastday: Array<{
      date: string;
      day: {
        maxtemp_c: number;
        mintemp_c: number;
        avghumidity: number;
        daily_chance_of_rain: number;
        totalprecip_mm: number;
        condition: {
          text: string;
        };
      };
    }>;
  };
}

export interface PestAlert {
  pest_id: string;
  pest_name_ml: string;
  pest_name_en: string;
  crop: string;
  location: {
    district: string;
    pincode: string;
    distance_km: number;
  };
  severity: 'low' | 'medium' | 'high' | 'critical';
  reported_date: Date;
  source: 'government' | 'farmer_report' | 'expert';
  description_ml: string;
  description_en: string;
  recommended_action_ml: string;
  recommended_action_en: string;
}

export interface MarketPrice {
  crop_name: string;
  crop_name_ml: string;
  market_name: string;
  price_per_kg: number;
  date: Date;
  previous_week_avg: number;
  trend: 'up' | 'down' | 'stable';
  quality_grade: string;
}

export interface GovernmentScheme {
  scheme_id: string;
  scheme_name_ml: string;
  scheme_name_en: string;
  description_ml: string;
  description_en: string;
  deadline: Date;
  eligibility_criteria: string[];
  subsidy_amount: number;
  application_link: string;
  is_active: boolean;
}

export interface CropCalendarEntry {
  crop: string;
  stage: string;
  stage_ml: string;
  days_from_sowing: number;
  recommended_actions_ml: string[];
  recommended_actions_en: string[];
  critical_factors: string[];
}

class DataService {
  private static instance: DataService;
  private weatherCache = new Map<string, { data: WeatherAPIResponse; timestamp: number }>();
  private pestCache = new Map<string, { data: PestAlert[]; timestamp: number }>();
  private priceCache = new Map<string, { data: MarketPrice[]; timestamp: number }>();
  private schemeCache = new Map<string, { data: GovernmentScheme[]; timestamp: number }>();
  
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
  private readonly WEATHER_API_KEY = process.env.VITE_WEATHER_API_KEY || 'demo_key';

  static getInstance(): DataService {
    if (!DataService.instance) {
      DataService.instance = new DataService();
    }
    return DataService.instance;
  }

  async getWeatherData(lat: number, lon: number): Promise<WeatherAPIResponse | null> {
    const cacheKey = `${lat},${lon}`;
    const cached = this.weatherCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }

    try {
      // In production, this would call actual weather API
      // For demo, returning mock data with real-time structure
      const mockWeatherData: WeatherAPIResponse = {
        location: {
          lat,
          lon,
          name: 'Thrissur, Kerala'
        },
        current: {
          temp_c: 28 + Math.random() * 4, // 28-32°C
          humidity: 70 + Math.random() * 20, // 70-90%
          wind_kph: 10 + Math.random() * 10, // 10-20 km/h
          condition: {
            text: Math.random() > 0.5 ? 'Partly cloudy' : 'Light rain'
          },
          precip_mm: Math.random() * 5 // 0-5mm
        },
        forecast: [
          {
            date: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            day: {
              maxtemp_c: 32,
              mintemp_c: 24,
              avghumidity: 80,
              daily_chance_of_rain: Math.random() > 0.3 ? 80 : 20,
              totalprecip_mm: Math.random() > 0.3 ? 15 : 0,
              condition: {
                text: Math.random() > 0.3 ? 'Heavy rain' : 'Sunny'
              }
            }
          }
        ]
      };

      this.weatherCache.set(cacheKey, { data: mockWeatherData, timestamp: Date.now() });
      return mockWeatherData;
    } catch (error) {
      console.error('Weather API error:', error);
      return null;
    }
  }

  async getPestAlerts(district: string, crop: string): Promise<PestAlert[]> {
    const cacheKey = `${district}_${crop}`;
    const cached = this.pestCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }

    try {
      // Mock pest alert data - in production, this would call government APIs
      const mockPestAlerts: PestAlert[] = [
        {
          pest_id: 'pest_001',
          pest_name_ml: 'തവിട്ട് ചാടി പ്രാണി',
          pest_name_en: 'Brown Plant Hopper',
          crop: 'paddy',
          location: {
            district: 'Thrissur',
            pincode: '680001',
            distance_km: 3.2
          },
          severity: 'high',
          reported_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          source: 'government',
          description_ml: 'നെല്ല് വയലുകളിൽ തവിട്ട് ചാടി പ്രാണികളുടെ വ്യാപനം കണ്ടെത്തി',
          description_en: 'Brown plant hopper infestation detected in paddy fields',
          recommended_action_ml: 'ഇന്ന്/നാളെ വിള പരിശോധിക്കുക, ആവശ്യമെങ്കിൽ Neem spray പ്രയോഗിക്കുക',
          recommended_action_en: 'Inspect crop today/tomorrow, apply Neem spray if needed'
        },
        {
          pest_id: 'pest_002',
          pest_name_ml: 'തക്കാളി പുഴു',
          pest_name_en: 'Tomato Fruit Borer',
          crop: 'tomato',
          location: {
            district: 'Thrissur',
            pincode: '680002',
            distance_km: 5.1
          },
          severity: 'medium',
          reported_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
          source: 'farmer_report',
          description_ml: 'തക്കാളി പുഴുവിന്റെ ആക്രമണം റിപ്പോർട്ട് ചെയ്യപ്പെട്ടു',
          description_en: 'Tomato fruit borer attack reported',
          recommended_action_ml: 'പുഴു കെണികൾ സ്ഥാപിക്കുക, ബയോ പെസ്റ്റിസൈഡ് ഉപയോഗിക്കുക',
          recommended_action_en: 'Install pheromone traps, use bio-pesticides'
        }
      ];

      const filteredAlerts = mockPestAlerts.filter(alert => 
        alert.location.district.toLowerCase() === district.toLowerCase() ||
        alert.crop.toLowerCase() === crop.toLowerCase()
      );

      this.pestCache.set(cacheKey, { data: filteredAlerts, timestamp: Date.now() });
      return filteredAlerts;
    } catch (error) {
      console.error('Pest alert API error:', error);
      return [];
    }
  }

  async getMarketPrices(crop: string, market?: string): Promise<MarketPrice[]> {
    const cacheKey = `${crop}_${market || 'all'}`;
    const cached = this.priceCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }

    try {
      // Mock market price data - in production, this would call mandi APIs
      const mockPrices: MarketPrice[] = [
        {
          crop_name: 'cassava',
          crop_name_ml: 'കപ്പ',
          market_name: 'Thrissur Mandi',
          price_per_kg: 24 + Math.random() * 4, // 24-28 Rs/kg
          date: new Date(),
          previous_week_avg: 21,
          trend: 'up',
          quality_grade: 'Grade A'
        },
        {
          crop_name: 'tomato',
          crop_name_ml: 'തക്കാളി',
          market_name: 'Kochi Market',
          price_per_kg: 35 + Math.random() * 10, // 35-45 Rs/kg
          date: new Date(),
          previous_week_avg: 32,
          trend: 'up',
          quality_grade: 'Grade A'
        },
        {
          crop_name: 'paddy',
          crop_name_ml: 'നെല്ല്',
          market_name: 'Palakkad Mandi',
          price_per_kg: 28 + Math.random() * 3, // 28-31 Rs/kg
          date: new Date(),
          previous_week_avg: 27,
          trend: 'stable',
          quality_grade: 'Grade A'
        }
      ];

      const filteredPrices = mockPrices.filter(price => 
        price.crop_name.toLowerCase().includes(crop.toLowerCase()) ||
        price.crop_name_ml.includes(crop)
      );

      this.priceCache.set(cacheKey, { data: filteredPrices, timestamp: Date.now() });
      return filteredPrices;
    } catch (error) {
      console.error('Market price API error:', error);
      return [];
    }
  }

  async getGovernmentSchemes(): Promise<GovernmentScheme[]> {
    const cacheKey = 'schemes';
    const cached = this.schemeCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }

    try {
      // Mock government scheme data
      const mockSchemes: GovernmentScheme[] = [
        {
          scheme_id: 'scheme_001',
          scheme_name_ml: 'ജൈവ കൃഷി സബ്സിഡി',
          scheme_name_en: 'Organic Farming Subsidy',
          description_ml: 'ജൈവ വളങ്ങൾക്കും കീടനാശിനികൾക്കും 50% സബ്സിഡി',
          description_en: '50% subsidy on organic fertilizers and pesticides',
          deadline: new Date('2024-09-30'),
          eligibility_criteria: ['Small/marginal farmers', 'Land ownership certificate', 'Organic certification'],
          subsidy_amount: 25000,
          application_link: 'https://kerala.gov.in/agriculture/schemes',
          is_active: true
        },
        {
          scheme_id: 'scheme_002',
          scheme_name_ml: 'ഡ്രിപ്പ് ജലസേചന സഹായം',
          scheme_name_en: 'Drip Irrigation Assistance',
          description_ml: 'ഡ്രിപ്പ് ജലസേചന സംവിധാനത്തിന് 75% സബ്സിഡി',
          description_en: '75% subsidy for drip irrigation systems',
          deadline: new Date('2024-12-31'),
          eligibility_criteria: ['Minimum 0.5 hectare land', 'Water source availability'],
          subsidy_amount: 50000,
          application_link: 'https://kerala.gov.in/agriculture/irrigation',
          is_active: true
        }
      ];

      this.schemeCache.set(cacheKey, { data: mockSchemes, timestamp: Date.now() });
      return mockSchemes;
    } catch (error) {
      console.error('Government scheme API error:', error);
      return [];
    }
  }

  async getCropCalendar(crop: string, stage: string): Promise<CropCalendarEntry[]> {
    // Mock crop calendar data - in production, this would be from agricultural database
    const cropCalendar: CropCalendarEntry[] = [
      {
        crop: 'paddy',
        stage: 'flowering',
        stage_ml: 'പുഷ്പിക്കൽ',
        days_from_sowing: 60,
        recommended_actions_ml: [
          'വെള്ളക്കുറവ് ഒഴിവാക്കുക',
          'പൊട്ടാസ്യം വളം പ്രയോഗിക്കുക',
          'കീടങ്ങൾക്കായി നിരീക്ഷിക്കുക'
        ],
        recommended_actions_en: [
          'Avoid water stress',
          'Apply potassium fertilizer',
          'Monitor for pests'
        ],
        critical_factors: ['water_management', 'pest_control', 'nutrition']
      },
      {
        crop: 'tomato',
        stage: 'fruiting',
        stage_ml: 'കായ്ക്കൽ',
        days_from_sowing: 45,
        recommended_actions_ml: [
          'കാൽസ്യം സ്പ്രേ ചെയ്യുക',
          'പഴുത്ത കായ്കൾ പറിക്കുക',
          'വെള്ളം നിയന്ത്രിക്കുക'
        ],
        recommended_actions_en: [
          'Apply calcium spray',
          'Harvest ripe fruits',
          'Control watering'
        ],
        critical_factors: ['calcium_deficiency', 'harvesting', 'water_management']
      }
    ];

    return cropCalendar.filter(entry => 
      entry.crop.toLowerCase() === crop.toLowerCase() &&
      entry.stage.toLowerCase() === stage.toLowerCase()
    );
  }

  // Helper method to check data freshness
  isDataFresh(timestamp: number): boolean {
    return Date.now() - timestamp < this.CACHE_DURATION;
  }

  // Method to clear all caches (useful for testing)
  clearCache(): void {
    this.weatherCache.clear();
    this.pestCache.clear();
    this.priceCache.clear();
    this.schemeCache.clear();
  }
}

export default DataService;