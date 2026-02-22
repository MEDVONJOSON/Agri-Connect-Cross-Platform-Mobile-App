import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Image,
  Dimensions,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { Card } from '../../components/ui/Card';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../../constants/Colors';
import {
  Plus,
  ShoppingBag,
  FileText, // Replaces List
  ChevronRight,
  TrendingUp,
  Search,
  ShoppingCart,
  MessageCircle,
  Zap
} from '../../components/icons';
import { useCartStore } from '../../hooks/useCartStore';
import { apiClient } from '../../lib/api';
import { AnimatedButton } from '../../components/ui/AnimatedButton';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const { user } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const { items } = useCartStore();
  const router = useRouter();
  const [refreshing, setRefreshing] = useState(false);

  const isBuyer = user?.role === 'buyer';

  const [stats, setStats] = useState({ totalSales: 0, completed: 0, listings: 0 });
  const [statsLoading, setStatsLoading] = useState(true);

  const fetchStats = async () => {
    if (!user?.phone) return;
    try {
      const orders = await apiClient.getOrders(
        isBuyer ? { buyer_id: user.phone } : { seller_id: user.phone }
      );
      const completedOrders = orders.filter((o: any) => o.status === 'COMPLETED');
      const totalAmount = completedOrders.reduce((sum: number, o: any) => sum + (o.total_amount || 0), 0);
      const products = await apiClient.getProducts();
      const myListings = products.filter((p: any) => p.seller_id === user.phone);
      setStats({
        totalSales: totalAmount,
        completed: completedOrders.length,
        listings: myListings.length,
      });
    } catch (e) {
      // keep defaults
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [user?.phone]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchStats();
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Simple Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>{t('welcome')},</Text>
              <Text style={styles.name}>{user?.name?.split(' ')[0] || 'User'}</Text>
            </View>
            <View style={styles.headerRight}>
              {isBuyer && (
                <TouchableOpacity
                  onPress={() => router.push('/marketplace/cart')}
                  style={styles.cartBtn}
                >
                  <ShoppingCart size={24} color="#0F172A" strokeWidth={2} />
                  {items.length > 0 && (
                    <View style={styles.cartBadge}>
                      <Text style={styles.cartBadgeText}>{items.length}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={() => router.push('/(tabs)/profile')}
                style={styles.profileBtn}
              >
                {user?.profileImage ? (
                  <Image source={{ uri: user.profileImage }} style={styles.avatarImage} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarText}>{user?.name?.[0] || 'U'}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.roleTag}>
            <View style={[styles.roleBadge, isBuyer ? styles.buyerBadge : styles.farmerBadge]}>
              <Text style={[styles.roleText, isBuyer ? styles.buyerText : styles.farmerText]}>
                {isBuyer ? 'PROCUREMENT CENTER' : 'FARMER ACCOUNT'}
              </Text>
            </View>
            <TouchableOpacity onPress={() => setLanguage(language === 'en' ? 'krio' : 'en')}>
              <Text style={styles.langText}>{language === 'en' ? 'KRI' : 'EN'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* HERO ACTION - THE ONE MAIN THING */}
        <View style={styles.heroSection}>
          <Text style={styles.heroLabel}>
            {isBuyer ? 'WHAT DO YOU NEED?' : 'READY TO SELL?'}
          </Text>

          <AnimatedButton
            style={styles.heroBtn}
            haptic="medium"
            onPress={() => router.push(isBuyer ? '/(tabs)/marketplace' : '/(tabs)/marketplace?mode=sell')}
          >
            <LinearGradient
              colors={isBuyer ? ['#2563EB', '#1D4ED8'] : ['#16A34A', '#15803d']}
              style={styles.heroGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.heroIconCircle}>
                {isBuyer ? <Search size={32} color={isBuyer ? '#2563EB' : '#16A34A'} /> : <Plus size={32} color={isBuyer ? '#2563EB' : '#16A34A'} />}
              </View>
              <View style={styles.heroTextContainer}>
                <Text style={styles.heroBtnTitle}>
                  {isBuyer ? 'Find Produce' : 'Sell Produce'}
                </Text>
                <Text style={styles.heroBtnSubtitle}>
                  {isBuyer ? 'Browse verified listings' : 'List your crops for buyers'}
                </Text>
              </View>
              <ChevronRight size={28} color="#fff" />
            </LinearGradient>
          </AnimatedButton>
        </View>

        {/* SECONDARY ACTION - ORDERS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Business</Text>

          <TouchableOpacity
            style={styles.secondaryCard}
            onPress={() => router.push('/(tabs)/orders')}
          >
            <View style={[styles.iconBox, { backgroundColor: '#F3F4F6' }]}>
              <FileText size={24} color="#374151" />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>{isBuyer ? 'My Purchases' : 'My Sales'}</Text>
              <Text style={styles.cardSubtitle}>
                {isBuyer ? 'Track requests & deliveries' : 'View buyer requests'}
              </Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>2 New</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryCard}
            onPress={() => router.push(isBuyer ? '/(tabs)/orders' : '/(tabs)/marketplace?filter=mine')}
          >
            <View style={[styles.iconBox, { backgroundColor: '#F3F4F6' }]}>
              <ShoppingBag size={24} color="#374151" />
            </View>
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle}>
                {isBuyer ? 'My Requests' : 'Active Listings'}
              </Text>
              <Text style={styles.cardSubtitle}>
                {isBuyer ? 'Manage your open bids' : 'Manage your produce'}
              </Text>
            </View>
            <ChevronRight size={20} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* QUICK STATS - SIMPLE */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>
              {statsLoading ? '...' : stats.totalSales > 0 ? `Le ${(stats.totalSales / 1000).toFixed(0)}K` : 'Le 0'}
            </Text>
            <Text style={styles.statLabel}>{isBuyer ? 'Total Spent' : 'Revenue'}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{statsLoading ? '...' : stats.completed}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{statsLoading ? '...' : stats.listings}</Text>
            <Text style={styles.statLabel}>{isBuyer ? 'Orders' : 'Listings'}</Text>
          </View>
        </View>

        {/* Helper Note */}
        <View style={styles.helperBox}>
          <Text style={styles.helperText}>
            Need help? Call Agent: <Text style={{ fontWeight: 'bold' }}>+232 77 000 000</Text>
          </Text>
        </View>

      </ScrollView>

      {/* FLOATING AI CHAT */}
      <TouchableOpacity
        style={styles.floatingChat}
        onPress={() => router.push('/(tabs)/agri-ai')}
      >
        <LinearGradient
          colors={['#10B981', '#059669']}
          style={styles.floatingChatGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Zap size={24} color="#fff" />
          <Text style={styles.floatingChatText}>AgriAI</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#fff',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greeting: {
    fontSize: 16,
    color: '#64748B',
    fontWeight: '500',
  },
  name: {
    fontSize: 28,
    fontWeight: '900',
    color: '#0F172A',
  },
  profileBtn: {
    padding: 2,
    borderWidth: 2,
    borderColor: '#F1F5F9',
    borderRadius: 25,
  },
  avatarImage: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F1F5F9',
  },
  avatarPlaceholder: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#64748B',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cartBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  cartBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  cartBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  roleTag: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  buyerBadge: { backgroundColor: '#EFF6FF' },
  farmerBadge: { backgroundColor: '#F0FDF4' },
  roleText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  buyerText: { color: '#2563EB' },
  farmerText: { color: '#16A34A' },
  langText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#94A3B8',
  },

  /* Hero Section */
  heroSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  heroLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#94A3B8',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroBtn: {
    width: '100%',
    borderRadius: 24,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  heroGradient: {
    padding: 24,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  heroIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroTextContainer: {
    flex: 1,
  },
  heroBtnTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 4,
  },
  heroBtnSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },

  /* Secondary Section */
  section: {
    paddingHorizontal: 20,
    marginBottom: 30,
    gap: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  secondaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 16,
    // Add subtle shadow
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  badge: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },

  /* Quick Stats */
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
    marginBottom: 40,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  helperBox: {
    alignItems: 'center',
    paddingBottom: 20
  },
  helperText: {
    color: '#94A3B8',
    fontSize: 12
  },
  floatingChat: {
    position: 'absolute',
    bottom: 100,
    right: 20,
    elevation: 10,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  floatingChatGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 30,
    gap: 10,
  },
  floatingChatText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 16,
  }
});
