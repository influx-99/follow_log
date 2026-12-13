import React, { useState, useEffect,useRef,useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Image,
  Button,
  Pressable,
  KeyboardAvoidingView,
  PermissionsAndroid,
  Keyboard,
  TouchableWithoutFeedback,
  Modal
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {AuthStore} from '../store/auth';
import axios from 'axios';
import {BASE_URL} from '../store/url';
import { useIsFocused ,useNavigationState} from '@react-navigation/native';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import DropDownPicker from "react-native-dropdown-picker";
import { Dropdown,MultiSelect } from 'react-native-element-dropdown';
import { useNavigation } from '@react-navigation/native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import Contacts from 'react-native-contacts';
import { Modalize } from 'react-native-modalize';
import Icon from 'react-native-vector-icons/MaterialIcons';



  export  const Newlead = ({navigation,route}) => {
      const { lead_id } = route.params || {};

    const isFocused = useIsFocused();
    const [load, setLoad] = useState(false);
    const [selectedValue, setSelectedValue] = useState('');
    const [date, setDate] = useState(new Date());
    const [open, setOpen] = useState(false);
    const [placeHolderText, setPlaceHolderText] = useState('Followup Date');
    const [isFormValid, setIsFormValid] = useState(false); 
    const [isOpen, setIsOpen] = useState(false);
    const [currentValue, setCurrentValue] = useState('');
    const [currentValue1, setCurrentValue1] = useState('');

    const [name, setName] = useState('');
    const [mobile, setMobile] = useState('');
    const [location, setLocation] = useState('');
    const [ptype, setPtype] = useState('');
    const [budget, setBudget] = useState('');
    const [comment, setComment] = useState('');
    const [validmobile, setValidmobile] = useState(0);
    const [googleKey, setGoogleKey] = useState('');
    const [items, setItems] = useState([]);
    const routes = useNavigationState(state => state.routes)


    
  
    const [isOpen1, setIsOpen1] = useState(false);
    const [error, setError] = useState(false);
    const [showDate, setShowDate] = useState('');
    const [selectedRadio, setSelectedRadio] = useState('1'); 
    const [selected, setSelected] = useState('1');
    const [items1, setItems1] = useState([]);
    const [placeHolder, setPlaceHolder] = useState(null);
    const [userType, setUserType] = useState(1);
    const [isFocus, setIsFocus] = useState(false);

    const [customTextData, setCustomTextData] = useState([]);
    const [customSelectData, setCustomSelectData] = useState([]);  
    
    const [customTextDataListing, setCustomTextDataListing] = useState([]);
    const [customSelectDataListing, setCustomSelectDataListing] = useState([]);  

    

    const [assign, setAssign] = useState(teamOnly);
    const [source, setSource] = useState('');

    const [assignValue, setAssignValue] = useState('');
    const [sourceValue, setSourceValue] = useState('');
    const [hideArray, setHideArray] = useState('');
    const [email, setEmail] = useState('');
    const [time, setTime] = useState('');
    const [open1, setOpen1] = useState(false);
    
    const [priority, setPriority] = useState('');
    const [priorityValue, setPriorityValue] = useState('');
    const [multi, setMulti] = useState(0);
    const [area, setArea] = useState('');
    const [proDetail, setPropDetail] = useState([]);
    const [building, setBuilding] = useState([]);

    const [propVal, setPropVal] = useState('');
    const [buildVal, setBuildVal] = useState('');
    
    const {
      state: {customConfig,jwt,teamOnly},
    } = AuthStore;
  
 const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const modalRef = useRef(null);
  const backgroundInputRef = useRef(null);

  const incomingPhone = route.params?.phone;

  useEffect(() => {
    if (incomingPhone) {
      selectContactEdit(incomingPhone)
      console.log("Phone number received from Popup:", incomingPhone);
    }
  }, [incomingPhone]);

    const CountryData = [
    { name: 'Afghanistan', code: '+93', flag: '🇦🇫', length: 9 },
    { name: 'Albania', code: '+355', flag: '🇦🇱', length: 9 },
    { name: 'Algeria', code: '+213', flag: '🇩🇿', length: 9 },
    { name: 'Argentina', code: '+54', flag: '🇦🇷', length: 10 },
    { name: 'Armenia', code: '+374', flag: '🇦🇲', length: 8 },
    { name: 'Australia', code: '+61', flag: '🇦🇺', length: 9 },
    { name: 'Austria', code: '+43', flag: '🇦🇹', length: 10 },
    { name: 'Azerbaijan', code: '+994', flag: '🇦🇿', length: 9 },
    { name: 'Bahrain', code: '+973', flag: '🇧🇭', length: 8 },
    { name: 'Bangladesh', code: '+880', flag: '🇧🇩', length: 10 },
    { name: 'Belarus', code: '+375', flag: '🇧🇾', length: 9 },
    { name: 'Belgium', code: '+32', flag: '🇧🇪', length: 9 },
    { name: 'Bhutan', code: '+975', flag: '🇧🇹', length: 8 },
    { name: 'Bolivia', code: '+591', flag: '🇧🇴', length: 8 },
    { name: 'Brazil', code: '+55', flag: '🇧🇷', length: 11 },
    { name: 'Bulgaria', code: '+359', flag: '🇧🇬', length: 9 },
    { name: 'Cambodia', code: '+855', flag: '🇰🇭', length: 9 },
    { name: 'Cameroon', code: '+237', flag: '🇨🇲', length: 9 },
    { name: 'Canada', code: '+1', flag: '🇨🇦', length: 10 },
    { name: 'Chile', code: '+56', flag: '🇨🇱', length: 9 },
    { name: 'China', code: '+86', flag: '🇨🇳', length: 11 },
    { name: 'Colombia', code: '+57', flag: '🇨🇴', length: 10 },
    { name: 'Costa Rica', code: '+506', flag: '🇨🇷', length: 8 },
    { name: 'Croatia', code: '+385', flag: '🇭🇷', length: 9 },
    { name: 'Cyprus', code: '+357', flag: '🇨🇾', length: 8 },
    { name: 'Czech Republic', code: '+420', flag: '🇨🇿', length: 9 },
    { name: 'Denmark', code: '+45', flag: '🇩🇰', length: 8 },
    { name: 'Dominican Republic', code: '+1', flag: '🇩🇴', length: 10 },
    { name: 'Ecuador', code: '+593', flag: '🇪🇨', length: 9 },
    { name: 'Egypt', code: '+20', flag: '🇪🇬', length: 10 },
    { name: 'El Salvador', code: '+503', flag: '🇸🇻', length: 8 },
    { name: 'Estonia', code: '+372', flag: '🇪🇪', length: 8 },
    { name: 'Ethiopia', code: '+251', flag: '🇪🇹', length: 9 },
    { name: 'Finland', code: '+358', flag: '🇫🇮', length: 9 },
    { name: 'France', code: '+33', flag: '🇫🇷', length: 9 },
    { name: 'Georgia', code: '+995', flag: '🇬🇪', length: 9 },
    { name: 'Germany', code: '+49', flag: '🇩🇪', length: 11 },
    { name: 'Ghana', code: '+233', flag: '🇬🇭', length: 9 },
    { name: 'Greece', code: '+30', flag: '🇬🇷', length: 10 },
    { name: 'Guatemala', code: '+502', flag: '🇬🇹', length: 8 },
    { name: 'Honduras', code: '+504', flag: '🇭🇳', length: 8 },
    { name: 'Hong Kong', code: '+852', flag: '🇭🇰', length: 8 },
    { name: 'Hungary', code: '+36', flag: '🇭🇺', length: 9 },
    { name: 'Iceland', code: '+354', flag: '🇮🇸', length: 7 },
    { name: 'India', code: '+91', flag: '🇮🇳', length: 10 },
    { name: 'Indonesia', code: '+62', flag: '🇮🇩', length: 11 },
    { name: 'Iran', code: '+98', flag: '🇮🇷', length: 10 },
    { name: 'Iraq', code: '+964', flag: '🇮🇶', length: 10 },
    { name: 'Ireland', code: '+353', flag: '🇮🇪', length: 9 },
    { name: 'Israel', code: '+972', flag: '🇮🇱', length: 9 },
    { name: 'Italy', code: '+39', flag: '🇮🇹', length: 10 },
    { name: 'Ivory Coast', code: '+225', flag: '🇨🇮', length: 10 },
    { name: 'Jamaica', code: '+1', flag: '🇯🇲', length: 10 },
    { name: 'Japan', code: '+81', flag: '🇯🇵', length: 10 },
    { name: 'Jordan', code: '+962', flag: '🇯🇴', length: 9 },
    { name: 'Kazakhstan', code: '+7', flag: '🇰🇿', length: 10 },
    { name: 'Kenya', code: '+254', flag: '🇰🇪', length: 9 },
    { name: 'Kuwait', code: '+965', flag: '🇰🇼', length: 8 },
    { name: 'Kyrgyzstan', code: '+996', flag: '🇰🇬', length: 9 },
    { name: 'Latvia', code: '+371', flag: '🇱🇻', length: 8 },
    { name: 'Lebanon', code: '+961', flag: '🇱🇧', length: 8 },
    { name: 'Libya', code: '+218', flag: '🇱🇾', length: 9 },
    { name: 'Lithuania', code: '+370', flag: '🇱🇹', length: 8 },
    { name: 'Luxembourg', code: '+352', flag: '🇱🇺', length: 9 },
    { name: 'Malaysia', code: '+60', flag: '🇲🇾', length: 10 },
    { name: 'Maldives', code: '+960', flag: '🇲🇻', length: 7 },
    { name: 'Malta', code: '+356', flag: '🇲🇹', length: 8 },
    { name: 'Mauritius', code: '+230', flag: '🇲🇺', length: 8 },
    { name: 'Mexico', code: '+52', flag: '🇲🇽', length: 10 },
    { name: 'Moldova', code: '+373', flag: '🇲🇩', length: 8 },
    { name: 'Mongolia', code: '+976', flag: '🇲🇳', length: 8 },
    { name: 'Morocco', code: '+212', flag: '🇲🇦', length: 9 },
    { name: 'Myanmar', code: '+95', flag: '🇲🇲', length: 9 },
    { name: 'Nepal', code: '+977', flag: '🇳🇵', length: 10 },
    { name: 'Netherlands', code: '+31', flag: '🇳🇱', length: 9 },
    { name: 'New Zealand', code: '+64', flag: '🇳🇿', length: 9 },
    { name: 'Nigeria', code: '+234', flag: '🇳🇬', length: 10 },
    { name: 'Norway', code: '+47', flag: '🇳🇴', length: 8 },
    { name: 'Oman', code: '+968', flag: '🇴🇲', length: 8 },
    { name: 'Pakistan', code: '+92', flag: '🇵🇰', length: 10 },
    { name: 'Panama', code: '+507', flag: '🇵🇦', length: 8 },
    { name: 'Paraguay', code: '+595', flag: '🇵🇾', length: 9 },
    { name: 'Peru', code: '+51', flag: '🇵🇪', length: 9 },
    { name: 'Philippines', code: '+63', flag: '🇵🇭', length: 10 },
    { name: 'Poland', code: '+48', flag: '🇵🇱', length: 9 },
    { name: 'Portugal', code: '+351', flag: '🇵🇹', length: 9 },
    { name: 'Qatar', code: '+974', flag: '🇶🇦', length: 8 },
    { name: 'Romania', code: '+40', flag: '🇷🇴', length: 9 },
    { name: 'Russia', code: '+7', flag: '🇷🇺', length: 10 },
    { name: 'Saudi Arabia', code: '+966', flag: '🇸🇦', length: 9 },
    { name: 'Senegal', code: '+221', flag: '🇸🇳', length: 9 },
    { name: 'Serbia', code: '+381', flag: '🇷🇸', length: 9 },
    { name: 'Singapore', code: '+65', flag: '🇸🇬', length: 8 },
    { name: 'Slovakia', code: '+421', flag: '🇸🇰', length: 9 },
    { name: 'Slovenia', code: '+386', flag: '🇸🇮', length: 8 },
    { name: 'South Africa', code: '+27', flag: '🇿🇦', length: 9 },
    { name: 'South Korea', code: '+82', flag: '🇰🇷', length: 10 },
    { name: 'Spain', code: '+34', flag: '🇪🇸', length: 9 },
    { name: 'Sri Lanka', code: '+94', flag: '🇱🇰', length: 9 },
    { name: 'Sweden', code: '+46', flag: '🇸🇪', length: 9 },
    { name: 'Switzerland', code: '+41', flag: '🇨🇭', length: 9 },
    { name: 'Taiwan', code: '+886', flag: '🇹🇼', length: 9 },
    { name: 'Tanzania', code: '+255', flag: '🇹🇿', length: 9 },
    { name: 'Thailand', code: '+66', flag: '🇹🇭', length: 9 },
    { name: 'Tunisia', code: '+216', flag: '🇹🇳', length: 8 },
    { name: 'Turkey', code: '+90', flag: '🇹🇷', length: 10 },
    { name: 'Ukraine', code: '+380', flag: '🇺🇦', length: 9 },
    { name: 'United Arab Emirates', code: '+971', flag: '🇦🇪', length: 9 },
    { name: 'United Kingdom', code: '+44', flag: '🇬🇧', length: 10 },
    { name: 'United States', code: '+1', flag: '🇺🇸', length: 10 },
    { name: 'Uruguay', code: '+598', flag: '🇺🇾', length: 8 },
    { name: 'Uzbekistan', code: '+998', flag: '🇺🇿', length: 9 },
    { name: 'Venezuela', code: '+58', flag: '🇻🇪', length: 10 },
    { name: 'Vietnam', code: '+84', flag: '🇻🇳', length: 9 }
  ];
  
  const [modalVisible, setModalVisible] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState(CountryData.find(c => c.name === 'India'));
    const [search, setSearch] = useState('');
  
    // 1. Logic: Filter countries based on search
    const filteredCountries = useMemo(() => {
      return CountryData.filter(c => 
        c.name.toLowerCase().includes(search.toLowerCase()) || 
        c.code.includes(search)
      );
    }, [search]);
  
    // 2. Logic: Check if validation condition is met
    const isValid = mobile.length === selectedCountry.length;
  
  

  // Request permission and load contacts
  const loadContacts = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_CONTACTS
      );
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        alert('Permission denied');
        return;
      }
    }else{
      const permission = await Contacts.requestPermission();
      console.log(permission)
      if (permission !== 'authorized') {
         alert('Permission denied');
         return;
      }
    }

    Contacts.getAll()
      .then(list => {
        const formatted = list.map(c => ({
          id: c.recordID,
          name: c.displayName || 'No Name',
          phone:
            c.phoneNumbers && c.phoneNumbers.length > 0
              ? c.phoneNumbers[0].number
              : 'N/A',
        }));

        formatted.sort((a, b) => {
          const nameA = a.name || '';
          const nameB = b.name || '';
          return nameA.localeCompare(nameB);
        });

        setContacts(formatted);
        setFilteredContacts(formatted);
        modalRef.current?.open();
      })
      .catch(err => console.log(err));
  };

  // Handle contact selection
