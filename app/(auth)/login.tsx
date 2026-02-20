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
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../../components/ui/Button';
import Colors from '../../constants/Colors';
import { User as UserType } from '../../lib/auth';
import { LinearGradient } from 'expo-linear-gradient';
import AgriConnectLogo from '../../components/AgriConnectLogo';
import {
  Sprout,
  ShoppingBag,
  Truck,
  Phone,
  Lock
} from '../../components/icons';

export default function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserType['role']>('farmer');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!phone.trim()) {
      Alert.alert('Error', 'Please enter your phone number');
      return;
    }

    setLoading(true);
    try {
      const success = await login(phone, password, role);
      if (success) {
        if (role === 'admin' || role === 'super_admin') {
          router.replace('/admin');
        } else {
          router.replace('/(tabs)');
        }
      } else {
        Alert.alert('Error', 'Login failed. Please check your credentials.');
      }
    } catch (error) {
      Alert.alert('Error', 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <AgriConnectLogo width={140} height={140} />
            </View>
            <Text style={[styles.title, { color: role === 'buyer' ? Colors.secondary : Colors.primary }]}>
              Agri Connect
            </Text>
            <Text style={styles.subtitle}>Empowering Farmers, Connecting Markets</Text>
          </View>

          <View style={[styles.formCard, { borderTopColor: role === 'buyer' ? Colors.secondary : Colors.primary }]}>
            <Text style={styles.formTitle}>Welcome Back</Text>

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

            <View style={styles.inputWrapper}>
              <View style={styles.inputIcon}>
                <Phone size={20} color={role === 'buyer' ? Colors.secondary : Colors.primary} />
              </View>
              <TextInput
                style={styles.textInput}
                placeholder="Phone Number"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                autoCapitalize="none"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <View style={styles.inputWrapper}>
              <View style={styles.inputIcon}>
                <Lock size={20} color={role === 'buyer' ? Colors.secondary : Colors.primary} />
              </View>
              <TextInput
                style={styles.textInput}
                placeholder="Password (Optional)"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
                placeholderTextColor="#9CA3AF"
              />
            </View>

            <TouchableOpacity style={styles.forgotBtn}>
              <Text style={[styles.forgotText, { color: role === 'buyer' ? Colors.secondary : Colors.primary }]}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            <Button
              title="Sign In"
              onPress={handleLogin}
              loading={loading}
              style={[styles.loginButton, { backgroundColor: role === 'buyer' ? Colors.secondary : Colors.primary }]}
            />

            <View style={styles.footer}>
              <Text style={styles.footerText}>New to Agri Connect? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
                <Text style={[styles.linkText, { color: role === 'buyer' ? Colors.secondary : Colors.primary }]}>
                  Create Account
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <Text style={styles.copyright}>© 2026 Agri Connect</Text>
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
    height: '40%',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoContainer: {
    marginBottom: 24,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 1,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  subtitle: {
    fontSize: 16,
    color: '#475569',
    opacity: 0.9,
    textAlign: 'center',
    marginTop: 4,
    fontWeight: '500',
  },
  formCard: {
    backgroundColor: Colors.white,
    borderRadius: 32,
    padding: 32,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    borderTopWidth: 4,
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 24,
    textAlign: 'center',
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
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotText: {
    fontSize: 14,
    fontWeight: '600',
  },
  loginButton: {
    height: 56,
    borderRadius: 16,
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
  copyright: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 40,
  },
});
