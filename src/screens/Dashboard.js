import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  ScrollView,
  Text,
  Pressable,
  TouchableOpacity,
  SafeAreaView,
  PermissionsAndroid,
  Platform,
  Linking,
  Alert,
  ActivityIndicator,
  StyleSheet,
  RefreshControl,
  NativeModules,
  AppState,
} from 'react-native';

import { useIsFocused } from '@react-navigation/native';
import LeadBox1 from '../components/LeadBox1';
import ReviewManager from '../components/ReviewManager';
import { AuthStore } from '../store/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Geolocation from 'react-native-geolocation-service';
import BackgroundService from 'react-native-background-actions';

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

const Dashboard = ({ navigation, route }) => {
  const [listData, setListData] = useState([]);
  const [message, setMessage] = useState(0);
  const [load, setLoad] = useState(true);
  const [selected, setSelected] = useState('buy');
  const [buyData, SetBuyData] = useState([]);
  const [rentData, SetRentData] = useState([]);
  const [pgData, SetPgData] = useState([]);
  const [total, setTotal] = useState([]);
  const [userType, setUserType] = useState(3);
  const [refreshing, setRefreshing] = useState(false);
  const [review, setReview] = useState(0);

  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const appState = useRef(AppState.currentState);

  const isLocked = AuthStore.state.designation === '5' && !isCheckedIn;
  const { OverlayModule } = NativeModules;

  const {
    state: { customConfig, jwt, select_team },
  } = AuthStore;

  const isFocused = useIsFocused();
  const [backLocation, setBackLocation] = useState(0);
  

  // --- API DASHBOARD ---
  const fetchData = async () => {
    try {
      const params = JSON.stringify({
        jwt: jwt,
        team_id: select_team,
      });

      const response = await axios.post(`${BASE_URL}/dashboard`, params, customConfig);
      if (response.data.status === 200) {
        setListData(response.data.dashboard);
        SetBuyData(response.data.buy);
        SetRentData(response.data.rent);
        SetPgData(response.data.pg);
        setReview(response.data.review_popup);
        setTotal(response.data.total);
       setBackLocation(response.data.background_location)
        setLoad(false);
      }
    } catch (err) {
      console.log('Fetch Data Error:', err);
      setLoad(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      fetchData();
      setRefreshing(false);
    }, 500);
  };

  const chooseMessage = (msg) => {
    setMessage(msg);
  };

  const chooseValue = (val) => {
    setSelected(val);
  };

  useEffect(() => {
    async function sessData() {
      try {
        const islogin = await AsyncStorage.getItem('user');
        if (islogin) {
          let parsed = JSON.parse(islogin);
          setUserType(parsed.user_type);
        }
      } catch (error) {
        console.log(error);
      }
    }
    sessData();
  }, []);

  useEffect(() => {
    if (Platform.OS === 'android' && jwt) {
      const timer = setTimeout(() => {
        OverlayModule?.saveDeviceToken(jwt);
        console.log('Token sent to Native');
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [jwt]);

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


  // --- LOCATION HELPER PROMISE ---
  const getCurrentLocationPromise = () => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => resolve(position),
        (error) => reject(error),
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
          showsBackgroundLocationIndicator: true,
          allowsBackgroundLocationUpdates: true,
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

  // --- BACKGROUND SERVICE TRACKER ---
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

      if (!BackgroundService.isRunning()) {
        await BackgroundService.start(backgroundTask, backgroundOptions);
        console.log('Background Tracking Started.');
      }
    } catch (e) {
      console.log('Error starting Background Service:', e);
    }
  };

  const stopTracking = async () => {
    try {

        if (String(backLocation) !== '1') {
          console.log('Background location disabled (backLocation !== "1").');
          return;
        }



      if (BackgroundService.isRunning()) {
        await BackgroundService.stop();
        console.log('Background Tracking Stopped.');
      }
    } catch (e) {
      console.log('Error stopping service:', e);
    }
  };

  // --- CHECK IN / OUT HANDLERS ---
  const handleCheckIn = async () => {
    if (isCheckedIn) return;

    // 1. Validate Permission
    const hasPermission = await requestLocationPermission();

    // 2. STOP if required background permission was not granted
    if (!hasPermission) {
      console.log('Check-in aborted: Background location permission missing.');
      return;
    }

    // 3. Complete Check-In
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

  // --- APP RESUME LISTENER ---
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
          Alert.alert('Checked Out', 'Background location permission was turned off.');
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
  }, []);

  return (
    <SafeAreaView style={{ flex: 1 }}>
      {AuthStore.state.designation === '5' && (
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

      <View
        style={{ opacity: isLocked ? 0.1 : 1 }}
        pointerEvents={isLocked ? 'none' : 'auto'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollView}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['white']}
              progressBackgroundColor={'#c31a2f'}
            />
          }
        >
          {review === '1' && (
            <View style={{ flex: 1 }}>
              <ReviewManager />
            </View>
          )}

          <View style={[styles.dashboardCard, {}]}>
            {/* Row 1 */}
            <TouchableOpacity
              style={styles.dashPannelInnerBox}
              onPress={() => navigation.navigate('Allleads')}
            >
              <Text style={styles.dashPannelBoxTextUp}>All Leads</Text>
              <Text style={styles.dashPannelBoxText}>{listData.total_leads}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dashPannelInnerBox}
              onPress={() => navigation.navigate('Upleads')}
            >
              <Text style={styles.dashPannelBoxTextUp}>Today Updated</Text>
              <Text style={styles.dashPannelBoxText}>{listData.total_updated}</Text>
            </TouchableOpacity>

            {/* Row 2 */}
            <TouchableOpacity
              style={styles.dashPannelInnerBox}
              onPress={() => navigation.navigate('Tleads')}
            >
              <Text style={styles.dashPannelBoxTextUp}>Tomorrow Leads</Text>
              <Text style={styles.dashPannelBoxText}>{listData.tomorrow_leads}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.dashPannelInnerBox}
              onPress={() => navigation.navigate('Pending')}
            >
              <Text style={styles.dashPannelBoxTextUp}>Pending Leads</Text>
              <Text style={styles.dashPannelBoxText}>{listData.total_pending}</Text>
            </TouchableOpacity>

            {/* Row 3 */}
            <TouchableOpacity style={styles.dashPannelInnerBox}
             onPress={() =>
                navigation.navigate('TodoBoardScreen', { initialStage: 'all' })
              }
            >
              <Text style={styles.dashPannelBoxTextUp}>Total Todo</Text>
              <Text style={styles.dashPannelBoxText}>{listData.total_todo}</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.dashPannelInnerBox}
            onPress={() =>
                navigation.navigate('TodoBoardScreen', { initialStage: 'pending' })
              }
            >
              <Text style={styles.dashPannelBoxTextUp}>Pending Todo</Text>
              <Text style={styles.dashPannelBoxText}>{listData.total_pending_todo}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      {load ? (
        <ActivityIndicator animating={true} size="small" color="red" />
      ) : (
        <>
          <View
            style={[
              stylesList.headerContainer,
              { justifyContent: AuthStore.state.main_role === 3 ? 'space-between' : 'center' },
            ]}
          >
            {isLocked && (
              <View style={stylesList.lockOverlay}>
                <View style={stylesList.lockIconBg}>
                  <Text style={{ fontSize: 24 }}>🔒</Text>
                </View>
                <Text style={stylesList.lockTitle}>Access Restricted</Text>
                <Text style={stylesList.lockSubtitle}>Check-in required to view details</Text>
              </View>
            )}

            <Text style={stylesList.titleForm}>Today Leads</Text>

            {AuthStore.state.main_role === 3 && (
              <TouchableOpacity
                style={stylesList.techButton}
                onPress={() => AuthStore.swtchUser({ user_role: AuthStore.state.user_role })}
              >
                <Text style={stylesList.techButtonText}>Technician Dashboard</Text>
              </TouchableOpacity>
            )}
          </View>

          {userType !== 3 && (
            <View style={stylesList.switch}>
              <Pressable
                onPress={() => chooseValue('buy')}
                style={selected === 'buy' ? stylesList.switchBtnSelected : stylesList.switchBtn}
              >
                <Text style={selected === 'buy' ? stylesList.switchTextSelected : stylesList.switchText}>
                  BUY({total.buy})
                </Text>
              </Pressable>
              <Pressable
                onPress={() => chooseValue('rent')}
                style={selected === 'rent' ? stylesList.switchBtnSelected : stylesList.switchBtn}
              >
                <Text style={selected === 'rent' ? stylesList.switchTextSelected : stylesList.switchText}>
                  RENT({total.rent})
                </Text>
              </Pressable>
              <Pressable
                onPress={() => chooseValue('pg')}
                style={selected === 'pg' ? stylesList.switchBtnSelected : stylesList.switchBtn}
              >
                <Text style={selected === 'pg' ? stylesList.switchTextSelected : stylesList.switchText}>
                  PG({total.pg})
                </Text>
              </Pressable>
            </View>
          )}

          <View
            style={[styles.container, { paddingTop: 0, opacity: isLocked ? 0.1 : 1 }]}
            pointerEvents={isLocked ? 'none' : 'auto'}
          >
            {selected === 'buy' && (
              <LeadBox1 listData={buyData} chooseMessage={chooseMessage} navigation={navigation} pageName="Dashboard" />
            )}
            {selected === 'rent' && (
              <LeadBox1 listData={rentData} chooseMessage={chooseMessage} navigation={navigation} pageName="Dashboard" />
            )}
            {selected === 'pg' && (
              <LeadBox1 listData={pgData} chooseMessage={chooseMessage} navigation={navigation} pageName="Dashboard" />
            )}
          </View>
        </>
      )}
    </SafeAreaView>
  );
};

const stylesList = StyleSheet.create({
  switch: {
    flexDirection: 'row',
  },
  switchBtn: {
    flex: 1,
    alignItems: 'center',
    borderBottomColor: '#ccc',
    borderBottomWidth: 2,
    paddingBottom: 8,
    paddingTop: 15,
  },
  switchBtnSelected: {
    flex: 1,
    alignItems: 'center',
    borderBottomColor: '#000',
    borderBottomWidth: 2,
    paddingBottom: 8,
    paddingTop: 15,
  },
  switchText: {
    fontFamily: 'Poppins-Regular',
    color: '#808080',
  },
  switchTextSelected: {
    fontFamily: 'Poppins-SemiBold',
    color: '#000',
    fontWeight: '700',
  },
  headerContainer: {
    backgroundColor: '#fff',
    paddingTop: 8,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    width: '100%',
  },
  titleForm: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  techButton: {
    backgroundColor: '#333',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  techButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'uppercase',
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
    margin: 15,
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
});

export default Dashboard;