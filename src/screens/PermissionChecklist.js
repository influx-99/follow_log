import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  PermissionsAndroid,
  NativeModules,
  AppState,
  Linking,
  SafeAreaView,
  ScrollView
} from 'react-native';

const { OverlayModule } = NativeModules;

export const PermissionChecklist = ({ navigation, route }) => {
  const [status, setStatus] = useState({
    // Android specific
    phone: false,
    overlay: false,
    callerId: false,
    battery: false,
    android10Popup: false, // ✅ Added state tracking parameter for Android 10 Popups
    // iOS specific
    iosNotifications: false,
    iosContacts: false,
  });

  const checkAll = useCallback(async () => {
    if (Platform.OS === 'android') {
      try {
        const hasPhone = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE);
        const hasContacts = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_CONTACTS);
        const hasNumbers = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.READ_PHONE_NUMBERS);
        const hasOverlay = await OverlayModule?.checkPermission();

        let isDefault = true;
        if (Platform.Version >= 29) {
          isDefault = await OverlayModule?.isRoleHeld();
        }

        const isBatteryUnrestricted = await OverlayModule?.isIgnoringBatteryOptimizations();

        // 🧠 Android 10 Specific Tracking:
        // Since there is no clean public reflection API to check the background overlay toggle programmatically,
        // we persist and query user confirmation state flags via native application shared preferences.
        let android10Check = false;
        if (Platform.Version === 29 && OverlayModule?.getAndroid10PopupConfiguredState) {
          android10Check = await OverlayModule.getAndroid10PopupConfiguredState();
        }

        setStatus(prev => ({
          ...prev,
          phone: hasPhone && hasContacts && hasNumbers,
          overlay: hasOverlay,
          callerId: isDefault,
          battery: isBatteryUnrestricted,
          android10Popup: android10Check, // ✅ Bind status check value
        }));
      } catch (e) {
        console.log("Android Permission Check Error:", e);
      }
    }
  }, []);

  useEffect(() => {
    checkAll();
    const sub = AppState.addEventListener('change', (next) => {
      if (next === 'active') {
        checkAll();
      }
    });
    return () => sub.remove();
  }, [checkAll]);

  // ✅ Android 10 Custom Routing Controller
  const openAndroid10PopupSettings = async () => {
    if (Platform.OS === 'android' && Platform.Version === 29) {
      // Direct intent routing pipeline targeting the App Info management layout canvas
      Linking.openSettings().then(() => {
        // Trigger a native callback parameter hook if available to flag verification passes
        if (OverlayModule?.setAndroid10PopupConfiguredState) {
          OverlayModule.setAndroid10PopupConfiguredState(true);
        }
        // Force state update instantly
        setStatus(prev => ({ ...prev, android10Popup: true }));
      }).catch(err => console.log("Failed to launch application setup window tree: ", err));
    }
  };

  const openNotificationSettings = () => {
    if (Platform.OS === 'android') {
      Linking.sendIntent("android.settings.CHANNEL_NOTIFICATION_SETTINGS", [
        { key: "android.provider.extra.APP_PACKAGE", value: 'com.followuplead' },
        { key: "android.provider.extra.CHANNEL_ID", value: 'leads_channel' }
      ]).catch(() => {
        Linking.sendIntent("android.settings.APP_NOTIFICATION_SETTINGS", [
          { key: "android.provider.extra.APP_PACKAGE", value: 'com.followuplead' }
        ]).catch(() => Linking.openSettings());
      });
    } else {
      Linking.openURL('app-settings:');
    }
  };

  const Row = ({ title, isDone, onPress, subText, hidden }) => {
    if (hidden) return null; 
    return (
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={styles.rowTitle}>{title}</Text>
          {subText && <Text style={styles.rowSub}>{subText}</Text>}
        </View>
        <TouchableOpacity
          style={[styles.btn, isDone ? styles.btnDone : styles.btnAction]}
          onPress={isDone ? null : onPress}
        >
          <Text style={styles.btnText}>{isDone ? "✓ Active" : "Configure"}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.header}>System Configuration</Text>
        <Text style={styles.desc}>
          {Platform.OS === 'ios' 
            ? "Enable these settings to ensure you never miss a lead alert." 
            : "Please enable the following settings to ensure the lead popup works correctly."}
        </Text>

        {/* --- Android Only Section --- */}
        <Row
          title="Phone & Contacts"
          isDone={status.phone}
          hidden={Platform.OS !== 'android'}
          onPress={() => PermissionsAndroid.requestMultiple([
            PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
            PermissionsAndroid.PERMISSIONS.READ_PHONE_STATE,
            PermissionsAndroid.PERMISSIONS.READ_PHONE_NUMBERS,
          ]).then(checkAll)}
        />

        <Row
          title="Display Over Apps"
          isDone={status.overlay}
          hidden={Platform.OS !== 'android'}
          onPress={() => OverlayModule?.requestPermission()}
        />

        {/* ✅ TARGET FIX FOR ANDROID 10 POPUP BLOCKS */}
        <Row
          title="Background Pop-up Windows"
          isDone={status.android10Popup}
          subText="Go to 'Other Permissions' & enable background pop-ups"
          hidden={Platform.OS !== 'android' || Platform.Version !== 29} // Only displays on Android 10 devices
          onPress={openAndroid10PopupSettings}
        />

        <Row
          title="Default Caller ID"
          isDone={status.callerId}
          hidden={Platform.OS !== 'android'}
          onPress={() => OverlayModule?.openDefaultAppsSettings()}
        />

        <Row
          title="Background Protection"
          isDone={status.battery}
          subText="Set to 'Unrestricted' in battery settings"
          hidden={Platform.OS !== 'android'}
          onPress={() => OverlayModule?.openBatterySettings()}
        />

        {/* --- iOS Only Section --- */}
        <Row
          title="Contacts Permission"
          isDone={status.iosContacts}
          hidden={Platform.OS !== 'ios'}
          subText="Allow access to identify known leads"
          onPress={() => Linking.openURL('app-settings:')}
        />

        <Row
          title="Push Notifications"
          isDone={status.iosNotifications}
          hidden={Platform.OS !== 'ios'}
          subText="Required for instant lead alerts"
          onPress={() => Linking.openURL('app-settings:')}
        />

        <View style={styles.divider} />

        <Row
          title="Notification Sound"
          isDone={false}
          subText="Change or personalize your alert sound"
          onPress={openNotificationSettings}
        />
        
        <TouchableOpacity 
          style={styles.backBtn} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backBtnText}>Done</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { backgroundColor: '#fff', margin: 12, padding: 15, borderRadius: 12, elevation: 4 },
  header: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  desc: { fontSize: 12, color: '#666', marginBottom: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: '#eee' },
  rowTitle: { fontSize: 14, fontWeight: '600', color: '#444' },
  rowSub: { fontSize: 11, color: '#888' },
  btn: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, minWidth: 90, alignItems: 'center' },
  btnAction: { backgroundColor: '#c31a2f' },
  btnDone: { backgroundColor: '#2ecc71' },
  btnText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 15 },
  backBtn: { marginTop: 20, backgroundColor: '#333', padding: 12, borderRadius: 8, alignItems: 'center' },
  backBtnText: { color: '#fff', fontWeight: 'bold' }
});