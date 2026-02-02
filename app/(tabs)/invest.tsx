import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Image,
    Dimensions,
    Modal,
    Alert
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../../constants/Colors';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import {
    TrendingUp,
    MapPin,
    Clock,
    ShieldCheck,
    ChevronRight,
    Sprout,
    Users,
    PieChart,
    FileCheck,
    Camera,
    AlertCircle,
    Lock,
    Check
} from '../../components/icons';
import { PremiumGate } from '../../components/ui/PremiumGate';

const { width } = Dimensions.get('window');

// --- Mock Data ---

const PROJECTS = [
    {
        id: '1',
        title: 'Season 2 Ginger Plantation',
        location: 'Kenema District',
        roi: '18% - 22%',
        duration: '8 Months',
        fundingGoal: 'Le 150M',
        funded: '85%',
        risk: 'Low',
        ai_risk: 'A+',
        category: 'Commercial Crop',
        is_voice_verified: true,
        is_gps_verified: true,
        image: 'https://images.unsplash.com/photo-1615485242231-1587ca525fd8?q=80&w=400&auto=format&fit=crop',
        useOfFunds: [
            { label: 'Seeds (High Yield)', value: 40, color: '#16A34A' },
            { label: 'Labor & Tools', value: 30, color: '#2563EB' },
            { label: 'Fertilizer', value: 20, color: '#EA580C' },
            { label: 'Logistics', value: 10, color: '#9333EA' },
        ],
        smartContractParams: {
            milestones: [
                { stage: 'Funding Complete', status: 'pending', date: 'Feb 10' },
                { stage: 'Planting Verified', status: 'locked', date: 'Mar 01' },
                { stage: 'Mid-Season Check', status: 'locked', date: 'Jun 15' },
                { stage: 'Harvest & Sale', status: 'locked', date: 'Oct 30' },
            ],
            escrow_status: 'Active'
        },
        updates: [
            { id: 1, date: 'Jan 20', type: 'activity', text: 'Soil preparation completed. pH verified at 6.5.' },
            { id: 2, date: 'Jan 25', type: 'photo', text: 'Uploaded site survey photos.', items: 3 }
        ]
    },
    {
        id: '2',
        title: 'Poultry Expansion Project',
        location: 'Waterloo',
        roi: '15% - 18%',
        duration: '12 Months',
        fundingGoal: 'Le 80M',
        funded: '42%',
        risk: 'Medium',
        ai_risk: 'B+',
        category: 'Livestock',
        is_voice_verified: true,
        is_gps_verified: false,
        image: 'https://images.unsplash.com/photo-1516139008210-96e45dccd83b?q=80&w=400&auto=format&fit=crop',
        useOfFunds: [
            { label: 'Chicks', value: 25, color: '#EAB308' },
            { label: 'Feed Stock', value: 45, color: '#EA580C' },
            { label: 'Housing Upgrade', value: 30, color: '#4B5563' },
        ],
        smartContractParams: { milestones: [], escrow_status: 'Inactive' },
        updates: []
    },
];

const MY_PORTFOLIO = {
    totalInvested: 'Le 45,000,000',
    currentValue: 'Le 48,200,000',
    roi: '+7.1%',
    activeProjects: 2,
    nextPayout: 'Feb 15, 2026'
};

