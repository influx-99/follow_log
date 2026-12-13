import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthStore } from '../store/auth';
import axios from 'axios';
import { BASE_URL } from '../store/url';
import { useIsFocused, useFocusEffect } from '@react-navigation/native';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import DropDownPicker from "react-native-dropdown-picker";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { Dropdown } from 'react-native-element-dropdown';
import Geolocation from 'react-native-geolocation-service';
import Signature from 'react-native-signature-canvas';
import * as ImagePicker from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/Ionicons';
import ImageResizer from '@bam.tech/react-native-image-resizer';


// ENHANCED CSS: Forces smooth continuous line strokes and prevents gesture drops
const customWebStyle = ``;

// JS Polyfill injected into WebView to handle pixel ratio and prevent stroke drops
const injectedCanvasFix = `
  (function() {
    function resizeCanvas() {
      var canvas = document.querySelector('canvas');
      if (canvas) {
        var ratio = Math.max(window.devicePixelRatio || 1, 1);
        canvas.width = canvas.offsetWidth * ratio;
        canvas.height = canvas.offsetHeight * ratio;
        var ctx = canvas.getContext('2d');
        if (ctx) ctx.scale(ratio, ratio);
      }
    }
    window.addEventListener('resize', resizeCanvas);
    setTimeout(resizeCanvas, 300);
  })();
  true;
`;

