import React, { useEffect , useState } from "react";

import {View, Text, Pressable, Image,Button,TouchableOpacity,SafeAreaView,ScrollView,StyleSheet} from 'react-native';
import styles from '../styles/style';
import { Linking} from "react-native";

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

import AsyncStorage from '@react-native-async-storage/async-storage';
import {AuthStore} from '../store/auth';

const Profile = ({navigation}) => {
  const [adminData, setAdminData] = useState([]);
  const {
        state: {profileimg,show_support},
      } = AuthStore;
  

  useEffect(() => {
  async function fetchData() {

    await AsyncStorage.getItem('user').then((islogin) => {
      let parsed = JSON.parse(islogin); 
      //console.log(parsed.contact_mobile); 
        setAdminData({mobile:parsed.contact_mobile,email:parsed.contact_email,tele:parsed.contact_tele,validity_text:parsed.validity_text});
    }).catch((error) => {
      console.log(error)
  })
}

fetchData()
  }, []);


  const initiateWhatsApp = (mobileNumber) => {
    let url =
      'whatsapp://send?text=Hello followup team, I need your help as' + 
      '&phone=91' + mobileNumber;
    Linking.openURL(url)
      .then((data) => {
        console.log('WhatsApp Opened');
      })
      .catch(() => {
        alert('Make sure Whatsapp installed on your device');
      });
  };

  return (

    <SafeAreaView style={{flex:1}}>

       <View style={{backgroundColor:'#fff',paddingTop:8,paddingBottom:12,}}>
                      <Text style={styles.titleForm}>Support</Text>
             </View>
<View style={{flex:1}}>

      <View style={styles.bgMain}>
        {/*contact-page-logo */}
        <View style={{justifyContent: 'center',alignItems: 'center',marginBottom:20}}>
            <Image style={{width: 120, height: 120}}
             resizeMode={'contain'}
              source={
                          profileimg
                            ? { uri: profileimg }
                            : require('../../assets/icons/logo.png')
                        }
            />

            <TouchableOpacity onPress={() => navigation.navigate('Myteam')}
                        style={[inStyles.primaryBtn,{backgroundColor: "#99c96a"}]}>
                        <Text style={[inStyles.fontCmn, inStyles.btnTextPrimary]}>My Team</Text>
            </TouchableOpacity>


        </View>

          
       
        {show_support===1 &&
        <View style={inStyles.accValid}>
          <Text style={[inStyles.fontCmn, inStyles.warningText]}>{adminData.validity_text}</Text>
          <View>
          <TouchableOpacity onPress={() => navigation.navigate('mship')}
                     style={inStyles.primaryBtn}>
                    <Text style={[inStyles.fontCmn, inStyles.btnTextPrimary]}>Renew Plan</Text>
                   </TouchableOpacity>
          </View>
        </View>}

        {/*contact-page-cotact*/}
        <View style={styles.contactBox}>
          <View>
            <TouchableOpacity onPress={()=>initiateWhatsApp(adminData.mobile)}>
              <View style={styles.contactItem}>
                <FontAwesome name="whatsapp" style={styles.contactItemIcon}  size={35} color='#99c96a'    />
                <Text style={styles.contactItemText} >Chat with us</Text>
              </View>
            </TouchableOpacity>
          </View>

          <View >
            <TouchableOpacity onPress={() => Linking.openURL('tel:'+adminData.tele)}>
              <View style={styles.contactItem}>
                {/* <MaterialIcons   icon={faTelegram} size={35} color='#099ae1'   /> */}
                <MaterialIcons  name='call'  size={25} style={{color:'#97c16f',}} color='#97c16f' /> 
                <Text style={styles.contactItemText}  >Talk with us</Text>
              </View>
            </TouchableOpacity>
          </View>


          <View >
            <TouchableOpacity onPress={() => Linking.openURL('mailto:'+adminData.email)}>
              <View style={styles.contactItem}>
                <Text style={styles.contactItemText}>{adminData.email}</Text>
              </View>
            </TouchableOpacity>
          </View>

  
        </View>

        <View>
          <Text style={styles.coppyRightText}>Copyright @FollowUp Leads</Text>
        </View>
      </View>
      </View>
  </SafeAreaView>
  );
};

const inStyles = StyleSheet.create({
 
  container: {
      flex: 1,
     // padding: 20,
  },  
  fontCmn:{fontFamily: 'Poppins-Regular', fontSize:16},
  accValid: {
       alignItems:'center',
       borderRadius: 8,
       backgroundColor:'#fff',
      elevation: 3,
      shadowColor: '#c31a2f',
      marginBottom:20,
      paddingVertical:30,
  },
  warningText:{color:'#000',marginBottom:20,textAlign:'center',color:'#c31a2f'},
  primaryBtn: {
      backgroundColor:'#c31a2f',
      paddingHorizontal: 15,
      paddingVertical:10,
      width: 150,
      alignItems: 'center',
      borderRadius: 50,
    },
    btnTextPrimary: {
      color:'#fff',
      fontSize: 16,
      fontFamily:'Poppins-Regular',
      
    },
   
});


export default Profile;
