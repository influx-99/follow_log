import React, { useState, useEffect } from 'react';
import { 
  Platform, 
  PermissionsAndroid, 
  Alert, 
  NativeModules, 
  AppState, 
  SafeAreaView, 
  StatusBar, 
  View, 
  Text, 
  DeviceEventEmitter 
} from 'react-native';
import { Navigator } from './src/navigation/navigator';
import FlashMessage from 'react-native-flash-message';
import BootSplash from 'react-native-bootsplash';
import NetInfo from '@react-native-community/netinfo';


export default function App() {
  const [isReady, setIsReady] = useState(false);
  const [isConnected, setIsConnected] = useState(true);


  useEffect(() => {
  const unsubscribe = NetInfo.addEventListener((state) => {
    console.log('NetInfo state:', state);
    if (state && typeof state.isConnected === 'boolean') {
      setIsConnected(state.isConnected);
    }
  });

  return () => unsubscribe(); // Clean up listener
}, []);



  const checkPermissionsAndStatus = async () => {
    try {
      /*
      if (Platform.OS === 'android') {
        // --- STAGE 1: Standard Permissions ---
        const hasPhone = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE);
        const hasContacts = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);

        if (!hasPhone || !hasContacts) {
          await new Promise((resolve) => {
            Alert.alert("Permissions Required", "FollowUpLeads needs access to phone state and contacts to identify leads.", [
              { text: "Grant Access", onPress: async () => {
                  await PermissionsAndroid.requestMultiple([
                    PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
                    PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
                    PermissionsAndroid.PERMISSIONS.READ_PHONE_NUMBERS,
                    PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
                  ]);
                  resolve();
              }}
            ]);
          });
          return; 
        }

        // --- STAGE 2: Overlay Permission ---
        const hasOverlay = await NativeModules.OverlayModule.checkPermission();
        if (!hasOverlay) {
          Alert.alert("Permission Required", "Please enable 'Display over other apps' to continue.", [
            { text: "Enable Now", onPress: () => NativeModules.OverlayModule.requestPermission() }
          ]);
          return; 
        }

        // --- STAGE 3: HARD LOCK (Caller ID & Spam Verification) ---
        if (Platform.Version >= 29) {
          const isDefault = await NativeModules.OverlayModule.isRoleHeld(); 
          if (!isDefault) {
            Alert.alert(
              "Final Setup Required",
              "You MUST set FollowUpLeads as your default 'Caller ID & Spam' app to continue.",
              [{ text: "Configure Now", onPress: () => NativeModules.OverlayModule.openDefaultAppsSettings() }],
              { cancelable: false }
            );
            return; 
          }
        }

        // --- STAGE 4: Battery Optimization (New Check) ---
        // This ensures the app isn't killed in the background
        const isBatteryUnrestricted = await NativeModules.OverlayModule.isIgnoringBatteryOptimizations();
        if (!isBatteryUnrestricted) {
          Alert.alert(
            "Background Protection",
            "To ensure the lead popup works every time, please set Battery to 'Unrestricted' for FollowUpLeads.",
            [{ text: "Configure Now", onPress: () => NativeModules.OverlayModule.openBatterySettings() }],
            { cancelable: false }
          );
          return;
        }
      }
      */
      // --- FINAL STAGE: All verified by System ---
      setIsReady(true);
      if (BootSplash) await BootSplash.hide({ fade: true });

    } catch (err) {
      console.warn("Initialization Error:", err);
    }
  };

  useEffect(() => {
    checkPermissionsAndStatus();


    const sub = DeviceEventEmitter.addListener('onCallEnded', (data) => {
      NativeModules.OverlayModule.showPopup(data.phoneNumber);
    });

    return () => {
      sub.remove();
    };
  }, [isReady]);

  if (!isReady) return null;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      {!isConnected && (
        <View style={{ backgroundColor: 'red', padding: 10 }}>
          <Text style={{ color: 'white', textAlign: 'center' }}>No Internet Connection</Text>
        </View>
      )}
      <Navigator />
      <FlashMessage position="center" floating />
    </SafeAreaView>
  );
}