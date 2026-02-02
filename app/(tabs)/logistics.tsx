// Force rebuild
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    Image,
    Alert,
    TextInput
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../../constants/Colors';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import {
    Navigation,
    Package,
    MapPin,
    TrendingUp,
    Plus,
    Truck,
    CheckCircle2,
    User,
    ShieldCheck
} from '../../components/icons';
import { Skeleton } from '../../components/ui/Skeleton';
import { AnimatedButton } from '../../components/ui/AnimatedButton';

const CheckCircle = CheckCircle2;

const { width } = Dimensions.get('window');

const REQUESTS = [
    {
        id: '1',
        orderId: '#ORD-9921',
        from: 'Bo District (Gbo)',
        to: 'Freetown Central',
        distance: '250 km',
        load: '2.5 Tons (Rice)',
        price: 500000,
        fee_share: 425000,
        type: 'Produce Pickup',
        priority: 'Urgent',
        route_match: true,
    },
    {
        id: '2',
        orderId: '#ORD-8842',
        from: 'Waterloo',
        to: 'Kenema',
        distance: '310 km',
        load: '1.2 Tons (Fertilizer)',
        price: 650000,
        fee_share: 552500,
        type: 'Input Delivery',
        priority: 'Normal',
        route_match: false,
    },
];

const MY_TRIPS = [
    {
        id: 'T-101',
        status: 'IN_TRANSIT',
        from: 'Makeni',
        to: 'Freetown',
        load: '50 Bags Cassava',
        pickup_time: '10:30 AM',
        est_arrival: '2:30 PM',
        step: 2
    }
];