export default function InvestScreen() {
    const router = useRouter();
    const [viewMode, setViewMode] = useState<'BROWSE' | 'DASHBOARD' | 'DETAIL'>('BROWSE');
    const [selectedProject, setSelectedProject] = useState<any>(null);

    const handleProjectClick = (project: any) => {
        setSelectedProject(project);
        setViewMode('DETAIL');
    };

    const renderBrowse = () => (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>High Transparency Projects</Text>
                <TouchableOpacity><Text style={styles.seeAll}>Filter</Text></TouchableOpacity>
            </View>

            {PROJECTS.map((project) => (
                <TouchableOpacity key={project.id} style={styles.projectCard} onPress={() => handleProjectClick(project)}>
                    <Image source={{ uri: project.image }} style={styles.projectImage} />
                    <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.imageOverlay} />

                    <View style={styles.cardHeader}>
                        <Badge style={styles.categoryBadge}>{project.category}</Badge>
                        <View style={[styles.riskBadge, { backgroundColor: project.risk === 'Low' ? '#059669' : '#D97706' }]}>
                            <Text style={styles.riskText}>AI Grade: {project.ai_risk}</Text>
                        </View>
                    </View>

                    <View style={styles.cardContent}>
                        <Text style={styles.projectTitle}>{project.title}</Text>
                        <View style={styles.trustVerificationRow}>
                            {project.is_voice_verified && (
                                <View style={styles.trustTag}>
                                    <ShieldCheck size={10} color="#0EA5E9" />
                                    <Text style={styles.trustTagText}>Voice Verified</Text>
                                </View>
                            )}
                            {project.is_gps_verified && (
                                <View style={styles.trustTag}>
                                    <MapPin size={10} color="#0EA5E9" />
                                    <Text style={styles.trustTagText}>GPS Plotted</Text>
                                </View>
                            )}
                        </View>

                        <View style={styles.metricsGrid}>
                            <View style={styles.metricBox}>
                                <Text style={styles.metricLabel}>Est. Return</Text>
                                <Text style={styles.metricValue}>{project.roi}</Text>
                            </View>
                            <View style={styles.metricBox}>
                                <Text style={styles.metricLabel}>Goal</Text>
                                <Text style={styles.metricValue}>{project.fundingGoal}</Text>
                            </View>
                        </View>

                        <View style={styles.progressSection}>
                            <View style={styles.progressHeader}>
                                <Text style={styles.progressLabel}>Funding Progress</Text>
                                <Text style={styles.progressPercent}>{project.funded}</Text>
                            </View>
                            <View style={styles.progressBarBg}>
                                <View style={[styles.progressBarFill, { width: project.funded as any }]} />
                            </View>
                        </View>
                    </View>
                </TouchableOpacity>
            ))}
        </ScrollView>
    );

    const renderDashboard = () => (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <Card style={styles.portfolioCard}>
                <Text style={styles.portfolioTitle}>My Portfolio</Text>
                <View style={styles.portfolioRow}>
                    <View>
                        <Text style={styles.portfolioLabel}>Total Invested</Text>
                        <Text style={styles.portfolioValue}>{MY_PORTFOLIO.totalInvested}</Text>
                    </View>
                    <View style={styles.roiTag}>
                        <TrendingUp size={16} color="#15803d" />
                        <Text style={styles.roiText}>{MY_PORTFOLIO.roi}</Text>
                    </View>
                </View>
                <View style={styles.portfolioDivider} />
                <View style={styles.portfolioStats}>
                    <View style={styles.pStat}>
                        <Text style={styles.pStatValue}>{MY_PORTFOLIO.activeProjects}</Text>
                        <Text style={styles.pStatLabel}>Active Farms</Text>
                    </View>
                    <View style={styles.pStat}>
                        <Text style={styles.pStatValue}>Le 3.2M</Text>
                        <Text style={styles.pStatLabel}>Est. Earnings</Text>
                    </View>
                </View>
            </Card>

            <Text style={styles.sectionTitle}>Active Investments</Text>
            {/* Mock Active Investment */}
            <Card style={styles.activeInvCard}>
                <View style={styles.activeInvHeader}>
                    <Text style={styles.activeInvTitle}>Season 2 Ginger (Kenema)</Text>
                    <Badge variant="default" style={{ borderColor: '#22c55e', borderWidth: 1, backgroundColor: 'transparent' }}><Text style={{ color: '#22c55e', fontSize: 10 }}>On Track</Text></Badge>
                </View>
                <View style={styles.timelinePreview}>
                    <View style={styles.timelineLine} />
                    <View style={[styles.timelineDot, styles.dotDone]} />
                    <View style={[styles.timelineDot, styles.dotDone, { left: '33%' }]} />
                    <View style={[styles.timelineDot, styles.dotActive, { left: '66%' }]} />
                    <View style={[styles.timelineDot, { left: '100%' }]} />
                </View>
                <Text style={styles.stageText}>Current Stage: Growth Phase Monitoring</Text>
                <TouchableOpacity style={styles.detailsBtn} onPress={() => { setSelectedProject(PROJECTS[0]); setViewMode('DETAIL'); }}>
                    <Text style={styles.detailsBtnText}>View Full Report</Text>
                </TouchableOpacity>
            </Card>
        </ScrollView>
    );

    const renderProjectDetail = () => {
        if (!selectedProject) return null;
        return (
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <TouchableOpacity style={styles.backBtn} onPress={() => setViewMode('BROWSE')}>
                    <Text style={styles.backText}>← Back to Projects</Text>
                </TouchableOpacity>

                <Image source={{ uri: selectedProject.image }} style={styles.detailImage} />

                <View style={styles.detailHeader}>
                    <Text style={styles.detailTitle}>{selectedProject.title}</Text>
                    <View style={styles.detailMetaRow}>
                        <MapPin size={14} color="#6B7280" />
                        <Text style={styles.detailMeta}>{selectedProject.location}</Text>
                        <View style={styles.metaDot} />
                        <Clock size={14} color="#6B7280" />
                        <Text style={styles.detailMeta}>{selectedProject.duration}</Text>
                    </View>
                </View>

                {/* Trust & Risk */}
                <PremiumGate
                    tier="PRO_INVESTOR"
                    title="Deep Risk Analysis Locked"
                    description="Upgrade to Pro Investor to see AI-generated soil risk scores and farmer credit history."
                >
                    <Card style={styles.riskCard}>
                        <View style={styles.riskHeader}>
                            <AlertCircle size={20} color={selectedProject.risk === 'Low' ? '#16A34A' : '#D97706'} />
                            <Text style={styles.riskTitle}>Risk Assessment: {selectedProject.risk}</Text>
                        </View>
                        <Text style={styles.riskDesc}>
                            AI verification confirms optimal soil conditions. Farmer has 5+ years of verified yield history.
                        </Text>
                    </Card>
                </PremiumGate>

                {/* Use of Funds */}
                <Card style={styles.fundsCard}>
                    <View style={styles.cardSectionHeader}>
                        <PieChart size={20} color="#4F46E5" />
                        <Text style={styles.cardSectionTitle}>Use of Funds</Text>
                    </View>
                    <View style={styles.fundsList}>
                        {selectedProject.useOfFunds?.map((fund: any, i: number) => (
                            <View key={i} style={styles.fundItem}>
                                <View style={[styles.fundColor, { backgroundColor: fund.color }]} />
                                <Text style={styles.fundLabel}>{fund.label}</Text>
                                <Text style={styles.fundValue}>{fund.value}%</Text>
                            </View>
                        ))}
                    </View>
                </Card>

                {/* Smart Contract Visualization */}
                <PremiumGate
                    tier="PRO_INVESTOR"
                    title="Smart Contract Audit"
                    description="View real-time blockchain escrow status and milestone verification logs."
                    showPreview={false}
                >
                    <Card style={styles.contractCard}>
                        <View style={styles.cardSectionHeader}>
                            <FileCheck size={20} color="#10B981" />
                            <Text style={styles.cardSectionTitle}>Smart Contract Status</Text>
                        </View>
                        <View style={styles.escrowBanner}>
                            <Lock size={14} color="#15803d" />
                            <Text style={styles.escrowText}>Funds held in Escrow until verification</Text>
                        </View>
                        <View style={styles.milestones}>
                            {selectedProject.smartContractParams?.milestones.map((m: any, i: number) => (
                                <View key={i} style={styles.milestoneRow}>
                                    <View style={[styles.mStatus, m.status === 'pending' ? styles.mPending : styles.mLocked]}>
                                        {m.status === 'locked' ? <Lock size={12} color="#6B7280" /> : <Check size={12} color="#fff" />}
                                    </View>
                                    <View style={styles.mContent}>
                                        <Text style={styles.mStage}>{m.stage}</Text>
                                        <Text style={styles.mDate}>{m.date}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                    </Card>
                </PremiumGate>

                {/* Monitoring Updates */}
                {selectedProject.updates.length > 0 && (
                    <View>
                        <Text style={styles.sectionTitle}>Live Activity Feed</Text>
                        {selectedProject.updates.map((u: any) => (
                            <Card key={u.id} style={styles.updateCard}>
                                <View style={styles.updateHeader}>
                                    <View style={styles.updateIcon}>
                                        {u.type === 'photo' ? <Camera size={16} color="#fff" /> : <Sprout size={16} color="#fff" />}
                                    </View>
                                    <Text style={styles.updateDate}>{u.date}</Text>
                                </View>
                                <Text style={styles.updateText}>{u.text}</Text>
                                {u.type === 'photo' && (
                                    <View style={styles.photoPlaceholder}>
                                        <Text style={{ color: '#9CA3AF' }}>+ {u.items} Photos Verified</Text>
                                    </View>
                                )}
                            </Card>
                        ))}
                    </View>
                )}

                <TouchableOpacity style={styles.investActionBtn} onPress={() => Alert.alert('Invest', 'Investment flow would open here.')}>
                    <Text style={styles.investActionText}>Invest Now</Text>
                    <Text style={styles.investActionSub}>Includes 5% Platform Fee</Text>
                </TouchableOpacity>

                <View style={{ height: 40 }} />
            </ScrollView>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={styles.headerIconWrapper}>
                        <View style={styles.headerIconContainer}>
                            <TrendingUp size={28} color="#22C55E" />
                        </View>
                        <View>
                            <Text style={styles.headerTitle}>
                                <Text style={{ color: '#22C55E' }}>Agri</Text> <Text style={{ color: '#3B82F6' }}>Invest</Text>
                            </Text>
                            <Text style={styles.headerSubtitle}>
                                Fund <Text style={{ color: '#22C55E', fontWeight: 'bold' }}>local farms</Text> and earn <Text style={{ color: '#3B82F6', fontWeight: 'bold' }}>returns</Text>
                            </Text>
                        </View>
                    </View>
                    <View style={styles.toggleContainer}>
                        <TouchableOpacity
                            style={[styles.toggleBtn, viewMode === 'BROWSE' && styles.toggleActive]}
                            onPress={() => setViewMode('BROWSE')}
                        >
                            <Text style={[styles.toggleText, viewMode === 'BROWSE' && styles.toggleTextActive]}>Browse</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleBtn, viewMode === 'DASHBOARD' && styles.toggleActive]}
                            onPress={() => setViewMode('DASHBOARD')}
                        >
                            <Text style={[styles.toggleText, viewMode === 'DASHBOARD' && styles.toggleTextActive]}>My Portfolio</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {viewMode === 'BROWSE' && renderBrowse()}
            {viewMode === 'DASHBOARD' && renderDashboard()}
            {viewMode === 'DETAIL' && renderProjectDetail()}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        padding: 24,
        paddingTop: 60,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    headerTop: { marginBottom: 16 },
    headerTitle: { fontSize: 28, fontWeight: '900', color: Colors.text, letterSpacing: -1 },
    headerSubtitle: { fontSize: 14, color: Colors.textSecondary, marginTop: 4 },
    toggleContainer: { flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 12, padding: 4, marginTop: 16 },
    toggleBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 10 },
    toggleActive: { backgroundColor: '#fff' },
    toggleText: { color: 'rgba(255,255,255,0.8)', fontWeight: '600' },
    toggleTextActive: { color: '#4338ca', fontWeight: 'bold' },
    scrollContent: { padding: 20 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
    seeAll: { fontSize: 14, color: '#6366f1', fontWeight: 'bold' },
    /* Project Card */
    projectCard: { backgroundColor: '#fff', borderRadius: 24, overflow: 'hidden', marginBottom: 24, elevation: 4 },
    projectImage: { width: '100%', height: 180 },
    imageOverlay: { position: 'absolute', top: 0, left: 0, right: 0, height: 180 },
    cardHeader: { position: 'absolute', top: 16, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
    categoryBadge: { backgroundColor: 'rgba(99, 102, 241, 0.9)', borderColor: 'transparent' },
    riskBadge: { backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
    riskText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
    cardContent: { padding: 20 },
    projectTitle: { fontSize: 20, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
    trustVerificationRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
    trustTag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#F0F9FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, borderWidth: 1, borderColor: '#BAE6FD' },
    trustTagText: { fontSize: 10, fontWeight: 'bold', color: '#0369A1' },
    metricsGrid: { flexDirection: 'row', gap: 12, marginBottom: 20 },
    metricBox: { flex: 1, backgroundColor: '#F9FAFB', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#F3F4F6' },
    metricLabel: { fontSize: 10, color: '#9CA3AF', textTransform: 'uppercase', fontWeight: 'bold', marginBottom: 4 },
    metricValue: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
    progressSection: { marginBottom: 8 },
    progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
    progressLabel: { fontSize: 12, color: '#4B5563', fontWeight: '500' },
    progressPercent: { fontSize: 12, fontWeight: 'bold', color: '#6366f1' },
    progressBarBg: { height: 8, backgroundColor: '#F3F4F6', borderRadius: 4, overflow: 'hidden' },
    progressBarFill: { height: '100%', backgroundColor: '#6366f1', borderRadius: 4 },
    /* Dashboard */
    portfolioCard: { backgroundColor: '#fff', borderRadius: 24, padding: 20, marginBottom: 24 },
    portfolioTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 16 },
    portfolioRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    portfolioLabel: { fontSize: 12, color: '#6B7280', marginBottom: 4 },
    portfolioValue: { fontSize: 24, fontWeight: 'bold', color: '#111827' },
    roiTag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#DCFCE7', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    roiText: { fontSize: 12, fontWeight: 'bold', color: '#15803d' },
    portfolioDivider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 16 },
    portfolioStats: { flexDirection: 'row', justifyContent: 'space-around' },
    pStat: { alignItems: 'center' },
    pStatValue: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
    pStatLabel: { fontSize: 12, color: '#6B7280', marginTop: 2 },
    activeInvCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 16 },
    activeInvHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    activeInvTitle: { fontSize: 14, fontWeight: 'bold', color: '#1F2937' },
    timelinePreview: { height: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 12, position: 'relative' },
    timelineLine: { position: 'absolute', left: 0, right: 0, height: 2, backgroundColor: '#E5E7EB' },
    timelineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D1D5DB', position: 'absolute' },
    dotDone: { backgroundColor: '#22c55e' },
    dotActive: { backgroundColor: '#EAB308', width: 12, height: 12, borderRadius: 6, top: -2, borderWidth: 2, borderColor: '#fff' },
    stageText: { fontSize: 12, color: '#4B5563', marginBottom: 16 },
    detailsBtn: { alignSelf: 'flex-start' },
    detailsBtnText: { color: '#6366f1', fontWeight: 'bold', fontSize: 13 },
    /* Detail View */
    backBtn: { marginBottom: 16 },
    backText: { color: '#6366f1', fontWeight: 'bold' },
    detailImage: { width: '100%', height: 200, borderRadius: 20, marginBottom: 16 },
    detailHeader: { marginBottom: 20 },
    detailTitle: { fontSize: 24, fontWeight: 'bold', color: '#111827', marginBottom: 8 },
    detailMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    detailMeta: { color: '#6B7280' },
    metaDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#D1D5DB' },
    cardSectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
    cardSectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#1F2937' },
    riskCard: { backgroundColor: '#F0FDF4', padding: 16, borderRadius: 16, marginBottom: 16, borderColor: '#DCFCE7', borderWidth: 1 },
    riskHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    riskTitle: { fontSize: 14, fontWeight: 'bold', color: '#166534' },
    riskDesc: { fontSize: 13, color: '#166534', lineHeight: 20 },
    fundsCard: { padding: 20, borderRadius: 20, marginBottom: 16 },
    fundsList: { gap: 12 },
    fundItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    fundColor: { width: 12, height: 12, borderRadius: 4 },
    fundLabel: { flex: 1, fontSize: 14, color: '#374151' },
    fundValue: { fontSize: 14, fontWeight: 'bold', color: '#111827' },
    contractCard: { padding: 20, borderRadius: 20, marginBottom: 16 },
    escrowBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#DCFCE7', padding: 10, borderRadius: 8, marginBottom: 16 },
    escrowText: { color: '#166534', fontSize: 12, fontWeight: '600' },
    milestones: { gap: 16, marginLeft: 8, borderLeftWidth: 1, borderLeftColor: '#E5E7EB', paddingLeft: 16 },
    milestoneRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    mStatus: { width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginLeft: -28 },
    mPending: { backgroundColor: '#4F46E5', borderWidth: 2, borderColor: '#fff' },
    mLocked: { backgroundColor: '#E5E7EB', borderWidth: 2, borderColor: '#fff' },
    mContent: { flex: 1 },
    mStage: { fontSize: 14, fontWeight: '500', color: '#374151' },
    mDate: { fontSize: 12, color: '#9CA3AF' },
    updateCard: { padding: 16, borderRadius: 16, marginBottom: 12, backgroundColor: '#fff', borderLeftWidth: 4, borderLeftColor: '#6366f1' },
    updateHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
    updateIcon: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#6366f1', justifyContent: 'center', alignItems: 'center' },
    updateDate: { fontSize: 12, color: '#6B7280' },
    updateText: { fontSize: 14, color: '#374151', lineHeight: 20 },
    photoPlaceholder: { height: 100, backgroundColor: '#F3F4F6', borderRadius: 8, marginTop: 12, justifyContent: 'center', alignItems: 'center' },
    investActionBtn: { backgroundColor: '#4F46E5', borderRadius: 20, padding: 16, alignItems: 'center', marginTop: 8 },
    investActionText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    investActionSub: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 4 },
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
