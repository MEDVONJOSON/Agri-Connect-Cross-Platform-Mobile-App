import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  FadeInDown,
  FadeInUp
} from 'react-native-reanimated';
import { AnimatedButton } from '../../components/ui/AnimatedButton';

import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../../constants/Colors';

const { width } = Dimensions.get('window');
import {
  ChatIcon,
  WeatherIcon,
  CropIcon,
  DiseaseIcon,
  MarketplaceIcon,
  DashboardIcon,
  ChevronRight,
  Plus,
  CommunityIcon,
  TrendingUp,
  MapPin,
  Clock,
  ShoppingBag,
  Mic,
  Sprout,
  CloudSun,
  Activity,
  PieChart
} from '../../components/icons';
import { AudioRecorder } from '../../components/ui/AudioRecorder';

export default function DashboardScreen() {
  const { user } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const scrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const headerStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(scrollY.value, [0, 100], [1, 0.9], Extrapolation.CLAMP),
      transform: [
        { translateY: interpolate(scrollY.value, [0, 100], [0, -5], Extrapolation.CLAMP) }
      ]
    };
  });

  const weatherData = {
    temp: '29°C',
    humidity: '68%',
    wind: '14 km/h',
    condition: 'Partly Sunny',
    location: 'Freetown, SL'
  };

  const quickStats = [
    { label: 'Active Fields', value: '3', color: '#1EB53A', icon: CropIcon },
    { label: 'Investments', value: 'Le 2.5M', color: '#6366f1', icon: TrendingUp },
    { label: 'Soil Health', value: '88%', color: '#059669', icon: DashboardIcon },
    { label: 'Market Orders', value: '12', color: '#0284C7', icon: MarketplaceIcon },
  ];

  const quickTools = [
    { title: 'AI Recommendation', subtitle: 'PREMIUM AI TOOL', route: '/crop-recommendation', color: Colors.accentGreen, icon: Sprout },
    { title: 'Agri Invest', subtitle: 'Fund Local Farms', route: '/(tabs)/invest', color: Colors.accentBlue, icon: TrendingUp },
    { title: 'Input Store', subtitle: 'Seeds & Fertilizer', route: '/marketplace/inputs', color: Colors.accentGreen, icon: ShoppingBag },
    { title: 'Marketplace', subtitle: 'Buy/Sell Direct', route: '/(tabs)/marketplace', color: Colors.accentBlue, icon: MarketplaceIcon },
  ];

  const recentActivity = [
    { id: 1, type: 'market', title: 'Rice Prices Up 5%', time: '2h ago', icon: TrendingUp, iconColor: Colors.success },
    { id: 2, type: 'community', title: 'New post in Cocoa Farmers', time: '4h ago', icon: CommunityIcon, iconColor: '#8B5CF6' },
    { id: 3, type: 'weather', title: 'Heavy rain expected tomorrow', time: '1d ago', icon: WeatherIcon, iconColor: Colors.warning },
  ];

  const onRefresh = async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <View style={styles.container}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
      >
        {/* Premium Header */}
        <Animated.View style={[styles.headerContainer, headerStyle]}>
          <LinearGradient
            colors={['#FFFFFF', '#F8FAFC']}
            style={styles.header}
          >
            <View style={styles.headerTop}>
              <View>
                <Text style={styles.greeting}>{t('welcome')}</Text>
                <Text style={styles.name}>
                  Farmer <Text style={{ color: Colors.primary }}>Connect</Text>
                </Text>
              </View>

              <View style={{ flexDirection: 'row', gap: 12 }}>
                <TouchableOpacity
                  style={styles.langToggle}
                  onPress={() => setLanguage(language === 'en' ? 'krio' : 'en')}
                >
                  <Text style={styles.langText}>{language === 'en' ? 'KRI' : 'EN'}</Text>
                </TouchableOpacity>

                <AnimatedButton onPress={() => router.push('/(tabs)/profile')} style={styles.profileBtn} haptic="light">
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{user?.name?.[0] || 'U'}</Text>
                  </View>
                </AnimatedButton>
              </View>
            </View>

            <View style={styles.headerFooter}>
              <View style={styles.locationTag}>
                <MapPin size={12} color={Colors.accentBlue} />
                <Text style={styles.locationText}>Sierra Leone</Text>
              </View>
              <Badge variant="default" style={styles.roleBadge}>
                {user?.role?.toUpperCase() || 'FARMER'}
              </Badge>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Dynamic Weather Widget */}
        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <Card style={styles.infoCard}>
            <TouchableOpacity style={styles.weatherWidget} onPress={() => router.push('/weather')}>
              <View style={styles.weatherMain}>
                <View style={styles.weatherIconBg}>
                  <WeatherIcon size={32} color={Colors.warning} />
                </View>
                <View style={styles.weatherTempContainer}>
                  <Text style={styles.tempText}>{weatherData.temp}</Text>
                  <Text style={styles.conditionText}>{weatherData.condition}</Text>
                </View>
              </View>
              <View style={styles.weatherStats}>
                <View style={styles.wStat}>
                  <Text style={styles.wStatLabel}>Humidity</Text>
                  <Text style={styles.wStatValue}>{weatherData.humidity}</Text>
                </View>
                <View style={styles.wStatDivider} />
                <View style={styles.wStat}>
                  <Text style={styles.wStatLabel}>Wind</Text>
                  <Text style={styles.wStatValue}>{weatherData.wind}</Text>
                </View>
              </View>
            </TouchableOpacity>
          </Card>
        </Animated.View>

        {/* Stats Grid */}
        <Animated.View style={styles.sectionContainer} entering={FadeInDown.delay(200).springify()}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Overview</Text>
            <TouchableOpacity><Text style={styles.seeAllText}>Details</Text></TouchableOpacity>
          </View>
          <View style={styles.statsGrid}>
            {quickStats.map((stat, index) => (
              <Card key={index} style={styles.statCard}>
                <View style={[styles.statIconContainer, { backgroundColor: stat.color + '15' }]}>
                  <stat.icon size={18} color={stat.color} />
                </View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </Card>
            ))}
          </View>
        </Animated.View>

        {/* Field Monitoring & Trust Engine (V4.0) */}
        <Animated.View style={styles.sectionContainer} entering={FadeInDown.delay(300).springify()}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Field Monitoring</Text>
            <View style={styles.trustBadge}>
              <Mic size={12} color="#fff" />
              <Text style={styles.trustBadgeText}>Voice Trust Verified</Text>
            </View>
          </View>

          {/* Active Field Card with Action */}
          <Card style={styles.fieldMonitoringCard}>
            <View style={styles.fieldHeader}>
              <View>
                <Text style={styles.fieldName}>Season 2 Ginger Field</Text>
                <Text style={styles.fieldLocation}>Kenema District • Milestone 3/5</Text>
              </View>
              <View style={styles.percentContainer}>
                <Text style={styles.percentValue}>65%</Text>
                <Text style={styles.percentLabel}>Growth</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <AudioRecorder
              label="Record Field Milestone Update"
              onRecordingComplete={(uri) => {
                console.log('Update recorded:', uri);
                // In production, this trigger offline-sync with metadata
              }}
            />

            <View style={styles.trustNote}>
              <DashboardIcon size={14} color="#6B7280" />
              <Text style={styles.trustNoteText}>
                Your voice update will be verified by AI and Satellite data to unlock next payout.
              </Text>
            </View>
          </Card>
        </Animated.View>

        {/* Main AI Banner */}
        <TouchableOpacity
          style={styles.aiHero}
          onPress={() => router.push('/(tabs)/agri-ai')}
        >
          <LinearGradient
            colors={['#E0F2FE', '#F0FDFA']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.aiHeroGradient}
          >
            <View style={styles.aiHeroContent}>
              <View style={styles.aiHeroText}>
                <Text style={styles.aiHeroTitle}>Talk to <Text style={{ color: Colors.primary }}>Agri AI</Text></Text>
                <Text style={styles.aiHeroSubtitle}>
                  Get expert guidance on <Text style={{ color: Colors.primary, fontWeight: '700' }}>soil</Text>, <Text style={{ color: Colors.secondary, fontWeight: '700' }}>pests</Text>, and <Text style={{ color: Colors.primary, fontWeight: '700' }}>yield optimization</Text> instantly.
                </Text>
                <View style={[styles.aiBadge, { backgroundColor: 'rgba(34, 197, 94, 0.1)' }]}>
                  <Text style={[styles.aiBadgeText, { color: Colors.primary }]}>AI Assistant Online</Text>
                </View>
              </View>
              <ChatIcon size={64} color="rgba(255,255,255,0.2)" style={styles.aiIconWatermark} {...({} as any)} />
            </View>
            <View style={styles.aiHeroFooter}>
              <Text style={styles.aiActionText}>Start Chatting</Text>
              <ChevronRight size={16} color="#fff" {...({} as any)} />
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Premium AI Tools section */}
        <Animated.View style={styles.sectionContainer} entering={FadeInDown.delay(400).springify()}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.premiumLabel}>PREMIUM SUITE</Text>
              <Text style={styles.sectionTitle}>Advanced AI Tools</Text>
            </View>
            <View style={styles.proBadgeLabel}>
              <Text style={styles.proBadgeText}>PRO ONLY</Text>
            </View>
          </View>

          <View style={styles.premiumGrid}>
            <TouchableOpacity
              style={styles.premiumCard}
              onPress={() => router.push('/disease-detection')}
            >
              <View style={[styles.premiumIconContainer, { backgroundColor: '#F0FDF4' }]}>
                <Sprout size={24} color="#22C55E" />
              </View>
              <View style={styles.premiumCardContent}>
                <Text style={styles.premiumCardTitle}>
                  <Text style={{ color: '#22C55E' }}>AI</Text> <Text style={{ color: '#3B82F6' }}>Disease Detection</Text>
                </Text>
                <Text style={styles.premiumCardDesc}>
                  Combat <Text style={{ color: '#22C55E', fontWeight: 'bold' }}>pathogens</Text> and protect <Text style={{ color: '#22C55E', fontStyle: 'italic' }}>yield</Text>.
                </Text>
              </View>
              <ChevronRight size={18} color="#CBD5E1" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.premiumCard}
              onPress={() => router.push('/weather')}
            >
              <View style={[styles.premiumIconContainer, { backgroundColor: '#EFF6FF' }]}>
                <CloudSun size={24} color="#3B82F6" />
              </View>
              <View style={styles.premiumCardContent}>
                <Text style={styles.premiumCardTitle}>
                  <Text style={{ color: '#22C55E' }}>Weather</Text> <Text style={{ color: '#3B82F6' }}>Forecast</Text>
                </Text>
                <Text style={styles.premiumCardDesc}>
                  Analyze <Text style={{ color: '#3B82F6', fontWeight: 'bold' }}>climatic patterns</Text> to optimize <Text style={{ color: '#22C55E', fontStyle: 'italic' }}>yield</Text>.
                </Text>
              </View>
              <ChevronRight size={18} color="#CBD5E1" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.premiumCard}
              onPress={() => router.push('/crop-recommendation')}
            >
              <View style={[styles.premiumIconContainer, { backgroundColor: '#FEF3C7' }]}>
                <Sprout size={24} color="#F59E0B" />
              </View>
              <View style={styles.premiumCardContent}>
                <Text style={styles.premiumCardTitle}>
                  <Text style={{ color: '#22C55E' }}>Crop</Text> <Text style={{ color: '#3B82F6' }}>Recommendation</Text>
                </Text>
                <Text style={styles.premiumCardDesc}>
                  Get <Text style={{ color: '#F59E0B', fontWeight: 'bold' }}>AI-powered</Text> crop suggestions for your <Text style={{ color: '#22C55E', fontStyle: 'italic' }}>soil</Text>.
                </Text>
              </View>
              <ChevronRight size={18} color="#CBD5E1" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.premiumCard}
              onPress={() => Alert.alert('Soil Analysis', 'Upload soil sample photo for instant NPK analysis')}
            >
              <View style={[styles.premiumIconContainer, { backgroundColor: '#FEF2F2' }]}>
                <Activity size={24} color="#EF4444" />
              </View>
              <View style={styles.premiumCardContent}>
                <Text style={styles.premiumCardTitle}>
                  <Text style={{ color: '#22C55E' }}>Soil</Text> <Text style={{ color: '#3B82F6' }}>Analysis</Text>
                </Text>
                <Text style={styles.premiumCardDesc}>
                  Measure <Text style={{ color: '#EF4444', fontWeight: 'bold' }}>NPK levels</Text> and get <Text style={{ color: '#22C55E', fontStyle: 'italic' }}>fertilizer</Text> advice.
                </Text>
              </View>
              <ChevronRight size={18} color="#CBD5E1" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.premiumCard}
              onPress={() => Alert.alert('Yield Prediction', 'AI predicts harvest based on satellite + field data')}
            >
              <View style={[styles.premiumIconContainer, { backgroundColor: '#F0FDFA' }]}>
                <TrendingUp size={24} color="#14B8A6" />
              </View>
              <View style={styles.premiumCardContent}>
                <Text style={styles.premiumCardTitle}>
                  <Text style={{ color: '#22C55E' }}>Yield</Text> <Text style={{ color: '#3B82F6' }}>Prediction</Text>
                </Text>
                <Text style={styles.premiumCardDesc}>
                  Forecast <Text style={{ color: '#14B8A6', fontWeight: 'bold' }}>harvest volume</Text> using <Text style={{ color: '#3B82F6', fontStyle: 'italic' }}>satellite</Text> data.
                </Text>
              </View>
              <ChevronRight size={18} color="#CBD5E1" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.premiumCard}
              onPress={() => router.push('/(tabs)/marketplace')}
            >
              <View style={[styles.premiumIconContainer, { backgroundColor: '#FDF4FF' }]}>
                <PieChart size={24} color="#A855F7" />
              </View>
              <View style={styles.premiumCardContent}>
                <Text style={styles.premiumCardTitle}>
                  <Text style={{ color: '#22C55E' }}>Market</Text> <Text style={{ color: '#3B82F6' }}>Intelligence</Text>
                </Text>
                <Text style={styles.premiumCardDesc}>
                  Track <Text style={{ color: '#A855F7', fontWeight: 'bold' }}>price trends</Text> and find best <Text style={{ color: '#22C55E', fontStyle: 'italic' }}>buyers</Text>.
                </Text>
              </View>
              <ChevronRight size={18} color="#CBD5E1" />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Powerful Tools */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Powerful Tools</Text>
          <View style={styles.toolsGrid}>
            {quickTools.map((tool, index) => (
              <TouchableOpacity
                key={index}
                style={styles.toolItem}
                onPress={() => router.push(tool.route as any)}
              >
                <Card style={styles.toolCard}>
                  <View style={[styles.toolIconContainer, { backgroundColor: tool.color + '15' }]}>
                    <tool.icon size={24} color={tool.color} {...({} as any)} />
                  </View>
                  <Text style={styles.toolTitle}>{tool.title}</Text>
                  <Text style={styles.toolSubtitle}>{tool.subtitle}</Text>
                </Card>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
          </View>
          <Card style={styles.activityCard}>
            {recentActivity.map((activity, index) => (
              <View key={activity.id} style={[styles.activityItem, index === recentActivity.length - 1 && { borderBottomWidth: 0 }]}>
                <View style={[styles.activityIcon, { backgroundColor: activity.iconColor + '15' }]}>
                  <activity.icon size={16} color={activity.iconColor} {...({} as any)} />
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityTitle}>{activity.title}</Text>
                  <View style={styles.activityMeta}>
                    <Clock size={12} color="#9CA3AF" />
                    <Text style={styles.activityTime}>{activity.time}</Text>
                  </View>
                </View>
                <ChevronRight size={14} color="#D1D5DB" {...({} as any)} />
              </View>
            ))}
          </Card>
        </View>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    padding: 24,
    paddingTop: 60,
    paddingBottom: 40,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    elevation: 10,
    shadowColor: Colors.accentBlue,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  greeting: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  name: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  profileBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    padding: 2,
  },
  langToggle: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    height: 50,
  },
  langText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  avatar: {
    flex: 1,
    borderRadius: 25,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  headerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  locationTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  locationText: {
    color: Colors.accentBlue,
    fontSize: 12,
    fontWeight: '600',
  },
  roleBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 0,
  },
  infoCard: {
    margin: 16,
    marginTop: -24,
    borderRadius: 24,
    padding: 0,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  weatherWidget: {
    padding: 20,
  },
  weatherMain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  weatherIconBg: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#FFFBEB',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  weatherTempContainer: {
    flex: 1,
  },
  tempText: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#111827',
  },
  conditionText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  weatherStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 16,
  },
  wStat: {
    flex: 1,
    alignItems: 'center',
  },
  wStatLabel: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 2,
  },
  wStatValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#374151',
  },
  wStatDivider: {
    width: 1,
    height: '100%',
    backgroundColor: '#F3F4F6',
  },
  sectionContainer: {
    marginTop: 24,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  seeAllText: {
    fontSize: 14,
    color: Colors.primary,
    fontWeight: 'bold',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 0,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  statIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  statLabel: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 2,
    textAlign: 'center',
  },
  aiHero: {
    margin: 16,
    marginTop: 28,
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 4,
  },
  aiHeroGradient: {
    padding: 24,
  },
  aiHeroContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  aiHeroText: {
    flex: 1,
  },
  aiHeroTitle: {
    color: Colors.text,
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  aiHeroSubtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  aiBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  aiBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  aiIconWatermark: {
    position: 'absolute',
    right: -10,
    top: -10,
  },
  aiHeroFooter: {
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  aiActionText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  premiumLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.accentBlue,
    letterSpacing: 1,
    marginBottom: 4,
  },
  proBadgeLabel: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  proBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  premiumGrid: {
    gap: 12,
  },
  premiumCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  premiumIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  premiumCardContent: {
    flex: 1,
  },
  premiumCardTitle: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  premiumCardDesc: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  toolsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 8,
  },
  toolItem: {
    width: '48.2%',
  },
  toolCard: {
    padding: 16,
    borderRadius: 20,
    elevation: 0,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    gap: 8,
  },
  toolIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  toolTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
  },
  toolSubtitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  activityCard: {
    padding: 0,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F3F4F6',
    elevation: 0,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  activityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  activityTime: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  trustBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#0EA5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  trustBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  fieldMonitoringCard: {
    padding: 24,
    borderRadius: 28,
    backgroundColor: '#fff',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  fieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  fieldName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  fieldLocation: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  percentContainer: {
    alignItems: 'flex-end',
  },
  percentValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  percentLabel: {
    fontSize: 10,
    color: '#6B7280',
    textTransform: 'uppercase',
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    width: '100%',
    marginBottom: 16,
  },
  trustNote: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  trustNoteText: {
    flex: 1,
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 18,
  },
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
});
