import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Dimensions,
    TextInput,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../../constants/Colors';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import {
    ShoppingBag,
    Search,
    Filter,
    Star,
    ChevronRight,
    Sprout,
    ShieldCheck
} from '../../components/icons';

const { width } = Dimensions.get('window');

const INPUTS = [
    {
        id: '1',
        name: 'Hybrid Maize Seeds',
        category: 'Seeds',
        price: 'Le 120,000',
        unit: '10kg Bag',
        rating: 4.8,
        reviews: 124,
        supplier: 'Sierra Seeds Ltd',
        image: 'https://images.unsplash.com/photo-1551373884-8a0750074df7?q=80&w=400&auto=format&fit=crop',
        featured: true,
    },
    {
        id: '2',
        name: 'NPK 15-15-15 Fertilizer',
        category: 'Fertilizer',
        price: 'Le 250,000',
        unit: '50kg Bag',
        rating: 4.5,
        reviews: 89,
        supplier: 'AgroPro SL',
        image: 'https://images.unsplash.com/photo-1595113333347-97507eb8b387?q=80&w=400&auto=format&fit=crop',
        featured: false,
    },
    {
        id: '3',
        name: 'Precision Knapsack Sprayer',
        category: 'Equipment',
        price: 'Le 450,000',
        unit: 'Single Unit',
        rating: 4.9,
        reviews: 56,
        supplier: 'Mechanized Farms',
        image: 'https://images.unsplash.com/photo-1516139008210-96e45dccd83b?q=80&w=400&auto=format&fit=crop', // Placeholder
        featured: false,
    },
];

