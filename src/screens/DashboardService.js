import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  SafeAreaView,
  PermissionsAndroid,
  Platform,
  Linking,
  Alert,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
  AppState,
} from 'react-native';

import Geolocation from 'react-native-geolocation-service';
import BackgroundService from 'react-native-background-actions';
import { useIsFocused } from '@react-navigation/native';
import { AuthStore } from '../store/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Icon from 'react-native-vector-icons/Ionicons';
import { BASE_URL } from '../store/url';
import styles from '../styles/style';

const STORAGE_KEY = 'CHECK_IN_STATE';

// Task configuration for react-native-background-actions
const backgroundOptions = {
  taskName: 'LocationTracker',
  taskTitle: 'Location Tracking Active',
  taskDesc: 'Updating service location in background...',
  taskIcon: {
    name: 'ic_launcher',
    type: 'mipmap',
  },
  color: '#007AFF',
  linkingURI: 'followupleads://dashboard',
  parameters: {
    delay: 600000, // 10 minutes
  },
  foregroundServiceType: ['location'],
};

const DashboardService = ({ navigation, route }) => {
  const [listData, setListData] = useState([]);
  const [load, setLoad] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isCheckedIn, setIsCheckedIn] = useState(false);

  const appState = useRef(AppState.currentState);
  const watchId = useRef(null);
  const isFocused = useIsFocused();

  const {
    state: { customConfig, jwt, select_tech, designation, main_role, user_role },
  } = AuthStore;

  const isLocked = designation === '5' && !isCheckedIn;

    const [backLocation, setBackLocation] = useState(0);


  // --- API DASHBOARD ---
  async function fetchData() {
    try {
      const params = JSON.stringify({
        jwt: jwt,
        team_id: select_tech,
      });

      const response = await axios.post(`${BASE_URL}/serviceboard`, params, customConfig);
      if (response.data?.status === 200) {
        setListData(response.data.dashboard);
        setBackLocation(response.data.background_location)
        setLoad(false);
      }
    } catch (err) {
      console.log('Fetch Data Error:', err);
      setLoad(false);
    }
  }

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      fetchData();
      setRefreshing(false);
    }, 500);
  };

  useEffect(() => {
    setLoad(true);
    if (isFocused) {
      fetchData();
    }
  }, [isFocused, route]);

  // --- SAFE PERMISSION CHECKER (Cross-Platform) ---
  const checkBackgroundPermission = async () => {

    if (String(backLocation) !== '1') {
      return true;
    }

    if (Platform.OS === 'ios') {
      try {
        const auth = await Geolocation.requestAuthorization('always');
        return auth === 'granted';
      } catch (e) {
        return false;
      }
    }

    if (Platform.OS === 'android') {
      try {
        const hasFine = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        if (!hasFine) return false;

        if (Platform.Version >= 29) {
          const hasBg = await PermissionsAndroid.check(
            PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION
          );
          return hasBg;
        }
        return true;
      } catch (e) {
        return false;
      }
    }

    return false;
  };

