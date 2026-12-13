import React, {useState, useEffect,useCallback,useRef} from 'react';
import {
  Button,
  Modal,
  View,
  Text,
  TextInput,
  FlatList,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Alert,
  PermissionsAndroid,
  Linking,
  Image,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {AuthStore} from '../store/auth';
import axios from 'axios';
import {BASE_URL} from '../store/url';
import { useIsFocused ,useFocusEffect } from '@react-navigation/native';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import DropDownPicker from "react-native-dropdown-picker";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Dropdown } from 'react-native-element-dropdown';
import Geolocation from 'react-native-geolocation-service';
import Icon from 'react-native-vector-icons/Ionicons';



export  const ServiceDetail = ({route,navigation}) => {

  /////////////track location///////////////
    const [location, setLocation] = useState(null);
    const [destination, setDestination] = useState(null);
    const [mapsUrl, setMapsUrl] = useState(null);

 

/////////////end location////////////////


  const {serviceId,pageName } = route.params;
  const [load, setLoad] = useState(false);

  const [detail, setDetail] = useState([]);




const isFocused = useIsFocused();
  const [date, setDate] = useState(new Date());

  const [comment, setComment] = useState('');


  const [items, setItems] = useState([]);



//const data = Array.from({ length: 30 }, (_, i) => `Item ${i + 1}`);
const [inventory, setInventory] = useState([]);

  const [signature, setSignature] = useState(null);
  const [statusList, setStatusList] = useState([]);
  const [techCode, setTechCode] = useState(0);
  const [happyCode, setHappyCode] = useState('');
  const [paymentData, setPaymentData] = useState([]);
  const [paymentMode, setPaymentMode] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [rating, setRating] = useState(1);
  const [isFutureDate,setIsFutureDate] = useState(0);
  const [customImgData, setCustomImgData] = useState([]);


    const [isFormValid1, setIsFormValid1] = useState(false);
    const [error1, setError1] = useState(false);
    const [stage, setStage] = useState('UnPaid');
    const [glocation, setGlocation] = useState(false);
  
  
  

  
  const {
    state: {teamOnly,customConfig,jwt},
  } = AuthStore;


  const [images, setImages] = useState([]);
  const [images1, setImages1] = useState([]);
  const [status, setStatus] = useState([]);


async function requestLocationPermission() {
  // --- ANDROID LOGIC ---
  if (Platform.OS === 'android') {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Location Permission',
        message: 'Location is required for service check-in/out.',
        buttonPositive: 'OK',
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  }

  // --- iOS LOGIC ---
  if (Platform.OS === 'ios') {
    // This library has a built-in method for iOS
    const auth = await Geolocation.requestAuthorization('whenInUse');

    if (auth === 'granted') {
      return true;
    }

    if (auth === 'denied' || auth === 'disabled') {
      Alert.alert(
        'Location Required',
        'FollowUp needs location access to verify your service site. Please enable it in Settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() }
        ]
      );
      return false;
    }
  }
  
  return false;
}

  const getCurrentLocation = async () => {

  const hasPermission = await requestLocationPermission();
  if (!hasPermission) return;

  Geolocation.getCurrentPosition(
    (position) => {
      setLocation(position.coords);
      console.log(position.coords.latitude);
      /*
      try {
        const params = JSON.stringify({
          "jwt": jwt,
          "lat_long":position.coords.latitude+','+position.coords.longitude
          });
            axios.post(`${BASE_URL}/updateLocation`, params, customConfig);
      } catch (err) {
        setLoad(false);
        console.log(err); 

      }
        */

    },
    (error) => {
      console.error(error.code, error.message);
        Alert.alert('Location error', error.message);

    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 10000,
      forceRequestLocation: true,
      showLocationDialog: true,
    }
  );
}

