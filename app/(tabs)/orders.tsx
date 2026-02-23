import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { apiClient } from '../../lib/api';
import Colors from '../../constants/Colors';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ShoppingBag,
  MessageSquare,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  Phone,
  MapPin,
  ChevronDown,
  ChevronUp,
} from '../../components/icons';

interface Order {
  id: string;
  product_id: number;
  product_name: string;
  buyer_id: string;
  buyer_name: string;
  buyer_phone: string;
  seller_id: string;
  seller_name: string;
  amount: number;
  service_fee: number;
  total_amount: number;
  quantity: string;
  unit: string;
  status: string;
  created_date: string;
}

interface Inquiry {
  id: number;
  product_id: number;
  product_name: string;
  buyer_name: string;
  buyer_email: string;
  buyer_phone: string;
  message: string;
  status: string;
  inquiry_date: string;
}

const STATUS_CONFIG: Record<string, { color: string; icon: any; label: string }> = {
  PENDING:   { color: '#F59E0B', icon: Clock,        label: 'Pending' },
  ESCROW:    { color: '#3B82F6', icon: Package,      label: 'In Escrow' },
  SHIPPED:   { color: '#8B5CF6', icon: Truck,        label: 'Shipped' },
  DELIVERED: { color: '#10B981', icon: CheckCircle,  label: 'Delivered' },
  COMPLETED: { color: '#16A34A', icon: CheckCircle,  label: 'Completed' },
  CANCELLED: { color: '#EF4444', icon: XCircle,      label: 'Cancelled' },
  pending:   { color: '#F59E0B', icon: Clock,        label: 'Pending' },
};