const selectContact = (contact) => {
  const phone = typeof contact === 'string' ? contact : contact.phone;
  if (!phone) return;

  // 1. Clean digits only
  let digits = phone.replace(/\D/g, ''); 

  // 2. Remove leading '0'
  if (digits.startsWith('0')) {
    digits = digits.substring(1);
  }

  // 3. Find Country Match
  const phoneWithPlus = '+' + digits;
  const sortedCountries = [...CountryData].sort((a, b) => b.code.length - a.code.length);
  
  // Look for a country where the prefix matches AND the remaining length is correct
  const matchedCountry = sortedCountries.find(c => {
    const hasPrefix = phoneWithPlus.startsWith(c.code);
    const remainingLength = digits.length - (c.code.length - 1);
    // Only match if stripping the code leaves us with the expected mobile length
    return hasPrefix && remainingLength === c.length;
  });

  let finalMobile = '';

  if (matchedCountry) {
    // CASE: Confirmed International Number (e.g., 919876543210)
    setSelectedCountry(matchedCountry);
    finalMobile = digits.substring(matchedCountry.code.length - 1);
  } else {
    // CASE: Local Number or No Match (e.g., 9876543210)
    const defaultCountry = CountryData.find(c => c.code === '+91') || CountryData[0];
    setSelectedCountry(defaultCountry);
    finalMobile = digits;
  }

  // 4. Update States
  setMobile(finalMobile);
  if (contact.name) setName(contact.name);
  
  modalRef.current?.close();
  setTimeout(() => {
    backgroundInputRef.current?.focus();
  }, 400);
};
////when edit

  const selectContactEdit = (contact) => {
  const phone = typeof contact === 'string' ? contact : contact;
  if (!phone) return;

  // 1. Clean digits only
  let digits = phone.replace(/\D/g, ''); 

  // 2. Remove leading '0'
  if (digits.startsWith('0')) {
    digits = digits.substring(1);
  }

  // 3. Find Country Match
  const phoneWithPlus = '+' + digits;
  const sortedCountries = [...CountryData].sort((a, b) => b.code.length - a.code.length);
  
  // Look for a country where the prefix matches AND the remaining length is correct
  const matchedCountry = sortedCountries.find(c => {
    const hasPrefix = phoneWithPlus.startsWith(c.code);
    const remainingLength = digits.length - (c.code.length - 1);
    // Only match if stripping the code leaves us with the expected mobile length
    return hasPrefix && remainingLength === c.length;
  });

  let finalMobile = '';

  if (matchedCountry) {
    // CASE: Confirmed International Number (e.g., 919876543210)
    setSelectedCountry(matchedCountry);
    finalMobile = digits.substring(matchedCountry.code.length - 1);
  } else {
    // CASE: Local Number or No Match (e.g., 9876543210)
    const defaultCountry = CountryData.find(c => c.code === '+91') || CountryData[0];
    setSelectedCountry(defaultCountry);
    finalMobile = digits;
  }

  // 4. Update States
  setMobile(finalMobile);
  
  
};

  // Search contacts
  const handleSearch1 = text => {
    const filtered = contacts.filter(c =>
      c.name.toLowerCase().includes(text.toLowerCase())
    );
    setFilteredContacts(filtered);
  };


    useEffect(() => {
      if(teamOnly && teamOnly.length){
        console.log('team........'+lead_id)
        setAssign(teamOnly);
      }else{
        setAssign();
      }
      }, [teamOnly]);
    
    useEffect(() => {
     // console.log('team---');
      //console.log(teamOnly);
      async function fetchData() {
        await AsyncStorage.getItem('user').then((islogin) => {
          let parsed = JSON.parse(islogin); 
          console.log('fff'+parsed.select_team);
          setItems(parsed.property_type);
          setGoogleKey(parsed.google_search_key);
          //console.log('userType'+parsed.user_type);
          setUserType(parsed.user_type);
        }).catch((error) => {
          console.log(error)
      })

          ///////////////

          try{
      
            const params = JSON.stringify({
              "jwt": jwt,
              'lead_id':lead_id,
              });
              //console.log(params);
              axios.post(`${BASE_URL}/addleadform`, params,customConfig).then(response => {
               console.log(response.data);
                if(response.data.status===200){

                  setMulti(response.data.multi_select)

                  console.log(moment(date).format('DD-MM-YYYY'));
                  setSource(response.data.source);
                  setSourceValue(response.data.source[0].value)
                  setPriority(response.data.priority)
                  setPropDetail(response.data.prop_detail)
                  setBuilding(response.data.building_status)

                
                  setHideArray(response.data.hide_arr);
                    if(response.data.customdata){
                    //console.log(response.data.customdata.textfield);
                   setCustomTextData(response.data.customdata.textfield?? [])
                    setCustomSelectData(response.data.customdata.selectfield?? [])

                    }

                   if(response.data.customdata_listing){
                   
                    setCustomTextDataListing(response.data.customdata_listing.textfield?? [])
                    setCustomSelectDataListing(response.data.customdata_listing.selectfield?? [])

                    }

                    if(lead_id){
                      
                      console.log(response.data.details.followup_date);
                      setPlaceHolderText(response.data.details.followup_date)
                      setTime(response.data.details.followup_time)
                      //setDate(moment(response.data.details.followup_date).format('DD-MM-YYYY'))
    
                      setName(response.data.details.owner_name);
                      setMobile(response.data.details.mobile);
                      setLocation(response.data.details.location);
                      setCurrentValue(response.data.details.label);
                      setComment(response.data.details.comment);
                      setArea(response.data.details.area);
                      setSourceValue(response.data.details.source);
                      setAssignValue(response.data.details.assign_to);
                      setSelectedRadio(response.data.details.owner_type);
                      setSelected(response.data.details.prop_type);
                      setCurrentValue1(response.data.details.purpose);
                      setBudget(response.data.details.budget);
                      setPriorityValue(response.data.details.priority)
                      console.log(response.data.details);
                      selectContactEdit(response.data.details.mobile)

                      }
              }
            }).catch(error => {
                if(error.response && error.response.status === 400) {
                    console.log('Bad Request: ', error.message);
                    AuthStore.createToast(error.message);
                    setLoad(false);
                     }
                })
          } catch (err) {
            console.log(err);
            setLoad(false);
          }
          //////////////
    }
    
    fetchData()
      }, []);
    
      
    const validateForm = () => { 
      let errors = {}; 
      
      // Validate name field 
      customTextData.map((post,index) => {
        console.log(index);
        if(post.require==='1' && post.value===''){
            console.log(post.name);
            errors.customText = 'required.'; 
        }else{
            console.log('hh'+post.name);
        }
      })

      customSelectData.map((post,index) => {
        console.log(index);
        if(post.require==='1' && post.value===''){
            console.log(post.name);
            errors.customSelect = 'required.'; 
        }
      })
     
      customSelectDataListing.map((post,index) => {
        console.log(index);
        if(post.require==='1' && post.value===''){
            console.log(post.name);
            errors.customSelectListing = 'required.'; 
        }
      }) 
      if (!currentValue1) { 
        errors.currentValue1 = 'required.'; 
    } 
    
      if (!name) { 
          errors.name = 'required.'; 
      } 
      if(selected==='2'){
          if (!area) { 
              errors.area = 'required.'; 
          } 
        }

      
      if(!isValid){
         errors.mobile = 'required.'; 

      }

      /*
      if (!mobile) { 
        errors.mobile = 'required.'; 
    }

     if (/^(\+91[\-\s]?|91|0)?[6-9]\d{9}$/.test(mobile)) {
        setValidmobile(1)
      }else{
         setValidmobile(0)
       errors.mobile = 'required.'; 
      } 
    */


      /*
        if(!location) { 
              errors.location = 'required.'; 
          }
         */
        if(selected==='1'){
           if (!currentValue) { 
            errors.currentValue = 'required.'; 
              } 
            }

      if(selectedRadio==='2'){
         if (!propVal) { 
            errors.propVal = 'required.'; 
              } 
            if (!buildVal) { 
            errors.buildVal = 'required.'; 
              } 
        
      }
     
      if (!budget) { 
          errors.budget = 'required.'; 
        } if (!date) { 
          errors.date = 'required.'; 
        } if (!comment) { 
          //errors.comment = 'required.'; 
        } 
        console.log(errors);
        console.log('length'+Object.keys(errors).length);
        setIsFormValid(Object.keys(errors).length === 0); 
  }; 



  const onChangeText = async (value,index) => {
    const newStructure = [...customTextData];
    newStructure[index]['value'] = value
    setCustomTextData(newStructure);
    //console.log(customTextData);
};  

