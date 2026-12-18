import React, {useEffect, useState, useCallback} from 'react';

import {
  Image,
  Pressable,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ToastAndroid,
  ScrollView,
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
  Alert,
  Linking,
  SafeAreaView,
  NativeModules,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

 

import { 
  getMessaging, 
  getToken, 
  requestPermission, 
  onMessage, 
  AuthorizationStatus,
   onTokenRefresh 
} from '@react-native-firebase/messaging';
import { getApp } from '@react-native-firebase/app';



import VersionCheck from 'react-native-version-check';
import { Dropdown } from 'react-native-element-dropdown';

import NetInfo from '@react-native-community/netinfo';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';



import styles from '../styles';

import {AuthStore} from '../store/auth';
import {observer} from 'mobx-react';

import DeviceInfo from 'react-native-device-info';
import RnOtpTimer from 'rn-otp-timer';

const Login = observer(({navigation}) => {
  const [business, setBusiness] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [OTP, setOTP] = useState('');
  const [deviceToken, setDeviceToken] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [isFormValid, setIsFormValid] = useState(false);
  const [error, setError] = useState(false);
  const [otpVerify, setOtpVerify] = useState(false);
  const [showField, setShowField] = useState(false);
  const [items, setItems] = useState([]);
  const [businessType, setBusinessType] = useState('');
  const [isFocus, setIsFocus] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

const apiLevel = Platform.OS === 'android' ? NativeModules.PlatformConstants.SDK_INT : null;

   useEffect(() => {
    fetchData();
  }, []);


 
    


  useEffect(() => {
    let items;
    items = [
      { value: "3", label: "General" },
      { value: "1", label: "Property" },
      { value: "2", label: "Car" },
    ];

    setItems(items);
    if (!showField) {
      setName('');
      setBusiness('');
      setBusinessType('');
    }

    // Trigger form validation when name,
    // email, or password changes
    validateForm();
  }, [businessType,business, name, mobile, showField]);

  const validateForm = () => {
    let errors = {};
    console.log(showField);
    if (showField) {
      if (!businessType) {
        errors.businessType = 'Business Type is required.';
      }
      if (!business) {
        errors.business = 'Business Name is required.';
      }
      if (!name) {
        errors.name = 'Name is required.';
      }
    }
    // Validate email field
    if (!mobile) {
      errors.mobile = 'Mobile is required.';
    } else if (!/^\d{10}$/.test(mobile)) {
      errors.mobile = 'Mobile is invalid.';
    }
    setIsFormValid(Object.keys(errors).length === 0);
  };


async function requestNotificationPermission() {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      console.log('Android POST_NOTIFICATIONS granted');
    }
  }

  if (Platform.OS === 'ios') {
    //await PushNotificationIOS.requestPermissions();
  }
}


  async function fetchData() {

     if (!isConnected) return;
     // setLoading(true);

   await requestNotificationPermission();
      const messaging = getMessaging();

      const authStatus = await requestPermission(messaging);

      // 3. Check the result
        const enabled =
          authStatus === AuthorizationStatus.AUTHORIZED ||
          authStatus === AuthorizationStatus.PROVISIONAL;

        if (enabled) {
          console.log('Authorization status:', authStatus);
             // 1. Try to get the token
            try {
              const token = await getToken(messaging);
              if (token) {
                setDeviceToken(token);
                console.log('Device token:', token);
              }
              const uniqueId = await DeviceInfo.getUniqueId();
                console.log('Device ID:', uniqueId);
                setDeviceId(uniqueId);


            } catch (error) {
              console.log("FCM Token not ready yet, setting up listener...");
            }

        } else {
          console.log('User denied permission');
        }


 
     //await AuthStore.storeJwt();

    }

   const {
    state: {disable, loginCheck, payStatus},
  } = AuthStore;

      console.log('login check'+loginCheck);

  const onBack = async () => {
    setError(false);
    setOtpVerify(false);
  };

  const onBackLogin = async () => {
    setShowField(false);
  };

  const onSubmit = async () => {
    if (!isFormValid) {
      setError(true);
    } else {
      // calllogs:logs
      //,device_id:deviceId,device_token:deviceToken
      await AuthStore.login({
        name: name,
        mobile: mobile,
        business: business,
        business_type:businessType,
      }).then(x => {
        console.log("value.."+x);

        if (x === 0) {
          setShowField(true);
          setOtpVerify(false);
        } else if(x === 1) {
          setShowField(false);
          setOtpVerify(true);
        }else{
          AuthStore.createToast('Something wrong please try again!');
        }
      });
    }
  };
  const onVerify = async () => {
    
    if (OTP === '') {
      setError(true);
    } else {
      // calllogs:logs
      //,device_id:deviceId,device_token:deviceToken
      // console.log("device:"+deviceId+"token"+deviceToken);
      //const data=await AuthStore.otpVerify({otp: OTP, mobile: mobile,device_id:deviceId,device_token:deviceToken});
      console.log('otp device ID...:', deviceId);
      console.log('otp device token...:', deviceToken);


      await AuthStore.otpVerify({
        otp: OTP,
        mobile: mobile,
        device_id: deviceId,
        device_token: deviceToken,
      }).then(x => {
        console.log(x);
        if (x === 0) {
          navigation.navigate('mship');
        }
      });
    }
  };

  const resend = async () => {
    await AuthStore.resend({mobile: mobile});
  };


  return (
    <SafeAreaView style={{ flex: 1 }}>

     <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: 10 }}
      enableOnAndroid={true}
      extraScrollHeight={Platform.OS === 'ios' ? 20 : 50}
      keyboardShouldPersistTaps="handled"
    >
    

     


 {(isConnected) ? <>
    <View style={styles.container}>
      <View style={[{marginTop: 100, marginBottom: 30}]}>
        <Image
          style={{width: 120, height: 120}}
          resizeMode={'contain'}
          source={require('../../assets/icons/logo.png')}
        />
      </View>
      {loginCheck ? (
        <>
          <View>
            <ActivityIndicator animating={true} size="small" color="red" />
          </View>
        </>
      ) : (
        <>
          <View style={[styles.form]}>
            <Text
              style={{
                textAlign: 'center',
                fontSize: 30,
                fontFamily: 'Poppins-SemiBold',
                color: '#000',
                marginBottom: 20,
                fontWeight:'700',
              }}>
              Sign in
            </Text>
            {showField && (
              <Text
                style={{
                  color: '#c31a2f',
                  textDecorationColor: '#c31a2f',
                  fontFamily: 'Poppins-Regular',
                  //textAlign: 'center',
                }}>
                Mobile number does not exist, please signup now!
              </Text>
            )}

            {otpVerify ? (
              <>
                <View
                  style={[
                    styles.mobInputBox,
                    error && mobile === '' ? styles.errorCls : '',
                  ]}>
                  <MaterialIcons name='ad-units' size={24} color="#000"/>
                  <TextInput
                    onChangeText={newText => setOTP(newText)}
                    style={[styles.mobInput, {color: 'black'}]}
                    placeholder="Enter OTP"
                    cursorColor="#000"
                    placeholderTextColor='#000'
                    keyboardType="numeric"></TextInput>

                        
                </View>
               <Text style={{marginVertical:8,alignSelf: 'flex-end'}}>
               <RnOtpTimer
                          minutes={0}
                          seconds={60}
                          resendButtonText="Resend OTP"
                          resendButtonStyle={{alignSelf: 'flex-end', marginVertical: 6}}
                          timerStyle={{
                            alignSelf: 'flex-end',
                            marginVertical: 6,
                            color: '#c31a2f',
                          }}
                          resendButtonTextStyle={{
                            color: '#c31a2f',
                            textDecorationColor: '#c31a2f',
                            textDecorationLine: 'underline',
                          }}
                          resendButtonAction={() => {
                            resend();
                          }}
                        />

               </Text>
               
                
                
              </>
            ) : (
              <>
                <View
                  style={[
                    styles.mobInputBox,
                    error && mobile === '' ? styles.errorCls : '',
                  ]}>

                 <MaterialIcons name="ad-units" size={24} color="#000"/>

                  <TextInput
                    onChangeText={newText => setMobile(newText)}
                    defaultValue={mobile}
                    style={[styles.mobInput, {color: 'black'}]}
                    placeholder="Enter Mobile"
                    cursorColor="#000"
                    maxLength={10}
                    placeholderTextColor='#000'
                    keyboardType="numeric"></TextInput>
                </View>

                {showField ? (
                  <>

<View  style={[
                        styles.mobInputBox,
                        error && businessType === '' ? styles.errorCls : '',
                      ]}>
                         <MaterialIcons name='work' size={24} color="#000"  />
                            <Dropdown 
                              style={[styles.dropdown]}
                              placeholderStyle={styles.placeholderStyle}
                              selectedTextStyle={styles.selectedTextStyle}
                              inputSearchStyle={styles.inputSearchStyle}
                              itemTextStyle={styles.itemTextStyle}
                              itemContainerStyle={styles.itemContainerStyle}
                              containerStyle={styles.containerStyle}
                              data={items}
                              //search
                              maxHeight={200}
                              labelField="label"
                              valueField="value"
                              placeholder="Business Type"
                              value={businessType}
                              setValue={val=> setBusinessType(val)}
                              onFocus={() => setIsFocus(true)}
                              onBlur={() => setIsFocus(false)}
                              onChange={item => {
                                setBusinessType(item.value)
                              }}
                              
                            />
                    </View>
                    <View
                      style={[
                        styles.mobInputBox,
                        error && business === '' ? styles.errorCls : '',
                      ]}>
                      <MaterialIcons name='work-outline' size={24} color="#000"/>
                      <TextInput
                        onChangeText={newText => setBusiness(newText)}
                        defaultValue={business}
                        style={[styles.mobInput, {color: 'black'}]}
                        placeholder="Enter Business Name"
                        placeholderTextColor='#000'
                        cursorColor="#000"></TextInput>
                    </View>


                   
                    <View
                      style={[
                        styles.mobInputBox,
                        error && name === '' ? styles.errorCls : '',
                      ]}>
                      <MaterialIcons name='person' size={28} color="#000" />
                      <TextInput
                        onChangeText={newText => setName(newText)}
                        defaultValue={name}
                        style={[styles.mobInput, {color: 'black'}]}
                        placeholder="Enter Your Name"
                        placeholderTextColor='#000'
                        cursorColor="#000"></TextInput>
                    </View>
                  </>
                ) : (
                  <></>
                )}

                {/*
        <Pressable
          style={{alignSelf: 'flex-end', marginVertical: 10}}
          onPress={() => navigation.navigate('mship')}>
          <Text
            style={{
              color: 'gray',
              textDecorationColor: 'gray',
              textDecorationLine: 'underline',
            }}>
            Create an account
          </Text>
        </Pressable>
          */}
              </>
            )}

            {!disable ? (
              <>
                {otpVerify ? (
                  <>
                    <View style={styles.signBtn}>
                      <TouchableOpacity
                        style={[
                          styles.primaryBtn,
                          {
                            backgroundColor: '#c31a2f',
                            marginTop: 20,
                            padding: 10,
                            width: '40%',
                          },
                        ]}
                        onPress={() => onVerify()}>
                        <Text style={{...styles.btnTextPrimary, color: '#fff'}}>
                          Verify OTP
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.primaryBtn,
                          {
                            backgroundColor: '#222',
                            marginTop: 20,
                            padding: 10,
                            width: '40%',
                          },
                        ]}
                        onPress={() => onBack()}>
                        <Text style={{...styles.btnTextPrimary, color: '#fff'}}>
                          Back
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <>
                    <View
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-evenly',
                      }}>
                      <TouchableOpacity
                        disabled={!isFormValid}
                        style={[
                          styles.primaryBtn,
                          {
                            backgroundColor: '#c31a2f',
                            marginTop: 20,
                            width: '40%',
                            padding: 10,
                          },
                          {opacity: isFormValid ? 1 : 0.4},
                        ]}
                        onPress={() => onSubmit()}>
                        <Text style={{...styles.btnTextPrimary, color: '#fff'}}>
                          {showField ? 'Signup' : 'Login'}
                        </Text>
                      </TouchableOpacity>
                      {showField ? (
                        <>
                          <TouchableOpacity
                            style={[
                              styles.primaryBtn,
                              {
                                backgroundColor: '#222',
                                marginTop: 20,
                                padding: 10,
                                width: '40%',
                              },
                            ]}
                            onPress={() => onBackLogin()}>
                            <Text
                              style={{...styles.btnTextPrimary, color: '#fff'}}>
                              Back
                            </Text>
                          </TouchableOpacity>
                        </>
                      ) : (
                        <></>
                      )}
                    </View>
                  </>
                )}
              </>
            ) : (
              <>
                <View>
                  <ActivityIndicator
                    animating={true}
                    size="small"
                    color="red"
                  />
                </View>
              </>
            )}
          </View>
        </>
      )}
    </View></>:<><View style={styles.container}>
      <View style={[{marginTop: 100, marginBottom: 30}]}>
        <Image
          style={{width: 120, height: 120}}
          resizeMode={'contain'}
          source={require('../../assets/icons/logo.png')}
        />
      </View>
        <Text style={{ color: 'red' }}>🚫 No internet connection</Text>
         <View>
            <ActivityIndicator animating={true} size="small" color="red" />
          </View>
      </View></>
}
       </KeyboardAwareScrollView>
    
    </SafeAreaView>
  );
});

export default Login;
