import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    RefreshControl,
    Alert,
    Modal,
    Image,
    ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { apiClient } from '../../../lib/api';
import { useMarketplaceStore } from '../../../hooks/useMarketplaceStore';
import { useCartStore } from '../../../hooks/useCartStore';
import { useAuth } from '../../../contexts/AuthContext';
import Colors from '../../../constants/Colors';
import { LinearGradient } from 'expo-linear-gradient';
import {
    Search,
    Filter,
    MapPin,
    ShoppingCart,
    Plus,
    ChevronRight,
    ShieldCheck,
    ShieldAlert,
    Star,
    Tag,
    Clock,
    Package,
    Camera,
    ImageIcon as ImageIconIcon
} from '../../../components/icons';
import { Skeleton } from '../../../components/ui/Skeleton';
import { AnimatedButton } from '../../../components/ui/AnimatedButton';
import { ProductCard } from '../../../components/ProductCard';
import { CategoryTab } from '../../../components/CategoryTab';
import { FilterButton } from '../../../components/FilterButton';

interface Product {
    id: number;
    product_name: string;
    price: string;
    suggested_price?: string; // Price Intelligence
    category: string;
    unit: string;
    quantity_available: string;
    seller_name: string;
    seller_id: string;
    seller_location: string;
    district: string;
    chiefdom?: string;
    is_verified?: boolean; // Trust Factor
    description?: string;
    image_url?: string;
}

