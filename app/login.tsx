import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '@/hooks/useAuth';
import { Target, Star, Trophy } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { signIn, isLoading } = useAuth();

  return (
    <LinearGradient
      colors={['#6366f1', '#8b5cf6', '#ec4899']}
      style={[styles.container, { paddingTop: insets.top }]}
    >
      <View style={styles.content}>
        {/* Logo and Title */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={['#ffffff', '#f8fafc']}
              style={styles.logoGradient}
            >
              <Target color="#6366f1" size={40} />
            </LinearGradient>
          </View>
          <Text style={styles.title}>GoalTracker</Text>
          <Text style={styles.subtitle}>
            Transform your life, one goal at a time
          </Text>
        </View>

        {/* Features */}
        <View style={styles.features}>
          <View style={styles.featureItem}>
            <Star color="#ffffff" size={24} />
            <Text style={styles.featureText}>Track 6 life categories</Text>
          </View>
          <View style={styles.featureItem}>
            <Trophy color="#ffffff" size={24} />
            <Text style={styles.featureText}>Earn achievements & streaks</Text>
          </View>
          <View style={styles.featureItem}>
            <Target color="#ffffff" size={24} />
            <Text style={styles.featureText}>Stay motivated daily</Text>
          </View>
        </View>

        {/* Sign In Button */}
        <View style={styles.authSection}>
          <TouchableOpacity
            style={styles.signInButton}
            onPress={signIn}
            disabled={isLoading}
          >
            <LinearGradient
              colors={['#ffffff', '#f8fafc']}
              style={styles.buttonGradient}
            >
              <Image
                source={{
                  uri: 'https://developers.google.com/identity/images/g-logo.png',
                }}
                style={styles.googleIcon}
              />
              <Text style={styles.signInText}>
                {isLoading ? 'Signing in...' : 'Continue with Google'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text style={styles.termsText}>
            By continuing, you agree to our Terms of Service and Privacy Policy
          </Text>
        </View>

        {/* Decorative Elements */}
        <View style={styles.decorativeElements}>
          <View style={[styles.circle, styles.circle1]} />
          <View style={[styles.circle, styles.circle2]} />
          <View style={[styles.circle, styles.circle3]} />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: height * 0.1,
  },
  logoContainer: {
    marginBottom: 24,
  },
  logoGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#e0e7ff',
    textAlign: 'center',
    opacity: 0.9,
    lineHeight: 24,
  },
  features: {
    marginTop: height * 0.08,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 16,
  },
  featureText: {
    fontSize: 16,
    color: '#ffffff',
    marginLeft: 16,
    fontWeight: '500',
  },
  authSection: {
    marginBottom: height * 0.08,
  },
  signInButton: {
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  googleIcon: {
    width: 24,
    height: 24,
    marginRight: 12,
  },
  signInText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  termsText: {
    fontSize: 12,
    color: '#e0e7ff',
    textAlign: 'center',
    opacity: 0.8,
    lineHeight: 16,
  },
  decorativeElements: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: -1,
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  circle1: {
    width: 120,
    height: 120,
    top: height * 0.15,
    right: -60,
  },
  circle2: {
    width: 80,
    height: 80,
    top: height * 0.4,
    left: -40,
  },
  circle3: {
    width: 100,
    height: 100,
    bottom: height * 0.2,
    right: -50,
  },
});