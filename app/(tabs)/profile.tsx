import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  ActivityIndicator,
  Modal,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../../contexts/AuthContext';
import { useCartStore } from '../../hooks/useCartStore';
import { AnimatedButton } from '../../components/ui/AnimatedButton';
import { Badge } from '../../components/ui/Badge';
import Colors from '../../constants/Colors';
import { LinearGradient } from 'expo-linear-gradient';
import {
  UserIcon,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Edit2,
  MapPin,
  Star,
  Phone,
  Package,
  Briefcase,
  Sprout,
  Zap,
  QrCode,
  Download,
  Share2,
  ShoppingCart
} from '../../components/icons';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout, updateProfile } = useAuth();
  const { items } = useCartStore();
  const [uploading, setUploading] = useState(false);
  const [showIDCard, setShowIDCard] = useState(false);

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'We need access to your photos to update your profile.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (!result.canceled) {
        setUploading(true);
        const success = await updateProfile({ profileImage: result.assets[0].uri });
        if (success) {
          Alert.alert('Success', 'Profile picture updated!');
        } else {
          Alert.alert('Error', 'Failed to update.');
        }
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Something went wrong.');
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Sign out of your account?', [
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

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* HEADER: Identity */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={{ width: 44 }} />
            <Text style={styles.headerTitle}>My Profile</Text>
            {user?.role === 'buyer' ? (
              <TouchableOpacity
                onPress={() => router.push('/marketplace/cart')}
                style={styles.cartBtn}
              >
                <ShoppingCart size={22} color="#0F172A" strokeWidth={2.5} />
                {items.length > 0 && (
                  <View style={styles.cartBadgeSmall}>
                    <Text style={styles.cartBadgeTextSmall}>{items.length}</Text>
                  </View>
                )}
              </TouchableOpacity>
            ) : (
              <View style={{ width: 44 }} />
            )}
          </View>
          <TouchableOpacity onPress={pickImage} disabled={uploading} style={styles.avatarContainer}>
            {user?.profileImage ? (
              <Image source={{ uri: user.profileImage }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>{user?.name?.[0] || 'U'}</Text>
              </View>
            )}
            <View style={styles.editBadge}>
              <Edit2 size={12} color="#fff" />
            </View>
          </TouchableOpacity>

          <Text style={styles.name}>{user?.name || 'User'}</Text>

          <View style={styles.infoRow}>
            <MapPin size={14} color="#64748B" />
            <Text style={styles.infoText}>{user?.location || 'Sierra Leone'}</Text>
          </View>

          <View style={styles.infoRow}>
            <Phone size={14} color="#64748B" />
            <Text style={styles.infoText}>+232 77 000 000</Text>
          </View>

          {/* Verification Badge */}
          <View style={[styles.roleBadge, { backgroundColor: user?.role === 'buyer' ? '#EFF6FF' : '#F0FDF4' }]}>
            <ShieldCheck size={14} color={user?.role === 'buyer' ? '#3B82F6' : '#22C55E'} />
            <Text style={[styles.roleText, { color: user?.role === 'buyer' ? '#3B82F6' : '#22C55E' }]}>
              {user?.role === 'buyer' ? 'VERIFIED BUYER' : 'VERIFIED FARMER'}
            </Text>
          </View>
        </View>

        {/* METRICS (Impact/History) */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{user?.rating || '4.8'}</Text>
            <View style={styles.statLabelRow}>
              <Star size={12} color="#EAB308" fill="#EAB308" />
              <Text style={styles.statLabel}>Rating</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {user?.role === 'buyer' ? (
            <View style={styles.statItem}>
              <Text style={styles.statValue}>12</Text>
              <View style={styles.statLabelRow}>
                <Package size={12} color="#3B82F6" />
                <Text style={styles.statLabel}>Purchases</Text>
              </View>
            </View>
          ) : (
            <View style={styles.statItem}>
              <Text style={styles.statValue}>Le 4.2M</Text>
              <View style={styles.statLabelRow}>
                <Sprout size={12} color="#22C55E" />
                <Text style={styles.statLabel}>Total Sales</Text>
              </View>
            </View>
          )}

          <View style={styles.divider} />

          <View style={styles.statItem}>
            <Text style={styles.statValue}>2024</Text>
            <Text style={styles.statLabel}>Member Since</Text>
          </View>
        </View>

        {/* BUSINESS TYPE SECTION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Business Profile</Text>
          <View style={styles.menuItem}>
            <View style={styles.menuLeft}>
              <Briefcase size={20} color="#64748B" />
              <View>
                <Text style={styles.menuText}>Business Type</Text>
                <Text style={{ fontSize: 12, color: '#94A3B8' }}>{user?.businessType || 'Not Selected'}</Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => {
                const options = user?.role === 'farmer'
                  ? ['Smallholder Farmer', 'Commercial Farm', 'Agro Processor', 'Agri Industry', 'Manufacturing Supplier']
                  : user?.role === 'buyer'
                    ? ['Restaurant', 'Supermarket', 'Exporter', 'Food Factory', 'Retailer', 'Individual Buyer']
                    : ['Delivery Service', 'Independent Rider', 'Haulage Company'];

                Alert.alert(
                  'Select Business Type',
                  '',
                  options.map(opt => ({
                    text: opt,
                    onPress: () => updateProfile({ businessType: opt })
                  })).concat([{ text: 'Cancel', style: 'cancel' }]) as any
                );
              }}
              style={{ backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 }}
            >
              <Text style={{ fontSize: 12, fontWeight: 'bold', color: Colors.primary }}>Change</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* SETTINGS / ACTIONS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>

          <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/(auth)/login' as any)}>
            <View style={styles.menuLeft}>
              <UserIcon size={20} color="#64748B" />
              <Text style={styles.menuText}>Personal Details</Text>
            </View>
            <ChevronRight size={20} color="#CBD5E1" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={() => setShowIDCard(true)}>
            <View style={styles.menuLeft}>
              <QrCode size={20} color="#64748B" />
              <Text style={styles.menuText}>My Digital ID</Text>
            </View>
            <ChevronRight size={20} color="#CBD5E1" />
          </TouchableOpacity>

          {/* Admin Role Only */}
          {(user?.role === 'admin' || user?.role === 'super_admin') && (
            <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/admin/' as any)}>
              <View style={styles.menuLeft}>
                <Zap size={20} color="#8B5CF6" />
                <Text style={styles.menuText}>Admin Dashboard</Text>
              </View>
              <ChevronRight size={20} color="#CBD5E1" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <LogOut size={20} color="#EF4444" />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>AgriConnect v1.2.0</Text>

      </ScrollView>

      {/* DIGITAL ID MODAL */}
      <Modal
        visible={showIDCard}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowIDCard(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.idCardContainer}>
            <LinearGradient
              colors={user?.role === 'buyer' ? ['#3B82F6', '#1E40AF'] : ['#22C55E', '#15803D']}
              style={styles.idCardHeader}
            >
              <View style={styles.idHeaderTop}>
                <View style={styles.idLogoContainer}>
                  <Sprout size={24} color="#FFFFFF" strokeWidth={3} />
                </View>
                <Badge style={styles.idBadge}>
                  <Text style={styles.idBadgeText}>VERIFIED TRUST PASSPORT</Text>
                </Badge>
              </View>
              <Text style={styles.idCardSub}>AgriConnect Digital Identity</Text>
            </LinearGradient>

            <View style={styles.idCardBody}>
              <View style={styles.idMainInfo}>
                <View style={styles.idAvatarWrapper}>
                  {user?.profileImage ? (
                    <Image source={{ uri: user.profileImage }} style={styles.idAvatar} />
                  ) : (
                    <View style={styles.idAvatarPlaceholder}>
                      <Text style={styles.idAvatarText}>{user?.name?.[0] || 'U'}</Text>
                    </View>
                  )}
                  <View style={styles.verifiedCheck}>
                    <ShieldCheck size={14} color="#FFFFFF" strokeWidth={3} />
                  </View>
                </View>

                <View style={styles.idNames}>
                  <Text style={styles.idFullName}>{user?.name?.toUpperCase() || 'USER NAME'}</Text>
                  <Text style={styles.idUniqueId}>{user?.digitalId || 'AGC-SL-000000'}</Text>
                </View>
              </View>

              <View style={styles.idQrSection}>
                <View style={styles.idQrContainer}>
                  <QrCode size={120} color="#1E293B" strokeWidth={1.5} />
                  <View style={[styles.qrDot, { top: 0, left: 0 }]} />
                  <View style={[styles.qrDot, { top: 0, right: 0 }]} />
                  <View style={[styles.qrDot, { bottom: 0, left: 0 }]} />
                </View>
                <Text style={styles.qrScanText}>SCAN FOR VERIFICATION</Text>
              </View>

              <View style={styles.idDivider} />

              <View style={styles.idDetailsGrid}>
                <View style={styles.idDetailItem}>
                  <Text style={styles.idDetailLabel}>SECTION</Text>
                  <Text style={styles.idDetailValue}>{user?.role?.toUpperCase() || 'USER'}</Text>
                </View>
                <View style={styles.idDetailItem}>
                  <Text style={styles.idDetailLabel}>LOCATION</Text>
                  <Text style={styles.idDetailValue}>{user?.location || 'SIERRA LEONE'}</Text>
                </View>
              </View>

              {user?.role === 'buyer' ? (
                <View style={styles.idOptionalSection}>
                  <View style={styles.idDetailItem}>
                    <Text style={styles.idDetailLabel}>BUSINESS NAME</Text>
                    <Text style={styles.idDetailValue}>{user?.businessName || 'INDEPENDENT BUYER'}</Text>
                  </View>
                  <View style={[styles.idDetailItem, { marginTop: 12 }]}>
                    <Text style={styles.idDetailLabel}>BUSINESS TYPE</Text>
                    <Text style={styles.idDetailValue}>{user?.businessType || 'Retailer / Exporter'}</Text>
                  </View>
                </View>
              ) : (
                <View style={styles.idOptionalSection}>
                  <View style={styles.idDetailItem}>
                    <Text style={styles.idDetailLabel}>FARM TYPE</Text>
                    <Text style={styles.idDetailValue}>{user?.farmDetails?.crops?.slice(0, 2).join(' / ') || 'MIXED CROPS'}</Text>
                  </View>
                  <View style={[styles.idDetailItem, { marginTop: 12 }]}>
                    <Text style={styles.idDetailLabel}>FARM SIZE</Text>
                    <Text style={styles.idDetailValue}>{user?.farmDetails?.size || 'NOT SPECIFIED'}</Text>
                  </View>
                </View>
              )}
            </View>

            <View style={styles.idFooter}>
              <TouchableOpacity style={styles.idDownloadBtn} onPress={() => Alert.alert('Success', 'Digital ID downloaded as PDF')}>
                <Download size={18} color="#FFFFFF" strokeWidth={2.5} />
                <Text style={styles.idDownloadText}>DOWNLOAD PDF</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.idCloseBtn} onPress={() => setShowIDCard(false)}>
                <Text style={styles.idCloseText}>CLOSE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    alignItems: 'center',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0F172A',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  cartBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  cartBadgeSmall: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#EF4444',
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  cartBadgeTextSmall: {
    color: '#fff',
    fontSize: 8,
    fontWeight: 'bold',
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#94A3B8',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#3B82F6',
    padding: 6,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#fff',
  },
  name: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  infoText: {
    color: '#64748B',
    fontSize: 14,
  },
  roleBadge: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 2,
  },
  statLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748B',
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: '#E2E8F0',
  },
  section: {
    backgroundColor: '#fff',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#94A3B8',
    marginLeft: 16,
    marginBottom: 8,
    marginTop: 8,
    textTransform: 'uppercase',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuText: {
    fontSize: 16,
    color: '#334155',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#EF4444',
  },
  versionText: {
    textAlign: 'center',
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 24,
  },
  /* DIGITAL ID STYLES */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  idCardContainer: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  idCardHeader: {
    padding: 24,
    alignItems: 'center',
  },
  idHeaderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
  },
  idLogoContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  idBadge: {
    backgroundColor: 'rgba(255, 255, 255, 1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  idBadgeText: {
    color: '#1E293B',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  idCardSub: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  idCardBody: {
    padding: 24,
  },
  idMainInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    marginBottom: 24,
  },
  idAvatarWrapper: {
    position: 'relative',
  },
  idAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: '#F1F5F9',
  },
  idAvatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#F1F5F9',
  },
  idAvatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#94A3B8',
  },
  verifiedCheck: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#3B82F6',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  idNames: {
    flex: 1,
  },
  idFullName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0F172A',
    letterSpacing: -0.5,
  },
  idUniqueId: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    marginTop: 4,
  },
  idQrSection: {
    alignItems: 'center',
    marginVertical: 12,
  },
  idQrContainer: {
    padding: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    position: 'relative',
  },
  qrDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3B82F6',
    margin: 8,
  },
  qrScanText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    marginTop: 12,
    letterSpacing: 2,
  },
  idDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 20,
  },
  idDetailsGrid: {
    flexDirection: 'row',
    gap: 24,
    marginBottom: 20,
  },
  idDetailItem: {
    flex: 1,
  },
  idDetailLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#94A3B8',
    letterSpacing: 1,
    marginBottom: 4,
  },
  idDetailValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  idOptionalSection: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  idFooter: {
    padding: 24,
    paddingTop: 0,
    gap: 12,
  },
  idDownloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0F172A',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 10,
  },
  idDownloadText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1,
  },
  idCloseBtn: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  idCloseText: {
    color: '#64748B',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