const onChangeSelect = async (value,index) => {
    const newStructure = [...customSelectData];
    newStructure[index]['value'] = value
    setCustomSelectData(newStructure);


   


}

const onChangeSelectListing = async (value,index) => {
    const newStructure = [...customSelectDataListing];
    newStructure[index]['value'] = value
    setCustomSelectDataListing(newStructure);


   


}


  const onChangeTextListing = async (value,index) => {
    const newStructure = [...customTextDataListing];
    newStructure[index]['value'] = value
    setCustomTextDataListing(newStructure);
    //console.log(customTextData);
}; 



  const onSubmit = async () => {
    
    if (!isFormValid) { 
      setError(true);
    }else{
      console.log('valid');
      try{
       setLoad(true);
      const country_code = `${selectedCountry.code}`;

        let items = []
        if(selectedRadio==='1'){
        customSelectData.map((post,index) => {
                items.push({name: post.name, value:post.value}) 
        })
        customTextData.map((post,index) => {
            items.push({name: post.name, value:post.value}) 
    })
  }else{
    customSelectDataListing.map((post,index) => {
                items.push({name: post.name, value:post.value}) 
        })
    customTextDataListing.map((post,index) => {
            items.push({name: post.name, value:post.value}) 
    })
  }
    var dat='';
        
         if(placeHolderText!=='Followup Date'){
              dat=placeHolderText
            }else{
              dat=moment(date).format('DD-MM-YYYY')
            }
        
      
   

        const params = JSON.stringify({
          "lead_id":lead_id,
          "jwt": jwt,
          "owner_name":name,
          "mobile":mobile,
          "country_code":country_code,
          "location":location,
          "purpose":currentValue1,
          "label":currentValue,
           "area":area,
          "budget":budget,
          "comment":comment,
          "owner_type":selectedRadio,
          "prop_type":selected,
          "prop_detail":propVal,
          "building_status":buildVal,
          "custom_data":items,
          "source":sourceValue,
          'priority':priorityValue,
          "assign_to":assignValue,

          "followup_date":dat+' '+time,
          });
          console.log(params);

          axios.post(`${BASE_URL}/addlead`, params,customConfig).then(response => {
            console.log(response);
            if(response.data.status===200){
              //console.log(response.data);
              AuthStore.createToast(response.data.message);
              setLoad(false);
             onBack()

          }else{
            AuthStore.createToast(response.data.message);
            setLoad(false);
          }
        }).catch(error => {
            if(error.response && error.response.status === 400) {
                console.log('Bad Request: ', error.message);
                AuthStore.createToast(error.message);
                setLoad(false);
                 }
            })
      } catch (err) {
        console.log(err);
        setLoad(false);
      }

    }
  };

    

 
    const handleChange = (event) => {    
      const {eventCount, target, text} = event.nativeEvent;
       setMobile(text)
     
    };
    
    const [predictions, setPredictions] = useState([]);
  
    const handleSearch = async text => {
      setLocation(text);
      try {
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/place/autocomplete/json?key=${googleKey}&input=${text}`,
        );
        const data = await response.json();
        if (data.predictions) {
          console.log(data.predictions);
          const dataValue=data.predictions;
          let key = dataValue.length;
          dataValue.unshift({
            key,
            description: text,
          });
          setPredictions(dataValue);

          //////////////


          

          //////////////
        }
      } catch (error) {
        console.error('Error fetching predictions', error);
      }
    };
  
    const handlePredictionPress = item => {
      setLocation(item.description);
      setPredictions([]);
    };
    
    
    
    useEffect(() => { 

      // Trigger form validation when name,  
      // email, or password changes 
      validateForm();
      let items
      if(selectedRadio==='1'){
        if(userType===1){
        setPlaceHolder('Buy/Rent/PG');
        items = [
          { value: "Buy", label: "Buy" },
          { value: "Rent", label: "Rent" },
          { value: "PG", label: "PG" },
        ];
        }else{
          setPlaceHolder('Buy/Rent');
          items = [
            { value: "Buy", label: "Buy" },
            { value: "Rent", label: "Rent" },
          ];
        }

       
      }else{
        if(userType===1){
        setPlaceHolder('Sell/Rent/PG');
        items = [
          { value: "Sell", label: "Sell" },
          { value: "Rent", label: "Rent" },
          { value: "PG", label: "PG" },
        ];
        }else{
          setPlaceHolder('Sell/Rent');
          items = [
            { value: "Sell", label: "Sell" },
            { value: "Rent", label: "Rent" },
          ];
        }
        
      }

      setItems1(items);
      

    
  }, [name, mobile,location,ptype,budget,currentValue1,date,comment,selectedRadio,selected,userType,sourceValue,assignValue,customTextData,customSelectData,customTextDataListing,customSelectDataListing,currentValue,priorityValue,time,area,buildVal,propVal]); 


  const CustomRadioButton = ({ label, selected, onSelect }) => ( 
    <TouchableOpacity 
        style={[styles.radioButton, 
        { backgroundColor: selected ? '#c31a2f' : '#FFF', }]} 
        onPress={onSelect} 
    > 
        <Text style={[styles.radioButtonText, 
        { color: selected ? '#FFF' : '#000' }]}> 
            {label} 
        </Text> 
    </TouchableOpacity> 
); 

const chooseValue = (val) => {
  setSelected(val)
  setCurrentValue('')
};

const hideCheck= (val) => { 
  if(hideArray.length>0){
    return hideArray.some(item => val === item.label);
}else{
    return false
  }
}

const getSuperShort = (value) => {
  if (!value) return "";
  const num = parseInt(value.toString().replace(/,/g, ""));
  if (isNaN(num) || num === 0) return "";

  if (num >= 10000000) {
    // 1 Crore and above
    return (num / 10000000).toFixed(2).replace(/\.00$/, '') + " Cr";
  } else if (num >= 100000) {
    // 1 Lakh and above
    return (num / 100000).toFixed(2).replace(/\.00$/, '') + " L";
  } else if (num >= 1000) {
    // 1 Thousand and above
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + " K";
  }
  return num.toString();
}


     const onBack = async () => {
     if (navigation.canGoBack()) {
          navigation.goBack();
      } else {
        // If opened from a deep link, go to the main screen instead of getting stuck
          console.log("Available routes:", navigation.getState().routeNames);
          navigation.replace('DrawerRoot');
      }
  };


  return (

    <SafeAreaView style={{ flex: 1 }}>

<KeyboardAwareScrollView
  style={{ flex: 1 }}
  contentContainerStyle={{ flexGrow: 1, paddingBottom: 60 }}
  enableOnAndroid={true}
  extraScrollHeight={Platform.OS === 'ios' ? 20 : 250}
 // keyboardShouldPersistTaps="handled"
> 

<View style={styles.container}>
 
   <View style={styles.mainBox}>
        {/* <View style={{backgroundColor:'#fff'}}>
          <Text style={styles.titleForm}>Add New Lead/Listing</Text>
        </View> */}

{!hideCheck('owner_type') &&

        <View style={{flexDirection: 'row',justifyContent:'space-between',marginTop:-20,}}>  

        <CustomRadioButton 
                label="BUYER"
                selected={selectedRadio === '1'} 
                onSelect={() => {
                  setSelectedRadio('1')
                  setCurrentValue1('');
                }} 
            /> 
            <CustomRadioButton 
                label="SELLER"
                selected={selectedRadio === '2'} 
                onSelect={() => {
                  setSelectedRadio('2')
                  setCurrentValue1('');
                }} 
            /> 
           
        </View> 
  }

{!hideCheck('prop_type') &&
<>
        {(userType===1) &&
        <View style={[styles.switch]}>
        <Pressable
          onPress={() => chooseValue('1')}
          style={
            selected === '1' ? styles.switchBtnSelected : styles.switchBtn
          }>
          <Text
            style={
              selected === '1'
                ? styles.switchTextSelected
                : styles.switchText
            }>
            Residencial
          </Text>
        </Pressable>
        <Pressable
          onPress={() => chooseValue('2')}
          style={
            selected === '2' ? styles.switchBtnSelected : styles.switchBtn
          }>
          <Text
            style={
              selected === '2'
                ? styles.switchTextSelected
                : styles.switchText
            }>
            Commercial
          </Text>
        </Pressable>
       
      </View>}</>}
      {!hideCheck('purpose') &&

      <DropDownPicker style={[styles.dropdown,(error && currentValue1==='')? (styles.validStyle):(''),{backgroundColor: 'transparent'}]}
        items={items1}
        open={isOpen1}
        setOpen = {()=>setIsOpen1(!isOpen1)}
        value={currentValue1}
        setValue={val=> setCurrentValue1(val)}
        autoScroll
        placeholder={placeHolder}
        placeholderStyle={{color:'#222'}}
        selectedItemContainerStyle={{
          backgroundColor:'#ddd',
        }}
      
        labelStyle={{
          color:'#222'
        }}

        showTickIcon={true}
        showArrowIcon={true}
        disableBorderRadius={true}
        onChangeValue={e=>setShowDate(e)}
        activeColor="#ccc"
         //theme='LIGHT'  
      />

      }
    
    <TextInput
            style={[styles.inputForm, (error && name==='')? (styles.validStyle):('') ,{ marginTop: 6 }]}
            placeholder="Name" onChangeText={newText => setName(newText)}
            defaultValue={name}
            placeholderTextColor='#000'
         / >
      {!hideCheck('mobile') && <>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
   
           <View style={[{flex: 1.2, marginRight: 8 }]}>
   {/*
       <TextInput
               style={[styles.inputForm, (error && validmobile===0)? (styles.validStyle):('')]}
               placeholder="Mobile"  onChange={this.handleChange}
                keyboardType='numeric'
                maxLength={13}
                defaultValue={mobile}
                ref={backgroundInputRef}
               placeholderTextColor='#000'
             ></TextInput>
 */}
 
 <View style={[styles.inputGroup,(error && !isValid)? (styles.validStyle):('')]} >
         
         {/* LEFT SIDE: FLAG DROPDOWN */}
         <TouchableOpacity 
           style={styles.countryPicker} 
           onPress={() => setModalVisible(true)}
         >
           <Text style={styles.flagIcon}>{selectedCountry.flag}</Text>
           <Text style={styles.countryCode}>{selectedCountry.code}</Text>
           <Text style={styles.arrow}>▼</Text>
         </TouchableOpacity>
 
         {/* RIGHT SIDE: TEXT INPUT */}
         <TextInput  ref={backgroundInputRef} 
           style={styles.textInput}
           placeholder={`${selectedCountry.length} digits mobile`}
           keyboardType="phone-pad"
           value={mobile}
           maxLength={selectedCountry.length}
           onChangeText={(val) => setMobile(val.replace(/[^0-9]/g, ''))}
            placeholderTextColor='#000'
         />
 
         {/* VALIDATION INDICATOR */}
         <View style={styles.validationIcon}>
           {mobile.length > 0 && (
             <Text style={{color: isValid ? '#34C759' : '#8E8E93', fontSize: 12, fontWeight: '800'}}>
               {isValid ? '✓' : `${mobile.length}/${selectedCountry.length}`}
             </Text>
           )}
         </View>
       </View>
 
       {/* SEARCH MODAL */}
       <Modal visible={modalVisible} animationType="slide" transparent={false}>
         <SafeAreaView style={styles.modalContainer}>
           <View style={styles.modalHeader}>
             <TextInput 
               style={styles.searchBar}
               placeholder="Search country or code..."
               value={search}
               onChangeText={setSearch}
               autoFocus
                placeholderTextColor='#000'
             />
             <TouchableOpacity onPress={() => setModalVisible(false)}>
               <Text style={styles.closeText}>Cancel</Text>
             </TouchableOpacity>
           </View>
 
           <FlatList
             data={filteredCountries}
             keyExtractor={(item) => item.name + item.code}
             renderItem={({ item }) => (
               <TouchableOpacity 
                 style={styles.countryItem}
                 onPress={() => {
                   setSelectedCountry(item);
                   setMobile(''); // Reset mobile if country changes
                   setModalVisible(false);
                   setSearch('');
                 }}
               >
                 <Text style={styles.itemFlag}>{item.flag}</Text>
                 <Text style={styles.itemName}>{item.name}</Text>
                 <Text style={styles.itemCode}>{item.code}</Text>
               </TouchableOpacity>
             )}
           />
         </SafeAreaView>
       </Modal>
 
 
             </View>
            
         <TouchableOpacity style={styles.selectBtn} onPress={loadContacts}>
          <Icon name="contacts" size={24} color="#fff" />
        </TouchableOpacity>
   </View>
   
         {/* Modalize List */}
         <Modalize
           ref={modalRef}
           modalHeight={600}
           adjustToContentHeight={false}
           handlePosition="inside"
           onClosed={() => {
             // Focus the background input after modal fully closes
             backgroundInputRef.current?.focus();
           }}
                 handleStyle={{
             backgroundColor: '#007bff', // 💙 Snap/Handle color
             width: 60,
             height: 5,
             borderRadius: 3,
           }}
   
     //handlePosition="outside"         // or 'outside'
           flatListProps={{
             data: filteredContacts,
             keyExtractor: item => item.id,
             showsVerticalScrollIndicator: true,
             persistentScrollbar: true,
             style: { backgroundColor: '#fff' },
             contentContainerStyle: { paddingBottom: 30 },
             ListHeaderComponent: (
               <View style={styles.searchContainer}>
                 <TextInput
                   placeholder="Search contacts..."
                   onChangeText={handleSearch1}
                   style={styles.searchInput}
                   placeholderTextColor="#000"
                 />
               </View>
             ),
             renderItem: ({ item }) => (
               <TouchableOpacity
                 onPress={() => selectContact(item)}
                 style={styles.contactCard}
               >
                 <View style={styles.contactLeft}>
                   <Image
                     source={{
                       uri: 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
                     }}
                     style={styles.contactAvatar}
                   />
                   <View>
                     <Text style={styles.contactName}>{item.name}</Text>
                     <Text style={styles.contactPhone}>{item.phone}</Text>
                   </View>
                 </View>
               </TouchableOpacity>
             ),
           }}
         />  
               
</>
        
            
      }

{/*
    <View>
      <TextInput
      style={[styles.inputForm, (error && location==='')? (styles.validStyle):('') ,{ marginTop: 0 }]}
        placeholder="Address"
        value={location}
        onChangeText={text => handleSearch(text)}
        placeholderTextColor='#000'
      />
      <ScrollView showsHorizontalScrollIndicator={false} horizontal>

      

        <FlatList
          data={predictions}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({item, index}) => (
            <TouchableOpacity
              style={styles.itemBox}
              onPress={() => handlePredictionPress(item)}>
                <Text style={[styles.item]}>{item.description}</Text>

            </TouchableOpacity>
          )}
        />
      </ScrollView>
    </View>
*/}
 <View>
     <TextInput
            style={[styles.inputForm, (error && location==='')? (''):('')]}
            placeholder="Address"  onChangeText={text => setLocation(text)}
            placeholderTextColor='#000'
            defaultValue={location}
            

          ></TextInput>
</View>

{(selectedRadio==='1') && <>

    {(assign && assign.length) && 
    
      <View style={{ position: 'relative', zIndex: 1000 }}>
      {multi==='0' ? <>
        <Dropdown
                style={[styles.dropdown,{ marginBottom: 6 }]}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                inputSearchStyle={styles.inputSearchStyle}
                itemTextStyle={styles.itemTextStyle}
                itemContainerStyle={styles.itemContainerStyle}
                containerStyle={styles.containerStyle}
                data={assign}
                //search
                maxHeight={200}
                labelField="label"
                valueField="value"
                placeholder='Assign To'
                searchPlaceholder="Search..."
                value={assignValue}
                setValue={val=> setAssignValue(val)}
                onFocus={() => setIsFocus(true)}
                onBlur={() => setIsFocus(false)}
                onChange={item => {
                  setAssignValue(item.value)
                }}
               activeColor="#ccc"  
              /></>:
           <>   
       <MultiSelect
          style={[styles.dropdown, { marginBottom: 6 }]}
          placeholderStyle={styles.placeholderStyle}
          inputSearchStyle={styles.inputSearchStyle}
          itemTextStyle={styles.itemTextStyle}
          itemContainerStyle={styles.itemContainerStyle}
          data={assign}
          maxHeight={200}
          labelField="label"
          valueField="value"
          placeholder="Assign To"
          searchPlaceholder="Search..."
          value={assignValue}
          onFocus={() => Keyboard.dismiss()} // dismiss keyboard before opening dropdown
          onChange={item => setAssignValue(item)}
          activeColor="#ccc"
          itemSelectedStyle={{
            backgroundColor: '#C8E6C9',
            borderRadius: 6,
            paddingVertical: 6,
          }}
          selectedStyle={{
            backgroundColor: '#c31a2f',
            borderRadius: 8,
            paddingHorizontal: 8,
            paddingVertical: 4,
          }}
          selectedTextStyle={{
            color: '#fff',
            fontWeight: 'bold',
          }}
          containerStyle={{
            zIndex: 9999,
            elevation: 20,
          }}
          dropdownPosition="bottom" // 👈 keeps dropdown under input
        /></>}

</View>
  }
    {!hideCheck('priority') &&
  <>
    {(priority && priority.length) && 
     <View>
        <Dropdown
              style={[styles.dropdown,{ marginBottom: 6 }]}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              inputSearchStyle={styles.inputSearchStyle}
              itemTextStyle={styles.itemTextStyle}
              itemContainerStyle={styles.itemContainerStyle}
              containerStyle={styles.containerStyle}
              data={priority}
              //search
              maxHeight={200}
              labelField="label"
              valueField="value"
              placeholder='Priority'
              searchPlaceholder="Search..."
              value={priorityValue}
              setValue={val=> setPriorityValue(val)}
              onFocus={() => setIsFocus(true)}
              onBlur={() => setIsFocus(false)}
              onChange={item => {
                setPriorityValue(item.value)
              }}
               activeColor="#ccc"  
               dropdownPosition="auto" 
            />
   </View>

  }
  </>
}
  {!hideCheck('source') &&
  <>
    {(source && source.length) && 
     <View>
        <Dropdown
              style={[styles.dropdown,(error && sourceValue==='')? (styles.validStyle):(''),{backgroundColor: 'transparent'},,{ marginBottom: 6 }]}
              placeholderStyle={styles.placeholderStyle}
              selectedTextStyle={styles.selectedTextStyle}
              inputSearchStyle={styles.inputSearchStyle}
              itemTextStyle={styles.itemTextStyle}
              itemContainerStyle={styles.itemContainerStyle}
              containerStyle={styles.containerStyle}
              data={source}
              //search
              maxHeight={200}
              labelField="label"
              valueField="value"
              placeholder='Source'
              searchPlaceholder="Search..."
              value={sourceValue}
              setValue={val=> setSourceValue(val)}
              onFocus={() => setIsFocus(true)}
              onBlur={() => setIsFocus(false)}
              onChange={item => {
                setSourceValue(item.value)
              }}
               activeColor="#ccc"
              
            />
   </View>

  }
  </>
}

</>}
    {(selected==='1') && 
      <Dropdown
      style={[styles.dropdown,(error && currentValue==='')? (styles.validStyle):(''),{backgroundColor: 'transparent'},,{ marginBottom: 6 }]}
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
      placeholder={userType===1?'Area':'Brand'}
      searchPlaceholder="Search..."
      value={currentValue}
      setValue={val=> setCurrentValue(val)}
      onFocus={() => setIsFocus(true)}
      onBlur={() => setIsFocus(false)}
      onChange={item => {
        setCurrentValue(item.value)
      }}
       activeColor="#ccc"
      
    />

     
    }
   {(selectedRadio==='2') && <>
      <Dropdown
      style={[styles.dropdown,(error && propVal==='')? (styles.validStyle):(''),{backgroundColor: 'transparent'},,{ marginBottom: 6 }]}
      placeholderStyle={styles.placeholderStyle}
      selectedTextStyle={styles.selectedTextStyle}
      inputSearchStyle={styles.inputSearchStyle}
      itemTextStyle={styles.itemTextStyle}
      itemContainerStyle={styles.itemContainerStyle}
      containerStyle={styles.containerStyle}
      data={proDetail}
      //search
      maxHeight={200}
      labelField="label"
      valueField="value"
      placeholder="Property Detail"
      searchPlaceholder="Search..."
      value={propVal}
      setValue={val=> setPropVal(val)}
      onFocus={() => setIsFocus(true)}
      onBlur={() => setIsFocus(false)}
      onChange={item => {
        setPropVal(item.value)
      }}
       activeColor="#ccc"
      
    />

    
    <Dropdown
      style={[styles.dropdown,(error && buildVal==='')? (styles.validStyle):(''),{backgroundColor: 'transparent'},,{ marginBottom: 6 }]}
      placeholderStyle={styles.placeholderStyle}
      selectedTextStyle={styles.selectedTextStyle}
      inputSearchStyle={styles.inputSearchStyle}
      itemTextStyle={styles.itemTextStyle}
      itemContainerStyle={styles.itemContainerStyle}
      containerStyle={styles.containerStyle}
      data={building}
      //search
      maxHeight={200}
      labelField="label"
      valueField="value"
      placeholder="Building Status"
      searchPlaceholder="Search..."
      value={buildVal}
      setValue={val=> setBuildVal(val)}
      onFocus={() => setIsFocus(true)}
      onBlur={() => setIsFocus(false)}
      onChange={item => {
        setBuildVal(item.value)
      }}
       activeColor="#ccc"
      
    /></>
    }


    {(selected==='2') && 

    <View>
      <TextInput
        style={[styles.inputForm, (error && area==='')? (styles.validStyle):('')]}
        placeholder="Sqft..."  onChangeText={text => setArea(text)}
        placeholderTextColor='#000'
        keyboardType="numeric"
        defaultValue={area}
      ></TextInput>

       {area !== '' && (
            <View style={styles.absoluteLabelBox}>
              <Text style={styles.shortLabel}>
                {area} Sqft
              </Text>
            </View>
          )}

    </View>}
      <View>
          <TextInput
            style={[
              styles.inputForm,
              (error && budget === '') ? styles.validStyle : {}
            ]}
            placeholder={(selectedRadio === '2') ? 'Demand Amount' : 'Budget Amount'}
            onChangeText={newText => setBudget(newText)}
            value={budget}
            keyboardType="numeric"
            placeholderTextColor='#000'
          />
          
          {/* The Absolute Box inside the TextInput */}
          {budget !== '' && (
            <View style={styles.absoluteLabelBox}>
              <Text style={styles.shortLabel}>
                {getSuperShort(budget)}
              </Text>
            </View>
          )}
        </View>
          
          {(selectedRadio!=='2')?<>
       <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
  
  {/* Date Picker */}
  <View style={[{flex: 1.5, marginRight: 8 }]}>
    <TouchableOpacity
      style={[
        styles.pickerStyle,
        error && !date ? styles.validStyle : null
      ]}
      onPress={() => setOpen(true)}
    >
      <Text style={{ color: '#000' }}>
        {placeHolderText || moment(date).format('DD-MM-YYYY')}
      </Text>
    </TouchableOpacity>

    <DatePicker
      modal
      mode="datetime"
      open={open}
      date={date || new Date()}
      androidVariant="native"
      minimumDate={new Date()} // Open past
      maximumDate={moment().add(1, 'years').toDate()} // Open future
      onConfirm={(selectedDate) => {
        const formattedDate = moment(selectedDate).format('DD-MM-YYYY');
        setOpen(false);
        setDate(selectedDate);
        setPlaceHolderText(formattedDate);
        const formattedTime = moment(selectedDate).format("hh:mmA");
        setTime(formattedTime);

      }}
      onCancel={() => setOpen(false)}
    />
  </View>

  {/* Time Picker */}
  <View style={[{flex: 1 }]}>
    <TouchableOpacity
      style={styles.pickerStyle}
      onPress={() => setOpen1(true)}
    >
      <Text style={{ color: '#000' }}>{time || 'Time'}</Text>
    </TouchableOpacity>

    <DatePicker
      modal
      mode="time"
      open={open1}
      date={new Date()}
      onConfirm={(selectedTime) => {
        const formattedTime = moment(selectedTime).format('hh:mmA');
        setOpen1(false);
        setTime(formattedTime);
      }}
      onCancel={() => {
        setOpen1(false);
        setTime('');
      }}
    />
  </View>

</View>
      </>:<></>}

{(selectedRadio==='1') ? (<>


        {customSelectData.map((post,index) => {
            let items = []
            post.options.map((val,key) => {
                items.push({value: val.value, label:val.label}) 
                //console.log(val);
               
            })
           
        return  <View key={index}><Dropdown
      style={[styles.dropdown,(post.require==='1' && error && post.value==='')? (styles.validStyle):(''),{backgroundColor: 'transparent'},,{ marginBottom: 6 }]}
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
      placeholder={post.placeholder}
      searchPlaceholder="Search..."
      value={post.value}
      onFocus={() => setIsFocus(true)}
      onBlur={() => setIsFocus(false)}
      onChange={item => {
        onChangeSelect(item.value,index)
        console.log('indexc '+index);
      }}
       activeColor="#ccc"
    /></View>;
      }
    )}

    {customTextData.map((post,index) => {
        return  <View key={index}><TextInput
        style={[styles.inputForm, (post.require==='1' && error && post.value==='')? (styles.validStyle):('')]}
                placeholder={post.placeholder} 
                value={post.value}
                onChangeText={(text) => onChangeText(text, index)}
                placeholderTextColor='#000'
            ></TextInput></View>;
      })}
      
  </>):(<>


        {customSelectDataListing.map((post,index) => {
            let items = []
            post.options.map((val,key) => {
                items.push({value: val.value, label:val.label}) 
                //console.log(val);
               
            })
           
        return  <View key={index}><Dropdown
      style={[styles.dropdown,(post.require==='1' && error && post.value==='')? (styles.validStyle):(''),{backgroundColor: 'transparent'},,{ marginBottom: 6 }]}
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
      placeholder={post.placeholder}
      searchPlaceholder="Search..."
      value={post.value}
      onFocus={() => setIsFocus(true)}
      onBlur={() => setIsFocus(false)}
      onChange={item => {
        onChangeSelectListing(item.value,index)
        console.log('indexc '+index);
      }}
     activeColor="#ccc"  
    /></View>
      })}
{customTextDataListing.map((post,index) => {
        return  <View key={index}><TextInput
        style={[styles.inputForm, (post.require==='1' && error && post.value==='')? (styles.validStyle):('')]}
                placeholder={post.placeholder} 
                value={post.value}
                onChangeText={(text) => onChangeTextListing(text, index)}
                placeholderTextColor='#000'
            ></TextInput></View>;
      })}
  </>)
  }
    <View>
            <TextInput
              style={[styles.textArea]}
              placeholder="Detail..."
              editable
              multiline
              defaultValue={comment}
              numberOfLines={2}
              maxLength={255}
              onChangeText={newText => setComment(newText)}
              placeholderTextColor='#000'
            />
          </View>
          <View style={styles.formBtnBox}>

          {(load)?<>
          <ActivityIndicator animating={true} size="small" 
        color="red" />
         </>:<>
            <TouchableOpacity style={styles.customBtnBG} onPress={() => onSubmit()}>
              <Text style={styles.customBtnText}>Submit</Text>
            </TouchableOpacity>
            </>}
            
           <TouchableOpacity style={styles.customBtnBG} onPress={() => onBack()}>
              <Text style={[styles.customBtnText, styles.customBtnTextBack]}>
                Back
              </Text>
            </TouchableOpacity>
          </View>
      </View>

   </View>
 </KeyboardAwareScrollView>
   
    </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    switch: {
      flexDirection: 'row',
      marginTop:10,
      marginBottom:14
    },
  
    switchBtn: {
      flex: 1,
      alignItems: 'center',
      //paddingVertical: 15,
      borderBottomColor: '#ccc',
      borderBottomWidth: 2,
      paddingBottom:10,
      marginTop:-2,
    },
  
    switchBtnSelected: {
      flex: 1,
      alignItems: 'center',
      //paddingVertical: 15,
      borderBottomColor: '#000',
      borderBottomWidth: 2,
      paddingBottom:10,
      marginTop:-2,
    },
  
    switchText: {
      fontFamily: 'Poppins-Regular',
      color:'#808080',

    },
  
    switchTextSelected: {
      fontFamily: 'Poppins-SemiBold',
      color: '#000',
      fontWeight:'bold',
    },
  
    radioButton: { 
    paddingVertical: 12, 
    paddingHorizontal: 16, 
    borderRadius: 8, 
    marginVertical: 8, 
    borderWidth: 1, 
    borderColor: '#ccc', 
    // flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    width: '49%', 
}, 
radioButtonText: { 
    fontSize: 16, 
    fontFamily:'Poppins-Regular',
}, 
  pickerStyle: {
    alignSelf: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 50,
    padding: 5,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    color: '#ccc',
  },
  validStyle:{
    borderColor: '#b22332',
    borderRadius: 8,
    borderWidth: 1,
  },
  pickerText: {
    width:'00%',
  },

  mainBox: {
    flex: 1,
    // alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  reviewForm: {
    gap: 20,
    marginInline: 30,
  },
  dateBox: {
    height: 20,
    borderWidth: 1,
    padding: 10,
    borderColor: "#ccc",
    borderWidth: 0.5,
    borderRadius: 8,
  },
  budgetBox:{
    flexDirection:'row',
    justifyContent: "space-between",
    marginBottom: -8,

  },
  dropdown:{
      borderColor: '#ccc',
      borderWidth: 1,
      borderRadius: 8,
      zIndex: 3, // works on ios
  },

  cmntBox: {
    marginTop: 20,
  },
  textArea: {
    borderWidth: 1,
    padding: 10,
    borderColor: "#ccc",
    borderRadius: 8,
    fontSize: 16,
    color: '#000',
  },
  formBtnBox: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  customBtnText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
    textAlign: "center",
    backgroundColor: "#c31a2f",
    width: 100,
    borderRadius: 20,
    height: 36,
    paddingTop:6,
    fontFamily:'Poppins-Regular',
    
  },
  customBtnBG: {
    marginTop: 20,
  },
  customBtnTextBack: {
    backgroundColor: "#141603",
  },
  cmtContent: {
    backgroundColor: "#c31a2f",
    marginTop: 10,
    borderRadius: 10,
    color: "#fff",
    padding: 10,
  },
  cmtContTitle: {
    marginTop: 25,
    marginBottom: 0,
    color: "#000",
    fontSize: 20,
    fontFamily:'Poppins-Regular',
  },
  cmtText: {
    fontSize: 14,
    color: "#fff",
    fontFamily:'Poppins-Regular',
  },
  cmtDate: {
    width: 100,
    // justifyContent: "center",
    // alignItems: "center",
    elevation: 8,
    backgroundColor: "#fff",
    borderRadius: 5,
    alignSelf:"flex-end",
    color: "#c31a2f",
    fontSize: 13,
    textAlign: "center",
    marginTop: 8,
    fontFamily:'Poppins-Regular',
  },
  titleForm: {
    fontWeight: '600',
    fontSize: 16,
    marginTop: 5,
    textAlign: "center",
    color: "#b22332",
    fontFamily:'Poppins-Regular',
  },
  inputForm: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 6,
    width: "100%",
    borderRadius: 10,
    color:'#000',
    
  },
  item: {
    // backgroundColor: "#ddd",
    borderBottom:1,
    borderBottomWidth:1,
    borderColor:'#777',

    color: '#222',
    padding: 2,
    paddingLeft:5,
    margin: 4,
    fontWeight:'500',
  },
  itemBox:{
    marginBottom:8,
  },

  dropdown: {
    width:'100%',
    minHeight:48,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
  },
  // icon: {
  //   marginRight: 5,
  // },
  // label: {
  //   color:'#c31a2f',
  //   fontSize: 20,

  // },
   placeholderStyle: {
    color:'#000',
    fontSize:14,
   },

  selectedTextStyle: {
    color:'#000',
    fontSize:14,
    //fontWeight:'500'
    
  },
   selectedItemStyle: {
    backgroundColor: '#c31a2f',
 },
  
  itemTextStyle:{
    color:'#000',
    height:30,
    marginTop:-8,
    fontSize:14,
    //fontWeight:'500'
  },
  itemContainerStyle:{
     backgroundColor:'#fff',
     borderColor: '#ccc',
     borderWidth: 0.5,
     height:40,
   
  },
  containerStyle:{
    backgroundColor:'#fff',
    //borderColor: '#c31a2f',
    borderWidth: 0.5,
  
 },
   dateFiled:{width:'50%'},
 
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#222',
    marginBottom: 20,
    textAlign: 'center',
  },
selectBtn: {
    width:'20%',
    backgroundColor: '#64748B',
    paddingVertical: 13,
    borderRadius: 6,
      height: 50,                 // 👈 fixed height for each row
    alignItems: 'center',
  },
  selectBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  selectedCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginTop: 20,
    padding: 15,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 15,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
    backgroundColor: '#fff',
  },
  searchInput: {
    height: 45,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    backgroundColor: '#f9f9f9',
    color:'#000'
  },
  contactCard: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderBottomWidth: 0.5,
    borderColor: '#eee',
    alignItems: 'center',
  },
  contactLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 15,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#222',
  },
  contactPhone: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  
  inputWrapper: {
    flexDirection: 'row',       // Forces items to stay on the same line
    alignItems: 'center',       // Centers items vertically
   
  },
  absoluteLabelBox: {
    position: 'absolute', // 👈 Floats the box inside
    right: 2,             // Gap from the right edge
    backgroundColor: '#64748B',
    paddingVertical: 16,
    borderRadius: 6,
    minWidth: 55,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  shortLabel: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
    textTransform: 'uppercase',
  },
   // The Input Wrapper
    inputGroup: {
    flexDirection: 'row',
    height: 48, // Already 48
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 6,
    width: "100%",
    borderRadius: 10,
    alignItems: 'center',
    overflow: 'hidden',
  },
  inputGroupValid: {
    borderColor: '#34C759',
    backgroundColor: '#Fafffa'
  },

  // Dropdown side
  countryPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: '100%',
    backgroundColor: '#F8F9FB',
    borderRightWidth: 1,
    borderRightColor: '#E5E5EA'
  },
  flagIcon: { fontSize: 22, marginRight: 6 },
  countryCode: { fontSize: 16, fontWeight: '700', color: '#1C1C1E' },
  arrow: { fontSize: 9, marginLeft: 5, color: '#AEAEB2' },

  // Input side
  textInput: {
    flex: 1,
    height: '100%',
    //paddingHorizontal: 10,
    fontSize: 15,
    //fontWeight: '600',
    color: '#1C1C1E',
   // letterSpacing: 1
  },
  validationIcon: { paddingRight: 15 },

  // Modal Styles
  modalContainer: { flex: 1, backgroundColor: '#FFF' },
  modalHeader: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    padding: 15, 
    borderBottomWidth: 1, 
    borderBottomColor: '#F2F2F7' 
  },
  searchBar: { 
    flex: 1, 
    height: 40, 
    backgroundColor: '#F2F2F7', 
    borderRadius: 10, 
    paddingHorizontal: 15,
    marginRight: 15,
    color:'#000'
  },
  closeText: { color: '#007AFF', fontWeight: '600' },
  countryItem: { 
    flexDirection: 'row', 
    padding: 10,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: '#F9F9F9'
  },
  itemFlag: { fontSize: 24, marginRight: 15 },
  itemName: { flex: 1, fontSize: 16, fontWeight: '500' , color: '#1C1C1E',},
  itemCode: { fontSize: 16, color: '#8E8E93', fontWeight: '600' }
  
});


