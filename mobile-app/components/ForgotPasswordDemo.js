/**
 * Forgot Password Demo Component
 * 
 * This component demonstrates the forgot password flow
 * and can be used for testing or documentation purposes.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert
} from 'react-native';
import { Mail, Shield, Lock, ArrowRight } from 'lucide-react-native';
import { router } from 'expo-router';

export default function ForgotPasswordDemo() {
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      title: 'Enter Email',
      description: 'Enter your email address and select user type',
      icon: Mail,
      color: '#F59E0B'
    },
    {
      title: 'Verify OTP',
      description: 'Enter the 6-digit code sent to your email',
      icon: Shield,
      color: '#10B981'
    },
    {
      title: 'Reset Password',
      description: 'Create a new strong password',
      icon: Lock,
      color: '#3B82F6'
    }
  ];

  const handleStartDemo = () => {
    router.push('/auth/forgot-password');
  };

  const handleStepPress = (stepIndex) => {
    setCurrentStep(stepIndex);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Forgot Password Flow</Text>
      <Text style={styles.subtitle}>
        Complete forgot password functionality for both admin and retail store users
      </Text>

      {/* Steps */}
      <View style={styles.stepsContainer}>
        {steps.map((step, index) => {
          const IconComponent = step.icon;
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;

          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.stepItem,
                isActive && styles.stepItemActive,
                isCompleted && styles.stepItemCompleted
              ]}
              onPress={() => handleStepPress(index)}
            >
              <View style={[
                styles.stepIcon,
                { backgroundColor: isCompleted ? '#10B981' : step.color }
              ]}>
                <IconComponent size={24} color="#FFFFFF" />
              </View>
              <View style={styles.stepContent}>
                <Text style={[
                  styles.stepTitle,
                  isActive && styles.stepTitleActive
                ]}>
                  {step.title}
                </Text>
                <Text style={styles.stepDescription}>
                  {step.description}
                </Text>
              </View>
              {isCompleted && (
                <View style={styles.completedIcon}>
                  <ArrowRight size={20} color="#10B981" />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Features */}
      <View style={styles.featuresContainer}>
        <Text style={styles.featuresTitle}>Features:</Text>
        <View style={styles.featureItem}>
          <Text style={styles.featureText}>✓ Works for both Admin and Store users</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureText}>✓ 6-digit OTP with 70-second expiration</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureText}>✓ Strong password requirements</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureText}>✓ Secure password hashing</Text>
        </View>
        <View style={styles.featureItem}>
          <Text style={styles.featureText}>✓ Email validation and error handling</Text>
        </View>
      </View>

      {/* Demo Button */}
      <TouchableOpacity 
        style={styles.demoButton}
        onPress={handleStartDemo}
      >
        <Text style={styles.demoButtonText}>Try Forgot Password Flow</Text>
        <ArrowRight size={20} color="#FFFFFF" />
      </TouchableOpacity>

      {/* API Endpoints */}
      <View style={styles.endpointsContainer}>
        <Text style={styles.endpointsTitle}>API Endpoints:</Text>
        <View style={styles.endpointItem}>
          <Text style={styles.endpointMethod}>POST</Text>
          <Text style={styles.endpointPath}>/forgot-password/verifyMail/{'{email}'}</Text>
        </View>
        <View style={styles.endpointItem}>
          <Text style={styles.endpointMethod}>POST</Text>
          <Text style={styles.endpointPath}>/forgot-password/verifyOtp/{'{otp}'}/{'{email}'}</Text>
        </View>
        <View style={styles.endpointItem}>
          <Text style={styles.endpointMethod}>POST</Text>
          <Text style={styles.endpointPath}>/forgot-password/changePassword/{'{email}'}</Text>
        </View>
        <View style={styles.endpointItem}>
          <Text style={styles.endpointMethod}>POST</Text>
          <Text style={styles.endpointPath}>/forgot-password/admin/verifyMail/{'{email}'}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  stepsContainer: {
    marginBottom: 32,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  stepItemActive: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
  },
  stepItemCompleted: {
    backgroundColor: '#F0FDF4',
    borderColor: '#10B981',
  },
  stepIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  stepTitleActive: {
    color: '#F59E0B',
  },
  stepDescription: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  completedIcon: {
    marginLeft: 8,
  },
  featuresContainer: {
    marginBottom: 32,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  featureItem: {
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
  },
  demoButton: {
    backgroundColor: '#F59E0B',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 32,
  },
  demoButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  endpointsContainer: {
    backgroundColor: '#F9FAFB',
    padding: 16,
    borderRadius: 12,
  },
  endpointsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  endpointItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  endpointMethod: {
    backgroundColor: '#10B981',
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 12,
    minWidth: 50,
    textAlign: 'center',
  },
  endpointPath: {
    fontSize: 14,
    color: '#6B7280',
    fontFamily: 'monospace',
  },
});