// --- LOCATION PERMISSION REQUESTER ---
  async function requestLocationPermission() {
    const isBgEnabled = String(backLocation) === '1';

    if (Platform.OS === 'android') {
      try {
        // Foreground location permission is ALWAYS required
        const foregroundGranted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        ]);

        const hasFine =
          foregroundGranted['android.permission.ACCESS_FINE_LOCATION'] ===
          PermissionsAndroid.RESULTS.GRANTED;

        if (!hasFine) {
          Alert.alert('Permission Required', 'Precise location permission is required to check in.');
          return false;
        }

        // --- ONLY BACKGROUND PERMISSIONS BELOW ---
        if (isBgEnabled) {
          // Push notifications for background service (Android 13+)
          if (Platform.Version >= 33) {
            await PermissionsAndroid.request(
              PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
            );
          }

          // Background location permission prompt (Android 10+)
          if (Platform.Version >= 29) {
            const hasBg = await PermissionsAndroid.check(
              PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION
            );

            if (hasBg) return true;

            return new Promise((resolve) => {
            Alert.alert(
              'Location Data Usage Notice',
              'FollowUp collects location data to enable check-in/check-out tracking and verify facility service status EVEN WHEN THE APP IS CLOSED OR NOT IN USE.\n\n' +
                'To allow background check-in, please enable "Allow all the time" in your device settings.\n\n' +
                '📍 Steps to Enable:\n' +
                'Permissions ➔ Location ➔ Select "Allow all the time"',
              [
                {
                  text: 'Deny',
                  style: 'cancel',
                  onPress: () => resolve(false),
                },
                {
                  text: 'Agree & Open Settings',
                  onPress: async () => {
                    try {
                      await Linking.openSettings();
                    } catch (err) {
                      console.log('Error opening settings:', err);
                    }
                    resolve(false);
                  },
                },
              ],
              { cancelable: false }
            );
});
          }
        }

        return true;
      } catch (err) {
        console.warn('Android Location Permission Error:', err);
        return false;
      }
    }

    if (Platform.OS === 'ios') {
      try {
        // ALWAYS request standard foreground permission first
        let auth = await Geolocation.requestAuthorization('whenInUse');
        
        if (auth !== 'granted') {
          Alert.alert('Permission Required', 'Location permission is required to check in.');
          return false;
        }

        // --- ONLY BACKGROUND PERMISSION BELOW ---
        if (isBgEnabled) {
          auth = await Geolocation.requestAuthorization('always');

          if (auth === 'granted') return true;

          return new Promise((resolve) => {
            Alert.alert(
              'Always Location Access Required',
              'To maintain active status while navigating between jobs, please set Location permission to "Always" in Settings.',
              [
                {
                  text: 'Cancel',
                  style: 'cancel',
                  onPress: () => resolve(false),
                },
                {
                  text: 'Open Settings',
                  onPress: async () => {
                    try {
                      await Linking.openURL('app-settings:');
                    } catch (err) {
                      console.log('Error opening iOS Settings:', err);
                    }
                    resolve(false);
                  },
                },
              ]
            );
          });
        }

        return true;
      } catch (e) {
        console.log('iOS Location Permission Error:', e);
      }
      return false;
    }

    return false;
  }

  // --- LOCATION PROMISE ---
  const getCurrentLocationPromise = () => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => resolve(position),
        (error) => reject(error),
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
          distanceFilter: 10,
        }
      );
    });
  };

  const sendLocationApi = async (type) => {
    try {
      const position = await getCurrentLocationPromise();
      const { latitude, longitude } = position.coords;

      const params = JSON.stringify({
        jwt: jwt,
        lat_long: `${latitude},${longitude}`,
        type: type,
      });

      await axios.post(`${BASE_URL}/updateLocation`, params, customConfig);
      console.log(`[LOCATION ${type}] Success:`, latitude, longitude);
    } catch (error) {
      console.log(`[LOCATION ${type}] Error:`, error);
    }
  };

  // --- BACKGROUND SERVICE WORKER ---
  const backgroundTask = async (taskDataArguments) => {
    const { delay } = taskDataArguments;

    await new Promise(async () => {
      while (BackgroundService.isRunning()) {
        await sendLocationApi('TRACK');
        await new Promise((r) => setTimeout(r, delay));
      }
    });
  };

  const startTracking = async () => {
    try {

      if (String(backLocation) !== '1') {
      console.log('Background location disabled (backLocation !== "1").');
      return;
    }



      const isAllowed = await checkBackgroundPermission();
      if (!isAllowed) {
        console.log('Background location permission missing. Cannot start tracking.');
        return;
      }

      if (Platform.OS === 'android') {
        if (!BackgroundService.isRunning()) {
          await BackgroundService.start(backgroundTask, backgroundOptions);
          console.log('Android Background Service Started.');
        }
      } else if (Platform.OS === 'ios') {
        // iOS Native Continuous Background Location Watcher
        if (!watchId.current) {
          watchId.current = Geolocation.watchPosition(
            async (position) => {
              const { latitude, longitude } = position.coords;
              try {
                const params = JSON.stringify({
                  jwt: jwt,
                  lat_long: `${latitude},${longitude}`,
                  type: 'TRACK',
                });
                await axios.post(`${BASE_URL}/updateLocation`, params, customConfig);
                console.log('[iOS WATCH TRACK] Success:', latitude, longitude);
              } catch (e) {
                console.log('[iOS WATCH TRACK] Error:', e);
              }
            },
            (error) => console.log('iOS WatchPosition Error:', error),
            {
              enableHighAccuracy: true,
              distanceFilter: 50, // Update location every 50 meters
              interval: 600000, // 5 minutes interval
              fastestInterval: 60000,
              showsBackgroundLocationIndicator: true,
              allowsBackgroundLocationUpdates: true,
            }
          );
          console.log('iOS Background Location Watcher Started.');
        }
      }
    } catch (e) {
      console.log('Safely caught error starting Background Service:', e);
    }
  };

  const stopTracking = async () => {
    try {

      if (String(backLocation) !== '1') {
      console.log('Background location disabled (backLocation !== "1").');
      return;
    }

      if (Platform.OS === 'android') {
        if (BackgroundService.isRunning()) {
          await BackgroundService.stop();
          console.log('Android Background Service Stopped.');
        }
      } else if (Platform.OS === 'ios') {
        if (watchId.current !== null) {
          Geolocation.clearWatch(watchId.current);
          watchId.current = null;
          console.log('iOS Background Watcher Stopped.');
        }
      }
    } catch (e) {
      console.log('Error stopping service:', e);
    }
  };

  // --- CHECK IN / OUT HANDLERS ---
  const handleCheckIn = async () => {
    if (isCheckedIn) return;

    const hasPermission = await requestLocationPermission();

    if (!hasPermission) {
      console.log('Check-in aborted: "Always" location permission was not granted.');
      return;
    }

    const today = new Date().toISOString().split('T')[0];
    setIsCheckedIn(true);

    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        checkedIn: true,
        date: today,
      })
    );

    await sendLocationApi('CHECK_IN');
      await startTracking();
    

  };

  const handleCheckOut = async () => {
    if (!isCheckedIn) return;

      await sendLocationApi('CHECK_OUT');
       await stopTracking();
    

   

    setIsCheckedIn(false);
    await AsyncStorage.removeItem(STORAGE_KEY);
  };

  // --- APP RESUME STATE LISTENER ---
  useEffect(() => {
    const subscription = AppState.addEventListener('change', async (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        const hasBgPerm = await checkBackgroundPermission();

        if (!hasBgPerm && isCheckedIn) {
          setIsCheckedIn(false);
          await AsyncStorage.removeItem(STORAGE_KEY);
          await stopTracking();
          Alert.alert('Checked Out', 'Background location access was revoked in Settings.');
        } else if (hasBgPerm && isCheckedIn) {
          await startTracking();
        }
      }
      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [isCheckedIn]);

  // --- INITIAL MOUNT RESTORE ---
  useEffect(() => {
    const restoreCheckIn = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (!stored) return;

        const { checkedIn, date } = JSON.parse(stored);
        const today = new Date().toISOString().split('T')[0];

        if (checkedIn && date === today) {
          const hasBgPerm = await checkBackgroundPermission();
          if (hasBgPerm) {
            setIsCheckedIn(true);
            await startTracking();
          } else {
            await AsyncStorage.removeItem(STORAGE_KEY);
            setIsCheckedIn(false);
            await stopTracking();
          }
        } else {
          await AsyncStorage.removeItem(STORAGE_KEY);
          setIsCheckedIn(false);
          await stopTracking();
        }
      } catch (e) {
        console.log('Restore check-in error:', e);
      }
    };

    restoreCheckIn();

    return () => {
      if (Platform.OS === 'ios' && watchId.current !== null) {
        Geolocation.clearWatch(watchId.current);
      }
    };
  }, []);

  return (
    <SafeAreaView style={stylesList.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['white']}
            progressBackgroundColor={'#1B3B62'}
          />
        }
      >
        {load ? (
          <ActivityIndicator animating={true} size="small" color="red" />
        ) : (
          <>
            {/* Header */}
            <View style={stylesList.headerWrapper}>
              <View style={stylesList.headerContent}>
                <View style={stylesList.sideSpace} />
                <Text style={stylesList.dashboardTitle}>Services Dashboard</Text>
                <View style={stylesList.sideSpace}>
                  {main_role === 3 && (
                    <TouchableOpacity
                      activeOpacity={0.7}
                      style={stylesList.switchChip}
                      onPress={() => AuthStore.swtchUser({ user_role: user_role })}
                    >
                      <Icon name="swap-horizontal" size={16} color="#007AFF" />
                      <Text style={stylesList.switchText}>Sales</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>

            <ScrollView contentContainerStyle={stylesList.container}>
              {/* Action Button */}
              {designation === '5' && (
                <View style={stylesList.card}>
                  <TouchableOpacity
                    style={[
                      stylesList.actionBtn,
                      { backgroundColor: isCheckedIn ? '#e74c3c' : '#2ecc71' },
                    ]}
                    onPress={isCheckedIn ? handleCheckOut : handleCheckIn}
                  >
                    <Text style={stylesList.btnText}>
                      {isCheckedIn ? 'CHECK OUT' : 'CHECK IN'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Grid Section */}
              <View style={stylesList.wrapper}>
                <View
                  style={stylesList.gridContainer}
                  pointerEvents={isLocked ? 'none' : 'auto'}
                >
                  {[
                    { label: 'Today', count: listData.today_service, icon: '📅', color: '#007AFF', nav: 'TodayService' },
                    { label: 'Upcoming', count: listData.due_service, icon: '👤', color: '#5856D6', nav: 'DueService' },
                    { label: 'Pending', count: listData.pending_service, icon: '⏳', color: '#FF9500', nav: 'PendingService' },
                    { label: 'Completed', count: listData.done_service, icon: '✅', color: '#34C759', nav: 'DoneService' },
                  ].map((item, index) => (
                    <TouchableOpacity
                      key={index}
                      disabled={isLocked}
                      style={[
                        stylesList.blockBox,
                        { backgroundColor: isLocked ? '#F0F2F5' : '#FFFFFF' },
                      ]}
                      onPress={() => navigation.navigate(item.nav, { titleShown: 0 })}
                    >
                      <View style={stylesList.topRow}>
                        <View style={[stylesList.iconContainer, { backgroundColor: isLocked ? '#DDD' : item.color + '15' }]}>
                          <Text style={{ fontSize: 20, opacity: isLocked ? 0.5 : 1 }}>{item.icon}</Text>
                        </View>
                        <View style={[stylesList.activeBadge, { backgroundColor: isLocked ? '#E0E0E0' : item.color + '10' }]}>
                          <View style={[stylesList.activeDot, { backgroundColor: isLocked ? '#999' : item.color }]} />
                          <Text style={[stylesList.activeText, { color: isLocked ? '#999' : item.color }]}>{item.count}</Text>
                        </View>
                      </View>

                      <View style={stylesList.middleRow}>
                        <Text style={[stylesList.blockNumber, { color: isLocked ? '#BBB' : '#1A1C1E' }]}>
                          {item.label}
                        </Text>
                      </View>

                      <View style={stylesList.bottomRow}>
                        <Text style={[stylesList.blockLabel, { color: isLocked ? '#AAA' : '#333' }]}>
                          Services
                        </Text>
                        <View style={[stylesList.arrowCircle, { backgroundColor: isLocked ? '#CCC' : item.color }]}>
                          <Text style={stylesList.arrowIcon}>→</Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Locked Access Overlay */}
                {isLocked && (
                  <View style={stylesList.lockOverlay}>
                    <View style={stylesList.lockIconBg}>
                      <Text style={{ fontSize: 24 }}>🔒</Text>
                    </View>
                    <Text style={stylesList.lockTitle}>Access Restricted</Text>
                    <Text style={stylesList.lockSubtitle}>Check-in required to view details</Text>
                  </View>
                )}
              </View>

              {/* Audit Card */}
              {listData.total_audit > 0 && (
                <View style={stylesList.card}>
                  <TouchableOpacity
                    style={[
                      stylesList.actionBtn,
                      { backgroundColor: isLocked ? '#DDD' : '#000' },
                    ]}
                    onPress={() => navigation.navigate('AuditService', { titleShown: 0 })}
                  >
                    <Text style={stylesList.btnText}>
                      Pending Audit Reports ({listData.total_audit})
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const stylesList = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  container: {
    padding: 16,
    backgroundColor: '#fff',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    marginBottom: 12,
  },
  actionBtn: {
    paddingVertical: 14,
    borderRadius: 12,
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  wrapper: {
    position: 'relative',
    backgroundColor: '#F8F9FB',
    borderRadius: 20,
    overflow: 'hidden',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 16,
  },
  blockBox: {
    width: '48%',
    aspectRatio: 0.9,
    borderRadius: 24,
    padding: 15,
    marginBottom: 16,
    justifyContent: 'space-between',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconContainer: {
    padding: 8,
    borderRadius: 12,
  },
  activeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  activeText: {
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  blockNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: -1,
  },
  middleRow: {},
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  blockLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  arrowCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowIcon: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  lockIconBg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    marginBottom: 12,
  },
  lockTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1C1E',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  lockSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#888',
    marginTop: 4,
  },
  headerWrapper: {
    backgroundColor: '#FFFFFF',
    paddingTop: Platform.OS === 'ios' ? 12 : 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  sideSpace: {
    flex: 1,
    alignItems: 'flex-end',
  },
  dashboardTitle: {
    flex: 3,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1C1E',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  switchChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5F1FF',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#CCE3FF',
  },
  switchText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#007AFF',
    marginLeft: 4,
  },
});

export default DashboardService;