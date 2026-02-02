import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    TextInput,
    Modal,
    Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '../../constants/Colors';
import { Card } from '../../components/ui/Card';
import {
    Plus,
    TrendingUp,
    Map,
    ShoppingBag,
    Clock,
    ChevronRight,
    TrendingDown,
    Sprout,
    DollarSign,
    Truck,
    UserCog,
    FileText,
    Briefcase,
    Landmark,
    Check,
    Share2,
    Lock
} from '../../components/icons';
import { PremiumGate } from '../../components/ui/PremiumGate';

const { width } = Dimensions.get('window');

const INPUT_CATEGORIES = [
    { id: 'seeds', label: 'Seeds', icon: Sprout, color: '#16A34A' },
    { id: 'fertilizer', label: 'Fertilizer', icon: ShoppingBag, color: '#EA580C' },
    { id: 'labor', label: 'Labor', icon: UserCog, color: '#2563EB' },
    { id: 'transport', label: 'Transport', icon: Truck, color: '#9333EA' },
    { id: 'other', label: 'Other', icon: DollarSign, color: '#6B7280' },
];

export default function RecordsScreen() {
    const [activeTab, setActiveTab] = useState('Overview');

    // State for Inputs
    const [inputs, setInputs] = useState([
        { id: 1, cat: 'seeds', label: 'Rice Seeds (NERICA)', amount: 450000, date: 'Jan 15' },
        { id: 2, cat: 'fertilizer', label: 'NPK 15-15-15', amount: 600000, date: 'Feb 02' },
    ]);
    const [showInputModal, setShowInputModal] = useState(false);
    const [newInput, setNewInput] = useState({ cat: 'seeds', label: '', amount: '' });

    // State for Yield
    const [expectedYield, setExpectedYield] = useState('4.0');
    const [actualYield, setActualYield] = useState('0'); // 0 means not harvested yet

    // State for Export
    const [showExportModal, setShowExportModal] = useState(false);
    const [exportTarget, setExportTarget] = useState('');

    // Calculations
    const totalExpenses = inputs.reduce((sum, item) => sum + item.amount, 0);
    const marketPricePerTon = 12000000; // Le 12M per ton
    const projectedRevenue = parseFloat(expectedYield) * marketPricePerTon;
    const actualRevenue = parseFloat(actualYield) * marketPricePerTon;
    const currentProfit = actualRevenue > 0 ? actualRevenue - totalExpenses : projectedRevenue - totalExpenses;
    const isProfit = currentProfit >= 0;

    const handleAddInput = () => {
        if (!newInput.label || !newInput.amount) return;
        setInputs([...inputs, {
            id: Date.now(),
            cat: newInput.cat,
            label: newInput.label,
            amount: parseInt(newInput.amount),
            date: 'Today'
        }]);
        setShowInputModal(false);
        setNewInput({ cat: 'seeds', label: '', amount: '' });
    };

    const handleExport = (target: string) => {
        setExportTarget(target);
        setTimeout(() => {
            Alert.alert(`Shared with ${target}`, "Access Granted for Credit Scoring.");
            setShowExportModal(false);
        }, 1500);
    };

    const renderOverview = () => (
        <View>
            {/* P/L Dashboard Card */}
            <PremiumGate
                tier="PRO_FARMER"
                title="Profit & Loss Insights Verified"
                description="Upgrade to Pro Farmer to unlock automated P/L forecasting and bank-ready export reports."
            >
                <Card style={styles.plCard}>
                    <View style={styles.plHeader}>
                        <Text style={styles.plTitle}>Profit & Loss Forecast</Text>
                        <View style={[styles.plBadge, isProfit ? styles.plBadgeGreen : styles.plBadgeRed]}>
                            <Text style={[styles.plBadgeText, isProfit ? styles.textGreen : styles.textRed]}>
                                {isProfit ? 'PROFITABLE' : 'LOSS RISK'}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.chartContainer}>
                        <View style={styles.barGroup}>
                            <View style={[styles.bar, { height: '60%', backgroundColor: '#EF4444' }]} />
                            <Text style={styles.barLabel}>Costs</Text>
                            <Text style={styles.barValue}>Le {(totalExpenses / 1000000).toFixed(1)}M</Text>
                        </View>
                        <View style={styles.vsData}><Text style={styles.vsText}>VS</Text></View>
                        <View style={styles.barGroup}>
                            <View style={[styles.bar, { height: '90%', backgroundColor: '#10B981' }]} />
                            <Text style={styles.barLabel}>Revenue</Text>
                            <Text style={styles.barValue}>Le {(projectedRevenue / 1000000).toFixed(1)}M</Text>
                        </View>
                    </View>

                    <View style={styles.netRow}>
                        <Text style={styles.netLabel}>Net Expected Profit:</Text>
                        <Text style={[styles.netValue, isProfit ? styles.textGreen : styles.textRed]}>
                            Le {currentProfit.toLocaleString()}
                        </Text>
                    </View>
                </Card>
            </PremiumGate>

            {/* Quick Actions */}
            <View style={styles.quickGrid}>
                <TouchableOpacity style={styles.quickBtn} onPress={() => { setActiveTab('Inputs'); setShowInputModal(true); }}>
                    <View style={[styles.quickIcon, { backgroundColor: '#FEE2E2' }]}>
                        <DollarSign size={24} color="#EF4444" />
                    </View>
                    <Text style={styles.quickText}>Add Cost</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.quickBtn} onPress={() => setActiveTab('Yield')}>
                    <View style={[styles.quickIcon, { backgroundColor: '#DCFCE7' }]}>
                        <Sprout size={24} color="#16A34A" />
                    </View>
                    <Text style={styles.quickText}>Log Yield</Text>
                </TouchableOpacity>
                <PremiumGate tier="PRO_FARMER" showPreview={false} title="Export Locked">
                    <TouchableOpacity style={styles.quickBtn} onPress={() => setShowExportModal(true)}>
                        <View style={[styles.quickIcon, { backgroundColor: '#DBEAFE' }]}>
                            <Share2 size={24} color="#2563EB" />
                        </View>
                        <Text style={styles.quickText}>Connect</Text>
                    </TouchableOpacity>
                </PremiumGate>
            </View>
        </View>
    );

    const renderInputs = () => (
        <View>
            <TouchableOpacity style={styles.addInputBtn} onPress={() => setShowInputModal(true)}>
                <Plus size={20} color="#fff" />
                <Text style={styles.addInputText}>Add New Expense</Text>
            </TouchableOpacity>

            <View style={styles.inputList}>
                {inputs.map((item) => {
                    const catCtx = INPUT_CATEGORIES.find(c => c.id === item.cat) || INPUT_CATEGORIES[0];
                    return (
                        <View key={item.id} style={styles.inputItem}>
                            <View style={[styles.catIcon, { backgroundColor: catCtx.color + '20' }]}>
                                <catCtx.icon size={20} color={catCtx.color} />
                            </View>
                            <View style={styles.inputDetails}>
                                <Text style={styles.inputLabel}>{item.label}</Text>
                                <Text style={styles.inputCat}>{catCtx.label} • {item.date}</Text>
                            </View>
                            <Text style={styles.inputAmount}>- Le {item.amount.toLocaleString()}</Text>
                        </View>
                    );
                })}
            </View>
        </View>
    );

    const renderYield = () => (
        <View>
            <Card style={styles.yieldCard}>
                <Text style={styles.yieldTitle}>Yield Forecast</Text>

                <View style={styles.yieldRow}>
                    <View style={styles.yieldBox}>
                        <Text style={styles.yieldLabel}>Target</Text>
                        <View style={styles.yieldInputWrap}>
                            <TextInput
                                style={styles.yieldInput}
                                value={expectedYield}
                                onChangeText={setExpectedYield}
                                keyboardType="numeric"
                            />
                            <Text style={styles.unitText}>Tons</Text>
                        </View>
                    </View>
                    <View style={styles.arrowBox}><ChevronRight size={20} color="#9CA3AF" /></View>
                    <View style={styles.yieldBox}>
                        <Text style={styles.yieldLabel}>Actual</Text>
                        <View style={[styles.yieldInputWrap, { borderColor: '#10B981' }]}>
                            <TextInput
                                style={styles.yieldInput}
                                value={actualYield}
                                onChangeText={setActualYield}
                                keyboardType="numeric"
                                placeholder="0"
                            />
                            <Text style={styles.unitText}>Tons</Text>
                        </View>
                    </View>
                </View>

                {parseFloat(actualYield) > 0 && parseFloat(actualYield) < parseFloat(expectedYield) && (
                    <View style={styles.lossAlert}>
                        <TrendingDown size={16} color="#EF4444" />
                        <Text style={styles.lossText}>
                            Yield Gap: {((1 - parseFloat(actualYield) / parseFloat(expectedYield)) * 100).toFixed(0)}% loss due to pests/weather.
                        </Text>
                    </View>
                )}
            </Card>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={styles.headerIconWrapper}>
                        <View style={styles.headerIconContainer}>
                            <FileText size={28} color="#22C55E" />
                        </View>
                        <View>
                            <Text style={styles.headerTitle}>
                                <Text style={{ color: '#22C55E' }}>Farm</Text> <Text style={{ color: '#3B82F6' }}>Records</Text>
                            </Text>
                            <Text style={styles.headerSubtitle}>
                                Digital Ledger • <Text style={{ color: '#22C55E', fontWeight: 'bold' }}>Verified</Text> by AI
                            </Text>
                        </View>
                    </View>
                    <TouchableOpacity style={styles.idBadge}>
                        <FileText size={14} color={Colors.primary} />
                        <Text style={styles.idText}>CREDIT: 720</Text>
                    </TouchableOpacity>
                </View>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
                    {['Overview', 'Inputs', 'Yield', 'Export'].map((tab) => (
                        <TouchableOpacity
                            key={tab}
                            style={[styles.tab, activeTab === tab && styles.activeTab]}
                            onPress={() => { setActiveTab(tab); if (tab === 'Export') setShowExportModal(true); }}
                        >
                            <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>{tab}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {activeTab === 'Overview' && renderOverview()}
                {activeTab === 'Inputs' && renderInputs()}
                {activeTab === 'Yield' && renderYield()}
                {activeTab === 'Export' && renderOverview()} {/* Fallback to overview behind modal */}
            </ScrollView>

            {/* Input Modal */}
            <Modal visible={showInputModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <Text style={styles.modalTitle}>Add Expense</Text>

                        <View style={styles.catGrid}>
                            {INPUT_CATEGORIES.map(c => (
                                <TouchableOpacity
                                    key={c.id}
                                    style={[styles.catBtn, newInput.cat === c.id && styles.catBtnActive]}
                                    onPress={() => setNewInput(p => ({ ...p, cat: c.id }))}
                                >
                                    <c.icon size={20} color={newInput.cat === c.id ? '#fff' : c.color} />
                                    <Text style={[styles.catText, newInput.cat === c.id && styles.catTextActive]}>{c.label}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <TextInput
                            style={styles.modalInput}
                            placeholder="Description (e.g. 5 Bags Rice)"
                            value={newInput.label}
                            onChangeText={t => setNewInput(p => ({ ...p, label: t }))}
                        />
                        <TextInput
                            style={styles.modalInput}
                            placeholder="Amount (Le)"
                            keyboardType="numeric"
                            value={newInput.amount}
                            onChangeText={t => setNewInput(p => ({ ...p, amount: t }))}
                        />

                        <TouchableOpacity style={styles.saveBtn} onPress={handleAddInput}>
                            <Text style={styles.saveText}>Save Record</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowInputModal(false)}>
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Export Modal */}
            <Modal visible={showExportModal} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.exportCard}>
                        <View style={styles.exportHeader}>
                            <Share2 size={32} color={Colors.primary} />
                            <Text style={styles.exportTitle}>Share Records</Text>
                        </View>
                        <Text style={styles.exportDesc}>Grant secure access to your farm data to apply for loans or insurance.</Text>

                        <TouchableOpacity style={styles.partnerBtn} onPress={() => handleExport('Apex Bank')}>
                            <Landmark size={24} color="#4B5563" />
                            <View style={styles.partnerInfo}>
                                <Text style={styles.partnerName}>Apex Bank Sierra Leone</Text>
                                <Text style={styles.partnerRole}>For Ag-Loan Application</Text>
                            </View>
                            <ChevronRight size={20} color="#9CA3AF" />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.partnerBtn} onPress={() => handleExport('Local Co-op')}>
                            <Briefcase size={24} color="#4B5563" />
                            <View style={styles.partnerInfo}>
                                <Text style={styles.partnerName}>Bo District Cooperative</Text>
                                <Text style={styles.partnerRole}>For Bulk Input Purchase</Text>
                            </View>
                            <ChevronRight size={20} color="#9CA3AF" />
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.closeBtn} onPress={() => setShowExportModal(false)}>
                            <Text style={styles.closeText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F3F4F6' },
    header: { paddingTop: 60, paddingBottom: 20, borderBottomLeftRadius: 32, borderBottomRightRadius: 32 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, marginBottom: 20 },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
    headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
    idBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)' },
    idText: { fontSize: 11, color: '#fff', fontWeight: 'bold' },
    tabsScroll: { paddingHorizontal: 24, gap: 12 },
    tab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)' },
    activeTab: { backgroundColor: '#fff' },
    tabText: { color: '#fff', fontSize: 13, fontWeight: 'bold' },
    activeTabText: { color: '#4F46E5' },
    content: { padding: 20 },
    /* P/L Dashboard */
    plCard: { padding: 20, borderRadius: 24, marginBottom: 20 },
    plHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
    plTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
    plBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    plBadgeGreen: { backgroundColor: '#DCFCE7' },
    plBadgeRed: { backgroundColor: '#FEE2E2' },
    plBadgeText: { fontSize: 10, fontWeight: 'bold' },
    textGreen: { color: '#166534' },
    textRed: { color: '#991B1B' },
    chartContainer: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', height: 150, gap: 20, marginBottom: 20 },
    barGroup: { alignItems: 'center', width: 80 },
    bar: { width: 40, borderRadius: 8, marginBottom: 8 },
    barLabel: { fontSize: 12, color: '#6B7280', fontWeight: '500' },
    barValue: { fontSize: 12, fontWeight: 'bold', color: '#1F2937', marginTop: 4 },
    vsData: { height: 100, justifyContent: 'center' },
    vsText: { color: '#9CA3AF', fontWeight: 'bold', fontSize: 12 },
    netRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTopWidth: 1, borderTopColor: '#F3F4F6' },
    netLabel: { fontSize: 14, color: '#4B5563', fontWeight: '600' },
    netValue: { fontSize: 18, fontWeight: 'bold' },
    /* Quick Actions */
    quickGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
    quickBtn: { alignItems: 'center', gap: 8, width: width / 3.5, backgroundColor: '#fff', padding: 12, borderRadius: 16, elevation: 1 },
    quickIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
    quickText: { fontSize: 12, fontWeight: 'bold', color: '#374151' },
    /* Input List */
    addInputBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.primary, padding: 16, borderRadius: 16, marginBottom: 20, gap: 8 },
    addInputText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    inputList: { gap: 12 },
    inputItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 16, borderRadius: 16 },
    catIcon: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
    inputDetails: { flex: 1 },
    inputLabel: { fontSize: 15, fontWeight: '600', color: '#1F2937' },
    inputCat: { fontSize: 12, color: '#6B7280', marginTop: 2 },
    inputAmount: { fontSize: 15, fontWeight: 'bold', color: '#EF4444' },
    /* Yield View */
    yieldCard: { padding: 20, borderRadius: 24 },
    yieldTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F2937', marginBottom: 20 },
    yieldRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
    yieldBox: { flex: 1 },
    yieldLabel: { fontSize: 12, color: '#6B7280', fontWeight: '600', marginBottom: 8, textTransform: 'uppercase' },
    yieldInputWrap: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12, paddingHorizontal: 12 },
    yieldInput: { flex: 1, paddingVertical: 12, fontSize: 18, fontWeight: 'bold', color: '#1F2937' },
    unitText: { fontSize: 12, color: '#9CA3AF', fontWeight: '600' },
    arrowBox: { padding: 10 },
    lossAlert: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FEF2F2', padding: 12, borderRadius: 12, gap: 10 },
    lossText: { flex: 1, fontSize: 13, color: '#B91C1C' },
    /* Modals */
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 20 },
    modalCard: { backgroundColor: '#fff', borderRadius: 24, padding: 24 },
    modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#1F2937', marginBottom: 20, textAlign: 'center' },
    catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginBottom: 24 },
    catBtn: { alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E5E7EB', width: '30%' },
    catBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
    catText: { fontSize: 11, marginTop: 4, color: '#4B5563', fontWeight: '500' },
    catTextActive: { color: '#fff' },
    modalInput: { backgroundColor: '#F9FAFB', borderRadius: 12, padding: 16, fontSize: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E5E7EB' },
    saveBtn: { backgroundColor: Colors.primary, padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 8 },
    saveText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    cancelBtn: { padding: 16, alignItems: 'center', marginTop: 8 },
    cancelText: { color: '#6B7280', fontWeight: '600' },
    /* Export Modal */
    exportCard: { backgroundColor: '#fff', borderRadius: 24, padding: 24, alignItems: 'center' },
    exportHeader: { alignItems: 'center', marginBottom: 16 },
    exportTitle: { fontSize: 22, fontWeight: 'bold', color: '#1F2937', marginTop: 12 },
    exportDesc: { fontSize: 14, color: '#6B7280', textAlign: 'center', marginBottom: 32, lineHeight: 20 },
    partnerBtn: { flexDirection: 'row', alignItems: 'center', width: '100%', padding: 16, borderRadius: 16, backgroundColor: '#F3F4F6', marginBottom: 12 },
    partnerInfo: { flex: 1, marginLeft: 16 },
    partnerName: { fontSize: 16, fontWeight: 'bold', color: '#1F2937' },
    partnerRole: { fontSize: 12, color: '#6B7280' },
    closeBtn: { marginTop: 12, padding: 12 },
    closeText: { color: '#6B7280', fontWeight: 'bold' },
    header: {
        paddingTop: 60,
        paddingBottom: 20,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        backgroundColor: '#FFFFFF',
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
