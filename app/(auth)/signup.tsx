import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  TouchableOpacity,
  TextInput,
  Modal,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/Button';
import Colors from '../../constants/Colors';
import { User as UserType } from '../../lib/auth';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Sprout,
  Mail,
  Lock,
  UserIcon,
  ShoppingBag,
  MapPin,
  Phone,
  ChevronLeft,
  Truck,
  CheckCircle2 as CheckCircle,
  Briefcase
} from '../../components/icons';

export default function SignupScreen() {
  const router = useRouter();
  const { signup } = useAuth();
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [otp, setOtp] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    location: '',
    businessType: '',
  });
  const [role, setRole] = useState<UserType['role']>('farmer');
  const [loading, setLoading] = useState(false);

  const businessTypes = {
    farmer: ['Small Scale Farmer', 'Large Scale Commercial', 'Cooperative', 'Processor'],
    buyer: ['Retailer', 'Wholesaler', 'Restaurant', 'Food Processor', 'Exporter'],
    logistics: ['Transporter', 'Warehouse Manager', 'Delivery Agent'],
  };

  const handleRequestOtp = async () => {
    // Validation
    if (!formData.name.trim() || !formData.phone.trim() || !formData.password || !formData.businessType) {
      Alert.alert('Missing Fields', 'Please fill in all required fields (Name, Phone, Password, Business Type).');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Password Error', 'Passwords do not match.');
      return;
    }

    setLoading(true);
    // Simulate Network Request for OTP
    setTimeout(() => {
      setLoading(false);
      setStep('otp');
      Alert.alert('OTP Sent', `A verification code has been sent to ${formData.phone}. (Use 1234 for demo)`);
    }, 1500);
  };

  const handleVerifyOtp = async () => {
    if (otp !== '1234') {
      Alert.alert('Invalid OTP', 'Please enter the correct verification code (Hint: 1234).');
      return;
    }

    setLoading(true);
    try {
      const userData: UserType = {
        id: '', // Will be generated
        name: formData.name,
        email: formData.email || undefined,
        role: role,
        phone: formData.phone,
        location: formData.location || undefined,
        businessType: formData.businessType,
      };

      const success = await signup(userData);
      if (success) {
        Alert.alert('Welcome!', 'Your account has been successfully created.', [
          { text: 'Get Started', onPress: () => router.replace('/(tabs)' as any) }
        ]);
      } else {
        Alert.alert('Error', 'Signup failed. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (icon: any, placeholder: string, key: string, config: any = {}) => (
    <View style={styles.inputWrapper}>
      <View style={styles.inputIcon}>
        {React.createElement(icon, { size: 20, color: role === 'buyer' ? Colors.secondary : Colors.primary })}
      </View>
      <TextInput
        style={styles.textInput}
        placeholder={placeholder}
        value={(formData as any)[key]}
        onChangeText={(text) => setFormData({ ...formData, [key]: text })}
        placeholderTextColor="#9CA3AF"
        {...config}
      />
    </View>
  );

  const roles = [
    { id: 'farmer', label: 'Farmer', icon: Sprout, color: Colors.primary },
    { id: 'buyer', label: 'Buyer', icon: ShoppingBag, color: Colors.secondary },
    { id: 'logistics', label: 'Logistics', icon: Truck, color: '#F59E0B' },
  ];

  return (
    <View style={styles.container}>
      {/* Branding Gradient */}
      <LinearGradient
        colors={[
          role === 'buyer' ? Colors.secondary : Colors.primary,
          '#ffffff',
          '#ffffff'
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.background}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            style={[styles.backBtn, { backgroundColor: role === 'buyer' ? Colors.secondary : Colors.primary }]}
            onPress={() => step === 'otp' ? setStep('form') : router.back()}
          >
            <ChevronLeft size={24} color={Colors.white} />
          </TouchableOpacity>

          <View style={styles.header}>
            <Text style={[styles.title, { color: role === 'buyer' ? Colors.secondary : Colors.primary }]}>
              {step === 'otp' ? 'Verification' : 'Join Agri Connect'}
            </Text>
            <Text style={styles.subtitle}>
              {step === 'otp'
                ? `Enter the code sent to ${formData.phone}`
                : 'Empowering Farmers, Connecting Markets'}
            </Text>
          </View>

          <View style={[styles.formCard, { borderTopColor: role === 'buyer' ? Colors.secondary : Colors.primary }]}>

            {step === 'form' ? (
              <>
                {/* Role Tabs */}
                <View style={styles.roleContainer}>
                  {roles.map((r) => (
                    <TouchableOpacity
                      key={r.id}
                      style={[
                        styles.roleTab,
                        role === r.id && { backgroundColor: r.color + '20', borderColor: r.color }
                      ]}
                      onPress={() => setRole(r.id as UserType['role'])}
                    >
                      <r.icon
                        size={20}
                        color={role === r.id ? r.color : '#9CA3AF'}
                      />
                      <Text style={[
                        styles.roleTabText,
                        role === r.id && { color: r.color, fontWeight: 'bold' }
                      ]}>{r.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {renderInput(UserIcon, 'Full Name *', 'name')}
                {renderInput(Phone, 'Phone Number *', 'phone', { keyboardType: 'phone-pad' })}

                {/* Business Type Selection */}
                <View style={styles.sectionTitle}>
                  <Text style={styles.sectionTitleText}>Business Profile</Text>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipsContainer}>
                  {(businessTypes[role as keyof typeof businessTypes] || []).map((type) => (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.chip,
                        formData.businessType === type && {
                          backgroundColor: role === 'buyer' ? Colors.secondary : Colors.primary,
                          borderColor: role === 'buyer' ? Colors.secondary : Colors.primary
                        }
                      ]}
                      onPress={() => setFormData({ ...formData, businessType: type })}
                    >
                      <Text style={[
                        styles.chipText,
                        formData.businessType === type && { color: Colors.white }
                      ]}>{type}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {renderInput(Lock, 'Password *', 'password', { secureTextEntry: true })}
                {renderInput(CheckCircle, 'Confirm Password *', 'confirmPassword', { secureTextEntry: true })}

                <View style={styles.sectionTitle}>
                  <Text style={styles.sectionTitleText}>Optional</Text>
                </View>
                {renderInput(Mail, 'Email Address (Optional)', 'email', { keyboardType: 'email-address', autoCapitalize: 'none' })}
                {renderInput(MapPin, 'Location (Optional)', 'location')}

                <Button
                  title="Create Account"
                  onPress={handleRequestOtp}
                  loading={loading}
                  style={[styles.signupButton, { backgroundColor: role === 'buyer' ? Colors.secondary : Colors.primary }]}
                />
              </>
            ) : (
              <>
                {/* OTP Input */}
                <View style={styles.otpContainer}>
                  <TextInput
                    style={styles.otpInput}
                    placeholder="0000"
                    value={otp}
                    onChangeText={setOtp}
                    keyboardType="number-pad"
                    maxLength={4}
                    autoFocus
                  />
                  <Text style={styles.otpHint}>Enter the 4-digit code sent to your phone</Text>
                </View>

                <Button
                  title="Verify & Finish"
                  onPress={handleVerifyOtp}
                  loading={loading}
                  style={[styles.signupButton, { backgroundColor: role === 'buyer' ? Colors.secondary : Colors.primary }]}
                />
              </>
            )}

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/login' as any)}>
                <Text style={[styles.linkText, { color: role === 'buyer' ? Colors.secondary : Colors.primary }]}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%', // Only covering top part
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 0.5,
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: 16,
    color: '#475569',
    fontWeight: '500',
  },
  formCard: {
    backgroundColor: Colors.white,
    borderRadius: 32,
    padding: 24,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    borderTopWidth: 4,
  },
  roleContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    gap: 8,
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    gap: 8,
  },
  roleTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  sectionTitle: {
    marginTop: 8,
    marginBottom: 12,
  },
  sectionTitleText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  chipsContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    maxHeight: 50,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    marginRight: 8,
  },
  chipText: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'transparent',
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 56,
  },
  inputIcon: {
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
  },
  signupButton: {
    height: 56,
    borderRadius: 16,
    marginTop: 24,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  footerText: {
    fontSize: 14,
    color: '#64748B',
  },
  linkText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  otpContainer: {
    alignItems: 'center',
    marginVertical: 40,
  },
  otpInput: {
    fontSize: 40,
    fontWeight: 'bold',
    letterSpacing: 10,
    textAlign: 'center',
    borderBottomWidth: 2,
    borderBottomColor: Colors.text,
    width: 200,
    marginBottom: 16,
  },
  otpHint: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
  },
});
