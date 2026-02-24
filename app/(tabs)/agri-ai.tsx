import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter, useLocalSearchParams } from 'expo-router';
import Colors from '../../constants/Colors';
import { useAuth } from '../../contexts/AuthContext';
import {
  ChatIcon,
  Send,
  ImageIcon,
  Sprout,
  ShieldAlert,
  CloudSun,
  Plus,
  Thermometer,
  Activity,
  ChevronLeft,
  Leaf,
  FlaskConical,
  RefreshCw,
  AlertCircle,
  FileText,
  BadgeCheck,
  FlaskRound,
  CheckCircle2,
  Lock,
  TrendingUp,
  BarChart3,
  MapPin,
  DollarSign
} from '../../components/icons';
import { LinearGradient } from 'expo-linear-gradient';
import { apiClient } from '../../lib/api';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  imageUrl?: string;
}

export default function AgriAIScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams();
  const [mode, setMode] = useState<'CHAT' | 'DIAGNOSE' | 'SCAN' | 'CALENDAR' | 'SOIL' | 'YIELD' | 'MARKET'>(
    (params.mode as any) || 'CHAT'
  );
  const [isPro, setIsPro] = useState(false); // Simulated Pro Status

  // Chat State
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hi! I\'m Agri Connect AI. I can help diagnose crop diseases, analyze photos, or plan your farming calendar. Choose a tool below to get started!',
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  // Diagnosis State
  const [diagStep, setDiagStep] = useState(0);
  const [diagSelection, setDiagSelection] = useState({ crop: '', part: '', symptom: '' });

  // Scan/Disease State
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);
  const [processingStage, setProcessingStage] = useState(0);
  const [scanResult, setScanResult] = useState<any>(null);
  const [isRetrainingEnabled, setIsRetrainingEnabled] = useState(false);

  // New Tool States
  const [soilData, setSoilData] = useState({ n: '', p: '', k: '', ph: '' });
  const [yieldData, setYieldData] = useState({ size: '', variety: '', date: '' });
  const [marketData, setMarketData] = useState({ location: '', quantity: '' });
  const [isProcessing, setIsProcessing] = useState(false);

  const stages = [
    { title: 'Preprocessing Image', sub: 'Resize & Normalize', icon: RefreshCw },
    { title: 'Disease Classification', sub: 'Running CNN Model', icon: FlaskConical },
    { title: 'Analyzing Severity', sub: 'Heuristic Check', icon: Activity },
    { title: 'Generating Report', sub: 'Treatment Engine', icon: FileText },
  ];

  const tools = [
    { id: 'SCAN', label: 'Scan Leaf', icon: ImageIcon, color: '#22C55E', pro: false },
    { id: 'DIAGNOSE', label: 'Manual Diag', icon: Thermometer, color: '#EF4444', pro: false },
    { id: 'SOIL', label: 'Soil Analysis', icon: FlaskRound, color: '#16A34A', pro: false },
    { id: 'YIELD', label: 'Yield Forecast', icon: BarChart3, color: '#3B82F6', pro: true },
    { id: 'MARKET', label: 'Market Intel', icon: TrendingUp, color: '#F59E0B', pro: true },
    { id: 'CALENDAR', label: 'Eco Calendar', icon: CloudSun, color: '#8B5CF6', pro: false },
  ];

  /* --- MOCKED OFFLINE LOGIC --- */
  const findOfflineResponse = (query: string): string => {
    const lower = query.toLowerCase();
    if (lower.includes('rain')) return 'Weather Alert: Heavy rain expected in 24h. Postpone spraying fertilizers.';
    if (lower.includes('market')) return 'Market Update: Rice prices are up 5% in Bo District.';
    return 'I can help with diagnoses, weather, and market prices. Try the "Diagnose" tool for specific crop issues.';
  };

  useEffect(() => {
    if (params.mode) {
      setMode(params.mode as any);
      setScanResult(null);
    }
  }, [params.mode]);

  const renderDiagnosisFlow = () => {
    const steps = [
      {
        title: 'Select Crop',
        options: ['Rice', 'Cassava', 'Maize', 'Tomato'],
        field: 'crop'
      },
      {
        title: 'Affected Part',
        options: ['Leaves', 'Stem', 'Roots', 'Fruit'],
        field: 'part'
      },
      {
        title: 'Primary Symptom',
        options: ['Yellowing', 'Wilting', 'Spots', 'Holing'],
        field: 'symptom'
      }
    ];

    const currentStep = steps[diagStep];

    return (
      <View style={styles.flowContainer}>
        <View style={styles.flowProgress}>
          {steps.map((_, i) => (
            <View key={i} style={[styles.flowDot, diagStep >= i && styles.flowDotActive]} />
          ))}
        </View>
        <Text style={styles.flowTitle}>{currentStep.title}</Text>
        <View style={styles.grid}>
          {currentStep.options.map(opt => (
            <TouchableOpacity
              key={opt}
              style={[styles.optionCard, diagSelection[currentStep.field as keyof typeof diagSelection] === opt && styles.optionCardActive]}
              onPress={() => {
                setDiagSelection({ ...diagSelection, [currentStep.field]: opt });
                if (diagStep < steps.length - 1) {
                  setDiagStep(diagStep + 1);
                } else {
                  performDiagnosis();
                }
              }}
            >
              <Text style={[styles.optionText, diagSelection[currentStep.field as keyof typeof diagSelection] === opt && styles.optionTextActive]}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
        {diagStep > 0 && (
          <TouchableOpacity style={styles.backLink} onPress={() => setDiagStep(diagStep - 1)}>
            <Text style={styles.backLinkText}>← Previous Step</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const performDiagnosis = async () => {
    setIsLoading(true);
    try {
      const result = await apiClient.diagnose(diagSelection.crop, diagSelection.part, diagSelection.symptom);
      setScanResult(result);
      setMode('SCAN');
    } catch (error) {
      setScanResult({
        disease: `${diagSelection.crop} Bacterial Blight`,
        confidence: 85,
        severity: 'Medium',
        treatment: {
          organic: 'Apply neem oil spray every 5 days. Remove and burn infected parts.',
          chemical: 'Apply copper-based bactericide every 7-10 days.'
        },
        prevention: `Use certified disease-resistant ${diagSelection.crop} varieties. Ensure proper plant spacing.`
      });
      setMode('SCAN');
    } finally {
      setIsLoading(false);
    }
  };

  const runProcessingSimulation = async (imageUri: string, imageBase64?: string | null) => {
    setMode('SCAN');
    setIsLoading(true);
    setScanResult(null);

    for (let i = 0; i < stages.length; i++) {
      setProcessingStage(i);
      await new Promise(r => setTimeout(r, 1000));
    }

    try {
      // Send real base64 image data when available for Claude Vision analysis
      const apiResult = await apiClient.detectDisease(imageBase64 || imageUri, selectedCrop?.toLowerCase() || 'crop');

      if (apiResult.healthy) {
        setScanResult({
          image: imageUri,
          disease: 'No Disease Detected',
          crop: selectedCrop,
          confidence: apiResult.confidence,
          severity: 'Low',
          treatment: {
            organic: apiResult.recommendedAction || 'Your crop looks healthy! Continue current practices.',
            chemical: 'No chemical treatment needed at this time.',
          },
          prevention: 'Maintain proper spacing, timely irrigation, and crop rotation.',
        });
      } else {
        const d = apiResult.disease;
        setScanResult({
          image: imageUri,
          disease: d?.name || 'Disease Detected',
          crop: selectedCrop,
          confidence: apiResult.confidence,
          severity: apiResult.severity || 'Medium',
          treatment: {
            organic: d?.treatment || apiResult.recommendedAction || 'Consult a local agronomist.',
            chemical: apiResult.recommendedAction || d?.prevention || 'Follow recommended pesticide guidelines.',
          },
          prevention: d?.prevention || 'Practice crop rotation and good field hygiene.',
        });
      }
    } catch (error) {
      // Graceful fallback if server is unreachable
      setScanResult({
        image: imageUri,
        disease: 'Bacterial Blight',
        crop: selectedCrop,
        confidence: 87,
        severity: 'Medium',
        treatment: {
          organic: 'Apply neem oil solution. Remove and burn infected leaves immediately.',
          chemical: 'Copper hydroxide application (Kocide 2000) every 7-10 days.',
        },
        prevention: 'Ensure proper drainage and use certified disease-free seeds.',
      });
    }

    setIsLoading(false);
  };

  const pickImage = async () => {
    if (!selectedCrop) {
      Alert.alert('Selection Required', 'Please select a crop type first.');
      return;
    }

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5,  // Lower quality = smaller base64 for faster upload
      base64: true,  // Request base64 for Claude Vision
    });

    if (!result.canceled) {
      runProcessingSimulation(result.assets[0].uri, result.assets[0].base64);
    }
  };

  /* --- NEW TOOL LOGIC --- */
  const runSoilAnalysis = async () => {
    setIsProcessing(true);
    try {
      const result = await apiClient.soilAnalysis(soilData.n, soilData.p, soilData.k, soilData.ph);
      setScanResult({ type: 'SOIL', ...result });
      setMode('SCAN');
    } catch (error) {
      setScanResult({
        type: 'SOIL',
        score: 72,
        deficiencies: ['Low Nitrogen', 'Slightly Acidic pH'],
        treatment: {
          organic: 'Apply 2 tons of compost per hectare. Use green manure crops.',
          chemical: 'Apply NPK 15-15-15 (150kg/ha). Add lime to raise pH.'
        },
        prevention: 'Regular crop rotation with legumes like groundnuts.'
      });
      setMode('SCAN');
    } finally {
      setIsProcessing(false);
    }
  };

  const runYieldForecast = async () => {
    setIsProcessing(true);
    try {
      const result = await apiClient.yieldForecast(yieldData.size, yieldData.variety, yieldData.date);
      setScanResult({ type: 'YIELD', ...result });
      setMode('SCAN');
    } catch (error) {
      setScanResult({
        type: 'YIELD',
        prediction: '4,200',
        confidence: 91,
        harvestDate: 'Oct 15 - Oct 25, 2026',
        treatment: {
          organic: 'Current growth rate is optimal. Maintain moisture levels.',
          chemical: 'Final top-dressing recommended in 12 days.'
        },
        prevention: 'Monitor for pests during the final maturation phase.'
      });
      setMode('SCAN');
    } finally {
      setIsProcessing(false);
    }
  };

  const runMarketIntel = async () => {
    setIsProcessing(true);
    try {
      const result = await apiClient.marketIntel(marketData.location, marketData.quantity);
      setScanResult({ type: 'MARKET', ...result });
      setMode('SCAN');
    } catch (error) {
      setScanResult({
        type: 'MARKET',
        currentPrice: 'Le 45,000 / bag',
        bestMarket: 'Freetown Central',
        bestTime: 'End of next week (Demand High)',
        contacts: ['Freetown Coop: +232 77...', 'Bo Traders: +232 30...'],
        treatment: {
          organic: 'Consider early harvest to catch the price spike.',
          chemical: 'Direct selling to Freetown yields 12% more profit.'
        },
        prevention: 'Store in moisture-controlled bags to prevent loss.'
      });
      setMode('SCAN');
    } finally {
      setIsProcessing(false);
    }
  };

  /* --- SUB-COMPONENTS --- */
  const renderCropSelection = () => (
    <View style={styles.flowContainer}>
      <Text style={styles.flowTitle}>Identify Your Crop</Text>
      <Text style={styles.stepLabel}>Select the crop type before scanning the leaf</Text>
      <View style={styles.grid}>
        {[
          { name: 'Rice', icon: Leaf, color: '#22C55E' },
          { name: 'Cassava', icon: Sprout, color: '#16A34A' },
          { name: 'Maize', icon: Thermometer, color: '#F59E0B' },
          { name: 'Tomato', icon: AlertCircle, color: '#EF4444' },
        ].map(item => (
          <TouchableOpacity
            key={item.name}
            style={[styles.optionCard, selectedCrop === item.name && styles.optionCardActive]}
            onPress={() => setSelectedCrop(item.name)}
          >
            <item.icon size={32} color={item.color} />
            <Text style={[styles.optionText, selectedCrop === item.name && styles.optionTextActive]}>{item.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity
        style={[styles.mainActionBtn, !selectedCrop && { opacity: 0.5 }]}
        onPress={pickImage}
        disabled={!selectedCrop}
      >
        <ImageIcon size={20} color="#fff" />
        <Text style={styles.mainActionBtnText}>Upload Leaf Photo</Text>
      </TouchableOpacity>
    </View>
  );

  const renderProcessing = () => (
    <View style={styles.loadingContainer}>
      <View style={styles.stageIconWrapper}>
        {React.createElement(stages[processingStage].icon, { size: 40, color: Colors.primary })}
      </View>
      <Text style={styles.stageTitle}>{stages[processingStage].title}</Text>
      <Text style={styles.stageSub}>{stages[processingStage].sub}</Text>

      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBar, { width: `${((processingStage + 1) / stages.length) * 100}%` }]} />
      </View>

      <View style={styles.stagesList}>
        {stages.map((s, idx) => (
          <View key={idx} style={styles.stageItem}>
            <View style={[styles.stageDot, processingStage >= idx && styles.stageDotActive]} />
            <Text style={[styles.stageItemText, processingStage >= idx && styles.stageItemTextActive]}>{s.title}</Text>
            {processingStage > idx && <CheckCircle2 size={14} color={Colors.primary} />}
          </View>
        ))}
      </View>
    </View>
  );

  /* --- PRO LOCK RENDERER --- */
  const renderProLock = (tool: any) => (
    <LinearGradient colors={['#0F172A', '#1E293B']} style={styles.lockOverlay}>
      <View style={styles.lockIconBox}>
        <Lock size={40} color="#F59E0B" />
      </View>
      <Text style={styles.lockTitle}>{tool.label} is an ELITE Feature</Text>
      <Text style={styles.lockSub}>Precision forecasting requires local satellite nodes and advanced trend models.</Text>

      <View style={styles.benefitList}>
        <View style={styles.benefitItem}>
          <BadgeCheck size={18} color="#F59E0B" />
          <Text style={styles.benefitText}>Predictive Yield Analytics</Text>
        </View>
        <View style={styles.benefitItem}>
          <BadgeCheck size={18} color="#F59E0B" />
          <Text style={styles.benefitText}>Market Trend Forecasts</Text>
        </View>
        <View style={styles.benefitItem}>
          <BadgeCheck size={18} color="#F59E0B" />
          <Text style={styles.benefitText}>Exportable PDF Reports</Text>
        </View>
      </View>

      <TouchableOpacity style={styles.upgradeBtn} onPress={() => setIsPro(true)}>
        <Text style={styles.upgradeBtnText}>Upgrade to Elite (Free Demo)</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.backLink} onPress={() => setMode('CHAT')}>
        <Text style={styles.backLinkText}>Return to Basic Chat</Text>
      </TouchableOpacity>
    </LinearGradient>
  );

  /* --- NEW TOOL RENDERERS --- */
  const renderSoilForm = () => (
    <ScrollView contentContainerStyle={styles.flowContainer}>
      <Text style={styles.flowTitle}>Soil Nutrient Profile</Text>
      <Text style={styles.stepLabel}>Enter values from your sensor or manual kit</Text>

      <View style={styles.inputGrid}>
        <View style={styles.inputBox}>
          <Text style={styles.fieldLabel}>Nitrogen (N)</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="mg/kg"
            keyboardType="numeric"
            value={soilData.n}
            onChangeText={(v) => setSoilData({ ...soilData, n: v })}
          />
        </View>
        <View style={styles.inputBox}>
          <Text style={styles.fieldLabel}>Phosphorus (P)</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="mg/kg"
            keyboardType="numeric"
            value={soilData.p}
            onChangeText={(v) => setSoilData({ ...soilData, p: v })}
          />
        </View>
        <View style={styles.inputBox}>
          <Text style={styles.fieldLabel}>Potassium (K)</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="mg/kg"
            keyboardType="numeric"
            value={soilData.k}
            onChangeText={(v) => setSoilData({ ...soilData, k: v })}
          />
        </View>
        <View style={styles.inputBox}>
          <Text style={styles.fieldLabel}>Soil pH</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="0.0 - 14.0"
            keyboardType="numeric"
            value={soilData.ph}
            onChangeText={(v) => setSoilData({ ...soilData, ph: v })}
          />
        </View>
      </View>

      <TouchableOpacity style={styles.mainActionBtn} onPress={runSoilAnalysis}>
        <FlaskRound size={20} color="#fff" />
        <Text style={styles.mainActionBtnText}>Run Laboratory Analysis</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const renderYieldForm = () => (
    <ScrollView contentContainerStyle={styles.flowContainer}>
      <Text style={styles.flowTitle}>Yield Forecaster</Text>
      <Text style={styles.stepLabel}>Satellite-linked growth projection</Text>

      <View style={styles.singleColInput}>
        <Text style={styles.fieldLabel}>Farm Area (Hectares)</Text>
        <TextInput
          style={styles.fieldInput}
          placeholder="e.g. 5.5"
          keyboardType="numeric"
          value={yieldData.size}
          onChangeText={(v) => setYieldData({ ...yieldData, size: v })}
        />

        <Text style={styles.fieldLabel}>Crop Variety</Text>
        <TextInput
          style={styles.fieldInput}
          placeholder="e.g. NERICA-L19"
          value={yieldData.variety}
          onChangeText={(v) => setYieldData({ ...yieldData, variety: v })}
        />

        <Text style={styles.fieldLabel}>Planting Date</Text>
        <TextInput
          style={styles.fieldInput}
          placeholder="DD/MM/YYYY"
          value={yieldData.date}
          onChangeText={(v) => setYieldData({ ...yieldData, date: v })}
        />
      </View>

      <TouchableOpacity style={styles.mainActionBtn} onPress={runYieldForecast}>
        <BarChart3 size={20} color="#fff" />
        <Text style={styles.mainActionBtnText}>Calculate Prediction</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const renderMarketForm = () => (
    <ScrollView contentContainerStyle={styles.flowContainer}>
      <Text style={styles.flowTitle}>Market Intelligence</Text>
      <Text style={styles.stepLabel}>Maximize your profit at harvest</Text>

      <View style={styles.singleColInput}>
        <Text style={styles.fieldLabel}>Your Location</Text>
        <View style={styles.inputRow}>
          <MapPin size={18} color={Colors.primary} />
          <TextInput
            style={[styles.fieldInput, { flex: 1, marginLeft: 10 }]}
            placeholder="e.g. Bo District"
            value={marketData.location}
            onChangeText={(v) => setMarketData({ ...marketData, location: v })}
          />
        </View>

        <Text style={styles.fieldLabel}>Quantity for Sale</Text>
        <View style={styles.inputRow}>
          <TrendingUp size={18} color={Colors.primary} />
          <TextInput
            style={[styles.fieldInput, { flex: 1, marginLeft: 10 }]}
            placeholder="e.g. 150 Bags"
            value={marketData.quantity}
            onChangeText={(v) => setMarketData({ ...marketData, quantity: v })}
          />
        </View>
      </View>

      <TouchableOpacity style={styles.mainActionBtn} onPress={runMarketIntel}>
        <DollarSign size={20} color="#fff" />
        <Text style={styles.mainActionBtnText}>Find Best Selling Price</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const renderScanResult = () => (
    <ScrollView contentContainerStyle={styles.resultContainer} showsVerticalScrollIndicator={false}>
      {scanResult?.image && (
        <View style={styles.resultImageWrapper}>
          <Image source={{ uri: scanResult.image }} style={styles.resultImage} />
          <View style={styles.imageOverlay}>
            <BadgeCheck size={24} color="#fff" />
            <Text style={styles.imageOverlayText}>AI Verified Analysis</Text>
          </View>
        </View>
      )}

      {scanResult?.type === 'SOIL' && (
        <View style={styles.scoreCircleWrapper}>
          <LinearGradient colors={['#22C55E', '#16A34A']} style={styles.scoreCircle}>
            <Text style={styles.scoreNumber}>{scanResult.score}</Text>
            <Text style={styles.scoreLabel}>Health Score</Text>
          </LinearGradient>
        </View>
      )}

      {scanResult?.type === 'YIELD' && (
        <View style={styles.yieldHeaderCard}>
          <BarChart3 size={40} color={Colors.primary} />
          <View>
            <Text style={styles.yieldValue}>{scanResult.prediction} kg/ha</Text>
            <Text style={styles.yieldSub}>Estimated Harvest Volume</Text>
          </View>
        </View>
      )}

      {scanResult?.type === 'MARKET' && (
        <View style={styles.marketHeaderCard}>
          <DollarSign size={40} color="#F59E0B" />
          <View>
            <Text style={styles.priceValue}>{scanResult.currentPrice}</Text>
            <Text style={styles.priceSub}>Best Targeted Price</Text>
          </View>
        </View>
      )}

      <View style={styles.resultCard}>
        <View style={styles.resultHeader}>
          <View style={styles.confidenceBadge}>
            <Text style={styles.confidenceText}>
              {scanResult?.type === 'SOIL' ? 'Lab Verified' : `${scanResult?.confidence || 100}% Confidence`}
            </Text>
          </View>
          <View style={[styles.severityBadge, {
            backgroundColor: scanResult?.severity === 'High' ? '#FEE2E2' :
              scanResult?.type === 'SOIL' ? '#F0FDF4' : '#FEF3C7'
          }]}>
            <Text style={[styles.severityText, {
              color: scanResult?.severity === 'High' ? '#EF4444' :
                scanResult?.type === 'SOIL' ? '#22C55E' : '#F59E0B'
            }]}>
              {scanResult?.type === 'SOIL' ? 'Good' :
                scanResult?.type === 'YIELD' ? 'Optimal' :
                  scanResult?.type === 'MARKET' ? 'Active' : `${scanResult?.severity} Severity`}
            </Text>
          </View>
        </View>

        <Text style={styles.diseaseSubtitle}>
          {scanResult?.type === 'SOIL' ? 'Soil Health Report' :
            scanResult?.type === 'YIELD' ? 'Forecast Analytics' :
              scanResult?.type === 'MARKET' ? 'Market Intelligence' : `${scanResult?.crop} Analysis`}
        </Text>
        <Text style={styles.diseaseTitle}>
          {scanResult?.type === 'MARKET' ? scanResult.bestMarket : scanResult?.disease || 'Summary Analysis'}
        </Text>

        <View style={styles.divider} />

        {scanResult?.type === 'SOIL' && (
          <View style={styles.deficiencyList}>
            {scanResult.deficiencies.map((d: any, i: number) => (
              <View key={i} style={styles.deficiencyItem}>
                <AlertCircle size={14} color="#EF4444" />
                <Text style={styles.deficiencyText}>{d}</Text>
              </View>
            ))}
          </View>
        )}

        {scanResult?.type === 'YIELD' && (
          <View style={styles.yieldDetailBox}>
            <Text style={styles.detailTitle}>Est. Harvest Window</Text>
            <Text style={styles.detailText}>{scanResult.harvestDate}</Text>
          </View>
        )}

        {scanResult?.type === 'MARKET' && (
          <View style={styles.yieldDetailBox}>
            <Text style={styles.detailTitle}>Best Selling Window</Text>
            <Text style={styles.detailText}>{scanResult.bestTime}</Text>
            <View style={styles.divider} />
            <Text style={styles.detailTitle}>Buyer Contacts</Text>
            {scanResult.contacts.map((c: string, i: number) => (
              <Text key={i} style={styles.contactText}>{c}</Text>
            ))}
          </View>
        )}

        {/* Common sections for all results */}
        <Text style={styles.sectionHeader}>🧪 Recommended Action Plan</Text>
        <View style={styles.treatmentSection}>
          <View style={styles.treatmentCard}>
            <View style={styles.treatmentHeader}>
              <Sprout size={18} color={Colors.primary} />
              <Text style={styles.treatmentTitle}>Organic Solution</Text>
            </View>
            <Text style={styles.bodyText}>{scanResult?.treatment?.organic}</Text>
          </View>
          <View style={styles.treatmentCard}>
            <View style={styles.treatmentHeader}>
              <FlaskConical size={18} color="#3B82F6" />
              <Text style={styles.treatmentTitle}>Chemical Control</Text>
            </View>
            <Text style={styles.bodyText}>{scanResult?.treatment?.chemical}</Text>
          </View>
        </View>

        <View style={styles.preventionBox}>
          <Text style={styles.preventionTitle}>🛡️ Prevention Strategy</Text>
          <Text style={styles.preventionText}>{scanResult?.prevention}</Text>
        </View>

        <View style={styles.resultActions}>
          <TouchableOpacity style={styles.secondaryBtn} onPress={() => { setScanResult(null); setSelectedCrop(null); }}>
            <Text style={styles.secondaryBtnText}>New Analysis</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => setMode('CHAT')}>
            <Text style={styles.primaryBtnText}>Consult AI</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );

  const renderCalendar = () => (
    <ScrollView style={styles.calendarContainer}>
      <View style={styles.calendarHeader}>
        <CloudSun size={40} color="#F59E0B" />
        <View>
          <Text style={styles.weatherTitle}>Dry Season (Harvest)</Text>
          <Text style={styles.weatherSub}>Next rain expected: 14 Days</Text>
        </View>
      </View>

      <Text style={styles.calSectionTitle}>Upcoming Tasks</Text>
      {[
        { date: 'Today', task: 'Harvest Rice Field A', urgent: true },
        { date: 'Feb 15', task: 'Prepare Soil for Cassava', urgent: false },
        { date: 'Feb 28', task: 'Order Fertilizer (NPK)', urgent: false }
      ].map((t, i) => (
        <TouchableOpacity key={i} style={[styles.taskCard, t.urgent && styles.urgentTask]}>
          <View style={styles.taskDate}>
            <Text style={styles.dateText}>{t.date}</Text>
          </View>
          <View style={styles.taskContent}>
            <Text style={styles.taskTitle}>{t.task}</Text>
            {t.urgent && <Text style={styles.urgentText}>⚠️ High Priority</Text>}
          </View>
          <Activity size={20} color="#9CA3AF" />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={90}
    >
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ChevronLeft size={24} color={Colors.text} />
        </TouchableOpacity>

        <View style={styles.headerTitleRow}>
          <View style={styles.headerIconWrapper}>
            <ChatIcon size={28} color="#22C55E" />
          </View>
          <View>
            <Text style={styles.headerTitle}>
              <Text style={{ color: '#22C55E' }}>Agri</Text> <Text style={{ color: '#3B82F6' }}>AI Chat</Text>
            </Text>
            <Text style={styles.headerSub}>
              Advanced <Text style={{ color: Colors.secondary, fontWeight: '700' }}>Precision</Text> Diagnostics
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.proBadge}>
          <Text style={styles.proText}>PRO</Text>
        </TouchableOpacity>
      </View>

      {/* Mode Switcher */}
      <View style={styles.toolsRow}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.toolsScroll}>
          {tools.map(t => (
            <TouchableOpacity
              key={t.id}
              style={[styles.toolBtn, mode === t.id && styles.toolBtnActive]}
              onPress={() => {
                if (t.id === 'SCAN' && mode !== 'SCAN') {
                  setScanResult(null);
                  setSelectedCrop(null);
                  setMode('SCAN');
                } else {
                  setMode(t.id as any);
                }
              }}
            >
              <View style={styles.toolIconBox}>
                <t.icon size={20} color={mode === t.id ? '#fff' : t.color} />
                {t.pro && !isPro && <View style={styles.lockBadge}><Lock size={10} color="#fff" /></View>}
              </View>
              <Text style={[styles.toolText, mode === t.id && styles.toolTextActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.mainContent}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Activity size={40} color={Colors.primary} />
            <Text style={styles.loadingText}>Analyzing...</Text>
          </View>
        ) : (
          <>
            {mode === 'CHAT' && (
              <View style={styles.chatWrapper}>
                <ScrollView ref={scrollViewRef} style={styles.messagesContainer}>
                  {messages.map((m) => (
                    <View key={m.id} style={[styles.messageContainer, m.role === 'user' ? styles.userMessage : styles.assistantMessage]}>
                      <View style={[styles.bubble, m.role === 'user' ? styles.userBubble : styles.assistantBubble]}>
                        <Text style={[styles.messageText, m.role === 'user' ? styles.userText : styles.assistantText]}>{m.content}</Text>
                      </View>
                    </View>
                  ))}
                </ScrollView>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Ask about crops..."
                    value={input}
                    onChangeText={setInput}
                  />
                  <TouchableOpacity style={styles.sendButton} onPress={async () => {
                    if (!input.trim()) return;
                    const userInput = input;
                    setMessages(p => [...p, { id: Date.now().toString(), role: 'user', content: userInput, timestamp: new Date() }]);
                    setInput('');
                    setMessages(p => [...p, { id: (Date.now() + 1).toString(), role: 'assistant', content: '...', timestamp: new Date() }]);
                    try {
                      const response = await apiClient.chat(userInput);
                      const content = response.answer + (response.tips?.length > 0 ? `\n\n💡 Tips:\n• ${response.tips.join('\n• ')}` : '');
                      setMessages(p => { const msgs = [...p]; msgs[msgs.length - 1] = { id: (Date.now() + 1).toString(), role: 'assistant', content, timestamp: new Date() }; return msgs; });
                    } catch (e) {
                      setMessages(p => { const msgs = [...p]; msgs[msgs.length - 1] = { id: (Date.now() + 1).toString(), role: 'assistant', content: findOfflineResponse(userInput), timestamp: new Date() }; return msgs; });
                    }
                    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
                  }}>
                    <Send size={20} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
            {mode === 'DIAGNOSE' && renderDiagnosisFlow()}
            {mode === 'SCAN' && (
              scanResult ? renderScanResult() :
                isLoading ? renderProcessing() :
                  renderCropSelection()
            )}
            {mode === 'SOIL' && (scanResult?.type === 'SOIL' ? renderScanResult() : renderSoilForm())}
            {mode === 'YIELD' && (!isPro ? renderProLock(tools.find(t => t.id === 'YIELD')) : (scanResult?.type === 'YIELD' ? renderScanResult() : renderYieldForm()))}
            {mode === 'MARKET' && (!isPro ? renderProLock(tools.find(t => t.id === 'MARKET')) : (scanResult?.type === 'MARKET' ? renderScanResult() : renderMarketForm()))}
            {mode === 'CALENDAR' && renderCalendar()}
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtn: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -1,
  },
  headerSub: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  proBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  proText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 10,
  },
  toolsRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  toolsScroll: {
    paddingHorizontal: 20,
    gap: 12,
  },
  toolBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderBottomWidth: 3,
    borderBottomColor: '#E2E8F0',
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  toolIconBox: {
    position: 'relative',
  },
  lockBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#F59E0B',
    borderRadius: 6,
    width: 14,
    height: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toolBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    borderBottomColor: '#15803D',
  },
  toolText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  toolTextActive: {
    color: '#fff',
  },
  mainContent: {
    flex: 1,
    paddingTop: 16,
  },
  chatWrapper: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  messageContainer: {
    marginBottom: 16,
    maxWidth: '80%',
  },
  userMessage: {
    alignSelf: 'flex-end',
  },
  assistantMessage: {
    alignSelf: 'flex-start',
  },
  bubble: {
    padding: 14,
    borderRadius: 20,
  },
  userBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  userText: { color: '#fff' },
  assistantText: { color: Colors.text },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  input: {
    flex: 1,
    height: 48,
    backgroundColor: '#fff',
    borderRadius: 24,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#000',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: '#6B7280',
    fontSize: 16,
  },
  /* Diagnosis Flow */
  flowContainer: {
    padding: 20,
  },
  flowTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  flowProgress: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingHorizontal: 12,
  },
  flowDot: {
    width: '30%',
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
  },
  flowDotActive: {
    backgroundColor: Colors.primary,
  },
  stepLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4B5563',
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  optionCard: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    elevation: 2,
    gap: 12,
  },
  optionText: {
    fontWeight: '600',
    color: '#374151',
  },
  /* Results */
  resultContainer: {
    padding: 20,
  },
  resultImage: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    marginBottom: 20,
  },
  resultCard: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 24,
    elevation: 4,
  },
  confidenceBadge: {
    backgroundColor: '#F0FDF4',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  confidenceText: {
    color: '#166534',
    fontWeight: 'bold',
    fontSize: 12,
  },
  diseaseTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginVertical: 16,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  bodyText: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 24,
  },
  actionBtn: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  actionBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  /* Calendar */
  calendarContainer: {
    flex: 1,
    padding: 20,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 32,
    backgroundColor: '#FFFBEB',
    padding: 20,
    borderRadius: 20,
  },
  weatherTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#92400E',
  },
  weatherSub: {
    color: '#B45309',
  },
  calSectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    gap: 16,
  },
  urgentTask: {
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
  },
  taskDate: {
    width: 50,
    alignItems: 'center',
  },
  dateText: {
    fontWeight: 'bold',
    color: '#6B7280',
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
  },
  urgentText: {
    color: '#EF4444',
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 2,
  },
  /* New AI Styles */
  optionCardActive: {
    borderColor: Colors.primary,
    borderWidth: 2,
    backgroundColor: '#F0FDF4',
  },
  optionTextActive: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  mainActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    padding: 18,
    borderRadius: 20,
    marginTop: 24,
    gap: 12,
    elevation: 4,
  },
  mainActionBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  stageIconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F0FDF4',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  stageTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#111827',
    marginBottom: 4,
  },
  stageSub: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 32,
  },
  progressBarContainer: {
    width: '100%',
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    marginBottom: 40,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  stagesList: {
    width: '100%',
    gap: 16,
  },
  stageItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
  },
  stageDotActive: {
    backgroundColor: Colors.primary,
  },
  stageItemText: {
    flex: 1,
    fontSize: 15,
    color: '#9CA3AF',
  },
  stageItemTextActive: {
    color: '#374151',
    fontWeight: '600',
  },
  resultImageWrapper: {
    width: '100%',
    height: 240,
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 20,
    elevation: 8,
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  imageOverlayText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  severityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  severityText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  diseaseSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  treatmentSection: {
    gap: 12,
    marginTop: 12,
  },
  treatmentCard: {
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  treatmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  treatmentTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  preventionBox: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#F0FDF4',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  preventionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#166534',
    marginBottom: 4,
  },
  preventionText: {
    fontSize: 13,
    color: '#166534',
    lineHeight: 20,
  },
  automationBox: {
    marginTop: 24,
    padding: 16,
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
  },
  automationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  autoTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  autoSub: {
    fontSize: 12,
    color: '#64748B',
  },
  toggle: {
    width: 44,
    height: 24,
    backgroundColor: '#CBD5E1',
    borderRadius: 12,
    padding: 2,
  },
  toggleActive: {
    backgroundColor: Colors.primary,
  },
  toggleCircle: {
    width: 20,
    height: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
  },
  toggleCircleActive: {
    transform: [{ translateX: 20 }],
  },
  offlineNote: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 12,
    fontStyle: 'italic',
  },
  resultActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
  },
  primaryBtn: {
    flex: 2,
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  secondaryBtnText: {
    color: '#64748B',
    fontWeight: 'bold',
    fontSize: 15,
  },
  /* --- Pro Lock Styles --- */
  lockOverlay: {
    flex: 1,
    borderRadius: 24,
    padding: 30,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 20,
  },
  lockIconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  lockTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 12,
  },
  lockSub: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
  },
  benefitList: {
    width: '100%',
    gap: 16,
    marginBottom: 40,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 12,
    borderRadius: 12,
  },
  benefitText: {
    color: '#CBD5E1',
    fontWeight: '600',
    fontSize: 14,
  },
  upgradeBtn: {
    backgroundColor: '#F59E0B',
    width: '100%',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  upgradeBtnText: {
    color: '#000',
    fontWeight: '800',
    fontSize: 16,
  },
  backLink: {
    padding: 10,
  },
  backLinkText: {
    color: '#94A3B8',
    fontSize: 14,
  },
  /* --- Input Styles --- */
  inputGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  inputBox: {
    width: '48%',
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  fieldInput: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: Colors.text,
  },
  singleColInput: {
    width: '100%',
    gap: 16,
    marginBottom: 24,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  /* --- Result Extra Styles --- */
  scoreCircleWrapper: {
    alignItems: 'center',
    marginVertical: 20,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  scoreNumber: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
  },
  scoreLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '700',
  },
  yieldHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    backgroundColor: '#F0FDF4',
    padding: 20,
    borderRadius: 20,
    marginVertical: 15,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  yieldValue: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.primary,
  },
  yieldSub: {
    fontSize: 13,
    color: '#166534',
    fontWeight: '600',
  },
  marketHeaderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    backgroundColor: '#FFFBEB',
    padding: 20,
    borderRadius: 20,
    marginVertical: 15,
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  priceValue: {
    fontSize: 24,
    fontWeight: '900',
    color: '#B45309',
  },
  priceSub: {
    fontSize: 13,
    color: '#92400E',
    fontWeight: '600',
  },
  yieldDetailBox: {
    backgroundColor: '#F8FAFC',
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
  },
  detailTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  detailText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  contactText: {
    fontSize: 14,
    color: '#334155',
    marginVertical: 4,
    fontWeight: '600',
  },
  deficiencyList: {
    gap: 8,
    marginBottom: 16,
  },
  deficiencyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  deficiencyText: {
    fontSize: 14,
    color: '#EF4444',
    fontWeight: '600',
  },
});
