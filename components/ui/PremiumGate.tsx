import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { LockIcon } from '../icons';
import Colors from '../../constants/Colors';
import { AnimatedButton } from './AnimatedButton';

interface PremiumGateProps {
    children: React.ReactNode;
    tier?: 'PRO_FARMER' | 'PRO_INVESTOR';
    title?: string;
    description?: string;
    showPreview?: boolean; // If true, shows blurred content behind lock
}

const TIER_LEVELS: Record<string, number> = {
    'FREE': 0,
    'PRO_FARMER': 1,
    'PRO_BUYER': 1,
    'PRO_INVESTOR': 2
};

export function PremiumGate({
    children,
    tier = 'PRO_FARMER',
    title = 'Pro Feature Locked',
    description = 'Upgrade to access this advanced feature.',
    showPreview = true
}: PremiumGateProps) {
    const { user } = useAuth();
    const router = useRouter();

    const userTier = user?.subscriptionTier || 'FREE';
    const hasAccess = (TIER_LEVELS[userTier] || 0) >= (TIER_LEVELS[tier] || 1);

    if (hasAccess) {
        return <>{children}</>;
    }

    return (
        <View style={styles.container}>
            {showPreview && (
                <View style={styles.previewContainer}>
                    {children}
                    <BlurView intensity={20} style={StyleSheet.absoluteFill} tint="light" />
                </View>
            )}

            <View style={[styles.lockOverlay, !showPreview && styles.solidOverlay]}>
                <View style={styles.iconBg}>
                    <LockIcon size={32} color={Colors.primary} />
                </View>
                <Text style={styles.title}>{title}</Text>
                <Text style={styles.description}>{description}</Text>

                <AnimatedButton
                    style={styles.upgradeBtn}
                    onPress={() => router.push('/premium/upgrade')}
                    haptic="medium"
                >
                    <Text style={styles.upgradeBtnText}>Upgrade to {tier.replace('_', ' ')}</Text>
                </AnimatedButton>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 16,
        minHeight: 200,
    },
    previewContainer: {
        opacity: 0.5,
    },
    lockOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        backgroundColor: 'rgba(255,255,255,0.6)',
    },
    solidOverlay: {
        backgroundColor: '#F9FAFB',
    },
    iconBg: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: '#DCFCE7',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 8,
        textAlign: 'center',
    },
    description: {
        fontSize: 14,
        color: '#6B7280',
        textAlign: 'center',
        marginBottom: 24,
        maxWidth: 260,
    },
    upgradeBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 12,
        elevation: 4,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    upgradeBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
});
