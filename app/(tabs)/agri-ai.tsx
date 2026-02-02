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
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Colors from '../../constants/Colors';
import {
  ChatIcon,
  Send,
  ImageIcon,
  Sprout,
  ShieldAlert,
  CloudSun,
  Plus,
  Thermometer,
  Activity
} from '../../components/icons';
import { LinearGradient } from 'expo-linear-gradient';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  imageUrl?: string;
}

export default function AgriAIScreen() {
  const [mode, setMode] = useState<'CHAT' | 'DIAGNOSE' | 'SCAN' | 'CALENDAR'>('CHAT');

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

  // Scan State
  const [scanResult, setScanResult] = useState<any>(null);

  const tools = [
    { id: 'DIAGNOSE', label: 'Diagnose', icon: Thermometer, color: '#EF4444' },
    { id: 'SCAN', label: 'Scan Leaf', icon: ImageIcon, color: '#8B5CF6' },
    { id: 'CALENDAR', label: 'Calendar', icon: CloudSun, color: '#F59E0B' },
    { id: 'CHAT', label: 'AI Chat', icon: ChatIcon, color: Colors.accentBlue },
  ];

  /* --- MOCKED OFFLINE LOGIC --- */
  const findOfflineResponse = (query: string): string => {
    const lower = query.toLowerCase();
    if (lower.includes('rain')) return 'Weather Alert: Heavy rain expected in 24h. Postpone spraying fertilizers.';
    if (lower.includes('market')) return 'Market Update: Rice prices are up 5% in Bo District.';
    return 'I can help with diagnoses, weather, and market prices. Try the "Diagnose" tool for specific crop issues.';
  };

  const performDiagnosis = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      // Mock result
      const result = {
        disease: 'Bacterial Leaf Blight',
        confidence: 88,
        treatment: 'Drain the field immediately. Apply Copper-based fungicide. Avoid nitrogen fertilizers.',
        prevention: 'Use resistant varieties like NERICA-L19 next season.'
      };
      setScanResult(result); // Re-using scan result view for diagnosis output
      setMode('SCAN'); // Show result view
    }, 1500);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setMode('SCAN');
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        setScanResult({
          image: result.assets[0].uri,
          disease: 'Brown Spot',
          confidence: 92,
          treatment: 'Improve soil fertility with Potassium. Apply fungicides (Mancozeb) if severe.',
          prevention: 'Treat seeds with hot water (52°C) for 10 mins before planting.'
        });
      }, 2000);
    }
  };

  /* --- SUB-COMPONENTS --- */
  const renderDiagnosisFlow = () => (
    <View style={styles.flowContainer}>
      <Text style={styles.flowTitle}>Symptom Checker</Text>
      <View style={styles.flowProgress}>
        {[1, 2, 3].map(s => (
          <View key={s} style={[styles.flowDot, diagStep >= s - 1 && styles.flowDotActive]} />
        ))}
      </View>

      {diagStep === 0 && (
        <>
          <Text style={styles.stepLabel}>Step 1: Select Crop</Text>
          <View style={styles.grid}>
            {['Rice', 'Cassava', 'Maize', 'Vegetables'].map(c => (
              <TouchableOpacity key={c} style={styles.optionCard} onPress={() => { setDiagSelection(p => ({ ...p, crop: c })); setDiagStep(1); }}>
                <Sprout size={32} color={Colors.primary} />
                <Text style={styles.optionText}>{c}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {diagStep === 1 && (
        <>
          <Text style={styles.stepLabel}>Step 2: Affected Part</Text>
          <View style={styles.grid}>
            {['Leaves', 'Stem', 'Roots', 'Fruit/Grain'].map(p => (
              <TouchableOpacity key={p} style={styles.optionCard} onPress={() => { setDiagSelection(pState => ({ ...pState, part: p })); setDiagStep(2); }}>
                <Activity size={32} color="#F59E0B" />
                <Text style={styles.optionText}>{p}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {diagStep === 2 && (
        <>
          <Text style={styles.stepLabel}>Step 3: Main Symptom</Text>
          <View style={styles.grid}>
            {['Yellowing', 'Spots/Lesions', 'Wilting', 'Holes/Bites'].map(s => (
              <TouchableOpacity key={s} style={styles.optionCard} onPress={() => { setDiagSelection(p => ({ ...p, symptom: s })); performDiagnosis(); }}>
                <ShieldAlert size={32} color="#EF4444" />
                <Text style={styles.optionText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}
    </View>
  );

  const renderScanResult = () => (
    <ScrollView contentContainerStyle={styles.resultContainer}>
      {scanResult?.image && (
        <Image source={{ uri: scanResult.image }} style={styles.resultImage} />
      )}

      <View style={styles.resultCard}>
        <View style={styles.confidenceBadge}>
          <Text style={styles.confidenceText}>{scanResult?.confidence}% Confidence</Text>
        </View>
        <Text style={styles.diseaseTitle}>{scanResult?.disease || 'Analysis Complete'}</Text>

        <View style={styles.divider} />

        <Text style={styles.sectionHeader}>🚨 Recommended Treatment</Text>
        <Text style={styles.bodyText}>{scanResult?.treatment}</Text>

        <Text style={[styles.sectionHeader, { marginTop: 16 }]}>🛡️ Prevention</Text>
        <Text style={styles.bodyText}>{scanResult?.prevention}</Text>

        <TouchableOpacity style={styles.actionBtn} onPress={() => setMode('CHAT')}>
          <Text style={styles.actionBtnText}>Ask AI for details</Text>
        </TouchableOpacity>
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
        {tools.map(t => (
          <TouchableOpacity
            key={t.id}
            style={[styles.toolBtn, mode === t.id && styles.toolBtnActive]}
            onPress={() => {
              if (t.id === 'SCAN') pickImage();
              else setMode(t.id as any);
            }}
          >
            <t.icon size={20} color={mode === t.id ? '#fff' : t.color} />
            <Text style={[styles.toolText, mode === t.id && styles.toolTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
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
                  <TouchableOpacity style={styles.sendButton} onPress={() => {
                    if (!input.trim()) return;
                    setMessages(p => [...p, { id: Date.now().toString(), role: 'user', content: input, timestamp: new Date() }]);
                    setInput('');
                    setTimeout(() => {
                      setMessages(p => [...p, { id: Date.now().toString(), role: 'assistant', content: findOfflineResponse(input), timestamp: new Date() }]);
                    }, 1000);
                  }}>
                    <Send size={20} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            )}
            {mode === 'DIAGNOSE' && renderDiagnosisFlow()}
            {mode === 'SCAN' && (scanResult ? renderScanResult() : <View><Text style={{ textAlign: 'center', marginTop: 40 }}>Please select a tool.</Text></View>)}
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
    backgroundColor: '#F0FDF4',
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
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 16,
    marginTop: -24,
  },
  toolBtn: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    width: 70,
    height: 70,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  toolBtnActive: {
    borderColor: Colors.accentBlue,
    backgroundColor: Colors.accentBlue,
  },
  toolText: {
    fontSize: 9,
    fontWeight: 'bold',
    color: 'rgba(255,255,255,0.5)',
    marginTop: 6,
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
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 24,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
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
});