export default function MarketplaceScreen() {
    const router = useRouter();
    const { mode, filter } = useLocalSearchParams();
    const { user } = useAuth();
    const { products, loading, fetchProducts, lastUpdated, error, addProduct } = useMarketplaceStore();
    const { addToCart, items } = useCartStore();
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [showVerifiedOnly, setShowVerifiedOnly] = useState(false);
    const [showMyListings, setShowMyListings] = useState(false);
    const [showInquiryModal, setShowInquiryModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [inquiryForm, setInquiryForm] = useState({
        buyer_name: '',
        buyer_email: '',
        buyer_phone: '',
        message: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [showSellModal, setShowSellModal] = useState(false);
    const [sellForm, setSellForm] = useState({
        name: '',
        price: '',
        quantity: '',
        unit: 'kg',
        location: user?.location || '',
        category: 'Crops',
        image: null as string | null
    });

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.8,
        });

        if (!result.canceled) {
            setSellForm({ ...sellForm, image: result.assets[0].uri });
        }
    };

    const handleSellSubmit = async () => {
        if (!sellForm.name || !sellForm.price) {
            Alert.alert('Error', 'Please enter product name and price');
            return;
        }
        setSubmitting(true);

        try {
            await addProduct({
                product_name: sellForm.name,
                price: sellForm.price,
                quantity_available: sellForm.quantity || '1',
                category: sellForm.category || 'Crops',
                unit: sellForm.unit,
                seller_name: user?.name || 'Farmer',
                seller_phone: user?.phone || '',
                seller_id: user?.phone || user?.id || 'guest',
                seller_location: sellForm.location || user?.location || 'Sierra Leone',
                district: user?.location || 'Sierra Leone',
                description: 'Fresh from the farm',
                image_url: sellForm.image || '',
                is_verified: false
            });

            setShowSellModal(false);
            setSellForm({ name: '', price: '', quantity: '', unit: 'kg', location: user?.location || '', category: 'Crops', image: null });
            Alert.alert('Success', 'Your produce is now live on the marketplace!');
            setShowMyListings(true);
            setSelectedCategory('All');
        } catch (error) {
            Alert.alert('Error', 'Failed to list product. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const categories = ['All', 'Crops', 'Livestock', 'Processed Goods', 'Agri-Inputs', 'Equipment'];

    useEffect(() => {
        if (products.length === 0) {
            fetchProducts();
        }
    }, []);

    // Trigger Sell Modal if mode=sell
    useEffect(() => {
        if (mode === 'sell') {
            setTimeout(() => setShowSellModal(true), 500);
        }
        if (filter === 'mine') {
            setShowMyListings(true);
        }
    }, [mode, filter]);

    useEffect(() => {
        filterProducts();
    }, [searchQuery, selectedCategory, products, showVerifiedOnly, showMyListings]);

    const filterProducts = () => {
        let filtered = [...products];

        // 1. Status Filter: Only show approved items to public
        // If showing "My Listings", show everything (pending, approved, rejected)
        if (!showMyListings) {
            filtered = filtered.filter(p => p.status === 'approved');
            // Note: If data is from old cache without status, we assume it's approved (handled in store)
        }

        if (selectedCategory !== 'All') {
            filtered = filtered.filter((p) => p.category === selectedCategory);
        }
        if (showVerifiedOnly) {
            filtered = filtered.filter((p) => p.is_verified);
        }
        if (showMyListings) {
            const myId = user?.phone || user?.id;
            const myName = user?.name;
            filtered = filtered.filter((p) =>
                (myId && p.seller_id === myId) ||
                (myName && p.seller_name === myName)
            );
        }
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(
                (p) =>
                    p.product_name.toLowerCase().includes(query) ||
                    p.seller_location.toLowerCase().includes(query) ||
                    p.district.toLowerCase().includes(query)
            );
        }
        setFilteredProducts(filtered);
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchProducts();
        setRefreshing(false);
    };

    const formatPrice = (price: string) => {
        const num = parseFloat(price);
        return `Le ${num.toLocaleString()}`;
    };

    const getTimeAgo = (timestamp: number | null) => {
        if (!timestamp) return '';
        const seconds = Math.floor((Date.now() - timestamp) / 1000);
        if (seconds < 60) return 'Just now';
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        return new Date(timestamp).toLocaleDateString();
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={styles.headerIconWrapper}>
                        <View style={styles.headerIconContainer}>
                            <View style={styles.logoDiamond}>
                                <Text style={styles.logoM}>M</Text>
                            </View>
                        </View>
                        <View>
                            <Text style={styles.headerTitle}>
                                MARKETPLACE
                            </Text>
                            <Text style={styles.headerSubtitle}>
                                Buy and sell <Text style={{ color: '#22C55E', fontWeight: 'bold' }}>verified</Text> farm products
                            </Text>
                        </View>
                    </View>
                    <TouchableOpacity
                        style={styles.headerIconBtn}
                        onPress={() => router.push('/marketplace/cart')}
                    >
                        <ShoppingCart size={22} color={Colors.primary} strokeWidth={2.5} />
                        {items.length > 0 && (
                            <View style={styles.cartBadgeSmall}>
                                <Text style={styles.cartBadgeTextSmall}>{items.length}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>

                <View style={styles.searchSection}>
                    <View style={styles.searchContainer}>
                        <Search size={20} color="#666" />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search rice, tools, or land..."
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholderTextColor="#999"
                        />
                    </View>
                    <FilterButton
                        isActive={showVerifiedOnly}
                        onPress={() => setShowVerifiedOnly(!showVerifiedOnly)}
                    />
                </View>

                {error && (
                    <View style={styles.offlineBanner}>
                        <Clock size={12} color="#fff" />
                        <Text style={styles.offlineText}>Browsing Cached Data (Last Sync: {getTimeAgo(lastUpdated)})</Text>
                    </View>
                )}
            </View>

            <View style={styles.categoryBar}>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.categoryContent}
                >
                    {categories.map((category) => (
                        <CategoryTab
                            key={category}
                            label={category}
                            isActive={selectedCategory === category}
                            onPress={() => setSelectedCategory(category)}
                        />
                    ))}
                </ScrollView>
            </View>

            <ScrollView
                style={styles.productsContainer}
                contentContainerStyle={styles.productsContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                showsVerticalScrollIndicator={false}
            >
                {/* Helper Banner based on Category */}
                <View style={styles.heroBanner}>
                    <Image
                        source={{
                            uri: selectedCategory === 'Livestock'
                                ? 'https://images.unsplash.com/photo-1516467508483-a7212febe31a?q=80&w=800'
                                : selectedCategory === 'Crops'
                                    ? 'https://images.unsplash.com/photo-1464226184884-fa280b87c399?q=80&w=800'
                                    : 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?q=80&w=800'
                        }}
                        style={styles.heroImage}
                        resizeMode="cover"
                    />
                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.7)']} style={styles.heroOverlay}>
                        <Text style={styles.heroTitle}>{selectedCategory === 'All' ? 'Marketplace' : selectedCategory}</Text>
                    </LinearGradient>
                </View>

                <Text style={styles.sectionTitle}>{selectedCategory}</Text>

                {loading ? (
                    <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 20 }} />
                ) : filteredProducts.length === 0 ? (
                    <View style={styles.centerContainer}>
                        <Package size={64} color="#E5E7EB" />
                        <Text style={styles.emptyText}>No items found</Text>
                    </View>
                ) : (
                    <View style={styles.matrixGrid}>
                        {filteredProducts.map((product) => (
                            <ProductCard
                                key={product.id}
                                product={product}
                                onPress={() => router.push(`/(tabs)/marketplace/${product.id}` as any)}
                                onAddToCart={user?.role === 'buyer' ? () => {
                                    addToCart(product);
                                    Alert.alert('Success', `${product.product_name} added to cart!`);
                                } : undefined}
                            />
                        ))}
                    </View>
                )}
            </ScrollView>

            {/* SELL MODAL */}
            <Modal
                visible={showSellModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowSellModal(false)}
            >
                <View style={mystyles.modalOverlay}>
                    <View style={mystyles.modalContainer}>
                        <View style={mystyles.modalHeader}>
                            <Text style={mystyles.modalTitle}>List Your Produce</Text>
                            <TouchableOpacity onPress={() => setShowSellModal(false)}>
                                <Text style={mystyles.closeText}>Close</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView contentContainerStyle={mystyles.formContent}>
                            <TouchableOpacity style={mystyles.imagePicker} onPress={pickImage}>
                                {sellForm.image ? (
                                    <Image source={{ uri: sellForm.image }} style={mystyles.previewImage} resizeMode="cover" />
                                ) : (
                                    <View style={mystyles.pickerPlaceholder}>
                                        <Camera size={24} color="#64748B" />
                                        <Text style={mystyles.pickerText}>Add Product Photo</Text>
                                    </View>
                                )}
                            </TouchableOpacity>

                            <View style={mystyles.inputGroup}>
                                <Text style={mystyles.label}>What are you selling?</Text>
                                <TextInput
                                    style={mystyles.input}
                                    placeholder="e.g. Rice, Cassava, Palm Oil"
                                    value={sellForm.name}
                                    onChangeText={(t) => setSellForm({ ...sellForm, name: t })}
                                />
                            </View>

                            <View style={mystyles.row}>
                                <View style={[mystyles.inputGroup, { flex: 1 }]}>
                                    <Text style={mystyles.label}>Price (Le)</Text>
                                    <TextInput
                                        style={mystyles.input}
                                        placeholder="0.00"
                                        keyboardType="numeric"
                                        value={sellForm.price}
                                        onChangeText={(t) => setSellForm({ ...sellForm, price: t })}
                                    />
                                </View>
                                <View style={[mystyles.inputGroup, { flex: 1 }]}>
                                    <Text style={mystyles.label}>Quantity</Text>
                                    <TextInput
                                        style={mystyles.input}
                                        placeholder="e.g. 50kg"
                                        value={sellForm.quantity}
                                        onChangeText={(t) => setSellForm({ ...sellForm, quantity: t })}
                                    />
                                </View>
                            </View>

                            <View style={mystyles.inputGroup}>
                                <Text style={mystyles.label}>Category</Text>
                                <View style={mystyles.pillRow}>
                                    {['Crops', 'Livestock', 'Processed Goods', 'Agri-Inputs', 'Equipment'].map((cat) => (
                                        <TouchableOpacity
                                            key={cat}
                                            style={[mystyles.pill, sellForm.category === cat && mystyles.pillActive]}
                                            onPress={() => setSellForm({ ...sellForm, category: cat })}
                                        >
                                            <Text style={[mystyles.pillText, sellForm.category === cat && mystyles.pillTextActive]}>{cat}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View style={mystyles.inputGroup}>
                                <Text style={mystyles.label}>Unit</Text>
                                <View style={mystyles.pillRow}>
                                    {['kg', 'bag', 'liter', 'crate', 'bundle', 'unit'].map((u) => (
                                        <TouchableOpacity
                                            key={u}
                                            style={[mystyles.pill, sellForm.unit === u && mystyles.pillActive]}
                                            onPress={() => setSellForm({ ...sellForm, unit: u })}
                                        >
                                            <Text style={[mystyles.pillText, sellForm.unit === u && mystyles.pillTextActive]}>{u}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View style={mystyles.inputGroup}>
                                <Text style={mystyles.label}>Location</Text>
                                <View style={mystyles.locationInput}>
                                    <MapPin size={18} color="#64748B" />
                                    <TextInput
                                        style={[mystyles.input, { borderWidth: 0, flex: 1, marginBottom: 0 }]}
                                        placeholder="District / Town"
                                        value={sellForm.location}
                                        onChangeText={(t) => setSellForm({ ...sellForm, location: t })}
                                    />
                                </View>
                            </View>

                            <AnimatedButton
                                style={mystyles.submitBtn}
                                onPress={handleSellSubmit}
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <Text style={mystyles.submitBtnText}>Post Listing</Text>
                                )}
                            </AnimatedButton>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            <AnimatedButton
                style={styles.fab}
                onPress={() => setShowSellModal(true)}
                haptic="success"
            >
                <LinearGradient
                    colors={[Colors.primary, '#15803d']}
                    style={styles.fabGradient}
                >
                    <Plus size={24} color={Colors.white} />
                    <Text style={styles.fabText}>Sell</Text>
                </LinearGradient>
            </AnimatedButton>
        </View >
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    lastUpdatedText: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.7)',
        marginTop: 2,
        fontWeight: '500',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    headerActions: {
        flexDirection: 'row',
        gap: 12,
    },
    headerIconBtn: {
        backgroundColor: 'rgba(255,255,255,0.2)',
        padding: 10,
        borderRadius: 12,
    },
    searchSection: {
        flexDirection: 'row',
        gap: 12,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        paddingHorizontal: 16,
        marginTop: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 15,
        color: Colors.text,
    },

    categoryBar: {
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    categoryContent: {
        paddingHorizontal: 16,
        gap: 24,
    },

    heroBanner: {
        height: 160,
        margin: 16,
        borderRadius: 16,
        overflow: 'hidden',
        position: 'relative',
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    heroOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'flex-end',
        padding: 16,
    },
    heroTitle: {
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 4,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#111827',
        marginLeft: 16,
        marginBottom: 12,
    },
    productsContainer: {
        flex: 1,
    },
    productsContent: {
        paddingBottom: 100,
    },
    matrixGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 16,
        justifyContent: 'space-between',
        gap: 12,
    },


    safeBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: '#059669',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    pendingBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: '#CA8A04', // Yellow for Pending
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    rejectedBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: '#EF4444', // Red for Rejected
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    pendingText: {
        color: '#fff',
        fontSize: 9,
        fontWeight: 'bold',
    },
    safeBadgeText: {
        color: '#fff',
        fontSize: 9,
        fontWeight: 'bold',
    },
    riskBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: '#EF4444',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    riskBadgeText: {
        color: '#fff',
        fontSize: 9,
        fontWeight: 'bold',
    },
    trustScoreRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 6,
    },
    trustValue: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#111827',
    },
    txCount: {
        fontSize: 10,
        color: '#6B7280',
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    locBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    locText: {
        fontSize: 10,
        color: '#6B7280',
        fontWeight: '500',
    },
    offlineBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#374151',
        paddingVertical: 6,
        gap: 8,
        borderRadius: 8,
        marginTop: 12,
        marginHorizontal: 16,
    },
    offlineText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
    },

    productInfo: {
        padding: 12,
    },
    productName: {
        fontSize: 15,
        fontWeight: 'bold',
        color: Colors.text,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginTop: 4,
    },
    productPrice: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    unitText: {
        fontSize: 12,
        color: '#6B7280',
        marginLeft: 2,
    },
    sellerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 8,
    },
    sellerName: {
        fontSize: 12,
        color: '#6B7280',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    locationText: {
        fontSize: 12,
        color: '#9CA3AF',
    },
    stockStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#F3F4F6',
    },
    stockText: {
        fontSize: 11,
        fontWeight: '600',
        color: Colors.success,
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        borderRadius: 28,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
    },
    fabGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 14,
        borderRadius: 28,
        gap: 8,
    },
    fabText: {
        color: Colors.white,
        fontWeight: 'bold',
        fontSize: 16,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 100,
    },
    loadingText: {
        marginTop: 12,
        color: '#6B7280',
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#374151',
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 4,
    },
    skeletonContainer: {
        padding: 16,
        gap: 16,
    },
    skeletonRow: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 16,
    },
    header: {
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 24,
        backgroundColor: '#FFFFFF',
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
    },
    headerIconWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    headerIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 16,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: '900',
        color: '#111827',
        letterSpacing: -1,
    },
    headerSubtitle: {
        fontSize: 13,
        color: '#6B7280',
        marginTop: 2,
    },
    logoDiamond: {
        width: 32,
        height: 32,
        backgroundColor: '#22C55E',
        transform: [{ rotate: '45deg' }],
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 4,
    },
    logoM: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '900',
        transform: [{ rotate: '-45deg' }],
        marginTop: -2,
    },
    cartBadgeSmall: {
        position: 'absolute',
        top: -4,
        right: -4,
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
});

