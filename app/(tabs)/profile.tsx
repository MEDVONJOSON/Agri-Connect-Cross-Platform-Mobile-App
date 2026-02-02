import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import Colors from '../../constants/Colors';
import { LinearGradient } from 'expo-linear-gradient';
import {
  User,
  Settings,
  CreditCard,
  Bell,
  HelpCircle,
  LogOut,
  ChevronRight,
  ShieldCheck,
  MapPin,
  Phone,
  Mail,
  Edit2,
  TrendingUp,
  Navigation,
  Package,
  Wallet,
  ArrowUpRight,
  ArrowDownLeft
} from '../../components/icons';
import { Badge } from '../../components/ui/Badge';
import { AnimatedButton } from '../../components/ui/AnimatedButton';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/(auth)/login' as any);
        },
      },
    ]);
  };

  const walletTransactions = [
    { id: 1, type: 'credit', label: 'Payment Received (Order #921)', amount: '+ Le 450,000', date: 'Today, 10:30 AM' },
    { id: 2, type: 'debit', label: 'Delivery Fee (Order #884)', amount: '- Le 50,000', date: 'Yesterday' },
    { id: 3, type: 'escrow', label: 'Held in Escrow (Ginger inv.)', amount: 'Le 2,000,000', date: 'Feb 12' },
  ];

  const renderWalletCard = () => (
    <Card style={styles.walletCard}>
      <LinearGradient colors={['#1e293b', '#0f172a']} style={styles.walletGradient}>
        <View style={styles.walletHeader}>
          <View style={styles.walletTitleRow}>
            <Wallet size={20} color="#fff" />
            <Text style={styles.walletTitle}>Agri Wallet</Text>
          </View>
          <Badge variant="success">Active</Badge>
        </View>

        <View style={styles.balanceRow}>
          <View>
            <Text style={styles.balanceLabel}>Available Balance</Text>
            <Text style={styles.balanceValue}>Le 4,250,000</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.escrowLabel}>In Escrow</Text>
            <Text style={styles.escrowValue}>Le 2.5M</Text>
          </View>
        </View>

        <View style={styles.walletActions}>
          <AnimatedButton style={styles.wActionBtn} onPress={() => Alert.alert('Top Up', 'Mobile Money Integration would open here.')} haptic="success">
            <View style={[styles.wActionIcon, { backgroundColor: '#22c55e' }]}>
              <ArrowDownLeft size={20} color="#fff" />
            </View>
            <Text style={styles.wActionText}>Top Up</Text>
          </AnimatedButton>
          <AnimatedButton style={styles.wActionBtn} onPress={() => Alert.alert('Withdraw', 'Bank/Mobile Money Withdrawal flow.')} haptic="warning">
            <View style={[styles.wActionIcon, { backgroundColor: '#fff' }]}>
              <ArrowUpRight size={20} color="#0f172a" />
            </View>
            <Text style={styles.wActionText}>Withdraw</Text>
          </AnimatedButton>
        </View>
      </LinearGradient>

      <View style={styles.transactionsList}>
        <Text style={styles.txHeader}>Recent Activity</Text>
        {walletTransactions.map((tx, i) => (
          <View key={tx.id} style={[styles.txItem, i === walletTransactions.length - 1 && { borderBottomWidth: 0 }]}>
            <View style={styles.txLeft}>
              <View style={[styles.txIcon,
              tx.type === 'credit' ? { backgroundColor: '#dcfce7' } :
                tx.type === 'debit' ? { backgroundColor: '#fee2e2' } : { backgroundColor: '#e0f2fe' }
              ]}>
                {tx.type === 'credit' ? <ArrowDownLeft size={16} color="#166534" /> :
                  tx.type === 'debit' ? <ArrowUpRight size={16} color="#991b1b" /> : <ShieldCheck size={16} color="#075985" />}
              </View>
              <View>
                <Text style={styles.txLabel}>{tx.label}</Text>
                <Text style={styles.txDate}>{tx.date}</Text>
              </View>
            </View>
            <Text style={[styles.txAmount,
            tx.type === 'credit' ? { color: '#166534' } :
              tx.type === 'debit' ? { color: '#991b1b' } : { color: '#075985' }
            ]}>{tx.amount}</Text>
          </View>
        ))}
      </View>
    </Card>
  );

  const accountItems = [
    { label: 'Edit Profile', icon: User, route: '/(auth)/login' },
    { label: 'Payment Methods', icon: CreditCard, route: '/(tabs)/marketplace' },
    { label: 'Notifications', icon: Bell, route: '/(tabs)/index' },
  ];

  const supportItems = [
    { label: 'Help Center', icon: HelpCircle, route: '/' },
    { label: 'About App', icon: ShieldCheck, route: '/' },
  ];

  const renderItem = (item: any, index: number, total: number) => (
    <AnimatedButton
      key={index}
      style={[
        styles.actionItem,
        index === total - 1 && { borderBottomWidth: 0 }
      ]}
      haptic="light"
      variant="ghost"
      onPress={() => router.push(item.route)}
    >
      <View style={styles.actionLeft}>
        <View style={styles.iconWrapper}>
          <item.icon size={20} color={Colors.primary} />
        </View>
        <Text style={styles.actionText}>{item.label}</Text>
      </View>
      <ChevronRight size={18} color="#9CA3AF" />
    </AnimatedButton>
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={['#FFFFFF', '#F8FAFC']}
          style={styles.header}
        >
          <AnimatedButton style={styles.editBtn} haptic="light" onPress={() => console.log('Edit Profile')}>
            <Edit2 size={18} color={Colors.text} />
          </AnimatedButton>

          <View style={styles.profileInfo}>
            <View style={styles.avatarContainer}>
              <LinearGradient
                colors={['#fff', '#f0fdf4']}
                style={styles.avatarGradient}
              >
                <Text style={styles.avatarText}>
                  {user?.name?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </LinearGradient>
              <View style={styles.verifiedBadge}>
                <ShieldCheck size={14} color={Colors.white} />
              </View>
            </View>

            <Text style={styles.name}>{user?.name || 'Agri Connect Farmer'}</Text>
            <View style={[styles.roleBadge, { backgroundColor: 'rgba(34, 197, 94, 0.1)' }]}>
              <Text style={[styles.roleText, { color: Colors.primary }]}>{user?.role?.toUpperCase() || 'FARMER'}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.content}>
          <Card style={styles.detailsCard}>
            <View style={styles.kycRow}>
              <View>
                <Text style={styles.kycLabel}>Verification Level</Text>
                <Text style={styles.kycValue}>Tier 2 (Verified)</Text>
              </View>
              <Badge style={styles.kycBadge}>KYC Passed</Badge>
            </View>
          </Card>

          {renderWalletCard()}

          <Text style={styles.sectionHeader}>Activity Hub</Text>
          <View style={styles.actionCard}>
            {renderItem({ label: 'My Investments', icon: TrendingUp, route: '/(tabs)/invest' }, 0, 3)}
            {renderItem({ label: 'Delivery Trips', icon: Navigation, route: '/(tabs)/logistics' }, 1, 3)}
            {renderItem({ label: 'Order History', icon: Package, route: '/(tabs)/orders' }, 2, 3)}
          </View>

          <Text style={styles.sectionHeader}>Account Settings</Text>
          <View style={styles.actionCard}>
            {accountItems.map((item, i) => renderItem(item, i, accountItems.length))}
          </View>

          <AnimatedButton style={styles.logoutBtn} onPress={handleLogout} haptic="heavy">
            <LinearGradient
              colors={['#fef2f2', '#fee2e2']}
              style={styles.logoutGradient}
            >
              <LogOut size={20} color="#ef4444" />
              <Text style={styles.logoutText}>Sign Out</Text>
            </LinearGradient>
          </AnimatedButton>

          <Text style={styles.versionText}>v1.2.0-pwa-hybrid</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  scrollContent: { paddingBottom: 40 },
  header: {
    padding: 24,
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  editBtn: { position: 'absolute', top: 60, right: 24, backgroundColor: 'rgba(255,255,255,0.2)', padding: 10, borderRadius: 12 },
  profileInfo: { alignItems: 'center' },
  avatarContainer: { marginBottom: 16, position: 'relative' },
  avatar: { width: 100, height: 100, borderRadius: 50, borderWidth: 4, borderColor: Colors.primary },
  name: { fontSize: 24, fontWeight: '900', color: Colors.text, marginBottom: 4 },
  email: { fontSize: 14, color: Colors.textSecondary, marginBottom: 16 },
  avatarGradient: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10 },
  avatarText: { fontSize: 40, fontWeight: 'bold', color: Colors.primary },
  verifiedBadge: { position: 'absolute', bottom: 2, right: 2, backgroundColor: '#3B82F6', width: 28, height: 28, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#1EB53A' },
  roleBadge: { backgroundColor: 'rgba(0,0,0,0.15)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  roleText: { color: Colors.white, fontSize: 12, fontWeight: '700', letterSpacing: 1 },
  content: { padding: 24, marginTop: -20 },
  detailsCard: { backgroundColor: Colors.card, padding: 20, borderRadius: 24, marginBottom: 24, elevation: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  kycRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kycLabel: { fontSize: 12, color: '#94a3b8' },
  kycValue: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  kycBadge: { backgroundColor: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', borderColor: 'transparent' },
  /* Wallet Styles */
  walletCard: { padding: 0, borderRadius: 24, overflow: 'hidden', marginBottom: 24 },
  walletGradient: { padding: 24 },
  walletHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  walletTitleRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  walletTitle: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  balanceRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  balanceLabel: { color: '#94a3b8', fontSize: 12, marginBottom: 4 },
  balanceValue: { color: '#fff', fontSize: 28, fontWeight: 'bold' },
  escrowLabel: { color: '#94a3b8', fontSize: 12, marginBottom: 4 },
  escrowValue: { color: '#fff', fontSize: 18, fontWeight: '600' },
  walletActions: { flexDirection: 'row', gap: 16 },
  wActionBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.1)', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 },
  wActionIcon: { width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  wActionText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  transactionsList: { padding: 20, backgroundColor: '#fff' },
  txHeader: { fontSize: 14, fontWeight: 'bold', color: '#111827', marginBottom: 12 },
  txItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  txLeft: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  txIcon: { width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  txLabel: { fontSize: 13, fontWeight: '600', color: '#334155' },
  txDate: { fontSize: 11, color: '#94a3b8' },
  txAmount: { fontSize: 14, fontWeight: 'bold' },
  /* Other */
  sectionHeader: { fontSize: 14, fontWeight: '700', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12, marginLeft: 4 },
  actionCard: { backgroundColor: Colors.card, borderRadius: 24, paddingHorizontal: 16, marginBottom: 24, elevation: 3, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  actionItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  actionLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconWrapper: { width: 36, height: 36, borderRadius: 10, backgroundColor: 'rgba(34, 197, 94, 0.1)', justifyContent: 'center', alignItems: 'center' },
  actionText: { fontSize: 15, fontWeight: '600', color: '#fff' },
  logoutBtn: { marginTop: 8, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.2)' },
  logoutGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, gap: 10 },
  logoutText: { fontSize: 16, fontWeight: 'bold', color: '#f87171' },
  versionText: { textAlign: 'center', fontSize: 12, color: '#9CA3AF', marginTop: 32 },
});
