import React, {useState, useEffect,useCallback} from 'react';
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
  StatusBar,
  Linking,
  Image,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {AuthStore} from '../store/auth';
import axios from 'axios';
import {BASE_URL} from '../store/url';
import { useIsFocused ,useFocusEffect,DrawerActions } from '@react-navigation/native';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import DropDownPicker from "react-native-dropdown-picker";
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import FontAwesome from 'react-native-vector-icons/FontAwesome';


import { Dropdown } from 'react-native-element-dropdown';


export  const Leaddetail = ({route,navigation}) => {
  const { leadId,pageName } = route.params;
  const isFocused = useIsFocused();
  const [load, setLoad] = useState(false);
  const [date, setDate] = useState(new Date());
  const [time, setTime] = useState('');
  const [open, setOpen] = useState(false);
  const [open1, setOpen1] = useState(false);
  const [placeHolderText, setPlaceHolderText] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false); 
  const [comment, setComment] = useState('');
  const [error, setError] = useState(false);
  const [listData, setListData] = useState([]);
  const [detail, setDetail] = useState([]);

  const [items, setItems] = useState([]);
  const [isOpen1, setIsOpen1] = useState(false);
  const [currentValue1, setCurrentValue1] = useState('');
  const [placeHolder, setPlaceHolder] = useState('Stage');
  const [adminData, setAdminData] = useState([]);
  const [customData, setcustomData] = useState([]);


  const [currentValue, setCurrentValue] = useState('');
  const [items1, setItems1] = useState(teamOnly);
  const [isOpen, setIsOpen] = useState(false);
  const [placeHolder1, setPlaceHolder1] = useState('Select Team');
  const [selectTeam, setSelectTeam] = useState(0);
  const [current, setCurrent] = useState('');
  const [isFocus, setIsFocus] = useState(false);

  const [priority, setPriority] = useState('');
  const [priorityValue, setPriorityValue] = useState('');

const [visible, setVisible] = useState(false);
//const data = Array.from({ length: 30 }, (_, i) => `Item ${i + 1}`);
const [data, setData] = useState([]);
const [isVisible, setIsVisible] = useState(false); // Controls the whole list
const [RELATED_LEADS, SET_RELATED_LEADS] = useState([]); // Controls the whole list
const [customImgData, setCustomImgData] = useState([]);
const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);


// Controls whether the modal container should expand its height bounds
const [expandedModalHeight, setExpandedModalHeight] = useState(false);