const mystyles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        height: '80%',
        padding: 24,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1E293B',
    },
    closeText: {
        fontSize: 16,
        color: '#64748B',
        fontWeight: '600',
    },
    formContent: {
        gap: 20,
        paddingBottom: 40,
    },
    imagePicker: {
        height: 180,
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        borderWidth: 2,
        borderColor: '#E2E8F0',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
        marginBottom: 8,
    },
    previewImage: {
        width: '100%',
        height: '100%',
    },
    pickerPlaceholder: {
        alignItems: 'center',
        gap: 8,
    },
    pickerText: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    inputGroup: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#475569',
    },
    input: {
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        padding: 14,
        fontSize: 16,
        color: '#1E293B',
        backgroundColor: '#F8FAFC',
    },
    row: {
        flexDirection: 'row',
        gap: 16,
    },
    locationInput: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 12,
        paddingHorizontal: 14,
        backgroundColor: '#F8FAFC',
        gap: 8,
    },
    submitBtn: {
        backgroundColor: '#16A34A',
        padding: 18,
        borderRadius: 16,
        alignItems: 'center',
        marginTop: 20,
    },
    submitBtnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    pillRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    pill: {
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: '#E2E8F0',
        backgroundColor: '#F8FAFC',
    },
    pillActive: {
        borderColor: '#16A34A',
        backgroundColor: '#F0FDF4',
    },
    pillText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748B',
    },
    pillTextActive: {
        color: '#16A34A',
    },
});
