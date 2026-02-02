import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../../../constants/Colors';
import {
    ChevronLeft,
    ShieldCheck,
    CreditCard,
    Phone,
    CheckCircle2
} from '../../../components/icons';

export default function PaymentScreen() {
    const router = useRouter();
    const { productId, amount, name, escrow } = useLocalSearchParams<{
        productId: string,
        amount: string,
        name: string,
        escrow?: string
    }>();

    const [paymentMethod, setPaymentMethod] = useState('momo');
    const [processing, setProcessing] = useState(false);

    const price = parseFloat(amount || '0');
    const serviceFee = price * (escrow === 'true' ? 0.05 : 0.02); // 5% for escrow, 2% standard
    const total = price + serviceFee;

    const handlePayment = () => {
        setProcessing(true);
        setTimeout(() => {
            setProcessing(false);
            Alert.alert(
                escrow === 'true' ? 'Escrow Protected' : 'Order Placed',
                escrow === 'true'
                    ? 'Your payment is now held in secure Escrow. Funds will be released only after you confirm delivery.'
                    : 'Your order has been placed. Please coordinate delivery and payment with the seller.',
                [{ text: 'View Order', onPress: () => router.push('/(tabs)/profile' as any) }]
            );
        }, 2000);
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={[Colors.primary, '#15803d']} style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ChevronLeft size={24} color="#fff" {...({} as any)} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Secure Checkout</Text>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.orderSummary}>
                    <Text style={styles.sectionTitle}>Order Summary</Text>
                    <View style={styles.itemRow}>
                        <Text style={styles.itemName}>{name}</Text>
                        <Text style={styles.itemPrice}>Le {price.toLocaleString()}</Text>
                    </View>
                    <View style={styles.itemRow}>
                        <Text style={styles.feeLabel}>Service Fee ({escrow === 'true' ? '5%' : '2%'})</Text>
                        <Text style={styles.feeAmount}>Le {serviceFee.toLocaleString()}</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total Amount</Text>
                        <Text style={styles.totalAmount}>Le {total.toLocaleString()}</Text>
                    </View>
                </View>

                <View style={styles.paymentSection}>
                    <Text style={styles.sectionTitle}>Select Payment Method</Text>

                    <TouchableOpacity
                        style={[styles.methodCard, paymentMethod === 'momo' && styles.selectedMethod]}
                        onPress={() => setPaymentMethod('momo')}
                    >
                        <View style={[styles.iconBg, { backgroundColor: '#FEF3C7' }]}>
                            <Phone size={24} color="#D97706" {...({} as any)} />
                        </View>
                        <Text style={styles.methodName}>Mobile Money (Orange/Africell)</Text>
                        {paymentMethod === 'momo' && <CheckCircle2 size={20} color={Colors.primary} {...({} as any)} />}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.methodCard, paymentMethod === 'card' && styles.selectedMethod]}
                        onPress={() => setPaymentMethod('card')}
                    >
                        <View style={[styles.iconBg, { backgroundColor: '#DBEAFE' }]}>
                            <CreditCard size={24} color="#2563EB" {...({} as any)} />
                        </View>
                        <Text style={styles.methodName}>Credit/Debit Card</Text>
                        {paymentMethod === 'card' && <CheckCircle2 size={20} color={Colors.primary} {...({} as any)} />}
                    </TouchableOpacity>
                </View>

                <View style={styles.trustBadge}>
                    <ShieldCheck size={20} color="#059669" {...({} as any)} />
                    <Text style={styles.trustText}>Payments are protected by Agri Connect Escrow.</Text>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={styles.payBtn}
                    onPress={handlePayment}
                    disabled={processing}
                >
                    <LinearGradient colors={['#059669', '#047857']} style={styles.btnGradient}>
                        <Text style={styles.payBtnText}>
                            {processing ? 'Processing...' : `Pay Le ${total.toLocaleString()}`}
                        </Text>
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    header: {
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    content: {
        padding: 20,
    },
    orderSummary: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 20,
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    itemName: {
        fontSize: 15,
        color: '#4B5563',
        flex: 1,
    },
    itemPrice: {
        fontSize: 15,
        fontWeight: '600',
        color: '#111827',
    },
    feeLabel: {
        fontSize: 14,
        color: '#9CA3AF',
    },
    feeAmount: {
        fontSize: 14,
        color: '#059669',
        fontWeight: 'bold',
    },
    divider: {
        height: 1,
        backgroundColor: '#F3F4F6',
        marginVertical: 16,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
    },
    totalAmount: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    paymentSection: {
        marginBottom: 24,
    },
    methodCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    selectedMethod: {
        borderColor: Colors.primary,
        backgroundColor: '#F0FDF4',
    },
    iconBg: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    methodName: {
        flex: 1,
        fontSize: 15,
        fontWeight: '600',
        color: '#374151',
    },
    trustBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#DCFCE7',
        padding: 12,
        borderRadius: 12,
        gap: 10,
    },
    trustText: {
        fontSize: 13,
        color: '#166534',
        flex: 1,
    },
    footer: {
        padding: 20,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    payBtn: {
        height: 56,
        borderRadius: 16,
        overflow: 'hidden',
    },
    btnGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    payBtnText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#fff',
    },
});