// Reset the expansion flag whenever the modal closes or changes views
useEffect(() => {
  if (isDetailModalVisible) {
    // If the image array is present (even if some or all values are empty strings)
    // we instantly expand the modal layout container safely before rendering.
    if (customImgData && customImgData.length > 0) {
      setExpandedModalHeight(false);
    } else {
      setExpandedModalHeight(true); // Keeps it compact if no image rows exist at all
    }
  } else {
    setExpandedModalHeight(false); // Reset when closed
  }
}, [isDetailModalVisible, customImgData]);




   const normalizeNumber = (num) => {
    const digits = num.replace(/[^\d]/g, '');
    // Strip Indian prefixes like +91, 91, 0
    if (digits.length > 10) {
      return digits.slice(-10); // Take last 10 digits
    }
    return digits;
  };

   
  
  const {
    state: {teamOnly,customConfig,jwt},
  } = AuthStore;

  async function sessData() {
    
    await AsyncStorage.getItem('user').then((islogin) => {
      let parsed = JSON.parse(islogin); 
        setAdminData({allow_delete:parsed.allow_delete});
        setSelectTeam(parsed.select_team);
       // setItems1(parsed.team_only);
       //console.log('allow'+parsed.allow_delete);
    }).catch((error) => {
      console.log(error)
  })
}
useFocusEffect(
  useCallback(() => {

  const fetchData = async () => {

    sessData();
   // await loadCallLogs();
    console.log('aloow1  '+adminData.allow_delete);
      try {
        const params = JSON.stringify({
          "jwt": jwt,
          "lead_id":leadId
          });
        const response = await axios.post(`${BASE_URL}/leadcomments`, params, customConfig);
            if(response.data.status===200){
              console.log(response.data.details);
              setListData(response.data.comments);
              setDetail(response.data.details);
              console.log(response.data.custom_data);
              setcustomData(response.data.custom_data);
              setCurrentValue1(response.data.details['stage_id'])
              setCurrentValue(response.data.details['assign_to'])
              setCurrent(response.data.details['assign_to'])
              setItems(response.data.stages);
              setPriority(response.data.priority);
              setPriorityValue(response.data.details['priority']);
              SET_RELATED_LEADS(response.data.listing)
              setCustomImgData(response.data.custom_images)

              setLoad(false);
          }
      } catch (err) {
        setLoad(false);
        console.log(err); 

      }
    }
    
    fetchData();
    
    }, [])
    );


    useEffect(() => {
      validateForm();
    }, [comment,date,currentValue1,placeHolderText]);

    useEffect(() => {
      if(teamOnly && teamOnly.length){
        console.log('team........')
        setItems1(teamOnly);
      }else{
        setItems1();
      }
      }, [teamOnly]);
    const validateForm = () => { 
      let errors = {}; 
      // Validate name field 


      if(!['5', '6', '7'].includes(currentValue1)) {
         if (placeHolderText) { 
          errors.date = 'required.'; 
        } 
      }


       if (!comment) { 
          errors.comment = 'required.'; 
        } 
        if (!currentValue1) { 
          errors.currentValue1 = 'required.'; 
        } 
        console.log('length'+Object.keys(errors).length);
        setIsFormValid(Object.keys(errors).length === 0); 
  }; 
  const onSubmit = async () => {
    if (!isFormValid) { 
      console.log('valid');

      setError(true);
    }else{
      console.log('valid');
      try{
        setLoad(true);
        const params = JSON.stringify({
          "jwt": jwt,
          "lead_id":leadId,
          "comment":comment,
          "lead_stage":currentValue1,
          "followup_date":moment(date).format('DD-MM-YYYY')+' '+time,
          });
           console.log(params);

          // return;
          axios.post(`${BASE_URL}/addcomment`, params,customConfig).then(response => {
            if(response.data.status===200){
              //console.log(response.data);
              AuthStore.createToast(response.data.message);
               setListData(response.data.comments);
               setComment('');
               setPlaceHolderText(true);
              // setCurrentValue1(response.data.details['stage_id'])
               //navigation.navigate(`${pageName}`);
               navigation.goBack();

              setLoad(false);
          }
        })
      } catch (err) {
        console.log(err);
      }

    }
  };

   
  const EmptyListMessage = ({item}) => {
    return (
      // Flat List Item
      <Text
        style={styles.emptyListStyle}>
        No data available at the moment!
      </Text>
    );
  };


  confirmDelete= (lead_id) => {
    try {
     //navigation1.goBack();
     //return;
      const params = JSON.stringify({
        "jwt": jwt,
        "lead_id": lead_id,

        });
      setLoad(true);
        
         axios.post(`${BASE_URL}/deletelead`, params,customConfig).then(response => {
          if(response.data.status===200){
            AuthStore.createToast(response.data.message)
            
            setLoad(false);
              }
      })
              
              
   
    } catch (err) {
      console.log(err);
       setLoad(false);

    }

  }

  confirmDelete1= (comment_id) => {
    try {
      setLoad(true);
      const params = JSON.stringify({
        "jwt": jwt,
        "comment_id": comment_id,

        });
         axios.post(`${BASE_URL}/deletecomment`, params,customConfig).then(response => {
          if(response.data.status===200){
            AuthStore.createToast(response.data.message)
            const newData= [...listData];
            const index = listData.findIndex(item => item.comment_id === comment_id);
            newData.splice(index, 1);
            setListData(newData);
             setLoad(false);

              }
      })
      
    } catch (err) {
      console.log(err);
       setLoad(false);

    }



    
  }

  const deleteItem = (lead_id) => {
    Alert.alert(
      "Lead Delete",
      "Are you sure, you want to delete this?",
      [
         
         {
            text: "Cancel",
            onPress: () => console.log("Cancel Pressed"),
            style: "cancel"
         },
         { text: "OK",
            onPress: () => {
              confirmDelete(lead_id);
              navigation.goBack(); 
            }
         }
      ],
      { cancelable: false }
   );
        

 
 }

 const deleteItem1 = (comment_id) => {
  Alert.alert(
    "Followup Delete",
    "Are you sure, you want to delete this?",
    [
       
       {
          text: "Cancel",
          onPress: () => console.log("Cancel Pressed"),
          style: "cancel"
       },
       { text: "OK",
          onPress: () => confirmDelete1(comment_id)
       }
    ],
    { cancelable: false }
 );
      


}  


assignTeam= (value) => {
  console.log('new'+value+'old'+current);
  if(current!=='' && (value!==current))
  {
  try {
    setLoad(true);
    const params = JSON.stringify({
      "jwt": jwt,
      "lead_id": leadId,
      "assign_to": value,

      });
      
       axios.post(`${BASE_URL}/updateassignee`, params,customConfig).then(response => {
        if(response.data.status===200){
          setCurrent(value)
          AuthStore.createToast(response.data.message)
          setLoad(false);
            }
    })
 
  } catch (err) {
    console.log(err);
    setLoad(false);
  }
}
}


updatePriority= (value) => {
 
  try {
    setLoad(true);
    const params = JSON.stringify({
      "jwt": jwt,
      "lead_id": leadId,
      "priority": value,

      });
      
       axios.post(`${BASE_URL}/updatepriority`, params,customConfig).then(response => {
        if(response.data.status===200){
          AuthStore.createToast(response.data.message)
          setLoad(false);
            }
    })
 
  } catch (err) {
    console.log(err);
    setLoad(false);
  }

}
  const openCall = (mobile) => Linking.openURL(`tel:${mobile}`);
  const openWhatsApp = (mobile) => Linking.openURL(`whatsapp://send?phone=${mobile}`);