export default function InputStoreScreen() {
    const router = useRouter();

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#1EB53A', '#059669']} style={styles.header}>
                <View style={styles.headerTop}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <ChevronRight size={20} color="#fff" style={{ transform: [{ rotate: '180deg' }] }} {...({} as any)} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Agri-Input Store</Text>
                    <TouchableOpacity style={styles.cartBtn}>
                        <ShoppingBag size={24} color="#fff" {...({} as any)} />
                        <View style={styles.cartBadge}><Text style={styles.cartBadgeText}>2</Text></View>
                    </TouchableOpacity>
                </View>

                <View style={styles.searchContainer}>
                    <Search size={20} color="#9CA3AF" {...({} as any)} />
                    <TextInput
                        placeholder="Search seeds, fertilizer, tools..."
                        placeholderTextColor="#9CA3AF"
                        style={styles.searchInput}
                    />
                    <TouchableOpacity style={styles.filterBtn}>
                        <Filter size={18} color={Colors.primary} {...({} as any)} />
                    </TouchableOpacity>
                </View>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.supportBanner}>
                    <ShieldCheck size={24} color="#166534" {...({} as any)} />
                    <View style={styles.supportTextContainer}>
                        <Text style={styles.supportTitle}>Government Certified</Text>
                        <Text style={styles.supportDesc}>All inputs are verified for quality and Sierra Leone soil compatibility.</Text>
                    </View>
                </View>

                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Featured Inputs</Text>
                    <Text style={styles.seeAll}>See All</Text>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.featuredScroll}>
                    {INPUTS.filter(i => i.featured).map(item => (
                        <TouchableOpacity key={item.id} style={styles.featuredCard}>
                            <Image source={{ uri: item.image }} style={styles.featuredImage} />
                            <View style={styles.featuredInfo}>
                                <Badge style={styles.itemCategory}>{item.category}</Badge>
                                <Text style={styles.itemName}>{item.name}</Text>
                                <View style={styles.priceRow}>
                                    <Text style={styles.itemPrice}>{item.price}</Text>
                                    <Text style={styles.itemUnit}>/ {item.unit}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                <Text style={styles.sectionTitle}>All Products</Text>
                <View style={styles.productsGrid}>
                    {INPUTS.map(item => (
                        <TouchableOpacity key={item.id} style={styles.productCard}>
                            <Image source={{ uri: item.image }} style={styles.productImage} />
                            <View style={styles.productInfo}>
                                <Text style={styles.productCategory}>{item.category}</Text>
                                <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
                                <View style={styles.ratingRow}>
                                    <Star size={12} color="#F59E0B" fill="#F59E0B" {...({} as any)} />
                                    <Text style={styles.ratingText}>{item.rating} ({item.reviews})</Text>
                                </View>
                                <Text style={styles.productPrice}>{item.price}</Text>
                                <TouchableOpacity style={styles.addBtn}>
                                    <Text style={styles.addBtnText}>Add to Cart</Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>
                    ))}
                </View>

                <Card style={styles.creditCard}>
                    <LinearGradient colors={['#F0FDF4', '#fff']} style={styles.creditGradient}>
                        <Sprout size={32} color={Colors.primary} {...({} as any)} />
                        <Text style={styles.creditTitle}>Need Input Credit?</Text>
                        <Text style={styles.creditDesc}>
                            Qualified farmers can pay 30% now and 70% at harvest. Backed by Agri Connect Finance.
                        </Text>
                        <TouchableOpacity style={styles.creditBtn}>
                            <Text style={styles.creditBtnText}>Check My Eligibility</Text>
                        </TouchableOpacity>
                    </LinearGradient>
                </Card>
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
        paddingTop: 60,
        paddingBottom: 24,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    cartBtn: {
        width: 44,
        height: 44,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cartBadge: {
        position: 'absolute',
        top: -5,
        right: -5,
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
        fontSize: 10,
        fontWeight: 'bold',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 52,
    },
    searchInput: {
        flex: 1,
        marginLeft: 12,
        fontSize: 15,
        color: '#111827',
    },
    filterBtn: {
        padding: 8,
        borderLeftWidth: 1,
        borderLeftColor: '#F3F4F6',
    },
    content: {
        padding: 20,
    },
    supportBanner: {
        flexDirection: 'row',
        backgroundColor: '#DCFCE7',
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        gap: 12,
        marginBottom: 24,
    },
    supportTextContainer: {
        flex: 1,
    },
    supportTitle: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#166534',
    },
    supportDesc: {
        fontSize: 12,
        color: '#166534',
        opacity: 0.8,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
    },
    seeAll: {
        fontSize: 14,
        color: Colors.primary,
        fontWeight: 'bold',
    },
    featuredScroll: {
        marginHorizontal: -20,
        paddingHorizontal: 20,
        marginBottom: 32,
    },
    featuredCard: {
        width: width * 0.7,
        backgroundColor: '#fff',
        borderRadius: 24,
        marginRight: 16,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
    },
    featuredImage: {
        width: '100%',
        height: 150,
    },
    featuredInfo: {
        padding: 16,
    },
    itemCategory: {
        backgroundColor: '#F0FDF4',
        color: Colors.primary,
        alignSelf: 'flex-start',
        marginBottom: 8,
        borderWidth: 0,
    },
    itemName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 4,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    itemPrice: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    itemUnit: {
        fontSize: 12,
        color: '#6B7280',
        marginLeft: 4,
    },
    productsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 16,
        marginTop: 16,
        marginBottom: 32,
    },
    productCard: {
        width: (width - 56) / 2,
        backgroundColor: '#fff',
        borderRadius: 20,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
    },
    productImage: {
        width: '100%',
        height: 120,
    },
    productInfo: {
        padding: 12,
    },
    productCategory: {
        fontSize: 10,
        color: '#9CA3AF',
        textTransform: 'uppercase',
        fontWeight: 'bold',
        marginBottom: 4,
    },
    productName: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#111827',
        marginBottom: 4,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 8,
    },
    ratingText: {
        fontSize: 11,
        color: '#6B7280',
    },
    productPrice: {
        fontSize: 15,
        fontWeight: 'bold',
        color: Colors.primary,
        marginBottom: 10,
    },
    addBtn: {
        backgroundColor: '#F3F4F6',
        paddingVertical: 8,
        borderRadius: 10,
        alignItems: 'center',
    },
    addBtnText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#374151',
    },
    creditCard: {
        padding: 0,
        borderRadius: 24,
        overflow: 'hidden',
        marginBottom: 40,
    },
    creditGradient: {
        padding: 24,
        alignItems: 'center',
        gap: 12,
    },
    creditTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#111827',
    },
    creditDesc: {
        fontSize: 14,
        color: '#4B5563',
        textAlign: 'center',
        lineHeight: 20,
    },
    creditBtn: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 16,
        marginTop: 8,
    },
    creditBtnText: {
        color: '#fff',
        fontWeight: 'bold',
    },
});
