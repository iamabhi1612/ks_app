import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Bell, 
  BarChart3, 
  Settings, 
  Plus, 
  Search,
  Download,
  RefreshCw,
  AlertTriangle,
  Clock,
  TrendingUp,
  Activity,
  Shield,
  Database,
  Server
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '../../contexts/LanguageContext';
// import { AdvisoryRule, Advisory, FarmerProfile, ActivityLog, SystemLog } from '../../types/farmer';

interface AdminDashboardProps {
  isAdmin?: boolean;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ isAdmin = true }) => {
  const { language } = useLanguage();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(false);

  // Malayalam translations
  const translations = {
    ml: {
      adminDashboard: 'അഡ്മിൻ ഡാഷ്ബോർഡ്',
      overview: 'അവലോകനം',
      farmers: 'കർഷകർ',
      advisories: 'ഉപദേശങ്ങൾ',
      rules: 'നിയമങ്ങൾ',
      analytics: 'വിശകലനം',
      system: 'സിസ്റ്റം',
      totalFarmers: 'മൊത്തം കർഷകർ',
      activeFarmers: 'സജീവ കർഷകർ',
      totalAdvisories: 'മൊത്തം ഉപദേശങ്ങൾ',
      pendingAdvisories: 'തീരാത്ത ഉപദേശങ്ങൾ',
      systemStatus: 'സിസ്റ്റം സ്റ്റാറ്റസ്',
      online: 'ഓൺലൈൻ',
      offline: 'ഓഫ്ലൈൻ',
      search: 'തിരയുക',
      filter: 'ഫിൽട്ടർ ചെയ്യുക',
      all: 'എല്ലാം',
      active: 'സജീവ',
      inactive: 'നിഷ്ക്രിയ',
      create: 'സൃഷ്ടിക്കുക',
      edit: 'എഡിറ്റ് ചെയ്യുക',
      delete: 'ഡിലീറ്റ് ചെയ്യുക',
      view: 'കാണുക',
      refresh: 'പുതുക്കുക',
      export: 'എക്സ്പോർട്ട് ചെയ്യുക',
      import: 'ഇംപോർട്ട് ചെയ്യുക',
      farmerName: 'കർഷകന്റെ പേര്',
      phone: 'ഫോൺ',
      location: 'സ്ഥാനം',
      lastActive: 'അവസാന സജീവത',
      status: 'സ്റ്റാറ്റസ്',
      priority: 'പ്രാധാന്യം',
      type: 'തരം',
      created: 'സൃഷ്ടിച്ചത്',
      actions: 'പ്രവർത്തനങ്ങൾ',
      ruleName: 'നിയമ പേര്',
      description: 'വിവരണം',
      conditions: 'വ്യവസ്ഥകൾ',
      isActive: 'സജീവമാണ്',
      createRule: 'നിയമം സൃഷ്ടിക്കുക',
      editRule: 'നിയമം എഡിറ്റ് ചെയ്യുക',
      deleteRule: 'നിയമം ഡിലീറ്റ് ചെയ്യുക',
      save: 'സേവ് ചെയ്യുക',
      cancel: 'റദ്ദാക്കുക',
      loading: 'ലോഡ് ചെയ്യുന്നു...',
      error: 'പിശക് സംഭവിച്ചു',
      success: 'വിജയകരമായി',
      warning: 'മുന്നറിയിപ്പ്',
      info: 'വിവരം',
      critical: 'നിർണായകം',
      high: 'ഉയർന്ന',
      medium: 'ഇടത്തരം',
      low: 'കുറഞ്ഞ',
      alert: 'അലേർട്ട്',
      reminder: 'ഓർമ്മപ്പെടുത്തൽ',
      nudge: 'പ്രേരണ',
      weather: 'കാലാവസ്ഥ',
      pestAlert: 'കീട അലേർട്ട്',
      cropCalendar: 'വിള കലണ്ടർ',
      market: 'വിപണി',
      expert: 'വിദഗ്ധൻ',
      aiAnalysis: 'AI വിശകലനം',
      systemMetrics: 'സിസ്റ്റം മെട്രിക്സ്',
      performance: 'പ്രകടനം',
      errors: 'പിശകുകൾ',
      logs: 'ലോഗുകൾ',
      uptime: 'അപ്‌ടൈം',
      responseTime: 'പ്രതികരണ സമയം',
      memoryUsage: 'മെമ്മറി ഉപയോഗം',
      cpuUsage: 'CPU ഉപയോഗം',
      diskUsage: 'ഡിസ്ക് ഉപയോഗം',
      networkStatus: 'നെറ്റ്‌വർക്ക് സ്റ്റാറ്റസ്',
      databaseStatus: 'ഡാറ്റാബേസ് സ്റ്റാറ്റസ്',
      apiStatus: 'API സ്റ്റാറ്റസ്',
      connected: 'കണക്റ്റ് ചെയ്തു',
      disconnected: 'കണക്റ്റ് വിച്ഛേദിച്ചു',
      healthy: 'ആരോഗ്യമുള്ള',
      unhealthy: 'ആരോഗ്യമില്ലാത്ത',
      maintenance: 'പരിപാലനം',
      noData: 'ഡാറ്റ ഇല്ല',
      noFarmers: 'കർഷകർ ഇല്ല',
      noAdvisories: 'ഉപദേശങ്ങൾ ഇല്ല',
      noRules: 'നിയമങ്ങൾ ഇല്ല',
      noLogs: 'ലോഗുകൾ ഇല്ല'
    },
    en: {
      adminDashboard: 'Admin Dashboard',
      overview: 'Overview',
      farmers: 'Farmers',
      advisories: 'Advisories',
      rules: 'Rules',
      analytics: 'Analytics',
      system: 'System',
      totalFarmers: 'Total Farmers',
      activeFarmers: 'Active Farmers',
      totalAdvisories: 'Total Advisories',
      pendingAdvisories: 'Pending Advisories',
      systemStatus: 'System Status',
      online: 'Online',
      offline: 'Offline',
      search: 'Search',
      filter: 'Filter',
      all: 'All',
      active: 'Active',
      inactive: 'Inactive',
      create: 'Create',
      edit: 'Edit',
      delete: 'Delete',
      view: 'View',
      refresh: 'Refresh',
      export: 'Export',
      import: 'Import',
      farmerName: 'Farmer Name',
      phone: 'Phone',
      location: 'Location',
      lastActive: 'Last Active',
      status: 'Status',
      priority: 'Priority',
      type: 'Type',
      created: 'Created',
      actions: 'Actions',
      ruleName: 'Rule Name',
      description: 'Description',
      conditions: 'Conditions',
      isActive: 'Is Active',
      createRule: 'Create Rule',
      editRule: 'Edit Rule',
      deleteRule: 'Delete Rule',
      save: 'Save',
      cancel: 'Cancel',
      loading: 'Loading...',
      error: 'An error occurred',
      success: 'Success',
      warning: 'Warning',
      info: 'Info',
      critical: 'Critical',
      high: 'High',
      medium: 'Medium',
      low: 'Low',
      alert: 'Alert',
      reminder: 'Reminder',
      nudge: 'Nudge',
      weather: 'Weather',
      pestAlert: 'Pest Alert',
      cropCalendar: 'Crop Calendar',
      market: 'Market',
      expert: 'Expert',
      aiAnalysis: 'AI Analysis',
      systemMetrics: 'System Metrics',
      performance: 'Performance',
      errors: 'Errors',
      logs: 'Logs',
      uptime: 'Uptime',
      responseTime: 'Response Time',
      memoryUsage: 'Memory Usage',
      cpuUsage: 'CPU Usage',
      diskUsage: 'Disk Usage',
      networkStatus: 'Network Status',
      databaseStatus: 'Database Status',
      apiStatus: 'API Status',
      connected: 'Connected',
      disconnected: 'Disconnected',
      healthy: 'Healthy',
      unhealthy: 'Unhealthy',
      maintenance: 'Maintenance',
      noData: 'No Data',
      noFarmers: 'No Farmers',
      noAdvisories: 'No Advisories',
      noRules: 'No Rules',
      noLogs: 'No Logs'
    }
  };

  const t_admin = translations[language];

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setIsLoading(true);
    try {
      // Mock data loading
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // const getPriorityColor = (priority: string) => {
  //   switch (priority) {
  //     case 'critical':
  //       return 'bg-red-100 text-red-800 border-red-200';
  //     case 'high':
  //       return 'bg-orange-100 text-orange-800 border-orange-200';
  //     case 'medium':
  //       return 'bg-yellow-100 text-yellow-800 border-yellow-200';
  //     case 'low':
  //       return 'bg-green-100 text-green-800 border-green-200';
  //     default:
  //       return 'bg-gray-100 text-gray-800 border-gray-200';
  //   }
  // };

  // const getTypeIcon = (type: string) => {
  //   switch (type) {
  //     case 'warning':
  //       return <AlertTriangle className="w-4 h-4" />;
  //     case 'alert':
  //       return <Bell className="w-4 h-4" />;
  //     case 'reminder':
  //       return <Clock className="w-4 h-4" />;
  //     case 'nudge':
  //       return <Activity className="w-4 h-4" />;
  //     default:
  //       return <Bell className="w-4 h-4" />;
  //   }
  // };

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <CardContent>
            <Shield className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-800 mb-2">Access Denied</h2>
            <p className="text-gray-600">You don't have admin privileges to access this dashboard.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">{t_admin.adminDashboard}</h1>
            <p className="text-gray-600">Manage farmers, advisories, and system settings</p>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button
              onClick={loadAdminData}
              disabled={isLoading}
              variant="outline"
              size="sm"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              {t_admin.refresh}
            </Button>
            
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              {t_admin.export}
            </Button>
          </div>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview" className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4" />
              <span>{t_admin.overview}</span>
            </TabsTrigger>
            <TabsTrigger value="farmers" className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>{t_admin.farmers}</span>
            </TabsTrigger>
            <TabsTrigger value="advisories" className="flex items-center space-x-2">
              <Bell className="w-4 h-4" />
              <span>{t_admin.advisories}</span>
            </TabsTrigger>
            <TabsTrigger value="rules" className="flex items-center space-x-2">
              <Settings className="w-4 h-4" />
              <span>{t_admin.rules}</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center space-x-2">
              <TrendingUp className="w-4 h-4" />
              <span>{t_admin.analytics}</span>
            </TabsTrigger>
            <TabsTrigger value="system" className="flex items-center space-x-2">
              <Server className="w-4 h-4" />
              <span>{t_admin.system}</span>
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* System Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-600">{t_admin.totalFarmers}</p>
                      <p className="text-2xl font-bold text-blue-800">1,247</p>
                    </div>
                    <Users className="w-8 h-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600">{t_admin.activeFarmers}</p>
                      <p className="text-2xl font-bold text-green-800">892</p>
                    </div>
                    <Activity className="w-8 h-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-yellow-600">{t_admin.totalAdvisories}</p>
                      <p className="text-2xl font-bold text-yellow-800">3,456</p>
                    </div>
                    <Bell className="w-8 h-8 text-yellow-600" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-red-600">{t_admin.pendingAdvisories}</p>
                      <p className="text-2xl font-bold text-red-800">23</p>
                    </div>
                    <Clock className="w-8 h-8 text-red-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* System Status */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Server className="w-5 h-5 text-blue-600" />
                    <span>{t_admin.systemStatus}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">API Status</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-green-600">{t_admin.healthy}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Database</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-green-600">{t_admin.connected}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">SMS Gateway</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-green-600">{t_admin.connected}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">IVR System</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span className="text-sm text-yellow-600">{t_admin.maintenance}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    <span>{t_admin.performance}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{t_admin.uptime}</span>
                    <span className="text-sm font-bold text-green-600">99.9%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{t_admin.responseTime}</span>
                    <span className="text-sm font-bold text-blue-600">245ms</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{t_admin.memoryUsage}</span>
                    <span className="text-sm font-bold text-yellow-600">67%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{t_admin.cpuUsage}</span>
                    <span className="text-sm font-bold text-orange-600">34%</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Farmers Tab */}
          <TabsContent value="farmers" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{t_admin.farmers}</span>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Input
                        placeholder={t_admin.search}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-64"
                      />
                      <Button variant="outline" size="sm">
                        <Search className="w-4 h-4" />
                      </Button>
                    </div>
                    <Select value={selectedFilter} onValueChange={setSelectedFilter}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t_admin.all}</SelectItem>
                        <SelectItem value="active">{t_admin.active}</SelectItem>
                        <SelectItem value="inactive">{t_admin.inactive}</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button className="bg-green-500 hover:bg-green-600">
                      <Plus className="w-4 h-4 mr-2" />
                      {t_admin.create}
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">{t_admin.noFarmers}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Advisories Tab */}
          <TabsContent value="advisories" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{t_admin.advisories}</span>
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Input
                        placeholder={t_admin.search}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-64"
                      />
                      <Button variant="outline" size="sm">
                        <Search className="w-4 h-4" />
                      </Button>
                    </div>
                    <Select value={selectedFilter} onValueChange={setSelectedFilter}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">{t_admin.all}</SelectItem>
                        <SelectItem value="critical">{t_admin.critical}</SelectItem>
                        <SelectItem value="high">{t_admin.high}</SelectItem>
                        <SelectItem value="medium">{t_admin.medium}</SelectItem>
                        <SelectItem value="low">{t_admin.low}</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button className="bg-green-500 hover:bg-green-600">
                      <Plus className="w-4 h-4 mr-2" />
                      {t_admin.create}
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">{t_admin.noAdvisories}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Rules Tab */}
          <TabsContent value="rules" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{t_admin.rules}</span>
                  <Button className="bg-green-500 hover:bg-green-600">
                    <Plus className="w-4 h-4 mr-2" />
                    {t_admin.createRule}
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">{t_admin.noRules}</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>{t_admin.systemMetrics}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">{t_admin.noData}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{t_admin.performance}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <TrendingUp className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">{t_admin.noData}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* System Tab */}
          <TabsContent value="system" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>{t_admin.logs}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Database className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">{t_admin.noLogs}</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>{t_admin.errors}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">{t_admin.noData}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;