export default function LogisticsScreen() {
    const [activeTab, setActiveTab] = useState('Available');
    const [driverProfile, setDriverProfile] = useState({ vehicle: '3-Ton Truck', capacity: '3000kg', plate: 'SLE-229' });
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        // Simulate loading
        if (activeTab === 'Available') {
            setLoading(true);
            const timer = setTimeout(() => setLoading(false), 1500);
            return () => clearTimeout(timer);
        }
    }, [activeTab]);

    const handleAccept = () => {
        Alert.alert('Accept Job', 'Confirm pickup for this haul?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Confirm', onPress: () => {
                    setActiveTab('My Trips');
                    Alert.alert('Job Started', 'Navigate to pickup location.');
                }
            }
        ]);
    };

    const renderAvailable = () => (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <View style={styles.metricsBox}>
                <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Daily Load</Text>
                    <Text style={styles.metricValue}>0 Tons</Text>
                </View>
                <View style={styles.metricDivider} />
                <View style={styles.metricItem}>
                    <Text style={styles.metricLabel}>Wallet</Text>
                    <Text style={styles.metricValue}>Le 4.2M</Text>
                </View>
            </View>

            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Nearby Hauls</Text>
                <AnimatedButton variant="ghost" haptic="light" onPress={() => Alert.alert('Map', 'Opening Map View...')}><Text style={styles.mapText}>View Map</Text></AnimatedButton>
            </View>

            {loading ? (
                <View style={{ gap: 16 }}>
                    <Skeleton height={200} borderRadius={20} />
                    <Skeleton height={200} borderRadius={20} />
                </View>
            ) : (
                REQUESTS.map((request) => (
                    <TouchableOpacity key={request.id} style={styles.requestCard}>
                        <View style={styles.cardTop}>
                            <View style={[styles.typeBadge, { backgroundColor: request.type === 'Produce Pickup' ? '#DCFCE7' : '#DBEAFE' }]}>
                                <Text style={{ color: request.type === 'Produce Pickup' ? '#166534' : '#1E40AF', fontSize: 10, fontWeight: 'bold' }}>
                                    {request.type}
                                </Text>
                            </View>
                            {request.route_match && (
                                <View style={styles.matchTag}>
                                    <TrendingUp size={10} color="#fff" />
                                    <Text style={styles.matchTagText}>Route Match</Text>
                                </View>
                            )}
                            <Text style={styles.orderIdText}>{request.orderId}</Text>
                        </View>

                        <View style={styles.routeContainer}>
                            <View style={styles.routeIcons}>
                                <View style={[styles.dot, { backgroundColor: Colors.primary }]} />
                                <View style={styles.line} />
                                <MapPin size={16} color="#ef4444" />
                            </View>
                            <View style={styles.routeDetails}>
                                <Text style={styles.locationName}>{request.from}</Text>
                                <Text style={styles.distanceText}>{request.distance}</Text>
                                <Text style={styles.locationName}>{request.to}</Text>
                            </View>
                        </View>

                        <View style={styles.loadRow}>
                            <View style={styles.loadItem}>
                                <Package size={14} color="#6B7280" />
                                <Text style={styles.loadText}>{request.load}</Text>
                            </View>
                            <View style={styles.loadItem}>
                                <Truck size={14} color="#6B7280" />
                                <Text style={styles.loadText}>Fits your {driverProfile.vehicle}</Text>
                            </View>
                        </View>

                        <View style={styles.cardFooter}>
                            <View>
                                <Text style={styles.totalPriceLabel}>Your Earning</Text>
                                <Text style={styles.priceText}>Le {request.fee_share.toLocaleString()}</Text>
                                <Text style={styles.commissionText}>(includes 15% commission)</Text>
                            </View>
                            <AnimatedButton style={styles.bidBtn} onPress={handleAccept} haptic="success">
                                <Text style={styles.bidBtnText}>Request Haul</Text>
                            </AnimatedButton>
                        </View>
                    </TouchableOpacity>
                )))}
        </ScrollView>
    );

    const renderTrips = () => (
        <ScrollView contentContainerStyle={styles.content}>
            {MY_TRIPS.map(trip => (
                <Card key={trip.id} style={styles.tripCard}>
                    <View style={styles.tripHeader}>
                        <Text style={styles.tripId}>TRIP {trip.id}</Text>
                        <Badge variant="warning">In Transit</Badge>
                    </View>

                    <View style={styles.tripRoute}>
                        <Text style={styles.tripLoc}>{trip.from}</Text>
                        <TrendingUp size={16} color="#9CA3AF" />
                        <Text style={styles.tripLoc}>{trip.to}</Text>
                    </View>

                    <View style={styles.tracker}>
                        <View style={styles.trackStep}>
                            <View style={[styles.trackDot, styles.dotDone]}><CheckCircle2 size={12} color="#fff" /></View>
                            <Text style={styles.stepLabel}>Picked Up</Text>
                        </View>
                        <View style={[styles.trackLine, styles.lineDone]} />
                        <View style={styles.trackStep}>
                            <View style={[styles.trackDot, styles.dotActive]}><Truck size={12} color="#fff" /></View>
                            <Text style={[styles.stepLabel, { color: '#0369A1', fontWeight: 'bold' }]}>En Route</Text>
                        </View>
                        <View style={styles.trackLine} />
                        <View style={styles.trackStep}>
                            <View style={styles.trackDot} />
                            <Text style={styles.stepLabel}>Delivered</Text>
                        </View>
                    </View>

                    <AnimatedButton
                        style={styles.updateBtn}
                        onPress={() => Alert.alert('Update', 'Add Photo Proof or Update Location')}
                        haptic="medium"
                        variant="secondary"
                    >
                        <Text style={styles.updateBtnText}>Update Status / Add Photo</Text>
                    </AnimatedButton>
                </Card>
            ))}
        </ScrollView>
    );

    const renderProfile = () => (
        <ScrollView contentContainerStyle={styles.content}>
            <Card style={styles.profileCard}>
                <View style={styles.pHeader}>
                    <View style={styles.pAvatar}>
                        <User size={32} color="#fff" />
                    </View>
                    <View>
                        <Text style={styles.pName}>Saidu Kamara</Text>
                        <View style={styles.trustBadge}>
                            <ShieldCheck size={12} color="#166534" />
                            <Text style={styles.trustText}>Reliability: 98% (Top Rated)</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.vForm}>
                    <Text style={styles.vLabel}>Vehicle Type</Text>
                    <TextInput style={styles.vInput} value={driverProfile.vehicle} editable={isEditing} onChangeText={t => setDriverProfile(p => ({ ...p, vehicle: t }))} />

                    <Text style={styles.vLabel}>Max Capacity</Text>
                    <TextInput style={styles.vInput} value={driverProfile.capacity} editable={isEditing} onChangeText={t => setDriverProfile(p => ({ ...p, capacity: t }))} />

                    <Text style={styles.vLabel}>License Plate</Text>
                    <TextInput style={styles.vInput} value={driverProfile.plate} editable={isEditing} onChangeText={t => setDriverProfile(p => ({ ...p, plate: t }))} />
                </View>

                <AnimatedButton
                    style={styles.editBtn}
                    onPress={() => setIsEditing(!isEditing)}
                    haptic="light"
                >
                    <Text style={styles.editBtnText}>{isEditing ? 'Save Profile' : 'Edit Vehicle Details'}</Text>
                </AnimatedButton>
            </Card>
        </ScrollView>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={styles.headerIconWrapper}>
                        <View style={styles.headerIconContainer}>
                            <Truck size={28} color="#22C55E" />
                        </View>
                        <View>
                            <Text style={styles.headerTitle}>
                                <Text style={{ color: '#22C55E' }}>Agri</Text> <Text style={{ color: '#3B82F6' }}>Delivery</Text>
                            </Text>
                            <Text style={styles.headerSubtitle}>
                                <Text style={{ color: '#3B82F6', fontWeight: 'bold' }}>Logistics</Text> Partner App
                            </Text>
                        </View>
                    </View>
                    <AnimatedButton style={styles.statsBtn} onPress={() => { }} haptic="light">
                        <Navigation size={24} color={Colors.primary} />
                    </AnimatedButton>
                </View>

                <View style={styles.tabsRow}>
                    {['Available', 'My Trips', 'Profile'].map((tab) => (
                        <AnimatedButton
                            key={tab}
                            style={[styles.tab, activeTab === tab && styles.activeTab]}
                            onPress={() => setActiveTab(tab)}
                            haptic="light"
                            variant="ghost"
                        >
                            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                        </AnimatedButton>
                    ))}
                </View>
            </View>

            {activeTab === 'Available' && renderAvailable()}
            {activeTab === 'My Trips' && renderTrips()}
            {activeTab === 'Profile' && renderProfile()}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F3F4F6' },
    header: { paddingTop: 60, paddingBottom: 20, paddingHorizontal: 24, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
    headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
    statsBtn: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
    tabsRow: { flexDirection: 'row', gap: 12, marginTop: 10 },
    tab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.1)' },
    activeTab: { backgroundColor: '#fff' },
    tabText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
    activeTabText: { color: '#0369A1' },
    content: { padding: 20 },
    metricsBox: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 24, elevation: 4 },
    metricItem: { flex: 1, alignItems: 'center' },
    metricLabel: { fontSize: 11, color: '#6B7280', textTransform: 'uppercase', fontWeight: 'bold', marginBottom: 4 },
    metricValue: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
    metricDivider: { width: 1, height: '100%', backgroundColor: '#F3F4F6' },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
    mapText: { fontSize: 13, color: '#0EA5E9', fontWeight: 'bold' },
    /* Request Card */
    requestCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: '#E5E7EB' },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
    typeBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    matchTag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#0EA5E9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    matchTagText: { fontSize: 10, fontWeight: 'bold', color: '#fff' },
    orderIdText: { fontSize: 11, color: '#9CA3AF', fontFamily: 'monospace', marginLeft: 'auto' },
    routeContainer: { flexDirection: 'row', gap: 16, marginBottom: 20 },
    routeIcons: { alignItems: 'center', paddingVertical: 4 },
    dot: { width: 8, height: 8, borderRadius: 4 },
    line: { width: 2, height: 40, backgroundColor: '#E5E7EB', marginVertical: 4 },
    routeDetails: { flex: 1, justifyContent: 'space-between' },
    locationName: { fontSize: 15, fontWeight: 'bold', color: '#374151' },
    distanceText: { fontSize: 12, color: '#9CA3AF', marginVertical: 4 },
    loadRow: { flexDirection: 'row', gap: 20, marginBottom: 20, paddingVertical: 12, borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#F3F4F6' },
    loadItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    loadText: { fontSize: 13, color: '#4B5563', fontWeight: '500' },
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    totalPriceLabel: { fontSize: 10, color: '#6B7280', textTransform: 'uppercase', fontWeight: 'bold', marginBottom: 2 },
    priceText: { fontSize: 20, fontWeight: 'bold', color: Colors.primary },
    commissionText: { fontSize: 9, color: '#9CA3AF' },
    bidBtn: { backgroundColor: '#0369A1', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12 },
    bidBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
    /* Trip Card */
    tripCard: { padding: 20, borderRadius: 20, marginBottom: 16 },
    tripHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
    tripId: { fontSize: 14, fontWeight: 'bold', color: '#1F2937' },
    tripRoute: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
    tripLoc: { fontSize: 16, fontWeight: '600' },
    tracker: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
    trackStep: { alignItems: 'center', gap: 8 },
    trackDot: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#E5E7EB', justifyContent: 'center', alignItems: 'center' },
    dotDone: { backgroundColor: '#166534' },
    dotActive: { backgroundColor: '#0369A1' },
    trackLine: { flex: 1, height: 2, backgroundColor: '#E5E7EB', marginTop: -20 },
    lineDone: { backgroundColor: '#166534' },
    stepLabel: { fontSize: 10, color: '#6B7280' },
    updateBtn: { backgroundColor: '#F0F9FF', padding: 14, borderRadius: 12, alignItems: 'center' },
    updateBtnText: { color: '#0369A1', fontWeight: 'bold' },
    /* Profile */
    profileCard: { padding: 24, borderRadius: 24 },
    pHeader: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 24 },
    pAvatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#0369A1', justifyContent: 'center', alignItems: 'center' },
    pName: { fontSize: 20, fontWeight: 'bold', color: '#1F2937' },
    trustBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#DCFCE7', padding: 6, borderRadius: 8, marginTop: 4 },
    trustText: { fontSize: 11, fontWeight: 'bold', color: '#166534' },
    vForm: { gap: 12, marginBottom: 24 },
    vLabel: { fontSize: 12, color: '#6B7280', fontWeight: 'bold' },
    vInput: { backgroundColor: '#F9FAFB', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', fontSize: 14, color: '#1F2937' },
    editBtn: { backgroundColor: '#0369A1', padding: 16, borderRadius: 16, alignItems: 'center' },
    editBtnText: { color: '#fff', fontWeight: 'bold' },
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
        backgroundColor: '#F0FDF4',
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
});
