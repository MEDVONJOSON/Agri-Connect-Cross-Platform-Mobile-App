import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../../contexts/AuthContext';
import {
    CheckCircle2,
    ShieldCheck,
    TrendingUp,
    Sprout,
    Lock,
    ChevronLeft
} from '../../components/icons';
import { AnimatedButton } from '../../components/ui/AnimatedButton';
import Colors from '../../constants/Colors';

const TIERS = [
    {
        id: 'FREE',
        name: 'Basic Farmer',
        price: 'Free',
        features: [
            'Basic Weather Updates',
            'Marketplace Access',
            'Community Forum',
            'Simple Records'
        ],
        color: '#6B7280',
        buttonText: 'Current Plan'
    },
    {
        id: 'PRO_FARMER',
        name: 'Pro Farmer',
        price: 'Le 50,000 / mo',
        features: [
            'Everything in Basic',
            'AI Crop Doctor Unlimited',
            'Advanced Profit/Loss Analytics',
            'Price Alert Notifications',
            'Verification Badge'
        ],
        color: '#16A34A',
        highlight: true,
        buttonText: 'Upgrade to Pro'
    },
    {
        id: 'PRO_INVESTOR',
        name: 'Pro Investor',
        price: 'Le 500,000 / mo',
        features: [
            'Access to Vetted Farms',
            'Risk Score Analysis',
            'Escrow Control Panel',
            'Exportable Financial Reports',
            'Priority Support'
        ],
        color: '#0369A1',
        buttonText: 'Become an Investor'
    }
];

export default function UpgradeScreen() {
    const router = useRouter();
    const { user, upgradeSubscription } = useAuth();
    const [loading, setLoading] = useState(false);

    const handleUpgrade = async (tier: any) => {
        if (tier.id === user?.subscriptionTier) {
            return;
        }

        Alert.alert(
            `Upgrade to ${tier.name}`,
            `Confirm payment of ${tier.price} via Mobile Money?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Pay & Upgrade',
                    onPress: async () => {
                        setLoading(true);
                        // Simulate API latency
                        setTimeout(async () => {
                            const success = await upgradeSubscription(tier.id);
                            setLoading(false);
                            if (success) {
                                Alert.alert('Success!', `Welcome to ${tier.name}. All features unlocked.`);
                                router.back();
                            } else {
                                Alert.alert('Error', 'Payment failed. Please try again.');
                            }
                        }, 2000);
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={[Colors.primary, '#15803d']}
                style={styles.header}
            >
                <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
                    <ChevronLeft size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Premium Membership</Text>
                <Text style={styles.headerSubtitle}>Unlock the full potential of Agri Connect</Text>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {TIERS.map((tier) => {
                    const isCurrent = user?.subscriptionTier === tier.id || (!user?.subscriptionTier && tier.id === 'FREE');
                    const isHighlight = tier.highlight;

                    return (
                        <View
                            key={tier.id}
                            style={[
                                styles.tierCard,
                                isHighlight && styles.highlightCard,
                                isCurrent && styles.currentCard
                            ]}
                        >
                            {isHighlight && (
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>RECOMMENDED</Text>
                                </View>
                            )}

                            <View style={styles.tierHeader}>
                                <Text style={styles.tierName}>{tier.name}</Text>
                                <Text style={[styles.tierPrice, { color: tier.color }]}>{tier.price}</Text>
                            </View>

                            <View style={styles.featuresList}>
                                {tier.features.map((feature, index) => (
                                    <View key={index} style={styles.featureItem}>
                                        <CheckCircle2 size={16} color={tier.color} />
                                        <Text style={styles.featureText}>{feature}</Text>
                                    </View>
                                ))}
                            </View>

                            <AnimatedButton
                                style={[
                                    styles.ctaButton,
                                    { backgroundColor: isCurrent ? '#E5E7EB' : tier.color }
                                ]}
                                onPress={() => !isCurrent && handleUpgrade(tier)}
                                disabled={isCurrent || loading}
                                haptic="medium"
                            >
                                {loading && !isCurrent ? (
                                    <Text style={[styles.ctaText, { color: '#fff' }]}>Processing...</Text>
                                ) : (
                                    <Text style={[styles.ctaText, isCurrent && { color: '#9CA3AF' }]}>
                                        {isCurrent ? 'Current Plan' : tier.buttonText}
                                    </Text>
                                )}
                            </AnimatedButton>
                        </View>
                    );
                })}

                <View style={styles.footer}>
                    <ShieldCheck size={16} color="#6B7280" />
                    <Text style={styles.footerText}>Secure payments via Orange Money & Africell</Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F3F4F6' },
    header: {
        paddingTop: 60,
        paddingBottom: 30,
        paddingHorizontal: 24,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        alignItems: 'center',
    },
    backBtn: {
        position: 'absolute',
        top: 60,
        left: 24,
        width: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 20,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 10,
    },
    headerSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        marginTop: 4,
    },
    content: {
        padding: 24,
        gap: 20,
    },
    tierCard: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 24,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    highlightCard: {
        borderColor: '#16A34A',
        borderWidth: 2,
        transform: [{ scale: 1.02 }],
        elevation: 8,
        shadowColor: '#16A34A',
        shadowOpacity: 0.2,
    },
    currentCard: {
        opacity: 0.8,
    },
    badge: {
        position: 'absolute',
        top: -12,
        alignSelf: 'center',
        backgroundColor: '#16A34A',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    tierHeader: {
        alignItems: 'center',
        marginBottom: 20,
    },
    tierName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#111827',
    },
    tierPrice: {
        fontSize: 16,
        fontWeight: '600',
        marginTop: 4,
    },
    featuresList: {
        gap: 12,
        marginBottom: 24,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    featureText: {
        fontSize: 14,
        color: '#4B5563',
    },
    ctaButton: {
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: 'center',
    },
    ctaText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
        marginTop: 10,
        marginBottom: 30,
    },
    footerText: {
        fontSize: 12,
        color: '#6B7280',
    },
});
