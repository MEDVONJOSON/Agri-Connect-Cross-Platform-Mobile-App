import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Clock, ShieldAlert, ShieldCheck } from './icons';
import Colors from '../constants/Colors';

interface ProductCardProps {
    product: {
        id: number;
        product_name: string;
        price: string;
        quantity_available: string;
        unit: string;
        image_url?: string;
        status?: 'pending' | 'approved' | 'rejected' | string;
        is_verified?: boolean;
    };
    onPress: () => void;
    onAddToCart?: () => void;
}

export const ProductCard = ({ product, onPress, onAddToCart }: ProductCardProps) => {
    const formatPrice = (price: string) => {
        const num = parseFloat(price);
        return `Le ${num.toLocaleString()}`;
    };

    return (
        <TouchableOpacity style={styles.card} onPress={onPress}>
            <View style={styles.imageContainer}>
                <Image
                    source={{ uri: product.image_url || 'https://images.unsplash.com/photo-1595113333347-97507eb8b387?q=80&w=400' }}
                    style={styles.image}
                    resizeMode="cover"
                />
                {product.status === 'pending' && (
                    <View style={styles.pendingBadge}>
                        <Clock size={10} color="#fff" />
                        <Text style={styles.badgeText}>PENDING</Text>
                    </View>
                )}
                {product.status === 'rejected' && (
                    <View style={styles.rejectedBadge}>
                        <ShieldAlert size={10} color="#fff" />
                        <Text style={styles.badgeText}>REJECTED</Text>
                    </View>
                )}
                {product.is_verified && product.status === 'approved' && (
                    <View style={styles.verifiedBadge}>
                        <ShieldCheck size={10} color="#fff" />
                    </View>
                )}
            </View>

            <View style={styles.content}>
                <Text style={styles.title} numberOfLines={2}>{product.product_name}</Text>
                <Text style={styles.weight}>{product.quantity_available || '1 Pack'}</Text>

                <View style={styles.priceDisplay}>
                    <Text style={styles.price}>{formatPrice(product.price)}</Text>
                    <Text style={styles.unit}>per {product.unit || 'unit'}</Text>
                </View>

                {onAddToCart && (
                    <TouchableOpacity
                        style={styles.button}
                        onPress={() => {
                            onAddToCart();
                        }}
                    >
                        <Text style={styles.buttonText}>Add to cart</Text>
                    </TouchableOpacity>
                )}
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        width: '48%',
        backgroundColor: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 16,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    imageContainer: {
        height: 140,
        backgroundColor: '#F3F4F6',
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    content: {
        padding: 12,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 2,
    },
    weight: {
        fontSize: 13,
        color: '#9CA3AF',
        marginBottom: 12,
    },
    priceDisplay: {
        marginBottom: 12,
    },
    price: {
        fontSize: 18,
        fontWeight: '900',
        color: '#1F2937',
    },
    unit: {
        fontSize: 11,
        color: '#9CA3AF',
    },
    button: {
        backgroundColor: '#10B981',
        paddingVertical: 10,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
    },
    buttonText: {
        color: '#fff',
        fontSize: 15,
        fontWeight: '600',
    },
    pendingBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#CA8A04',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    rejectedBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#EF4444',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    verifiedBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: '#10B981',
        borderRadius: 12,
        padding: 4,
    },
    badgeText: {
        color: '#fff',
        fontSize: 9,
        fontWeight: 'bold',
    },
});