// Open Google Maps with directions
  const openGoogleMaps = () => {
    if (!location) {
      Alert.alert('Location not found', 'Please wait for location detection.');
      return;
    }

    const dest = encodeURIComponent(destination);
    const origin = `${location.latitude},${location.longitude}`;
    let url = `https://www.google.com/maps/dir/?api=1&origin=${origin}&destination=${dest}&travelmode=driving`;
    if(glocation && glocation !== ''){
      url=glocation;
    }

    //url='https://maps.app.goo.gl/hSUfVwga5zVBXuUA7';
    console.log(url)

    Linking.openURL(url).catch(() =>
      Alert.alert('Error', 'Could not open Google Maps'),
    );
   

  };

  const handleOpenInMaps = () => {
    if (mapsUrl) {
      Linking.openURL(mapsUrl).catch(() => {
        Alert.alert('Error', 'Unable to open Google Maps.');
      });
    }
  };
  useEffect(() => {
     getCurrentLocation();
     /*
    const interval = setInterval(() => {
      getCurrentLocation();
    }, 1 * 60 * 1000);
    */

    // Clear interval on component unmount
    //return () => clearInterval(interval);
    
 

  }, []);

  const fetchData = async () => {

   // await loadCallLogs();
      try {
        const params = JSON.stringify({
          "jwt": jwt,
          "service_id":serviceId
          });
        const response = await axios.post(`${BASE_URL}/servicedetail`, params, customConfig);
            if(response.data.status===200){
               setSignature(null);
                setImages([])
                 setImages1([])
               console.log(response.data.customData);
              setDetail(response.data.details);
              setItems(response.data.itemList);
              setStatusList(response.data.statusList);
              setComment(response.data.details.comment);
              setStatus(parseInt(response.data.details.status_id));
              setDate(response.data.details.service_date1)
              setDestination(response.data.details.address+' '+response.data.details.city+' '+response.data.details.state);
               setHappyCode(response.data.details.happy_code)
               setTechCode(response.data.details.happy_code)
              setPaymentMode(response.data.details.mode_label)
              setPaymentAmount(response.data.details.balance_amount)
              setRating(response.data.details.rating)
              setCustomImgData(response.data.customData.imagefield?? [])
              setPaymentData(response.data.paymentMode);
              setStage(response.data.details.stage);
              setGlocation(response.data.details.google_location)



              if(response.data.details.photo1)
              {
              setImages(prev => [{ ...prev[0], 
                uri: response.data.details.img_path+response.data.details.photo1,
                fileName:response.data.details.photo1,
                type:'image/jpeg',
              }]);
            }
             if(response.data.details.photo2)
              {
             setImages1(prev => [{ ...prev[0], 
               uri: response.data.details.img_path+response.data.details.photo2,
               fileName:response.data.details.photo2,
               type:'image/jpeg',
             }]);
            }
             if(response.data.details.signature)
              {
             setSignature(response.data.details.img_path+response.data.details.signature);
              }
             if(response.data.details.inventory){
               setInventory(JSON.parse(response.data.details.inventory));
             }
              const serviceDate = new Date(response.data.details.service_date1);
              const currentDate = new Date();
              if(serviceDate > currentDate)
              {
                setIsFutureDate(1)
              }



             // setImages(prev => [{ ...prev[0], url: response.data.details.photo1 }]);
              //setImages1(prev => [{ ...prev[0], url: response.data.details.photo2 }]);
              
              
              setLoad(false);
          }
      } catch (err) {
        setLoad(false);
        console.log(err); 

      }
    }
   