// --- COMPONENT: INDIVIDUAL LEAD BOX WITH DETAILS ---
const LeadBox = ({ item }) => {
  return (
    <View style={styles.card}>
      {/* Top Section */}
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.leadName} numberOfLines={1}>{item.owner_name}</Text>
          <Text style={styles.companyName} numberOfLines={1}>{item.location}</Text>
        </View>
        
        <View style={styles.actionButtons}>
          <TouchableOpacity onPress={() => openCall(item.mobile)} style={[styles.iconBtn, styles.callBtn]}>
            <MaterialIcons name="call" size={16} color="white" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openWhatsApp(item.mobile)} style={[styles.iconBtn, styles.waBtn]}>
            <FontAwesome name="whatsapp" size={18} color="white" />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => shareToWhatsApp(item)} style={[styles.iconBtn, styles.waBtn]}>
                     <FontAwesome name="share" size={18} color="white" />
           </TouchableOpacity>
         
        </View>
      </View>

      {/* Grid Section: Label and Value same line, 2 per row */}
      <View style={styles.twoColumnContainer}>
        {/* Core Fields */}
        <View style={styles.column}>
          <View style={styles.fieldBox}>
            <Text style={styles.fieldLabel}>Budget</Text>
            <Text style={styles.fieldValue} numberOfLines={1}>{item.budget}</Text>
          </View>
        </View>

        <View style={styles.column}>
          <View style={styles.fieldBox}>
            <Text style={styles.fieldLabel}>Area</Text>
            <Text style={[styles.fieldValue, { color: item.status === 'Hot' ? '#d32f2f' : '#f57c00' }]} numberOfLines={1}>
              {item.label}
            </Text>
          </View>
        </View>

        {/* Dynamic Custom Fields */}
       {item.custom_data?.map((val, key) => {
                const isMedia =
                  val.label === 'Photos' || val.label === 'Video';

                return (
                  <View key={key} style={styles.column}>
                    <View style={styles.fieldBox}>
                      <Text
                        style={styles.fieldLabel}
                        numberOfLines={1}
                      >
                        {val.label}
                      </Text>

                      <Text
                        style={[
                          styles.fieldValue,
                          isMedia && {
                            color: 'red',
                            textDecorationLine: 'underline',
                          },
                        ]}
                        numberOfLines={1}
                        onPress={
                          isMedia && typeof val.value === 'string'
                            ? () => {
                                if (val.value.startsWith('http')) {
                                  Linking.openURL(val.value);
                                }
                              }
                            : undefined
                        }
                      >
                        {isMedia ? val.label:val.value}
                      </Text>
                    </View>
                  </View>
                );
              })}
      </View>
    </View>
  );
};
const CompactRecord = ({ label, value }) => {
  // Check if value exists and isn't just whitespace
  const hasValue = value && value.toString().trim().length > 0;

  // If no valid value, don't render anything
  if (!hasValue) return null;

  return (
    <View style={styles.column}>
      <View style={styles.fieldBox}>
        <Text style={styles.fieldLabel} numberOfLines={1}>{label}:</Text>
        <Text style={styles.fieldValue} numberOfLines={1}>
          {value.toString().trim()} 
        </Text>
      </View>
    </View>
  );
};

const CompactRecordModel = ({ label, value }) => {
  if (!value || value.toString().trim() === '') return null;
  return (
    <View style={styles.singleRowContainer}>
      <Text style={styles.alignedLabel}>{label}</Text>
      <Text style={styles.alignedValue}>{value}</Text>
    </View>
  );
};


