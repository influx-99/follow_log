import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Platform
} from 'react-native';

import { AuthStore } from '../store/auth';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { WebView } from 'react-native-webview';

export const CustomWeb = ({ navigation, route }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* --- Safe App Header --- */}
      <View style={styles.headerContainer}>
        <View style={styles.headerRow}>
          
          <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <MaterialIcons name="arrow-back" size={24} color="#000" />
          </TouchableOpacity>

          <View style={styles.titleWrapper}>
            <Text numberOfLines={1} style={styles.titleText}>
              {AuthStore.state.customlink_label || "View Details"}
            </Text>
          </View>
          
        </View>
      </View>

      {/* --- Screen Content Canvas --- */}
      <View style={styles.webViewContainer}>
        <WebView 
          source={{ uri: AuthStore.state.customlink_url }} 
          startInLoadingState={true}
          renderLoading={() => (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color="#c31a2f" />
            </View>
          )}
        />
      </View>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff', 
  },
  headerContainer: {
    backgroundColor: '#fff',
    // 🚀 INCREASED TOP MARGIN/PADDING HERE
    // Adjust this number up or down to get your perfect spacing depth
    paddingTop: Platform.OS === 'ios' ? 20 : 35, 
    borderBottomWidth: 1,
    borderBottomColor: '#f2f2f2',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  headerRow: {
    height: 56, 
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', 
    paddingHorizontal: 16,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    left: 12,
    zIndex: 10,
    padding: 8, 
  },
  titleWrapper: {
    maxWidth: '70%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#c31a2f',
    letterSpacing: 0.1,
  },
  webViewContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loaderContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});