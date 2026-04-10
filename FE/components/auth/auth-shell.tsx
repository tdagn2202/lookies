import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type AuthShellProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  switchLabel: string;
  switchText: string;
  onSwitch: () => void;
  onContinueAsGuest: () => void;
  children: React.ReactNode;
};

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  switchLabel,
  switchText,
  onSwitch,
  onContinueAsGuest,
  children,
}: AuthShellProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.background}>
        <View style={styles.blueGlow} />
        <View style={styles.pinkGlow} />
        <View style={styles.goldGlow} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.hero}>
            <View style={styles.badgeRow}>
              <View style={styles.badgeBlue}>
                <Ionicons name="sparkles-outline" size={13} color="#D8ECFF" />
                <Text style={styles.badgeBlueText}>Moodies Locket</Text>
              </View>
              <View style={styles.badgeWarm}>
                <Ionicons name="heart-outline" size={12} color="#FFC688" />
                <Text style={styles.badgeWarmText}>Daily keepsake</Text>
              </View>
            </View>

            <Text style={styles.eyebrow}>{eyebrow}</Text>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>

          <View style={styles.card}>{children}</View>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>{switchLabel}</Text>
            <Pressable onPress={onSwitch} hitSlop={8}>
              <Text style={styles.footerLink}>{switchText}</Text>
            </Pressable>
          </View>

          <Pressable onPress={onContinueAsGuest} style={styles.ghostButton}>
            <Ionicons name="planet-outline" size={16} color="#AFC8E8" />
            <Text style={styles.ghostButtonText}>Tiếp tục với chế độ khách</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export const authFormStyles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#141316',
  },
  form: {
    gap: 14,
  },
  fieldBlock: {
    gap: 8,
  },
  label: {
    color: '#D7E8FF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  input: {
    borderRadius: 22,
    backgroundColor: '#292731',
    borderWidth: 1,
    borderColor: '#343241',
    color: '#FAF8FF',
    paddingHorizontal: 16,
    paddingVertical: 15,
    fontSize: 15,
    fontWeight: '600',
  },
  helperText: {
    color: '#8F8AA0',
    fontSize: 12,
    lineHeight: 18,
  },
  errorText: {
    color: '#FFABB5',
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  successText: {
    color: '#9BE2BA',
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '600',
  },
  primaryButton: {
    marginTop: 4,
    minHeight: 56,
    borderRadius: 22,
    backgroundColor: '#74B4FF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#74B4FF',
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  primaryButtonDisabled: {
    opacity: 0.55,
    shadowOpacity: 0,
    elevation: 0,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#141316',
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  blueGlow: {
    position: 'absolute',
    top: -30,
    right: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: '#253A5A',
    opacity: 0.68,
  },
  pinkGlow: {
    position: 'absolute',
    top: 180,
    left: -70,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: '#392733',
    opacity: 0.72,
  },
  goldGlow: {
    position: 'absolute',
    bottom: 80,
    right: -60,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#332A20',
    opacity: 0.7,
  },
  keyboardArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
    justifyContent: 'center',
    gap: 18,
  },
  hero: {
    gap: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  badgeBlue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: '#243040',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  badgeBlueText: {
    color: '#D7EBFF',
    fontSize: 12,
    fontWeight: '700',
  },
  badgeWarm: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    backgroundColor: '#30242D',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  badgeWarmText: {
    color: '#FFC688',
    fontSize: 12,
    fontWeight: '700',
  },
  eyebrow: {
    color: '#8FB3DD',
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    color: '#FBF8FF',
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    maxWidth: 300,
  },
  subtitle: {
    color: '#A8A3B3',
    fontSize: 14,
    lineHeight: 21,
    maxWidth: 320,
  },
  card: {
    borderRadius: 32,
    backgroundColor: '#1E1D25',
    padding: 18,
    gap: 18,
    borderWidth: 1,
    borderColor: '#2B2934',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  footerText: {
    color: '#9792A5',
    fontSize: 13,
  },
  footerLink: {
    color: '#8FC1FF',
    fontSize: 13,
    fontWeight: '800',
  },
  ghostButton: {
    minHeight: 54,
    borderRadius: 22,
    backgroundColor: '#1E2331',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#2C3750',
  },
  ghostButtonText: {
    color: '#D9EAFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