function formatPrice(amount: number) {
  return `Le ${Number(amount).toLocaleString()}`;
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function OrdersScreen() {
  const { user } = useAuth();
  const isFarmer = user?.role === 'farmer' || user?.role === 'logistics';

  const [activeTab, setActiveTab] = useState<'orders' | 'inquiries'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!user?.phone) return;
    try {
      // Fetch orders based on role
      const orderParams = isFarmer
        ? { seller_id: user.phone }
        : { buyer_id: user.phone };
      const ordersData = await apiClient.getOrders(orderParams);
      setOrders(Array.isArray(ordersData) ? ordersData : []);

      // Farmers also get inquiries
      if (isFarmer) {
        const inquiriesData = await apiClient.getInquiries({ seller_id: user.phone });
        setInquiries(Array.isArray(inquiriesData) ? inquiriesData : []);
      }
    } catch (error) {
      console.error('Error fetching orders/inquiries:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.phone, isFarmer]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const renderOrderCard = (order: Order) => {
    const statusCfg = STATUS_CONFIG[order.status] || STATUS_CONFIG['PENDING'];
    const StatusIcon = statusCfg.icon;
    const isExpanded = expandedId === order.id;
    const counterparty = isFarmer ? order.buyer_name : order.seller_name;
    const counterpartyPhone = isFarmer ? order.buyer_phone : '';

    return (
      <TouchableOpacity
        key={order.id}
        style={styles.card}
        onPress={() => setExpandedId(isExpanded ? null : order.id)}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Text style={styles.productName}>{order.product_name}</Text>
            <Text style={styles.orderId}>#{order.id.slice(-8)}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusCfg.color + '20' }]}>
            <StatusIcon size={12} color={statusCfg.color} />
            <Text style={[styles.statusText, { color: statusCfg.color }]}>{statusCfg.label}</Text>
          </View>
        </View>

        <View style={styles.cardMeta}>
          <Text style={styles.amount}>{formatPrice(order.total_amount)}</Text>
          <Text style={styles.timeAgo}>{timeAgo(order.created_date)}</Text>
        </View>

        {isExpanded && (
          <View style={styles.expandedContent}>
            <View style={styles.divider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>{isFarmer ? 'Buyer' : 'Seller'}</Text>
              <Text style={styles.detailValue}>{counterparty || 'N/A'}</Text>
            </View>
            {counterpartyPhone ? (
              <View style={styles.detailRow}>
                <Phone size={14} color="#6B7280" />
                <Text style={styles.detailValue}>{counterpartyPhone}</Text>
              </View>
            ) : null}
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Subtotal</Text>
              <Text style={styles.detailValue}>{formatPrice(order.amount)}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Service Fee (5%)</Text>
              <Text style={styles.detailValue}>{formatPrice(order.service_fee)}</Text>
            </View>
            <View style={[styles.detailRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatPrice(order.total_amount)}</Text>
            </View>
          </View>
        )}

        <View style={styles.expandHint}>
          {isExpanded ? <ChevronUp size={16} color="#9CA3AF" /> : <ChevronDown size={16} color="#9CA3AF" />}
        </View>
      </TouchableOpacity>
    );
  };

  const renderInquiryCard = (inquiry: Inquiry) => (
    <View key={inquiry.id} style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <Text style={styles.productName}>{inquiry.product_name}</Text>
          <Text style={styles.orderId}>Inquiry #{inquiry.id}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: '#F59E0B20' }]}>
          <MessageSquare size={12} color="#F59E0B" />
          <Text style={[styles.statusText, { color: '#F59E0B' }]}>Inquiry</Text>
        </View>
      </View>
      <Text style={styles.inquiryBuyer}>{inquiry.buyer_name}</Text>
      {inquiry.message ? (
        <Text style={styles.inquiryMessage} numberOfLines={2}>"{inquiry.message}"</Text>
      ) : null}
      <View style={styles.cardMeta}>
        <View style={styles.phoneRow}>
          <Phone size={13} color={Colors.primary} />
          <Text style={styles.phoneText}>{inquiry.buyer_phone}</Text>
        </View>
        <Text style={styles.timeAgo}>{timeAgo(inquiry.inquiry_date)}</Text>
      </View>
    </View>
  );

  const emptyOrdersMsg = isFarmer
    ? "No sales yet.\nStart by listing products in the Marketplace."
    : "No orders yet.\nBrowse the Marketplace to place your first order.";

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.primary, Colors.primary + 'CC']}
        style={styles.headerGradient}
      >
        <Text style={styles.headerTitle}>{isFarmer ? 'Sales & Inquiries' : 'My Orders'}</Text>
        <Text style={styles.headerSub}>
          {isFarmer
            ? `${orders.length} sale${orders.length !== 1 ? 's' : ''} · ${inquiries.length} inquir${inquiries.length !== 1 ? 'ies' : 'y'}`
            : `${orders.length} order${orders.length !== 1 ? 's' : ''}`}
        </Text>
      </LinearGradient>

      {isFarmer && (
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'orders' && styles.activeTab]}
            onPress={() => setActiveTab('orders')}
          >
            <ShoppingBag size={16} color={activeTab === 'orders' ? Colors.primary : '#9CA3AF'} />
            <Text style={[styles.tabText, activeTab === 'orders' && styles.activeTabText]}>
              Sales ({orders.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'inquiries' && styles.activeTab]}
            onPress={() => setActiveTab('inquiries')}
          >
            <MessageSquare size={16} color={activeTab === 'inquiries' ? Colors.primary : '#9CA3AF'} />
            <Text style={[styles.tabText, activeTab === 'inquiries' && styles.activeTabText]}>
              Inquiries ({inquiries.length})
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
        >
          {activeTab === 'orders' ? (
            orders.length > 0 ? orders.map(renderOrderCard) : (
              <View style={styles.emptyState}>
                <ShoppingBag size={48} color="#D1D5DB" />
                <Text style={styles.emptyText}>{emptyOrdersMsg}</Text>
              </View>
            )
          ) : (
            inquiries.length > 0 ? inquiries.map(renderInquiryCard) : (
              <View style={styles.emptyState}>
                <MessageSquare size={48} color="#D1D5DB" />
                <Text style={styles.emptyText}>{"No inquiries yet.\nBuyers who contact you will appear here."}</Text>
              </View>
            )
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  headerGradient: { paddingTop: 56, paddingBottom: 24, paddingHorizontal: 24 },
  headerTitle: { fontSize: 26, fontWeight: 'bold', color: '#fff' },
  headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#E5E7EB' },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 6, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  activeTab: { borderBottomColor: Colors.primary },
  tabText: { fontSize: 14, color: '#9CA3AF', fontWeight: '600' },
  activeTabText: { color: Colors.primary },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80 },
  loadingText: { marginTop: 12, color: '#6B7280', fontSize: 14 },
  scrollContent: { padding: 16, gap: 12, paddingBottom: 32 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  cardHeaderLeft: { flex: 1, marginRight: 8 },
  productName: { fontSize: 16, fontWeight: '700', color: '#1F2937' },
  orderId: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 20, gap: 4 },
  statusText: { fontSize: 11, fontWeight: '700' },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  amount: { fontSize: 17, fontWeight: '800', color: Colors.primary },
  timeAgo: { fontSize: 12, color: '#9CA3AF' },
  expandHint: { alignItems: 'center', marginTop: 8 },
  expandedContent: { marginTop: 8 },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginBottom: 12 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, gap: 8 },
  detailLabel: { fontSize: 13, color: '#6B7280' },
  detailValue: { fontSize: 13, color: '#374151', fontWeight: '600' },
  totalRow: { borderTopWidth: 1, borderTopColor: '#F3F4F6', paddingTop: 8, marginTop: 4 },
  totalLabel: { fontSize: 14, fontWeight: '700', color: '#1F2937' },
  totalValue: { fontSize: 14, fontWeight: '800', color: Colors.primary },
  inquiryBuyer: { fontSize: 15, fontWeight: '600', color: '#374151', marginBottom: 4 },
  inquiryMessage: { fontSize: 13, color: '#6B7280', fontStyle: 'italic', marginBottom: 8, lineHeight: 19 },
  phoneRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  phoneText: { fontSize: 13, color: Colors.primary, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingTop: 60, gap: 16 },
  emptyText: { fontSize: 15, color: '#9CA3AF', textAlign: 'center', lineHeight: 22 },
});