const shareToWhatsApp = (item) => {
  // 1. Start with the Main Property Info
  let message = `🏠 *Property Details*\n`;
  
  // Add Budget/Price at the top if it exists in the main item
  
    if (item.budget) message += `💰 *Demand:* ${item.budget}\n`;
  if (item.label) message += `📏 *Area:* ${item.label}\n`;
    if (item.prop_type) message += `🏠 *Type:* ${item.prop_type}\n`;


      if (item.prop_detail)
      message += `🧾 *Detail:* ${item.prop_detail}\n`;

if (item.building_status)
  message += `🏗️ *Building Status:* ${item.building_status}\n`;

  
  message += `--------------------------\n\n`;

  // 2. Loop through custom_data
  if (item.custom_data && Array.isArray(item.custom_data)) {
    item.custom_data.forEach((val) => {
      const isMedia = val.label === 'Photos' || val.label === 'Video';

      if (isMedia) {
        // Ensure val.value is a string and contains a link
        const link = (typeof val.value === 'string' && val.value.startsWith('http')) 
          ? val.value 
          : 'No link provided';
          
        message += `🔗 *${val.label} Link:* ${link}\n\n`; 
      } else {
        message += `📍 *${val.label}:* ${val.value}\n`;
      }
    });
  }

  message += `\n*${item.share_msg}*`;

  // 3. Encode and Open WhatsApp
  const url = `whatsapp://send?text=${encodeURIComponent(message)}&phone=${detail.mobile}`;
  
  Linking.canOpenURL(url).then((supported) => {
    if (supported) {
      Linking.openURL(url);
    } else {
      // Use the wa.me API as a reliable fallback for all devices
      Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}&phone=${detail.mobile}`);
    }
  });
};

const shareToWhatsAppComment = async (item) => {
  let message = `*Lead Comment:*\n`;
  if (item.comment) message += `${item.comment}\n`;
  if (item.added_by) message += `Comment by *${item.added_by}* on *${item.added}* \n`;
  message += `--------------------------\n`;

  // Use item.mobile (and ensure it has country code, e.g., 91)
  const cleanPhone = detail.mobile.replace(/[^\d]/g, ''); 
  const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

  try {
    // On iOS, Universal Links (https://wa.me) are better handled by openURL directly
    await Linking.openURL(url);
  } catch (err) {
    Alert.alert("Error", "Could not open WhatsApp. Please ensure it is installed.");
  }
};

  return (

  <SafeAreaView style={{ flex: 1 }}>
 <KeyboardAwareScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: 50 }}
      enableOnAndroid={true}
      extraScrollHeight={Platform.OS === 'ios' ? 20 : 20}
      keyboardShouldPersistTaps="handled"
    >


    <View style={[styles.container,{ flex: 1, }]}>


   <View style={styles.mainBox}>
   
   {items1 && items1.length > 0 && (
  <View style={styles.assignmentSection}>
    {/* Label with Icon */}
    <View style={styles.labelContainer}>
      <MaterialIcons name="person-add-alt" size={20} color="#6B7280" />
      <Text style={styles.assignmentLabel}>Assigned To</Text>
    </View>

    {/* Modern Dropdown */}
    <View style={styles.dropdownWrapper}>
      <Dropdown
        style={[
          styles.modernDropdown, 
         
        ]}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        containerStyle={styles.containerStyle}
        itemTextStyle={{ fontSize: 14,color:'#000' }}
        data={items1}
        maxHeight={200}
        labelField="label"
        valueField="value"
        placeholder={placeHolder1 || "Select User"}
        value={currentValue}
        onFocus={() => setIsFocus(true)}
        onBlur={() => setIsFocus(false)}
        onChange={item => {
          setCurrentValue(item.value);
          assignTeam(item.value);
        }}
        renderRightIcon={() => (
          <MaterialIcons 
            name={isFocus ? "expand-less" : "expand-more"} 
            size={20} 
            color="#9CA3AF" 
          />
        )}
      />
    </View>
  </View>
)}



{priority && priority.length > 0 && (
  <View style={styles.assignmentSection}>
    {/* Label with Icon */}
    <View style={styles.labelContainer}>
     <MaterialIcons 
        name="outlined-flag" 
        size={22} 
        color="#6B7280" 
      />
      <Text style={styles.assignmentLabel}>Set Priority</Text>
    </View>

    {/* Modern Dropdown */}
    <View style={styles.dropdownWrapper}>
      <Dropdown
        style={[
          styles.modernDropdown,
        ]}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        containerStyle={styles.containerStyle}
        itemTextStyle={{ fontSize: 14,color:'#000' }}
        data={priority}
        maxHeight={200}
        labelField="label"
        valueField="value"
        placeholder="Select Priority"
        value={priorityValue}
        onFocus={() => setIsFocus(true)}
        onBlur={() => setIsFocus(false)}
        onChange={item => {
          setPriorityValue(item.value);
          updatePriority(item.value);
        }}
        renderRightIcon={() => (
          <MaterialIcons 
            name={isFocus ? "expand-less" : "expand-more"} 
            size={20} 
            color="#9CA3AF" 
          />
        )}
      />
    </View>
  </View>
)}



<View style={styles.card}>
<View style={styles.cardHeader}>
  <Text style={styles.valueText1} numberOfLines={2}>
  {detail.owner_name}
  </Text>

  <View style={styles.actionButtonsGroup}>

    <TouchableOpacity 
      style={styles.headerIconBtn} 
      onPress={() => setIsDetailModalVisible(true)}
    >
      <MaterialIcons name="visibility" size={18} color="#475569" />
    </TouchableOpacity>


    <TouchableOpacity 
                style={[styles.headerIconBtn, styles.callBtn]}
                onPress={() => Linking.openURL('whatsapp://send?text=' + detail.wa_text + '&phone=91' + detail.mobile)}
              >
                <FontAwesome name="whatsapp" size={16} color="#fff" />
              </TouchableOpacity>


    {/* CALL BUTTON */}
    <TouchableOpacity 
      onPress={() => openCall(detail.mobile)} 
      style={[styles.headerIconBtn, styles.callBtn]}
    >
      <MaterialIcons name="call" size={16} color="#FFF" />
    </TouchableOpacity>

    {/* EDIT BUTTON */}
    <TouchableOpacity
      onPress={() =>
        navigation.navigate(
          AuthStore.state.userType === 3 ? 'NewleadGeneral' : 'Newlead',
          { lead_id: detail.lead_id }
        )
      }
      style={styles.headerIconBtn}
    >
      <MaterialIcons name="mode-edit" size={16} color="#475569" />
    </TouchableOpacity>

    {/* DELETE BUTTON */}
    {adminData.allow_delete === 1 && (
      <TouchableOpacity
        onPress={() => deleteItem(detail.lead_id)}
        style={[styles.headerIconBtn, styles.deleteBtn]}
      >
        <MaterialIcons name="delete-outline" size={18} color="#c31a2f" />
      </TouchableOpacity>
    )}
  </View>
</View>


{/* --- DETAIL POPUP MODAL --- */}
<Modal
  animationType="slide"
  transparent={true}
  visible={isDetailModalVisible}
  onRequestClose={() => setIsDetailModalVisible(false)}
>
  <View style={styles.modalOverlay}>
    {/* FIX: Dynamically merge styles. If an image loads, it safely scales up the box frame height */}
    <View style={[
      styles.modalContentCenteredBox, 
      expandedModalHeight ? styles.modalContentExpandedHeight : styles.modalContentCompactHeight
    ]}>
      
      {/* ROW 1: Fixed Modal Header */}
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Lead Details</Text>
        <TouchableOpacity 
          onPress={() => setIsDetailModalVisible(false)}
          style={styles.closeButton}
        >
          <MaterialIcons name="close" size={24} color="#475569" />
        </TouchableOpacity>
      </View>

      {/* ROW 2: Scrollable Single Column Layout */}
      <ScrollView 
        style={styles.modalScrollView} 
        contentContainerStyle={{ paddingBottom: 30 }} 
        showsVerticalScrollIndicator={true}
        removeClippedSubviews={false} // Prevents calculation lockups
      >
        <View style={{ width: '100%', flexDirection: 'column' }}>
          
          {/* Core Fields */}
          <CompactRecordModel label="Name" value={detail.owner_name} />
          <CompactRecordModel label="Label" value={detail.label + ' ' + detail.prop_type} />
          <CompactRecordModel label="Budget" value={detail.budget} />
          <CompactRecordModel label="Mobile" value={detail.mobile} />
          <CompactRecordModel label="Source" value={detail.source} />
          <CompactRecordModel label="Followup" value={detail.followup} />
          <CompactRecordModel label="Stage" value={detail.stage} />

          {/* Custom Dynamic Data Fields */}
          {customData?.map((val, key) => (
            <CompactRecordModel key={`custom-${key}`} label={val.label} value={val.value} />
          ))}

          {/* Location Field */}
          {(detail.location || detail.city) && (
            <CompactRecordModel label="Location" value={`${detail.location || ''} ${detail.city || ''}`} />
          )}

          {/* Comment Field */}
          {detail.comment && (
            <CompactRecordModel label="Comment" value={detail.comment} />
          )}

          {/* Custom Images */}
          {customImgData && customImgData.length > 0 && (
            <View style={{ width: '100%', marginTop: 20, borderTopWidth: 1, borderTopColor: '#E2E8F0', paddingTop: 15 }}>
              {customImgData.map((val, index) => {
                const uniqueImageKey = `modal-img-${index}`;
                return (
                  <View key={uniqueImageKey} style={{ width: '100%', marginBottom: 15 }}>
                    <Text style={[styles.imageLabel, { marginBottom: 6, fontWeight: '600' }]}>{val.label}</Text>
                    
                    <View style={styles.imageLayoutContainer}>
                      {val.value ? (
                        <Image 
                          source={{ uri: val.value }} 
                          style={styles.fullBoxImage} 
                          resizeMode="cover"
                          // FIX: Fires the moment the network stream drops the image onto the layout context
                          onLoad={() => setExpandedModalHeight(true)} 
                        />
                      ) : (
                        <View style={styles.emptyImageBox}>
                          <Text style={styles.noImageText}>No Image</Text>
                        </View>
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

    </View>
  </View>
</Modal>
  <View style={styles.twoColumnContainer}>
    <CompactRecord label="Label" value={detail.label+' '+detail.prop_type}  />
    <CompactRecord label="Budget" value={detail.budget} />
    
    <CompactRecord label="Mobile" value={detail.mobile} />
    <CompactRecord label="Source" value={detail.source} />
    
    <CompactRecord label="Followup" value={detail.followup} />
    <CompactRecord label="Stage" value={detail.stage} />
    


    {/* Custom Data Mapping */}
    {customData?.map((val, key) => (
      <CompactRecord key={key} label={val.label} value={val.value} />
    ))}

    

        {/* Full-width record for long addresses */}
    <View style={[styles.column, { width: '100%',alignItems: 'flex-start', }]}>
      <View style={[styles.fieldBox,styles.left]}>
        <Text style={styles.fieldLabel}>Location: </Text>
        <Text style={[styles.fieldValue]} numberOfLines={1}>
          {detail.location} {detail.city}
        </Text>
      </View>
    </View>
    {(detail.comment) &&
   <View style={[styles.column, { width: '100%',alignItems: 'flex-start', }]}>
      <View style={[styles.fieldBox,styles.left]}>
        <Text style={[styles.fieldValue]} numberOfLines={1}>
        {detail.comment}
        </Text>
      </View>
    </View>
}

{/* --- After Comment Section --- */}

{customImgData && (
  <View style={styles.imageGridContainer}>
    {/* Loop through images 2 at a time */}
    {Array.from({ length: Math.ceil(customImgData.length / 2) }).map((_, rowIndex) => (
      <View key={rowIndex} style={styles.imageRow}>
        {customImgData.slice(rowIndex * 2, rowIndex * 2 + 2).map((val, index) => (
          <View key={index} style={styles.imageItem}>
            {/* Label for the Image */}
            <Text style={styles.imageLabel}>{val.label}</Text>
            
            {/* The Image Box */}
            {val.value ? (
              <Image 
                source={{ uri: val.value }} 
                style={styles.gridImage} 
                resizeMode="cover"
              />
            ) : (
              <View style={styles.emptyImageBox}>
                <Text style={styles.noImageText}>No Image</Text>
              </View>
            )}
          </View>
        ))}
      </View>
    ))}
  </View>
)}



    
  </View>
</View>

{RELATED_LEADS.length > 0 && (
  <View style={styles.relatedSection}>
    {/* MASTER TOGGLE BOX */}
    <TouchableOpacity 
      style={styles.masterToggle} 
      onPress={() => setIsVisible(!isVisible)}
      activeOpacity={0.8}
    >
      <View>
        <Text style={styles.headerTitle}>Suggestions</Text>
        <Text style={styles.headerSubtitle}>{RELATED_LEADS.length} records found</Text>
      </View>
      
      <View style={[
        styles.toggleBadge, 
        { backgroundColor: isVisible ? '#FEE2E2' : '#DBEAFE' }
      ]}>
        <MaterialIcons 
          name={isVisible ? "expand-less" : "expand-more"} 
          size={18} 
          color={isVisible ? "#991B1B" : "#1E40AF"} 
          style={{ marginRight: 4 }}
        />
        <Text style={[
          styles.toggleText, 
          { color: isVisible ? "#991B1B" : "#1E40AF" }
        ]}>
          {isVisible ? 'Hide' : 'Show'}
        </Text>
      </View>
    </TouchableOpacity>

    {/* THE LIST OF DETAILED CARDS */}
    {isVisible && (
      <View style={styles.listContainer}>
        <FlatList
          data={RELATED_LEADS}
          scrollEnabled={false} // Since this is likely inside a parent ScrollView
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <LeadBox item={item} />}
         // ItemSeparatorComponent={() => <View style={{ height: 0 }} />}
          //contentContainerStyle={{ paddingBottom: 6 }}
        />
      </View>
    )}
  </View>
)}
  
  <View style={styles.reviewForm}>
  <Text style={styles.formTitle}>Add Next Followup</Text>

  <View style={styles.pickerBox}>
    {/* STATUS DROPDOWN */}
    <View style={styles.typePick}>
      <Dropdown
        style={[styles.dropdown, isFocus && { borderColor: '#c31a2f' }]}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
       itemTextStyle={{ fontSize: 13,color:'#000' }}
        data={items}
        maxHeight={200}
        labelField="label"
        valueField="value"
        placeholder={placeHolder || "Select Status"}
        value={currentValue1}
        onFocus={() => setIsFocus(true)}
        onBlur={() => setIsFocus(false)}
        onChange={item => setCurrentValue1(item.value)}
      />
    </View>

    {/* DATE PICKER */}
    <View style={styles.dateField}>
      <TouchableOpacity
        style={[
          styles.pickerStyle,
          (!['5', '6', '7'].includes(currentValue1)) && (error && placeHolderText != '') ? styles.validStyle : ''
        ]}
        onPress={() => setOpen(true)}
      >
        <MaterialIcons name="event" size={16} color="#64748B" />
        <Text style={styles.pickerText}>
          {placeHolderText ? moment(date).format('DD-MM-YYYY') : moment(date).format('DD-MM-YYYY')}
        </Text>
      </TouchableOpacity>
    </View>

    {/* TIME PICKER */}
    <View style={styles.dateField1}>
      <TouchableOpacity style={styles.pickerStyle} onPress={() => setOpen1(true)}>
        <MaterialIcons name="schedule" size={16} color="#64748B" />
        <Text style={styles.pickerText}>
          {time === '' ? 'Time' : time}
        </Text>
      </TouchableOpacity>
    </View>
  </View>

  {/* COMMENT BOX */}
  <View style={styles.cmntHere}>
    <TextInput
      style={[styles.textArea1, (error && comment === '') ? styles.validStyle : '']}
      placeholder="Type your notes here..."
      multiline
      numberOfLines={2}
      defaultValue={comment}
      maxLength={300}
      onChangeText={newText => setComment(newText)}
      placeholderTextColor='#94A3B8'
    />
  </View>

  {/* SUBMIT ACTION */}
  <View style={styles.formBtnBox}>
    {load ? (
      <ActivityIndicator animating={true} size="small" color="#c31a2f" style={{ marginTop: 20 }} />
    ) : (
      <TouchableOpacity style={styles.customBtnBG} onPress={() => onSubmit()}>
        <Text style={styles.customBtnText}>Submit Update</Text>
      </TouchableOpacity>
    )}
  </View>

  {/* DATE & TIME MODALS (Hidden) */}
  <DatePicker
    modal
    mode="datetime"
    open={open}
    date={date}
    minimumDate={new Date()} // Open past
    maximumDate={moment().add(1, 'years').toDate()} // Open future
    onConfirm={date => { 
      setOpen(false); setDate(date); setPlaceHolderText(false);
      const formattedTime = moment(date).format("hh:mmA");
      setTime(formattedTime);
     }}
    onCancel={() => setOpen(false)}
    
  />
  <DatePicker
    modal
    mode="time"
    open={open1}
    date={new Date()}
    onConfirm={time => { setOpen1(false); setTime(moment(time).format("hh:mmA")); }}
    onCancel={() => setOpen1(false)}
  />
</View>
  <View style={styles.historyContainer}>
  <View style={styles.rowHeader}>
    <Text style={styles.cmtContTitle}>Followup History</Text>
  </View>

  <FlatList
    data={listData}
    scrollEnabled={false} // Assuming parent is a ScrollView
    renderItem={({ item }) => (
      <View style={styles.cmtContent}>
        {/* TOP: COMMENT & DELETE */}
        <View style={styles.cmtHeader}>
          <Text style={styles.cmtText}>{item.comment}</Text>
          
          {adminData.allow_delete === 1 && (
            <TouchableOpacity 
              onPress={() => deleteItem1(item.comment_id)} 
              style={styles.deleteAction}
            >
              <MaterialIcons name='delete-outline' size={20} color="#c31a2f"/>
            </TouchableOpacity>
          )}
        </View>

        {/* BOTTOM: USER & TIMESTAMP */}
        <View style={styles.cmtFooter}>
          <View style={styles.userBadge}>
            <MaterialIcons name="person" size={12} color="#64748B" />
            <Text numberOfLines={1} style={styles.userName}>{item.added_by}</Text>
          </View>
         

          
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <MaterialIcons name="access-time" size={12} color="#94A3B8" style={{ marginRight: 4 }} />
            <Text style={styles.cmtDate}>{item.added}</Text>
          </View>

           <View style={styles.userBadge1}>
           <TouchableOpacity onPress={() => shareToWhatsAppComment(item)} style={[styles.iconBtn, styles.waBtn]}>
                     <FontAwesome name="share" size={18} color="white" />
           </TouchableOpacity>
           </View>


        </View>
      </View>
    )}
    keyExtractor={(item, index) => index.toString()}
    ListEmptyComponent={EmptyListMessage}
  />
</View>
      </View>
   
   </View>
   </KeyboardAwareScrollView>
    </SafeAreaView>
    );
};

const styles = StyleSheet.create({
  
  emptyListStyle: {
    padding: 50,
    fontSize: 16,
    textAlign: 'center',
    color:'#000000',
    fontFamily:'Poppins-Regular',
  },
  pickerStyle: {
    alignSelf: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 50,
    padding: 5,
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
assignmentSection: {
    backgroundColor: '#FFFFFF',
    padding: 4,
    marginVertical: 4,
   marginHorizontal:6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB', // Subtle light border
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // Shadow for iOS/Android
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    margin:8,
  },
  assignmentLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 8,
  },
  dropdownWrapper: {
    width: '55%',
    zIndex: 1000, // Ensure dropdown doesn't hide behind other elements
  },
  modernDropdown: {
    height: 40,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  placeholderStyle: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  selectedTextStyle: {
    fontSize: 12,
    color: '#111827',
    fontWeight: 'bold',
  },
  // Style for the items inside the dropdown list
  containerStyle: {
    borderRadius: 8,
    marginTop: 4,
    elevation: 4,
  },
  selectionCard: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    marginBottom: 10, // Small gap between the two cards
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  labelGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  labelIcon: {
    marginRight: 10,
  },
  labelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  dropdownContainer: {
    width: '55%',
  },
  // Reusable dropdown style
  modernDropdown: {
    height: 40,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 4,
    margin:8,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
 
  leadName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
  },
  companyName: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  callBtn: {
    backgroundColor: '#10B981',
  },
  waBtn: {
    backgroundColor: '#25D366', // WhatsApp Green
  },
  btnIcon: {
    fontSize: 14,
  },
  
  column: {
    width: '50%',
    paddingHorizontal: 2,
    marginBottom: 6,
  },

 left: {
    textAlign: 'left',
  },
  reviewForm: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    margin:6,
   // marginTop: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    // Shadow for depth
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
   // marginBottom: 2,
    //paddingBottom: 6,
    //borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
     paddingHorizontal: 2,
     
  },
  valueText1: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    width: 155,
  },
  callBtn: {
    backgroundColor: '#10B981',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // GRID SYSTEM
  twoColumnContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    //marginHorizontal: -6,
  },
  fieldBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
   // backgroundColor: '#F8FAFC', // Light tint for better contrast
    //padding: 3,
    //borderRadius: 6,
    //borderWidth: 1,
   // borderColor: '#F1F5F9',
  },
  fieldLabel: {
    fontSize: 10.5,
    color: '#64748B',
    fontWeight: '600',
   // marginRight: 1,
  },
  fieldValue: {
    fontSize: 11.5,
    color: '#334155',
    fontWeight: '700',
    flexShrink: 1, // Prevents overflow
    textAlign: 'right',
  },// ... your existing card styles
 
  actionButtonsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4, // Spacing between the three buttons
  },
  headerIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F5F9', // Light neutral for edit
  },
  callBtn: {
    backgroundColor: '#10B981', // Green
  },
  deleteBtn: {
    backgroundColor: '#FFEBEE', // Very light red
  },
  relatedSection: {
   marginHorizontal: 6,
    borderRadius: 12,
    backgroundColor: '#FFF',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  masterToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F8FAFC', // Very light professional blue/grey tint
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  toggleBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  listContainer: {
   // paddingHorizontal: 12,
   paddingTop: 6,
    backgroundColor: '#FFF',
  },
  
  formTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 15,
  },
  pickerBox: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  typePick: {
    flex: 1.8, // Gives the status dropdown more space
  },
  dateField: {
    flex: 1.5, // Compact space for Date/Time
  },
    dateField1: {
    flex: 1, // Compact space for Date/Time
  },
  dropdown: {
    height: 45,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  pickerStyle: {
    height: 45,
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  pickerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
  },
  textArea1: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    color: '#1E293B',
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    minHeight: 50,
  },
  validStyle: {
    borderColor: '#EF4444', // Red border for errors
    backgroundColor: '#FEF2F2',
  },
  customBtnBG: {
    backgroundColor: '#c31a2f',
    height: 50,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },
  customBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  historyContainer: {
    marginTop: 10,
    paddingHorizontal: 16,
  },
  cmtContTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: 15,
  },
  cmtContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#c31a2f', // Brand color accent
    // Soft Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cmtHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
   // marginBottom: 8,
  },
  cmtText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#334155',
    fontWeight: '500',
    flex: 1,
  },
  deleteAction: {
    padding: 4,
    marginLeft: 10,
  },
  cmtFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    //marginTop: 10,
   // paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  userBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    maxWidth: 140,
  },
    userBadge1: {
    flexDirection: 'row',
    alignItems: 'center',
    //backgroundColor: '#F8FAFC',
   // paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  cmtDate: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  userName: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '700',
    marginLeft: 4,
  },
  imageGridContainer: {
    width: '100%',
    //marginTop: 15,
    paddingHorizontal: 5,
  },
  imageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  imageItem: {
    width: '48%', // Almost half width to allow for gap
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 8,
    // Add subtle shadow for professionalism
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
  },
  imageLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 6,
    textAlign: 'center',
  },
  gridImage: {
    width: '100%',
    height: 100, // Fixed height for consistency in grid
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  emptyImageBox: {
    width: '100%',
    height: 100,
    borderRadius: 6,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  noImageText: {
    fontSize: 10,
    color: '#94A3B8',
  },
modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center', 
    alignItems: 'center',
  },
  modalContentCenteredBox: {
    width: '95%',                   
    flexDirection: 'column',        
    backgroundColor: '#FFF',
    borderRadius: 14,          
    paddingTop: 10,
    paddingHorizontal: 16,
    paddingBottom: 16,              
    overflow: 'hidden',        
    shadowColor: '#000',            
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 6,
  },
  
  // NEW DYNAMIC HEIGHT MODIFIERS:
  modalContentCompactHeight: {
    maxHeight: '55%',  // Fits text records snugly without occupying empty background screen canvas
  },
  modalContentExpandedHeight: {
    height: '80%',     // Locks down a full structural height allocation to scroll multiple loaded images safely
  },

  modalScrollView: {
    flex: 1,                        
    width: '100%',
  },
  imageLayoutContainer: {
    width: '100%',
    height: 220,               
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9', 
  },
  fullBoxImage: {
    width: '100%',
    height: '100%',            
  },
  emptyImageBox: {
    width: '100%',
    height: 100,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 14,
    marginBottom: 10,
    width: '100%',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  closeButton: {
    padding: 4,
  },
  singleRowContainer: {
    flexDirection: 'row',
    width: '100%',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    alignItems: 'flex-start',
  },
  alignedLabel: {
    flex: 3, 
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B', 
  },
  alignedValue: {
    flex: 7, 
    fontSize: 12,
    color: '#1E293B',
    paddingLeft: 10,
    fontWeight: '700',
    flexWrap: 'wrap', 
  },
  
});


