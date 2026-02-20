import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import Colors from '../constants/Colors';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Thermometer,
  Droplets,
  ChevronLeft,
  Info,
  Activity,
  Sprout,
  CheckCircle2
} from '../components/icons';
import { Badge } from '../components/ui/Badge';

export default function CropRecommendationScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  // Form State
  const [form, setForm] = useState({
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    temperature: '',
    humidity: '',
    ph: '',
    rainfall: '',
  });

  const handleAnalyze = async () => {
    const { nitrogen, phosphorus, potassium, ph, rainfall } = form;
    if (!nitrogen || !phosphorus || !potassium || !ph || !rainfall) {
      Alert.alert('Incomplete Data', 'Please fill in required soil and climate parameters.');
      return;
    }

    setLoading(true);
    // Simulate AI Processing
    setTimeout(() => {
      setResult({
        crop: 'Premium Groundnuts',
        confidence: 94,
        suitability: 'EXCELLENT',
        reason: 'Optimal Nitrogen and pH levels for Sierra Leonean high-yield Groundnuts. Rainfall patterns suggest a bumper harvest.',
        requirements: ['Moderate Nitrogen', 'Well-drained soil', '6.0-7.0 pH']
      });
      setLoading(false);
    }, 2000);
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header Section (Based on Screenshot) */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ChevronLeft size={24} color={Colors.text} />
          </TouchableOpacity>

          <View style={styles.headerTop}>
            <View style={styles.headerIconContainer}>
              <Sprout size={32} color={Colors.primary} />
            </View>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>AI Crop Recommendation</Text>
            </View>
          </View>

          <Text style={styles.subtitle}>
            Analyze <Text style={[styles.subtitleHighlight, { color: Colors.primary }]}>soil health</Text> and <Text style={[styles.subtitleHighlight, { color: Colors.secondary }]}>climatic patterns</Text> to optimize your yield in Sierra Leone.
          </Text>
        </View>

        <View style={styles.formSection}>
          <View style={styles.inputRow}>
            <View style={styles.inputCol}>
              <Input
                label="Nitrogen (N) *"
                placeholder="0-150"
                value={form.nitrogen}
                onChangeText={(v) => setForm({ ...form, nitrogen: v })}
                keyboardType="numeric"
                style={styles.formInput}
              />
              <Text style={styles.inputNote}>Soil nitrogen (kg/ha)</Text>
            </View>
            <View style={styles.inputCol}>
              <Input
                label="Phosphorus (P) *"
                placeholder="0-150"
                value={form.phosphorus}
                onChangeText={(v) => setForm({ ...form, phosphorus: v })}
                keyboardType="numeric"
                style={styles.formInput}
              />
              <Text style={styles.inputNote}>Soil phosphorus (kg/ha)</Text>
            </View>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputCol}>
              <Input
                label="Potassium (K) *"
                placeholder="0-150"
                value={form.potassium}
                onChangeText={(v) => setForm({ ...form, potassium: v })}
                keyboardType="numeric"
                style={styles.formInput}
              />
              <Text style={styles.inputNote}>Soil potassium (kg/ha)</Text>
            </View>
            <View style={styles.inputCol}>
              <Input
                label="Soil pH *"
                placeholder="6.5"
                value={form.ph}
                onChangeText={(v) => setForm({ ...form, ph: v })}
                keyboardType="numeric"
                style={styles.formInput}
              />
              <Text style={styles.inputNote}>pH level (4.0-9.0)</Text>
            </View>
          </View>

          <View style={styles.inputRow}>
            <View style={styles.inputCol}>
              <Input
                label="Temperature (°C) *"
                placeholder="e.g., 25"
                value={form.temperature}
                onChangeText={(v) => setForm({ ...form, temperature: v })}
                keyboardType="numeric"
                style={styles.formInput}
              />
              <Text style={styles.inputNote}>Average temperature</Text>
            </View>
            <View style={styles.inputCol}>
              <Input
                label="Humidity (%) *"
                placeholder="e.g., 70"
                value={form.humidity}
                onChangeText={(v) => setForm({ ...form, humidity: v })}
                keyboardType="numeric"
                style={styles.formInput}
              />
              <Text style={styles.inputNote}>Relative humidity</Text>
            </View>
          </View>

          <Input
            label="Annual Rainfall (mm) *"
            placeholder="e.g., 1200"
            value={form.rainfall}
            onChangeText={(v) => setForm({ ...form, rainfall: v })}
            keyboardType="numeric"
            style={styles.formInput}
          />
          <Text style={styles.inputNote}>Expected annual rainfall</Text>

          {/* Notice for Farmers Box (from Screenshot) */}
          <View style={styles.noticeBox}>
            <View style={styles.noticeBorder} />
            <View style={styles.noticeContent}>
              <View style={styles.noticeHeader}>
                <Info size={20} color={Colors.secondary} />
                <Text style={styles.noticeTitle}>NOTICE FOR FARMERS</Text>
              </View>
              <Text style={styles.noticeText}>
                Long-term agricultural predictions are generated via the <Text style={styles.noticeHighlight}>Agri-Connect AI engine</Text> using historical Sierra Leonean meteorological data.
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={[styles.analyzeBtn, loading && styles.btnDisabled]}
            onPress={handleAnalyze}
            disabled={loading}
          >
            <LinearGradient
              colors={[Colors.primary, '#16a34a']}
              style={styles.btnGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.btnText}>{loading ? 'ANALYZING...' : 'GET AI RECOMMENDATION'}</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {result && (
          <Card style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <Activity size={20} color={Colors.primary} />
              <Text style={styles.resultTitle}>AI MATCH FOUND</Text>
            </View>
            <Text style={styles.cropTitle}>{result.crop}</Text>
            <View style={styles.suitabilityBadge}>
              <Badge variant="success">{result.suitability}</Badge>
              <Text style={styles.confidenceText}>{result.confidence}% Match Confidence</Text>
            </View>
            <Text style={styles.reasonText}>{result.reason}</Text>

            <View style={styles.reqList}>
              {result.requirements.map((req: string, i: number) => (
                <View key={i} style={styles.reqItem}>
                  <CheckCircle2 size={16} color={Colors.primary} />
                  <Text style={styles.reqText}>{req}</Text>
                </View>
              ))}
            </View>
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backBtn: {
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  headerIconContainer: {
    backgroundColor: '#DCFCE7',
    padding: 12,
    borderRadius: 16,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.textSecondary,
    lineHeight: 24,
  },
  subtitleHighlight: {
    color: Colors.primary,
    fontWeight: 'bold',
  },
  formSection: {
    padding: 24,
    gap: 16,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 16,
  },
  inputCol: {
    flex: 1,
  },
  formInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  inputNote: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 4,
    marginLeft: 4,
  },
  noticeBox: {
    flexDirection: 'row',
    backgroundColor: '#F0F9FF',
    borderRadius: 12,
    marginTop: 12,
    overflow: 'hidden',
  },
  noticeBorder: {
    width: 4,
    backgroundColor: Colors.secondary,
  },
  noticeContent: {
    flex: 1,
    padding: 16,
  },
  noticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  noticeTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: Colors.secondary,
    letterSpacing: 1,
  },
  noticeText: {
    fontSize: 13,
    color: '#0369A1',
    lineHeight: 20,
  },
  noticeHighlight: {
    fontWeight: 'bold',
  },
  analyzeBtn: {
    height: 56,
    borderRadius: 16,
    overflow: 'hidden',
    marginTop: 8,
  },
  btnGradient: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  btnDisabled: {
    opacity: 0.7,
  },
  resultCard: {
    margin: 24,
    marginTop: 0,
    backgroundColor: '#fff',
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  resultTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: Colors.primary,
    letterSpacing: 1,
  },
  cropTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.text,
    marginBottom: 12,
  },
  suitabilityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  confidenceText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '500',
  },
  reasonText: {
    fontSize: 15,
    color: Colors.text,
    lineHeight: 24,
    marginBottom: 20,
  },
  reqList: {
    gap: 12,
  },
  reqItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  reqText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
});
