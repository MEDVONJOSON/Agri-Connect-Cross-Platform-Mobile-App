import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    Image,
    TouchableOpacity,
    Alert,
    SafeAreaView,
    Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { useCartStore } from '../../hooks/useCartStore';
import { useMarketplaceStore } from '../../hooks/useMarketplaceStore';
import { useAuth } from '../../contexts/AuthContext';
import {
    ChevronLeft,
    Trash2,
    Plus,
    Minus,
    ShoppingBag,
    ArrowRight
} from '../../components/icons';
import Colors from '../../constants/Colors';
import { AnimatedButton } from '../../components/ui/AnimatedButton';

export default function CartScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const { items, removeFromCart, updateQuantity, getTotal, clearCart } = useCartStore();
    const { placeOrder } = useMarketplaceStore();

    const handleCheckout = () => {
        if (items.length === 0) return;
        Alert.alert(
            'Confirm Order',
            `Proceed to checkout for Le ${getTotal().toLocaleString()}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Confirm',
                    onPress: () => {
                        // Place orders for each item
                        items.forEach(item => {
                            placeOrder({
                                product_id: item.id,
                                product_name: item.product_name,
                                buyer_id: user?.id || 'guest',
                                seller_id: item.seller_id || 'unknown',
                                amount: parseFloat(item.price) * item.quantity,
                                status: 'ESCROW' // Start in Escrow for secure payment
                            });
                        });

                        Alert.alert('Success', 'Order(s) placed successfully!');
                        clearCart();
                        router.replace('/(tabs)/orders');
                    }
                }
            ]
        );
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.cartItem}>
            <Image
                source={{ uri: item.image_url || 'https://images.unsplash.com/photo-1595113333347-97507eb8b387?q=80&w=400' }}
                style={styles.itemImage}
            />
            <View style={styles.itemInfo}>
                <View style={styles.itemHeader}>
                    <Text style={styles.itemName} numberOfLines={1}>{item.product_name}</Text>
                    <TouchableOpacity onPress={() => removeFromCart(item.id)}>
                        <Trash2 size={18} color="#EF4444" />
                    </TouchableOpacity>
                </View>
                <Text style={styles.itemPrice}>Le {parseFloat(item.price).toLocaleString()}</Text>

                <View style={styles.controls}>
                    <View style={styles.quantityContainer}>
                        <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                            <Minus size={16} color="#475569" />
                        </TouchableOpacity>
                        <Text style={styles.qtyText}>{item.quantity}</Text>
                        <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                            <Plus size={16} color="#475569" />
                        </TouchableOpacity>
                    </View>
                    <Text style={styles.itemTotal}>
                        Le {(parseFloat(item.price) * item.quantity).toLocaleString()}
                    </Text>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft size={24} color="#0F172A" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Review Cart</Text>
                <TouchableOpacity onPress={() => clearCart()} disabled={items.length === 0}>
                    <Text style={[styles.clearText, items.length === 0 && { color: '#CBD5E1' }]}>Clear</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={items}
                renderItem={renderItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconBg}>
                            <ShoppingBag size={48} color="#94A3B8" />
                        </View>
                        <Text style={styles.emptyTitle}>Your cart is empty</Text>
                        <Text style={styles.emptySubtitle}>Add some fresh produce from the marketplace to get started.</Text>
                        <AnimatedButton
                            style={styles.browseBtn}
                            onPress={() => router.push('/(tabs)/marketplace')}
                        >
                            <Text style={styles.browseBtnText}>Browse Marketplace</Text>
                        </AnimatedButton>
                    </View>
                }
            />

            {items.length > 0 && (
                <View style={styles.footer}>
                    <View style={styles.summary}>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Subtotal</Text>
                            <Text style={styles.summaryValue}>Le {getTotal().toLocaleString()}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Service Fee</Text>
                            <Text style={styles.summaryValue}>Free</Text>
                        </View>
                        <View style={[styles.summaryRow, styles.totalRow]}>
                            <Text style={styles.totalLabel}>Grand Total</Text>
                            <Text style={styles.totalValue}>Le {getTotal().toLocaleString()}</Text>
                        </View>
                    </View>

                    <AnimatedButton
                        style={styles.checkoutBtn}
                        onPress={handleCheckout}
                    >
                        <Text style={styles.checkoutText}>Complete Order</Text>
                        <ArrowRight size={20} color="#fff" />
                    </AnimatedButton>
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: Platform.OS === 'android' ? 40 : 10,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '900',
        color: '#0F172A',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    clearText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#EF4444',
    },
    list: {
        padding: 20,
        paddingBottom: 40,
    },
    cartItem: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        // Shadow
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    itemImage: {
        width: 90,
        height: 90,
        borderRadius: 16,
        backgroundColor: '#F1F5F9',
    },
    itemInfo: {
        flex: 1,
        marginLeft: 16,
        justifyContent: 'space-between',
    },
    itemHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    itemName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1E293B',
        flex: 1,
        marginRight: 8,
    },
    itemPrice: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
        marginTop: 2,
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
    },
    quantityContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 4,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    qtyBtn: {
        width: 28,
        height: 28,
        borderRadius: 8,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    qtyText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1E293B',
        marginHorizontal: 12,
    },
    itemTotal: {
        fontSize: 15,
        fontWeight: '800',
        color: Colors.primary,
    },
    emptyContainer: {
        alignItems: 'center',
        paddingTop: 100,
        paddingHorizontal: 40,
    },
    emptyIconBg: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#F8FAFC',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: '900',
        color: '#0F172A',
        marginBottom: 12,
    },
    emptySubtitle: {
        fontSize: 15,
        color: '#64748B',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 32,
    },
    browseBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 32,
        paddingVertical: 18,
        borderRadius: 20,
    },
    browseBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    footer: {
        padding: 24,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    },
    summary: {
        marginBottom: 24,
        gap: 12,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    summaryLabel: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
    },
    summaryValue: {
        fontSize: 14,
        color: '#1E293B',
        fontWeight: '700',
    },
    totalRow: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: '900',
        color: '#0F172A',
    },
    totalValue: {
        fontSize: 22,
        fontWeight: '900',
        color: Colors.primary,
    },
    checkoutBtn: {
        backgroundColor: '#1E293B',
        height: 64,
        borderRadius: 24,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
    },
    checkoutText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});
