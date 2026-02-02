import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useMarketplaceStore } from '../../hooks/useMarketplaceStore';
import Colors from '../../constants/Colors';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import {
    CheckCircle2,
    ShoppingBag,
    Package,
    Clock
} from '../../components/icons';
import { LinearGradient } from 'expo-linear-gradient';
import { AnimatedButton } from '../../components/ui/AnimatedButton';

export default function OrdersScreen() {
    const router = useRouter();
    const { orders } = useMarketplaceStore();
    const [refreshing, setRefreshing] = useState(false);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'PENDING': return '#F59E0B';
            case 'ESCROW': return '#3B82F6';
            case 'SHIPPED': return '#8B5CF6';
            case 'DELIVERED': return '#10B981';
            case 'COMPLETED': return '#059669';
            default: return '#6B7280';
        }
    };

    const onRefresh = React.useCallback(() => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1000);
    }, []);

    return (
        <View style={styles.container}>
            <LinearGradient colors={[Colors.primary, '#15803d']} style={styles.header}>
                <Text style={styles.headerTitle}>My Orders</Text>
                <Text style={styles.headerSubtitle}>Track your marketplace trades</Text>
            </LinearGradient>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {orders.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconBg}>
                            <ShoppingBag size={48} color={Colors.primary} />
                            <View style={styles.emptyIconBadge}>
                                <Package size={20} color="#fff" />
                            </View>
                        </View>
                        <Text style={styles.emptyText}>No orders placed yet</Text>
                        <Text style={styles.emptySubtext}>Your marketplace purchases and sales will appear here.</Text>
                        <AnimatedButton
                            style={styles.browseBtn}
                            onPress={() => router.push('/(tabs)/marketplace')}
                            haptic="medium"
                        >
                            <Text style={styles.browseBtnText}>Start Shopping</Text>
                        </AnimatedButton>
                    </View>
                ) : (
                    orders.map((order) => (
                        <Card key={order.id} style={styles.orderCard}>
                            <View style={styles.orderHeader}>
                                <View>
                                    <Text style={styles.orderId}>ORDER #{order.id}</Text>
                                    <Text style={styles.orderDate}>{new Date(order.date).toLocaleDateString()}</Text>
                                </View>
                                <Badge style={{ backgroundColor: getStatusColor(order.status) }} textStyle={{ color: '#fff' }}>
                                    {order.status}
                                </Badge>
                            </View>

                            <View style={styles.productRow}>
                                <View style={styles.iconBox}>
                                    <Package size={20} color={Colors.primary} />
                                </View>
                                <View style={styles.productInfo}>
                                    <Text style={styles.productName}>{order.product_name}</Text>
                                    <Text style={styles.orderAmount}>Le {order.amount.toLocaleString()}</Text>
                                </View>
                            </View>

                            <View style={styles.trackingInfo}>
                                <Text style={styles.trackLabel}>Next Step:</Text>
                                {order.status === 'ESCROW' ? (
                                    <View>
                                        <View style={[styles.trackStep, { marginBottom: 12 }]}>
                                            <Clock size={14} color="#3B82F6" />
                                            <Text style={styles.trackText}>Funds Secured. Ready for Transport.</Text>
                                        </View>
                                        <TouchableOpacity style={styles.deliveryBtn} onPress={() => router.push('/(tabs)/logistics')}>
                                            <Package size={16} color="#fff" />
                                            <Text style={styles.deliveryBtnText}>Request Delivery Partner</Text>
                                        </TouchableOpacity>
                                    </View>
                                ) : order.status === 'DELIVERED' ? (
                                    <AnimatedButton
                                        style={styles.confirmBtn}
                                        onPress={() => { }}
                                        haptic="success"
                                        variant="ghost"
                                    >
                                        <CheckCircle2 size={16} color="#fff" />
                                        <Text style={styles.confirmBtnText}>Confirm Receipt & Release Funds</Text>
                                    </AnimatedButton>
                                ) : (
                                    <View style={styles.trackStep}>
                                        <Clock size={14} color="#6B7280" />
                                        <Text style={styles.trackText}>Processing order details</Text>
                                    </View>
                                )}
                            </View>
                        </Card>
                    ))
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    header: {
        padding: 24,
        paddingTop: 60,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    headerSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 4,
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    orderCard: {
        padding: 16,
        borderRadius: 20,
        marginBottom: 16,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    orderId: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#9CA3AF',
        fontFamily: 'monospace',
    },
    orderDate: {
        fontSize: 12,
        color: '#6B7280',
        marginTop: 2,
    },
    productRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#F3F4F6',
    },
    iconBox: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: '#F0FDF4',
        justifyContent: 'center',
        alignItems: 'center',
    },
    productInfo: {
        flex: 1,
    },
    productName: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#111827',
    },
    orderAmount: {
        fontSize: 14,
        color: Colors.primary,
        fontWeight: 'bold',
        marginTop: 2,
    },
    trackingInfo: {
        marginTop: 16,
    },
    trackLabel: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#9CA3AF',
        textTransform: 'uppercase',
        marginBottom: 8,
    },
    trackStep: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    trackText: {
        fontSize: 14,
        color: '#4B5563',
        fontWeight: '500',
    },
    confirmBtn: {
        backgroundColor: '#059669',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 12,
        gap: 8,
    },
    confirmBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingTop: 100,
        gap: 16,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#9CA3AF',
    },
    emptyIconBg: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#F0FDF4',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    emptyIconBadge: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: Colors.primary,
        width: 32,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#F9FAFB',
    },
    emptySubtext: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 4,
        marginBottom: 24,
        textAlign: 'center',
        paddingHorizontal: 40,
    },
    browseBtn: {
        paddingHorizontal: 32,
        paddingVertical: 16,
        backgroundColor: Colors.primary,
        borderRadius: 16,
        elevation: 4,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    browseBtnText: {
        color: '#fff',
        fontWeight: 'bold',
    },
    deliveryBtn: {
        backgroundColor: '#0EA5E9',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        borderRadius: 12,
        gap: 8,
    },
    deliveryBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
});