export const UpdateService = ({ route, navigation }) => {
  const { serviceId, pageName } = route.params;
  const isFocused = useIsFocused();
  const [load, setLoad] = useState(false);
  const [date, setDate] = useState(new Date());

  const [comment, setComment] = useState('');
  const [detail, setDetail] = useState([]);
  const [items, setItems] = useState([]);
  const [errorComment, setErrorComment] = useState(0);
  const [remark, setRemark] = useState('');
  const [disabled, setDisabled] = useState(false);

  const [inventory, setInventory] = useState(false);
  const [scrollEnabled, setScrollEnabled] = useState(true);

  // Ready indicator to handle WebView layout stabilization
  const [canvasMounted, setCanvasMounted] = useState(false);

  // --- SIGNATURE STATE ---
  const [signature, setSignature] = useState(null);
  const [isSigned, setIsSigned] = useState(false); // Tracks if drawing occurred
  const sigRef = useRef(null);

  const {
    state: { teamOnly, customConfig, jwt },
  } = AuthStore;

  const [images, setImages] = useState([]);
  const [images1, setImages1] = useState([]);
  const [dateOpen, setDateOpen] = useState(false);
  const [status, setStatus] = useState([]);
  const [techCode, setTechCode] = useState(0);
  const [happyCode, setHappyCode] = useState('');
  const [paymentData, setPaymentData] = useState([]);
  const [paymentMode, setPaymentMode] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [rating, setRating] = useState(1);
  const [error, setError] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const [isFormValid1, setIsFormValid1] = useState(false);
  const [error1, setError1] = useState(false);
  const [stage, setStage] = useState('Paid');
  const [errorRemark, setErrorRemark] = useState(false);

  const [dynamicItems, setDynamicItems] = useState([]);
    const [location, setLocation] = useState(null);
    const [customImgData, setCustomImgData] = useState([]);
    const [customImages, setCustomImages] = useState({});

    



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
  



  // Force signature pad redraw on layout stabilization
  useEffect(() => {
      getCurrentLocation();
    const timer = setTimeout(() => {
      setCanvasMounted(true);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  // --- SCROLL FAILSAFE HANDLERS ---
  const forceEnableScroll = () => {
    setScrollEnabled(true);
  };

  const handleBeginSigning = () => {
    setScrollEnabled(false);
    setIsSigned(true);
  };

  const handleEndSigning = () => {
    setTimeout(() => {
      setScrollEnabled(true);
    }, 150);
  };

  const showImagePickerOptions = (type) => {
    Alert.alert(
      'Select Image',
      'Choose an option',
      [
        { text: 'Camera', onPress: () => pickFromCamera(type) },
        { text: 'Gallery', onPress: () => pickFromGallery(type) },
        { text: 'Cancel', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const pickFromCamera = async (type) => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permission denied', 'Camera permission is required.');
      return;
    }

    ImagePicker.launchCamera(
      { mediaType: 'photo', saveToPhotos: true },
      async (response) => {
        if (!response.didCancel && !response.errorCode) {
          const photo = response.assets?.[0];
          if (photo) {
            try {
              const compressed = await ImageResizer.createResizedImage(
                photo.uri, 1024, 1024, 'JPEG', 70, 0, null, false, { mode: 'contain', onlyScaleDown: true }
              );
              const finalPhoto = { ...photo, uri: compressed.uri, fileSize: compressed.size };

              if (type === 1) {
                setImages([...images, finalPhoto]);
                onSubmit('photo1', finalPhoto);
              } else {
                setImages1([...images1, finalPhoto]);
                onSubmit('photo2', finalPhoto);
              }
            } catch (err) {
              console.error("Compression failed:", err);
            }
          }
        }
      }
    );
  };

  const pickFromGallery = (type) => {
    ImagePicker.launchImageLibrary(
      { mediaType: 'photo', selectionLimit: 1 },
      async (response) => {
        if (!response.didCancel && !response.errorCode) {
          const photo = response.assets?.at(0);
          if (photo) {
            try {
              const compressed = await ImageResizer.createResizedImage(
                photo.uri, 1024, 1024, 'JPEG', 70, 0, null, false, { mode: 'contain', onlyScaleDown: true }
              );
              const finalPhoto = { ...photo, uri: compressed.uri, fileSize: compressed.size };

              if (type === 1) {
                setImages([...images, finalPhoto]);
                onSubmit('photo1', finalPhoto);
              } else if (type === 2) {
                setImages1([...images1, finalPhoto]);
                onSubmit('photo2', finalPhoto);
              }
            } catch (err) {
              console.error("Compression failed:", err);
            }
          }
        }
      }
    );
  };

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'App needs camera permission',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  const handleOK = (sig) => {
    setSignature(sig);
    setScrollEnabled(true);
    executeServiceUpdate(sig);
  };

  const handleClearSignature = () => {
    sigRef.current?.clearSignature();
    setSignature(null);
    setIsSigned(false);
    setScrollEnabled(true);
  };

  const submitFinalService = async () => {
    if (!isSigned) {
      Alert.alert('Signature Required', 'Please provide a customer signature before completing.');
      return;
    }

    if (!isFormValid) {
      setError(true);
      return;
    }

    sigRef.current?.readSignature();
  };

  const executeServiceUpdate = async (sigBase64) => {
    let base64Image = sigBase64.replace(/^data:image\/\w+;base64,/, "");



    try {
      setLoad(true);
      const params = JSON.stringify({
        "jwt": jwt,
        "service_id": serviceId,
        "rating": rating,
        "tech_remark": remark,
        "signature_image": base64Image,
         "lat_long": `${location.latitude},${location.longitude}`,

      });

      axios.post(`${BASE_URL}/serviceUpdate`, params, customConfig).then(response => {
        //console.log(response)
        if (response.data.status === 200) {
          AuthStore.createToast(response.data.message);
          navigation.goBack();
          setLoad(false);
        }
      });
    } catch (err) {
      setLoad(false);
      console.log(err);
    }
  };

  useFocusEffect(
    useCallback(() => {
      const fetchData = async () => {
        try {
          const params = JSON.stringify({ "jwt": jwt, "service_id": serviceId });
          const response = await axios.post(`${BASE_URL}/servicedetail`, params, customConfig);
          if (response.data.status === 200) {
            console.log(response.data)
            setDetail(response.data.details);
            setItems(response.data.itemList);
            setPaymentData(response.data.paymentMode);
            setComment(response.data.details.comment);
            setStatus(parseInt(response.data.details.status_id));
            setDate(response.data.details.service_date1);
            setHappyCode(response.data.details.happy_code);
            setPaymentAmount(response.data.details.balance_amount);
            setStage(response.data.details.stage);
            setCustomImgData(response.data.customData.imagefield?? [])


            if (response.data.details.photo1) {
              setImages([{
                uri: response.data.details.img_path + response.data.details.photo1,
                fileName: response.data.details.photo1,
                type: 'image/jpeg',
              }]);
            }
            if (response.data.details.photo2) {
              setImages1([{
                uri: response.data.details.img_path + response.data.details.photo2,
                fileName: response.data.details.photo2,
                type: 'image/jpeg',
              }]);
            }
            if (response.data.details.signature) {
              setSignature(response.data.details.img_path + response.data.details.signature);
              setIsSigned(true);
            }
            if (response.data.details.inventory) {
              setDynamicItems(JSON.parse(response.data.details.inventory));
            }

            setRemark(response.data.details.tech_remark);
            setLoad(false);
          }
        } catch (err) {
          setLoad(false);
          console.log(err);
        }
      };

      fetchData();
    }, [])
  );

  const onSubmitDetail = async (status) => {
    setErrorComment(0);
    if (status !== 1 && comment === '') {
      setErrorComment(1);
      return;
    }

    try {
      setLoad(true);
      console.log("lo"+location.latitude)
      const params = JSON.stringify({
        "jwt": jwt,
        "service_id": serviceId,
        "status": status,
        "comment": comment,
        "service_date": date,
        "lat_long": `${location.latitude},${location.longitude}`,

      });
      axios.post(`${BASE_URL}/updateServiceDetail`, params, customConfig).then(response => {
        if (response.data.status === 200) {
          AuthStore.createToast(response.data.message);
          setStatus(status);
          setHappyCode(response.data.happy_code);
          setLoad(false);
        }
      });
    } catch (err) {
      setLoad(false);
      console.log(err);
    }
  };

  const onSubmit = async (type, data) => {
    try {
      setLoad(true);
      const form = new FormData();
      form.append("jwt", jwt);
      form.append("service_id", serviceId);

      if (type === 'photo1') {
        form.append("photo1", {
          uri: Array.isArray(data) ? data?.[0]?.uri : data?.uri,
          type: Array.isArray(data) ? data?.[0]?.type : data?.type,
          name: Array.isArray(data) ? data?.[0]?.fileName : data?.fileName,
        });
      } else if (type === 'photo2') {
        form.append("photo2", {
          uri: Array.isArray(data) ? data?.[0]?.uri : data?.uri,
          type: Array.isArray(data) ? data?.[0]?.type : data?.type,
          name: Array.isArray(data) ? data?.[0]?.fileName : data?.fileName,
        });
      } else if (type === 'item') {
        form.append("item", JSON.stringify(dynamicItems));
      }

       console.log(form)
      axios.post(`${BASE_URL}/serviceUpdate`, form, { headers: { "Content-Type": "multipart/form-data" } })
        .then(res => {
          console.log(res)
          AuthStore.createToast(res.data.message);
          setInventory(false);
          setLoad(false);
        })
        .catch(err => {
          setLoad(false);
          console.log(err);
        });

    } catch (err) {
      setLoad(false);
      console.log(err);
    }
  };

  const handleDynamicChange = (index, value, field) => {
    const updatedItems = [...dynamicItems];
    if (field === "selected") {
      const selectedItem = items.find(i => i.id === value);
      if (selectedItem) {
        updatedItems[index].selected = selectedItem.id;
        updatedItems[index].place = selectedItem.value;
        updatedItems[index].label = selectedItem.label;
      }
    } else if (field === "value") {
      setInventory(true);
      updatedItems[index].value = value;
    }
    setDynamicItems(updatedItems);
  };

  const handleAddMore = () => {
    setDynamicItems([...dynamicItems, { selected: "", label: "", id: "", value: "", place: "" }]);
  };

  const handleDeleteItem = index => {
    handleDelete(index, 'item');
  };

  const handleDelete = (index, type) => {
    Alert.alert(
      "Delete Item",
      "Are you sure you want to delete this item?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => deleteItem(index, type) }
      ]
    );
  };

  const deleteItem = async (index, type) => {
    try {
      let data = [];
      if (type === 'item') {
        data = [...dynamicItems];
        data.splice(index, 1);
      }

      const params = JSON.stringify({
        "jwt": jwt,
        "service_id": serviceId,
        "type": type,
        "data": data
      });

      const response = await axios.post(`${BASE_URL}/deleteItem`, params, customConfig);
      if (response.data.status === 200) {
        if (type === 1) setImages(images.filter((_, i) => i !== index));
        else if (type === 2) setImages1(images1.filter((_, i) => i !== index));
        else if (type === 'sign') {
          setSignature(null);
          setIsSigned(false);
        }
        else if (type === 'item') {
          const updatedItems = [...dynamicItems];
          updatedItems.splice(index, 1);
          setDynamicItems(updatedItems);
        }

        AuthStore.createToast(response.data.message);
        setLoad(false);
      }
    } catch (err) {
      setLoad(false);
      console.log(err);
    }
  };

  const resendCode = async () => {
    setDisabled(true);
    try {
      setLoad(true);
      const params = JSON.stringify({ "jwt": jwt, "service_id": serviceId });
      axios.post(`${BASE_URL}/resendCode`, params, customConfig).then(response => {
        if (response.data.status === 200) {
          AuthStore.createToast(response.data.message);
          setHappyCode(response.data.happy_code);
          setLoad(false);
          setTimeout(() => setDisabled(false), 30000);
        }
      });
    } catch (err) {
      setLoad(false);
      console.log(err);
    }
  };

  useEffect(() => {
    validateForm();
    validateForm1();
  }, [paymentMode, paymentAmount, techCode]);

  const validateForm = () => {
    let errors = {};
    if (detail.allow_happycode === '1') {
      if (!techCode || techCode !== happyCode) {
        errors.techCode = 'required.';
      }
    }
    setIsFormValid(Object.keys(errors).length === 0);
  };

  const validateForm1 = () => {
    let errors1 = {};
    if (!paymentMode) errors1.paymentMode = 'required.';
    setIsFormValid1(Object.keys(errors1).length === 0);
  };

  const completePayment = async () => {
    if (!isFormValid1) {
      setError1(true);
    } else {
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
    }
  };

  const addRemark = async () => {
    if (!remark) {
      setErrorRemark(true);
    } else {
      try {
        setLoad(true);
        const params = JSON.stringify({
          "jwt": jwt,
          "service_id": serviceId,
          "remark": remark,
        });
        axios.post(`${BASE_URL}/updateRemark`, params, customConfig).then(response => {
          if (response.data.status === 200) {
            AuthStore.createToast(response.data.message);
            setLoad(false);
          }
        });
      } catch (err) {
        setLoad(false);
        console.log(err);
      }
    }
  };

// Helper function to handle image selection and calling update API
const handleCustomImageChange = async (fieldName, imageUri) => {
  try {

 
    
    setLoad(true);

    if (imageUri) {
      // 1. Resize Image
      const resizedImage = await ImageResizer.createResizedImage(
        imageUri,
        1024, // Max Width
        1024, // Max Height
        'JPEG', // Format
        80, // Quality (%)
        0, // Rotation
        null // Output Path
      );

      const processedUri = resizedImage.uri;

      // 2. Prepare FormData for 'updateCustomServiceImg'
      const formData = new FormData();
      formData.append('jwt', jwt); // Pass your JWT token variable
      formData.append('service_id', serviceId);
      formData.append(`custom_service_img[${fieldName}]`, {
        uri: Platform.OS === 'android' ? processedUri : processedUri.replace('file://', ''),
        type: 'image/jpeg',
        name: `${fieldName}_${Date.now()}.jpg`,
      });

      const customConfig = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      };

      // 3. API Call to Update Image
      const response = await axios.post(`${BASE_URL}/updateCustomServiceImg`, formData, customConfig);

      if (response.data.status === 200) {
        AuthStore.createToast(response.data.message);

        // Update customImages dictionary
        setCustomImages((prev) => ({
          ...prev,
          [fieldName]: processedUri,
        }));

        // Update the value inside the customImgData (imagefield) array
        setCustomImgData((prevData) =>
          prevData.map((item) =>
            item.name === fieldName ? { ...item, value: processedUri } : item
          )
        );
      } else {
        Alert.alert('Error', response.data.message || 'Failed to update image.');
      }
    }
  } catch (error) {
    console.error('Failed to update image:', error);
    Alert.alert('Error', 'Unable to upload image. Please try again.');
  } finally {
    setLoad(false);
  }
};

// Separate Delete Handler to call 'deleteCustomServiceImg' API
const handleDeleteCustomImage = (fieldName) => {
  Alert.alert(
    'Confirm Delete',
    'Are you sure you want to delete this image?',
    [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => confirmDeleteCustomImage(fieldName),
      },
    ],
    { cancelable: true }
  );
};

const confirmDeleteCustomImage = async (fieldName) => {
  try {
    setLoad(true);

    const params = {
      jwt: jwt,
      service_id: serviceId,
      field_name: fieldName,
    };

    const customConfig = {
      headers: {
        'Content-Type': 'application/json',
      },
    };

    const response = await axios.post(`${BASE_URL}/deleteCustomServiceImg`, params, customConfig);

    if (response.data.status === 200) {
      AuthStore.createToast(response.data.message);

      // Remove field from customImages dictionary
      setCustomImages((prev) => {
        const updated = { ...prev };
        delete updated[fieldName];
        return updated;
      });

      // Clear value inside customImgData array
      setCustomImgData((prevData) =>
        prevData.map((item) =>
          item.name === fieldName ? { ...item, value: '' } : item
        )
      );
    } else {
      Alert.alert('Error', response.data.message || 'Failed to delete image.');
    }
  } catch (error) {
    console.error('Failed to delete image:', error);
    Alert.alert('Error', 'Unable to delete image. Please try again.');
  } finally {
    setLoad(false);
  }
};



// Launch Camera or Gallery based on user choice
const openPicker = async(fieldName, type) => {
     if (type === 'camera') {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Camera permission is required to proceed.');
      return;
    }
  }


  const options = {
    mediaType: 'photo',
    quality: 0.8,
    saveToPhotos: true,
  };

  const pickerAction = type === 'camera' ? ImagePicker.launchCamera : ImagePicker.launchImageLibrary;

  pickerAction(options, (response) => {
    if (response.didCancel) return;
    if (response.errorCode) {
      console.error('ImagePicker Error: ', response.errorMessage);
      Alert.alert('Error', response.errorMessage || 'Failed to select image');
      return;
    }

    if (response.assets && response.assets.length > 0) {
      const selectedUri = response.assets[0].uri;
      handleCustomImageChange(fieldName, selectedUri);
    }
  });
};

// Prompt options for both Camera and Gallery
const showCustomImagePicker = (fieldName) => {
  Alert.alert(
    'Select Image',
    'Choose an option',
    [
      { text: 'Camera', onPress: () => openPicker(fieldName, 'camera') },
      { text: 'Gallery', onPress: () => openPicker(fieldName, 'gallery') },
      { text: 'Cancel', style: 'cancel' },
    ],
    { cancelable: true }
  );
};

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAwareScrollView
        style={{ flex: 1, backgroundColor: '#F2F5F8' }}
        contentContainerStyle={styles.scrollContent}
        enableOnAndroid={true}
        scrollEnabled={scrollEnabled}
        extraScrollHeight={Platform.OS === 'ios' ? 20 : 250}
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled={true}
      >
        <View style={styles.mainContainer}>
          {status === 0 && (
            <View style={styles.modernCard}>
              {detail.allow_reschedule === '1' && (
                <>
                  <Text style={styles.sectionHeader}>Reschedule Service</Text>
                  <TouchableOpacity style={styles.inputContainer} onPress={() => setDateOpen(true)}>
                    <View>
                      <Text style={styles.inputMicroLabel}>SERVICE DATE & TIME</Text>
                      <Text style={styles.inputLargeValue}>
                        📅 {moment.utc(date).format("DD MMM YYYY • hh:mm A")}
                      </Text>
                    </View>
                    <Icon name="calendar-outline" size={20} color="#007AFF" />
                  </TouchableOpacity>

                  <DatePicker
                    modal
                    open={dateOpen}
                    date={moment(date, "YYYY-MM-DD HH:mm:ss").toDate()}
                    mode="datetime"
                    onConfirm={v => {
                      setDateOpen(false);
                      setDate(moment(v).format("YYYY-MM-DD HH:mm:ss"));
                    }}
                    onCancel={() => setDateOpen(false)}
                  />

                  <TextInput
                    style={[styles.modernTextArea, (errorComment === 1 && comment === '') && styles.errorBorder]}
                    placeholder="Reason for rescheduling..."
                    multiline
                    value={comment}
                    onChangeText={setComment}
                    placeholderTextColor="#000"
                    color='#000'
                  />

                  <TouchableOpacity style={styles.primaryBtn} onPress={() => onSubmitDetail(status)}>
                    <Text style={styles.primaryBtnText}>Update Schedule</Text>
                  </TouchableOpacity>

                  <View style={styles.divider} />
                </>
              )}

              {pageName !== 'assigned' && (
                <TouchableOpacity style={styles.startServiceBtn} onPress={() => onSubmitDetail(1)}>
                  <Icon name="play-circle" size={22} color="#FFF" />
                  <Text style={styles.startBtnText}>Start Service & Send Code</Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {status !== 0 && (
            <>
              <View style={styles.modernCard}>
                <Text style={styles.sectionHeader}>Site Documentation</Text>
                <View style={styles.photoGrid}>
                  {[{ title: 'Photo 1', data: images, type: 1 }, { title: 'Photo 2', data: images1, type: 2 }].map((photo, i) => (
                    <View key={i} style={styles.photoContainer}>
                      <Text style={styles.photoLabel}>{photo.title}</Text>
                      {photo.data.length ? (
                        <View style={styles.imageWrapper}>
                          <Image source={{ uri: photo.data[0].uri }} style={styles.previewImage} />
                          <TouchableOpacity style={styles.deleteBadge} onPress={() => handleDelete(0, photo.type)}>
                            <Icon name="close" size={14} color="#FFF" />
                          </TouchableOpacity>
                        </View>
                      ) : (
                        <TouchableOpacity style={styles.uploadTrigger} onPress={() => showImagePickerOptions(photo.type)}>
                          <Icon name="camera" size={28} color="#D1D1D6" />
                          <Text style={styles.uploadBtnText}>Upload</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  ))}
                </View>
              </View>

{/* CUSTOM SERVICE IMAGES CARD */}
              {customImgData && customImgData.length > 0 ? (
                <View style={styles.modernCard}>
                  <Text style={styles.sectionHeader}>Custom Service Images</Text>
                  <View 
                    style={[
                      styles.photoGrid,styles.customImg1
                    ]}
                  >
                    {customImgData.map((photo, i) => {
                      const customImgUri = (customImages && customImages[photo.name]) || photo.value;

                      return (
                        <View 
                          key={i} 
                          style={[
                            styles.photoContainer ,styles.customImg2
                            
                          ]}
                        >
                          <Text style={[styles.photoLabel, { textAlign: 'center', flexWrap: 'wrap', marginBottom: 8, fontSize: 11 }]}>
                            {String(photo.placeholder || photo.name || '')}
                          </Text>
                          {customImgUri ? (
                            <View style={[styles.imageWrapper, { width: '100%', aspectRatio: 1, overflow: 'hidden' }]}>
                              <Image 
                                source={{ uri: customImgUri }} 
                                style={[styles.previewImage, { width: '100%', height: '100%', resizeMode: 'cover' }]} 
                              />
                              <TouchableOpacity
                                style={styles.deleteBadge}
                                onPress={() => handleDeleteCustomImage(photo.name)}
                                disabled={Boolean(load)}
                              >
                                <Icon name="close" size={14} color="#FFF" />
                              </TouchableOpacity>
                            </View>
                          ) : (
                            <TouchableOpacity
                              style={[
                                styles.uploadTrigger,styles.customImg3
                                
                              ]}
                              onPress={() => showCustomImagePicker(photo.name)}
                              disabled={Boolean(load)}
                            >
                              {load ? (
                                <ActivityIndicator color="#007AFF" size="small" />
                              ) : (
                                <>
                                  <Icon name="camera" size={24} color="#D1D1D6" />
                                  <Text style={[styles.uploadBtnText, { fontSize: 10, marginTop: 4, textAlign: 'center' }]}>Upload</Text>
                                </>
                              )}
                            </TouchableOpacity>
                          )}
                        </View>
                      );
                    })}
                  </View>
                </View>
              ) : null}
              {items && items.length > 0 && (
                <View style={styles.modernCard}>
                  <Text style={styles.sectionHeader}>Used Inventory</Text>
                  {dynamicItems.map((item, index) => (
                    <View key={index} style={styles.inventoryRow}>
                      <Dropdown
                        style={styles.modernDropdown}
                        placeholderStyle={styles.dropPlaceholder}
                        selectedTextStyle={styles.dropSelectedText}
                        itemTextStyle={styles.dropItemText}
                        containerStyle={styles.dropContainer}
                        data={items}
                        value={item.selected}
                        placeholder="Select Item"
                        labelField="label"
                        valueField="id"
                        onChange={v => handleDynamicChange(index, v.id, "selected")}
                      />
                      <TextInput
                        style={[styles.qtyInput, !item.selected && { backgroundColor: '#F2F2F7' }]}
                        editable={!!item.selected}
                        placeholder={item.place ? `${item.place}` : "Qty"}
                        keyboardType="numeric"
                        value={item.value}
                        onChangeText={t => handleDynamicChange(index, t, "value")}
                        placeholderTextColor="#000"
                        color='#000'
                      />
                      <TouchableOpacity onPress={() => handleDeleteItem(index)}>
                        <Icon name="trash-outline" size={20} color="#FF3B30" />
                      </TouchableOpacity>
                    </View>
                  ))}

                  <View style={styles.inventoryActions}>
                    <TouchableOpacity style={styles.addMoreBtn} onPress={handleAddMore}>
                      <Icon name="add-circle-outline" size={18} color="#007AFF" />
                      <Text style={styles.addMoreText}>Add Item</Text>
                    </TouchableOpacity>

                    {inventory && (
                      <TouchableOpacity
                        style={[styles.saveInventoryBtn, { opacity: load ? 0.8 : 1 }]}
                        onPress={() => onSubmit("item")}
                        disabled={load}
                      >
                        {load ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.saveInventoryText}>Save All</Text>}
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              )}

              

              {/* SECTION 5: SIGNATURE & REVIEW */}
              <View style={styles.modernCard}>
                <Text style={styles.sectionHeader}>Service Remark & Signature</Text>

                {detail.allow_happycode === '1' && (
                  <View style={styles.happyCodeContainer}>
                    <TextInput
                      keyboardType="numeric"
                      style={[styles.codeInput, (error && techCode !== happyCode) && styles.errorBorder]}
                      placeholder="Enter Happy Code"
                      value={techCode}
                      onChangeText={setTechCode}
                      placeholderTextColor="#000"
                      color='#000'
                    />
                    <TouchableOpacity onPress={() => resendCode()} disabled={disabled}>
                      <Text style={[styles.resendText, { opacity: disabled ? 0.5 : 1 }]}>
                        {disabled ? 'Wait 30s' : 'Resend'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                <TextInput
                  style={[styles.modernTextArea, (errorRemark && remark === null) && styles.errorBorder]}
                  placeholder="Technician remarks..."
                  multiline
                  value={remark}
                  onChangeText={setRemark}
                  placeholderTextColor="#000"
                  color='#000'
                />

                <TouchableOpacity
                  style={[styles.completePaymentBtn, { opacity: load ? 0.7 : 1, marginBottom: 20 }]}
                  onPress={() => addRemark()}
                  disabled={load}
                >
                  {load ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.completePaymentText}>Add Remark</Text>}
                </TouchableOpacity>

                {/* SIGNATURE PAD */}
                <View style={styles.signatureWrapper}>
                  <Text style={styles.signatureLabel}>Customer Signature</Text>

                  <View
                    style={styles.sigBoxFixedContainer}
                    onTouchStart={() => setScrollEnabled(false)}
                    onTouchEnd={forceEnableScroll}
                    onTouchCancel={forceEnableScroll}
                  >
                    {canvasMounted ? (
                      <Signature
                        ref={sigRef}
                        onOK={handleOK}
                        onBegin={handleBeginSigning}
                        onEnd={handleEndSigning}
                        penColor="#000000"
                        minWidth={2.0}
                        maxWidth={4.5}
                        backgroundColor="rgb(255, 255, 255)"
                        descriptionText=""
                        webStyle={customWebStyle}
                        scrollEnabled={false}
                        autoClear={true}
                        injectedJavaScript={injectedCanvasFix}
                        androidHardwareAccelerationDisabled={false}
                        style={{ flex: 1, width: '100%', height: 220 }}
                      />
                    ) : (
                      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <ActivityIndicator size="small" color="#007AFF" />
                      </View>
                    )}
                  </View>
                </View>

                {/* BOTTOM ACTION ROW: CLEAR PAD & COMPLETE SERVICE ON SAME LINE */}
                <View style={styles.bottomActionRow}>
                  <TouchableOpacity
                    onPress={handleClearSignature}
                    style={styles.bottomClearBtn}
                  >
                    <Icon name="trash-outline" size={18} color="#FF3B30" style={{ marginRight: 6 }} />
                    <Text style={styles.bottomClearText}>Clear</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.bottomFinishBtn,
                      { opacity: (!isSigned || load) ? 0.5 : 1 }
                    ]}
                    onPress={submitFinalService}
                    disabled={!isSigned || load}
                  >
                    {load ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <Text style={styles.bottomFinishText}>Complete Service</Text>
                    )}
                  </TouchableOpacity>
                </View>

              </View>
            </>
          )}
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F4F6F8" },
  scrollContent: { paddingBottom: 40 },
  mainContainer: { marginBottom: 40 },
  modernCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 20,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  sectionHeader: { fontSize: 16, fontWeight: 'bold', color: '#1C1C1E', marginBottom: 15 },
  inputContainer: {
    backgroundColor: '#F8F9FB',
    padding: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  inputMicroLabel: { fontSize: 9, fontWeight: 'bold', color: '#8E8E93', letterSpacing: 0.5 },
  inputLargeValue: { fontSize: 14, fontWeight: '700', color: '#1C1C1E', marginTop: 4 },
  modernTextArea: {
    backgroundColor: '#F8F9FB',
    borderRadius: 12,
    padding: 12,
    minHeight: 80,
    fontSize: 14,
    color: '#1C1C1E',
    textAlignVertical: 'top',
  },
  errorBorder: { borderWidth: 1, borderColor: '#FF3B30' },
  primaryBtn: { backgroundColor: '#007AFF', padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 15 },
  primaryBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 15 },
  startServiceBtn: { backgroundColor: '#34C759', padding: 16, borderRadius: 14, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  startBtnText: { color: '#FFF', fontWeight: 'bold', marginLeft: 8 },
  photoGrid: { flexDirection: 'row', gap: 12 },
  photoContainer: { flex: 1 },
  photoLabel: { fontSize: 11, fontWeight: '700', color: '#8E8E93', marginBottom: 6, textAlign: 'center' },
  uploadTrigger: { height: 100, backgroundColor: '#F2F2F7', borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderStyle: 'dashed', borderWidth: 1, borderColor: '#D1D1D6' },
  uploadBtnText: { fontSize: 10, fontWeight: '700', color: '#AEAEB2', marginTop: 4 },
  imageWrapper: { height: 100, borderRadius: 12, overflow: 'hidden' },
  previewImage: { width: '100%', height: '100%' },
  deleteBadge: { position: 'absolute', top: 5, right: 5, backgroundColor: 'rgba(255,59,48,0.9)', padding: 4, borderRadius: 10 },
  inventoryRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  modernDropdown: { flex: 2, backgroundColor: '#F8F9FB', height: 45, borderRadius: 10, paddingHorizontal: 10 },
  qtyInput: { flex: 1, backgroundColor: '#F8F9FB', height: 45, borderRadius: 10, textAlign: 'center', fontWeight: '700' },
  inventoryActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  addMoreBtn: { flexDirection: 'row', alignItems: 'center', padding: 8 },
  addMoreText: { color: '#007AFF', fontWeight: '700', marginLeft: 4 },
  saveInventoryBtn: { backgroundColor: '#1C1C1E', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 },
  saveInventoryText: { color: '#FFF', fontWeight: '700', fontSize: 12 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  statusTag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusTagText: { fontSize: 10, fontWeight: 'bold' },
  amountContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8F9FB', borderRadius: 12, marginTop: 10, paddingRight: 12 },
  amountInput: { flex: 1, padding: 14, fontWeight: 'bold', fontSize: 16 },
  invoiceLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  invoiceText: { color: '#007AFF', fontWeight: '700', fontSize: 12 },
  completePaymentBtn: { backgroundColor: '#007AFF', padding: 14, borderRadius: 12, alignItems: 'center', marginTop: 12 },
  completePaymentText: { color: '#FFF', fontWeight: 'bold' },
  happyCodeContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F2F2F7', borderRadius: 12, paddingRight: 15, marginBottom: 15 },
  codeInput: { flex: 1, padding: 14, fontWeight: 'bold', fontSize: 18, letterSpacing: 2 },
  resendText: { color: '#007AFF', fontWeight: 'bold', fontSize: 12 },
  signatureWrapper: { marginTop: 10 },
  signatureLabel: { fontSize: 14, fontWeight: 'bold', color: '#000', marginBottom: 8 },
  sigBoxFixedContainer: {
    height: 220,
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#007AFF',
    overflow: 'hidden',
  },
  
  /* BOTTOM ACTION ROW STYLES */
  bottomActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 20,
  },
  bottomClearBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFE5E5',
    paddingVertical: 14,
    borderRadius: 14,
  },
  bottomClearText: {
    color: '#FF3B30',
    fontWeight: 'bold',
    fontSize: 15,
  },
  bottomFinishBtn: {
    flex: 2,
    backgroundColor: '#34C759',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomFinishText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  dropPlaceholder: { fontSize: 15, color: '#AEAEB2', fontWeight: '500' },
  dropSelectedText: { fontSize: 15, color: '#1C1C1E', fontWeight: '600' },
  dropItemText: { fontSize: 15, color: '#3A3A3C' },
  dropContainer: {
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    marginTop: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  divider: { height: 1, backgroundColor: '#E5E5EA', marginVertical: 15 },
  customImg1:{
flexDirection: 'row',
flexWrap: 'wrap',
justifyContent: 'space-between',
alignItems: 'flex-start',
width: '100%',
marginHorizontal: 0,
paddingHorizontal: 0
},
  customImg2:{
width: '29.5%',
minWidth: 0,
maxWidth: '29.5%',
flexBasis: '29.5%',
flexGrow: 0,
flexShrink: 0,
margin: 0,
marginBottom: 20
} 
,
  customImg3:{ width: '100%', aspectRatio: 1, justifyContent: 'center', alignItems: 'center', padding: 4 }
});