useFocusEffect(
  useCallback(() => {
    fetchData();
   }, [])
);
  const validateForm1 = () => {
    let errors1 = {};
    if (!paymentMode) errors1.paymentMode = 'required.';
    setIsFormValid1(Object.keys(errors1).length === 0);
  };
  const completePayment = async () => {
    
      try {
        setLoad(true);
        const params = JSON.stringify({
          "jwt": jwt,
          "service_id": serviceId,
          "payment_mode": paymentMode,
          "payment_amount": paymentAmount,
          "invoice_id": detail.invoice_id,
        });
        axios.post(`${BASE_URL}/updatePaymentDetail`, params, customConfig).then(response => {
          if (response.data.status === 200) {
            AuthStore.createToast(response.data.message);
            setStage('Paid');
            setLoad(false);
          }
        });
      } catch (err) {
        setLoad(false);
        console.log(err);
      }
  };
  return (

    <SafeAreaView style={{ flex: 1 }}>
<ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
  <View style={styles.mainContainer}>
  {/* 1. TOP ACTION BAR - Floating Style */}
  <View style={styles.actionHeader}>
    {location && (
      <TouchableOpacity style={styles.navButton} onPress={openGoogleMaps}>
        <Icon name="navigate" size={18} color="#FFF" />
        <Text style={styles.navButtonText}>Navigate</Text>
      </TouchableOpacity>
    )}
    {status !== 2 && !isFutureDate && (
      <TouchableOpacity 
        style={styles.updateButton} 
        onPress={() => navigation.navigate('UpdateService', {serviceId, pageName})}>
        <Icon name="create-outline" size={18} color="#007AFF" />
        <Text style={styles.updateButtonText}>Update Service</Text>
      </TouchableOpacity>
    )}
  </View>

  {/* 2. PRIMARY INFO CARD */}
  <View style={styles.mainInfoCard}>
    <Text style={styles.heroTitle}>{detail.service}</Text>
    
    <View style={styles.badgeRow}>
      <View style={styles.frequencyBadge}>
        <Text style={styles.frequencyText}>{detail.frequency}</Text>
      </View>
      <View style={[styles.statusBadge, { backgroundColor: detail.status === 'Done' ? '#E8F5E9' : '#FFF3E0' }]}>
        <View style={[styles.statusDot, { backgroundColor: detail.status === 'Done' ? '#4CAF50' : '#FFC107' }]} />
        <Text style={[styles.statusText, { color: detail.status === 'Done' ? '#2E7D32' : '#E65100' }]}>{detail.status}</Text>
      </View>
    </View>

    <View style={styles.addressContainer}>
      <Icon name="location-sharp" size={16} color="#8E8E93" />
      <Text style={styles.addressText}>{detail.address} {detail.city} {detail.state}</Text>
    </View>

    <View style={styles.divider} />

    {/* Info Grid */}
    <View style={styles.gridRow}>
      <View style={styles.gridItem}>
        <Text style={styles.gridLabel}>CUSTOMER</Text>
        <Text style={styles.gridValue}>{detail.name}</Text>
      </View>
      {detail.allow_mobile === '1' && (
        <View style={styles.gridItem}>
          <Text style={styles.gridLabel}>MOBILE</Text>
          <Text style={[styles.gridValue, {color: '#000'}]}>📞 {detail.mobile}</Text>
        </View>
      )}
    </View>

    {/* Time Log Strip */}
    <View style={styles.timeStrip}>
        <View style={styles.timeBlock}>
       {detail.service_start ? (<>
            <Text style={styles.timeBlockLabel}>START</Text>
            <Text style={styles.timeBlockValue}>{detail.service_start}</Text></>
       ):<><Text style={styles.timeBlockLabel}>ACTUAL DATE</Text>
          <Text style={styles.timeBlockValue}>{moment.utc(detail.actual_date).format("DD MMM YYYY")}</Text>
          </>}</View>
       {detail.service_done && (
         <View style={styles.timeBlock}>
            <Text style={styles.timeBlockLabel}>DONE</Text>
            <Text style={styles.timeBlockValue}>{detail.service_done}</Text>
         </View>
       )}
    </View>
  </View>

  {/* 3. SERVICE DETAILS (COMMENT) SECTION */}
  {comment && (
   <View style={styles.cardSection}>
  <View style={styles.headingRow}>
    <Icon name="reader-outline" size={18} color="#1C1C1E" />
    <Text style={styles.sectionHeading}>Service Details</Text>
  </View>

  <View style={styles.commentBox}>
    {/* Left Accent Line */}
    <View style={styles.timelineAccent} />

    <View style={styles.commentBody}>
      <View style={styles.dateHeader}>
        <View style={styles.calendarCircle}>
          <Icon name="calendar" size={12} color="#007AFF" />
        </View>
        <View>
          <Text style={styles.commentDateLabel}>SCHEDULED FOR</Text>
          <Text style={styles.commentDateValue}>
            {moment.utc(date).format("DD MMM YYYY")} • <Text style={styles.timeHighlight}>{moment.utc(date).format("hh:mm A")}</Text>
          </Text>
        </View>
      </View>

      <View style={styles.commentContentWrapper}>
        <Text style={styles.commentContent}>{comment}</Text>
      </View>
    </View>
  </View>
</View>
  )}

  {/* 4. SITE PHOTOS SECTION */}
  <View style={styles.cardSection}>
    <Text style={styles.sectionHeading}>Site Documentation</Text>
    <View style={styles.photoGrid}>
      {[ {img: images, title: 'Photo 1'}, {img: images1, title: 'Photo 2'} ].map((item, idx) => (
        <View key={idx} style={styles.photoWrapper}>
          <Text style={styles.photoTitle}>{item.title}</Text>
          {item.img.length ? (
            <Image source={{ uri: item.img[0].uri }} style={styles.photoImg} />
          ) : (
            <TouchableOpacity style={styles.uploadPlaceholder}>
              <Text style={{fontSize: 24}}>📷</Text>
              <Text style={styles.uploadText}>Upload</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
    </View>
  </View>

{/* CUSTOM SERVICE IMAGES SECTION (3 PER ROW FIX) */}
{customImgData && customImgData.length > 0 && (
  <View style={styles.cardSection}>
    <Text style={styles.sectionHeading}>Custom Service Images</Text>

    <View
      style={[
        styles.photoGrid,
        {
          flexDirection: 'row',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          width: '100%',
          paddingHorizontal: 0, // Prevents container padding from squeezing columns
        },
      ]}
    >
      {customImgData.map((item, idx) => (
        <View
          key={idx}
          style={[
            styles.photoWrapper,
            {
              width: '30%',
              minWidth: '30%',
              maxWidth: '30%',
              flexGrow: 0,
              flexShrink: 0,
              flexBasis: '30%',
              padding:2,
              marginHorizontal: 0, // Rely on space-between for grid gaps
              marginBottom: 16,
            },
          ]}
        >
          {/* Label displays fully without truncation */}
          <Text
            style={[
              styles.photoTitle,
              {
                fontSize: 11,
                fontWeight: '500',
                color: '#3A3A3C',
                marginBottom: 6,
                textAlign: 'center',
                flexWrap: 'wrap',
              },
            ]}
          >
            {item.label || item.placeholder || item.name}
          </Text>

          {item.value ? (
            <Image source={{ uri: item.value }} style={styles.photoImg} />
          ) : (
            <View style={styles.uploadPlaceholder}>
              <Text style={{ fontSize: 11, color: '#8E8E93', textAlign: 'center' }}>
                No Image Attached
              </Text>
            </View>
          )}
        </View>
      ))}

      {/* Invisible dummy view to keep left alignment on the last row if item count is not divisible by 3 */}
      {customImgData.length % 3 === 2 && (
        <View style={{ width: '31%' }} />
      )}
    </View>
  </View>
)}


  {/* 5. INVENTORY SECTION */}
  {inventory.length > 0 && (
    <View style={styles.cardSection}>
      <Text style={styles.sectionHeading}>Used Inventory</Text>
      <View style={styles.inventoryContainer}>
        {inventory.map((i, idx) => (
          <View key={idx} style={styles.inventoryRow}>
            <Text style={styles.inventoryLabel}>{i.label}</Text>
            <View style={styles.inventoryBadge}>
              <Text style={styles.inventoryValue}>{i.value} {i.place}</Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  )}
{/* 6. PAYMENT SECTION */}
{detail.allow_payment === '1' && (
  <View style={styles.paymentCard}>
    <View style={styles.paymentHeader}>
      <Text style={styles.sectionHeading}>Payment Summary</Text>
      <View style={[styles.stageBadge, { backgroundColor: stage === 'Paid' ? '#4CAF50' : '#FFC107' }]}>
        <Text style={styles.stageText}>{stage}</Text>
      </View>
    </View>
    
    <View style={styles.payRow}>
      <Text style={styles.payLabel}>Total Amount</Text>
      <Text style={styles.payValue}>₹{detail.net_amount}</Text>
    </View>
    

    {/* Show Payment Mode Dropdown & Amount Input if not Paid */}
    {stage !== 'Paid' && (
      <>
        <View style={styles.payRow}>
          <Text style={styles.payLabel}>Balance Due</Text>
          <Text style={[styles.payValue, { color: '#FF3B30' }]}>₹{detail.balance_amount}</Text>
        </View>

        <Dropdown
          style={[
            styles.modernDropdown, 
            (error1 && (paymentMode === null || paymentMode === undefined)) && styles.errorBorder
          ]}
          data={paymentData}
          value={Number(paymentMode)}
          placeholderStyle={styles.dropPlaceholder}
          selectedTextStyle={styles.dropSelectedText}
          itemTextStyle={styles.dropItemText}
          containerStyle={styles.dropContainer}
          placeholder="Select Payment Mode"
          labelField="label"
          valueField="id"
          onChange={v => {
            setPaymentMode(v.id);
            setError1(false); // Clear red border on select
          }}
        />

        <View style={[
          styles.amountContainer, 
          (error1 && (!paymentAmount || paymentAmount.trim() === '')) && styles.errorBorder
        ]}>
          <TextInput
            keyboardType="numeric"
            style={styles.amountInput}
            placeholder="Enter Amount"
            value={paymentAmount}
            onChangeText={text => {
              setPaymentAmount(text);
              setError1(false); // Clear red border on typing
            }}
            placeholderTextColor="#000"
            color="#000"
          />
        </View>

        <TouchableOpacity
          style={[styles.completePaymentBtn, { opacity: load ? 0.7 : 1 }]}
          onPress={() => {
            // Check if any field is blank/unselected
            const isInvalid = paymentMode === null || paymentMode === undefined || !paymentAmount || paymentAmount.trim() === '';
            
            if (isInvalid) {
              setError1(true); // Trigger red border on missing fields
              return;
            }

            setError1(false);
            completePayment();
          }}
          disabled={load}
        >
          {load ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <Text style={styles.completePaymentText}>Complete Payment</Text>
          )}
        </TouchableOpacity>
      </>
    )}

    {/* View Invoice / QR Code button placed below the payment action button */}
    <TouchableOpacity style={styles.invoiceButton} onPress={() => Linking.openURL(detail.invoice_path)}>
      <Icon name="document-text" size={18} color="#FFF" />
      <Text style={styles.invoiceButtonText}>View Invoice / QR Code</Text>
    </TouchableOpacity>
  </View>
)}

  {/* 7. FEEDBACK & SIGNATURE */}
  {(detail.tech_remark || signature) && (
    <View style={styles.cardSection}>
      <Text style={styles.sectionHeading}>Remark & Signature</Text>
      
      
      {detail.tech_remark && (
        <View style={styles.remarkBox}>
          <Text style={styles.remarkText}>{detail.tech_remark}</Text>
        </View>
      )}
     {signature && (
      <View style={styles.signatureContainer}>
        <Image source={{ uri: signature }} style={styles.signatureImg} resizeMode="contain" />
      </View>
      )}
    </View>
  )}

    {/* 7. FEEDBACK & SIGNATURE */}
  {(detail.google_review_qr!=='') && (
    <View style={styles.cardSection}>
      <Text style={styles.sectionHeading}>Scan QR code for review</Text>
      

      <View style={styles.remarkContainer}>
        <Image source={{ uri: detail.google_review_qr }} style={styles.signatureImg} resizeMode="contain" />
      </View>
    </View>
  )}

  </View>
</ScrollView>
    </SafeAreaView>
    );
};

const styles = StyleSheet.create({
  
  //detail///
  container: { flex: 1, backgroundColor: '#F2F5F8' },
  mainContainer: { marginBottom:80 },
  // Header Actions
  actionHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
  navButton: { backgroundColor: '#007AFF', flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12, elevation: 2 },
  navButtonText: { color: '#FFF', fontWeight: 'bold', marginLeft: 6 },
  updateButton: { backgroundColor: '#FFF', borderWidth: 1, borderColor: '#007AFF', flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 },
  updateButtonText: { color: '#007AFF', fontWeight: 'bold', marginLeft: 6 },

  // Main Card
  mainInfoCard: { backgroundColor: '#FFF', marginHorizontal: 16, borderRadius: 20, padding: 16, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  heroTitle: { fontSize: 20, fontWeight: 'bold', color: '#1A1C1E', marginBottom: 10 },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  frequencyBadge: { backgroundColor: '#F0F4FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  frequencyText: { fontSize: 10, fontWeight: 'bold', color: '#007AFF' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, borderRadius: 6 },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  statusText: { fontSize: 10, fontWeight: 'bold' },
  
  addressContainer: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
  addressText: { color: '#666', fontSize: 13, marginLeft: 6, flexShrink: 1 },
  divider: { height: 1, backgroundColor: '#F0F0F0', marginVertical: 12 },

  gridRow: { flexDirection: 'row', justifyContent: 'space-between' },
  gridLabel: { fontSize: 9, fontWeight: 'bold', color: '#AEAEB2', letterSpacing: 0.5 },
  gridValue: { fontSize: 14, fontWeight: '700', color: '#2C2C2E', marginTop: 2 },

  timeStrip: { flexDirection: 'row', backgroundColor: '#F8F9FB', marginTop: 16, borderRadius: 12, padding: 12, justifyContent: 'space-between' },
  timeBlock: { alignItems: 'flex-start' },
  timeBlockLabel: { fontSize: 8, fontWeight: 'bold', color: '#8E8E93' },
  timeBlockValue: { fontSize: 11, fontWeight: 'bold', color: '#1C1C1E' },

  // General Sections
  cardSection: { marginHorizontal: 16, marginTop: 16 },
  sectionHeading: { fontSize: 16, fontWeight: 'bold', color: '#1A1C1E', marginBottom: 12 },
  
  // Photos
  photoGrid: { flexDirection: 'row', gap: 12 ,marginTop: 16},
  photoWrapper: { flex: 1, backgroundColor: '#FFF', borderRadius: 15, padding: 8, alignItems: 'center' },
  photoTitle: { fontSize: 11, fontWeight: '700', color: '#666', marginBottom: 8 },
  photoImg: { width: '100%', height: 100, borderRadius: 10 },
  uploadPlaceholder: { width: '100%', height: 120, backgroundColor: '#F2F5F8', borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#CCC' },

  // Inventory
  inventoryContainer: { backgroundColor: '#FFF', borderRadius: 15, padding: 12,marginTop: 16 },
  inventoryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  inventoryLabel: { fontWeight: '600', color: '#444' },
  inventoryBadge: { backgroundColor: '#F2F5F8', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  inventoryValue: { fontSize: 12, fontWeight: '700', color: '#1A1C1E' },

// Payment
  paymentCard: { backgroundColor: '#FFF', marginHorizontal: 16, marginTop: 16, padding: 16, borderRadius: 20, borderLeftWidth: 4, borderLeftColor: '#4CAF50' },
  paymentHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, alignItems: 'center' },
  stageBadge: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 6 },
  stageText: { color: '#FFF', fontSize: 10, fontWeight: 'bold' },
  payRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  payLabel: { color: '#666', fontWeight: '600' },
  payValue: { fontWeight: 'bold', fontSize: 16 },
  
  // New Input & Dropdown Styles for Payment Section
  modernDropdown: { backgroundColor: '#F8F9FB', borderRadius: 12, paddingHorizontal: 12, height: 50, marginBottom: 12 },
  errorBorder: { borderWidth: 1, borderColor: '#FF3B30' },
  dropPlaceholder: { color: '#8E8E93', fontSize: 14 },
  dropSelectedText: { color: '#1C1C1E', fontSize: 14, fontWeight: '600' },
  dropItemText: { color: '#1C1C1E', fontSize: 14 },
  dropContainer: { borderRadius: 12, backgroundColor: '#FFF' },
  
  amountContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FB', borderRadius: 12, paddingHorizontal: 12, height: 50, marginBottom: 12 },
  amountInput: { flex: 1, fontSize: 16, fontWeight: '600', color: '#000' },

  completePaymentBtn: { backgroundColor: '#007AFF', height: 50, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  completePaymentText: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },

  invoiceButton: { backgroundColor: '#1A1C1E', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 14, borderRadius: 12, marginTop: 4 },
  invoiceButtonText: { color: '#FFF', fontWeight: 'bold', marginLeft: 8 },

  // Feedback
  ratingBox: { flexDirection: 'row', marginBottom: 12 },
  signatureContainer: { backgroundColor: '#FFF', borderRadius: 15, padding: 10, height: 120, marginTop: 10, justifyContent: 'center' },
  remarkContainer: { backgroundColor: '#FFF', borderRadius: 15, padding: 10, height: 200, marginTop: 10, justifyContent: 'center' },

  signatureImg: { width: '100%', height: '100%' },
  remarkBox: { backgroundColor: '#FFF', padding: 12, borderRadius: 12, marginBottom: 10,marginTop: 10 },
  remarkText: { color: '#444', fontStyle: 'italic' },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1C1C1E',
    letterSpacing: -0.3,
  },
  commentBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    flexDirection: 'row',
    overflow: 'hidden',
    // Soft Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  timelineAccent: {
    width: 4,
   borderRadius: 20, borderLeftWidth: 4, borderLeftColor: '#4CAF50'
  },

    paymentCard: { backgroundColor: '#FFF', margin: 16, padding: 16, borderRadius: 20, borderLeftWidth: 4, borderLeftColor: '#4CAF50' },


  commentBody: {
    flex: 1,
    padding: 16,
  },
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 10,
  },
  calendarCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#E5F1FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentDateLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#8E8E93',
    letterSpacing: 1,
  },
  commentDateValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1C1C1E',
    marginTop: 1,
  },
  timeHighlight: {
    color: '#000',
  },
  commentContentWrapper: {
    backgroundColor: '#F8F9FB', // Light grey inner "bubble"
    padding: 12,
    borderRadius: 12,
  },
  commentContent: {
    fontSize: 14,
    lineHeight: 20,
    color: '#3A3A3C',
    fontWeight: '500',
  },
  errorBorder: {
  borderColor: '#FF3B30',
  borderWidth: 1,
}
});


