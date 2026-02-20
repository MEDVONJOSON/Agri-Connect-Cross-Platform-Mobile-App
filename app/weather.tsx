import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
} from 'react-native';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { Card } from '../components/ui/Card';
import Colors from '../constants/Colors';
import { LinearGradient } from 'expo-linear-gradient';
import {
  CloudSun,
  Wind,
  Droplets,
  Thermometer,
  Calendar,
  Sprout,
  ChevronRight,
  AlertCircle,
  Info,
  ChevronLeft
} from '../components/icons';
import { useWeatherStore } from '../hooks/useWeatherStore';
import { Select } from '../components/ui/Select';

const iconMap: Record<string, any> = {
  CloudSun: CloudSun,
  Droplets: Droplets,
};

export default function WeatherScreen() {
  const router = useRouter();
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [loading, setLoading] = useState(true);
  const { weatherData, setWeatherData } = useWeatherStore();

  const [forecastYear, setForecastYear] = useState('');
  const [region, setRegion] = useState('');
  const [season, setSeason] = useState('');
  const [planning, setPlanning] = useState('');

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Location permission is needed for accurate weather data.');
        setLoading(false);
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({});
      setLocation(currentLocation);
      setWeatherData(weatherData);
      setLoading(false);
    } catch (error) {
      console.error('Error getting location:', error);
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header from Screenshot */}
        <View style={styles.weatherHeader}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ChevronLeft size={24} color={Colors.text} />
          </TouchableOpacity>

          <View style={styles.headerTop}>
            <View style={styles.headerIconContainer}>
              <CloudSun size={32} color="#22C55E" />
            </View>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>
                <Text style={{ color: '#22C55E' }}>Weather</Text> <Text style={{ color: '#3B82F6' }}>Forecast</Text>
              </Text>
            </View>
          </View>

          <Text style={styles.subtitle}>
            Analyze <Text style={styles.subtitleHighlight}>climatic patterns</Text> to optimize your <Text style={styles.subtitleHighlight}>agricultural yield</Text> in Sierra Leone.
          </Text>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>Syncing global weather data...</Text>
          </View>
        ) : (
          <View style={styles.content}>
            {/* Selectors from Screenshot */}
            <View style={styles.selectorsGrid}>
              <View style={styles.selectorItem}>
                <Text style={styles.selectorLabel}>FORECAST YEAR</Text>
                <Select
                  placeholder="Select Year"
                  value={forecastYear}
                  onValueChange={setForecastYear}
                  options={['2025', '2026'].map(y => ({ label: y, value: y }))}
                />
              </View>
              <View style={styles.selectorItem}>
                <Text style={styles.selectorLabel}>LOCATION/REGION</Text>
                <Select
                  placeholder="Select Location"
                  value={region}
                  onValueChange={setRegion}
                  options={['Western Area', 'Bo District', 'Kenema', 'Makeni'].map(r => ({ label: r, value: r }))}
                />
              </View>
            </View>

            <View style={styles.selectorsGrid}>
              <View style={styles.selectorItem}>
                <Text style={styles.selectorLabel}>PRIMARY SEASON OF INTEREST</Text>
                <Select
                  placeholder="Select Season"
                  value={season}
                  onValueChange={setSeason}
                  options={['Dry Season', 'Rainy Season'].map(s => ({ label: s, value: s }))}
                />
              </View>
              <View style={styles.selectorItem}>
                <Text style={styles.selectorLabel}>CROP CYCLE PLANNING</Text>
                <Select
                  placeholder="Select Planning"
                  value={planning}
                  onValueChange={setPlanning}
                  options={['Rice Cycle', 'Cassava Cycle', 'Cocoa Prep'].map(p => ({ label: p, value: p }))}
                />
              </View>
            </View>

            <View style={styles.noticeBox}>
              <View style={styles.noticeBorder} />
              <View style={styles.noticeContent}>
                <View style={styles.noticeHeader}>
                  <Info size={20} color="#3B82F6" />
                  <Text style={styles.noticeTitle}>NOTICE FOR FARMERS</Text>
                </View>
                <Text style={styles.noticeText}>
                  Long-term agricultural predictions are generated via the <Text style={styles.noticeHighlight}>Agri-Connect AI engine</Text> using historical Sierra Leonean meteorological data. For immediate daily alerts, please sync with your mobile extension officer.
                </Text>
              </View>
            </View>

            {/* Weather Prediction Details */}
            <Card style={styles.currentCard}>
              <View style={styles.currentHeader}>
                <View>
                  <Text style={styles.locationLabel}>Predictive Insight</Text>
                  <Text style={styles.locationValue}>Kenema District Prediction</Text>
                </View>
                <CloudSun size={40} color="#22C55E" />
              </View>

              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <Droplets size={16} color="#3B82F6" />
                  <Text style={styles.statValue}>Moderate</Text>
                  <Text style={styles.statLabel}>Precipitation</Text>
                </View>
                <View style={styles.statItem}>
                  <Wind size={16} color="#3B82F6" />
                  <Text style={styles.statValue}>High</Text>
                  <Text style={styles.statLabel}>Reliability</Text>
                </View>
                <View style={styles.statItem}>
                  <Thermometer size={16} color="#3B82F6" />
                  <Text style={styles.statValue}>28-32°C</Text>
                  <Text style={styles.statLabel}>Avg Range</Text>
                </View>
              </View>
            </Card>

            <View style={styles.forecastHeader}>
              <Calendar size={18} color={Colors.text} />
              <Text style={styles.sectionTitle}>7-Day Forecast</Text>
            </View>

            <View style={styles.forecastList}>
              {weatherData.forecast?.map((day, index) => {
                const Icon = iconMap[day.iconName] || CloudSun;
                return (
                  <TouchableOpacity key={index} style={styles.forecastItem}>
                    <Text style={styles.forecastDay}>{day.day}</Text>
                    <View style={styles.forecastIconWrapper}>
                      <Icon size={22} color={index === 2 ? '#3b82f6' : '#f59e0b'} />
                      <Text style={styles.forecastConditionText}>{day.condition}</Text>
                    </View>
                    <View style={styles.forecastTemps}>
                      <Text style={styles.forecastHigh}>{day.high}</Text>
                      <Text style={styles.forecastLow}>{day.low}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            <LinearGradient colors={['#F0FDF4', '#fff']} style={styles.recommendationCard}>
              <View style={styles.recHeader}>
                <Sprout size={24} color="#15803d" />
                <View>
                  <Text style={styles.recTitle}>Farming Advice</Text>
                  <Text style={styles.recSubtitle}>Daily recommendation</Text>
                </View>
              </View>
              <View style={styles.recContent}>
                <View style={styles.recItem}><View style={styles.recDot} /><Text style={styles.recText}>Favorable for planting most crops today.</Text></View>
                <View style={styles.recItem}><View style={styles.recDot} /><Text style={styles.recText}>Moderate humidity is ideal for soil prep.</Text></View>
              </View>
              <TouchableOpacity style={styles.recButton}>
                <Text style={styles.recButtonText}>View Detailed Planner</Text>
                <ChevronRight size={16} color="#fff" />
              </TouchableOpacity>
            </LinearGradient>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  weatherHeader: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  backBtn: {
    marginBottom: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
    justifyContent: 'center',
  },
  headerIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#F0FDF4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    // flex: 1,
  },
  title: {
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: -1.5,
  },
  subtitle: {
    fontSize: 20,
    color: '#334155',
    lineHeight: 28,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  subtitleHighlight: {
    color: '#22C55E',
    fontWeight: 'bold',
  },
  content: {
    padding: 20,
    paddingTop: 32,
  },
  selectorsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 24,
  },
  selectorItem: {
    flex: 1,
  },
  selectorLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#64748B',
    marginBottom: 10,
    letterSpacing: 1,
  },
  noticeBox: {
    flexDirection: 'row',
    backgroundColor: '#F0F9FF',
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: 12,
    marginBottom: 32,
  },
  noticeBorder: {
    width: 6,
    backgroundColor: '#3B82F6',
  },
  noticeContent: {
    flex: 1,
    padding: 24,
  },
  noticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  noticeTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: '#0369A1',
    letterSpacing: 1.5,
  },
  noticeText: {
    fontSize: 15,
    color: '#334155',
    lineHeight: 22,
  },
  noticeHighlight: {
    color: '#3B82F6',
    fontWeight: 'bold',
  },
  currentCard: {
    padding: 24,
    borderRadius: 32,
    backgroundColor: '#fff',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 15,
    marginBottom: 32,
  },
  currentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  locationLabel: {
    fontSize: 12,
    color: '#64748B',
    textTransform: 'uppercase',
    fontWeight: '900',
    letterSpacing: 1,
  },
  locationValue: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 20,
    borderRadius: 24,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    marginTop: 10,
  },
  statLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 4,
  },
  forecastHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  forecastList: {
    backgroundColor: '#fff',
    borderRadius: 32,
    padding: 16,
    marginBottom: 32,
    elevation: 2,
  },
  forecastItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  forecastDay: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    width: 70,
  },
  forecastIconWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  forecastConditionText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '500',
  },
  forecastTemps: {
    flexDirection: 'row',
    gap: 16,
  },
  forecastHigh: {
    fontSize: 16,
    fontWeight: '900',
    color: '#0F172A',
  },
  forecastLow: {
    fontSize: 16,
    color: '#94A3B8',
    fontWeight: '500',
  },
  recommendationCard: {
    padding: 24,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  recHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  recTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#064E3B',
  },
  recSubtitle: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '700',
    opacity: 0.8,
  },
  recContent: {
    marginBottom: 24,
  },
  recItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  recDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#22C55E',
  },
  recText: {
    fontSize: 14,
    color: '#065F46',
    lineHeight: 22,
    fontWeight: '600',
  },
  recButton: {
    backgroundColor: '#16A34A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 20,
    gap: 10,
    elevation: 4,
  },
  recButtonText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 16,
  },
  loadingContainer: {
    padding: 100,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#64748B',
    fontWeight: '600',
  },
  pollenBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    padding: 14,
    borderRadius: 16,
    gap: 10,
  },
  pollenText: {
    fontSize: 13,
    color: '#92400E',
    fontWeight: '600',
  },
});
