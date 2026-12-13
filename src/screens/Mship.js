import React, { useState, useEffect } from 'react';
import {
    Image,
    Text,
    Pressable,
    TouchableOpacity,
    View,
    StyleSheet,
    ScrollView,
    SafeAreaView,
    TouchableHighlight
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Linking} from "react-native";

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

import { AuthStore } from '../store/auth';
import axios from 'axios';
import {BASE_URL} from '../store/url';

import RazorpayCheckout from 'react-native-razorpay';


const Mship = ({navigation}) => {
    const [listData, setListData] = useState([]);
    const [message, setMessage] = useState('');
    const [success, setSuccess] = useState('');

    
    const {
        state: {isAuthenticated,customConfig,jwt},
      } = AuthStore;
    
  
    useEffect(() => {

  
  try {
    const params = JSON.stringify({
      "jwt": jwt,
      });
      axios.post(`${BASE_URL}/membership`, params,customConfig).then(response => {
        if(response.data.status===200){
            console.log(response.data);
          setListData(response.data);
          setMessage(response.data.validity_text);
      }
    })
  } catch (err) {
    console.log(err);
  }

    }, []);
  
  
    const initiateWhatsApp = (mobileNumber) => {
      let url =
        'whatsapp://send?text=Hello followup team, I need your help as:' + 
        '&phone=91' + mobileNumber;
      Linking.openURL(url)
        .then((data) => {
          console.log('WhatsApp Opened');
        })
        .catch(() => {
          alert('Make sure Whatsapp installed on your device');
        });
    };

      


const makePayment = async e => {
   // alert('hi...');
   setSuccess('');
    try {
       // setLoad(true);
        let orderid;

        const params = JSON.stringify({
          "jwt": jwt,
          });
         await axios.post(`${BASE_URL}/createorder`, params,customConfig).then(response => {
            if(response.data.status===200){
                orderid= response.data.order_id;  
                ///////////////////////////////
                        var options = {
                            description: listData.description,
                            image: listData.own_image,
                            currency: 'INR',
                            key: listData.own_api,
                            order_id: orderid,
                            amount: listData.discount_amt,
                            name: listData.own_name,
                            prefill: {
                            contact: listData.cus_mobile,
                            name: listData.cus_name
                            },
                            theme: {color: '#c31a2f'}
                        }
                        try {
                            RazorpayCheckout.open(options)
                                  .then(data => {
                                    // handle success
                                    //alert(`Success: ${data.razorpay_payment_id}`);
                                    //////////////////////
                                    const params = JSON.stringify({
                                        "jwt": jwt,
                                        "razorpay_payment_id":data.razorpay_payment_id,
                                        "razorpay_order_id":data.razorpay_order_id,
                                        "razorpay_signature":data.razorpay_signature


                                        });
                                    axios.post(`${BASE_URL}/confirmpayment`, params,customConfig).then(response => {
                                        AuthStore.createToast(response.data.message);
                                        setMessage(response.data.message);
                                        if(response.data.status===200){
                                            setSuccess('Success!');
                                            if(!isAuthenticated){
                                                AuthStore.successlogin();
                                            }
                                        }
                                    });
                            
                                    //////////////////////

                                  })
                                  .catch(error => {
                                    // handle failure
                                    console.log(error);
                                   // alert(`Error: ${error.code} | ${error.description}`);
                                  })
                                  
                          } catch (err) {
                            console.log('error processing');
                          }
                          

                ///////////////////////////////        
          }else{
            alert('Error!');
          }
          
        })
    } catch (err) {
        console.log(err);
      }
      //setLoad(false);
  };


    
  
    return (
        <SafeAreaView style={{ flex: 1 ,alignItems:'center'}}>
    <View style={styles.container}>

        <View style={[styles.mshipBox,]}>
{success==='' && 
           <View>
                <Image
                    style={{ weight:80,height: 80, marginVertical: 10 }}
                    resizeMode={'contain'}
                    source={require('../../assets/icons/logo.png')}
                />
            </View>
            } 
            <Text style={[styles.fontCmn, styles.mHeading,{fontSize:25}]}>Membership Plan</Text>
            {(success!=='')?<><Text style={[styles.fontCmn, styles.subHeading,{fontSize:20,fontWeight:'800',marginVertical: 10}]}>{success}</Text></>:<></>}
            <Text style={[styles.fontCmn, styles.subHeading,{fontSize:14}]}>{message}</Text>
              {/* off price*/}
            <View style={[styles.priceBox, styles.offPriceBox]}>
                <Text style={[styles.fontCmn, styles.textPrice, styles.offTextPrice,styles.offTextPrice2]}>₹{listData.actual_amt} Only</Text>
            </View>

            <View style={[styles.priceBox, styles.offPriceBox,styles.offPriceBox2]}>
                <Text style={[styles.textPrice2]}>
                    {(listData.discount_amt!==0) ? '₹'+listData.discount_amt+ ' Only' :'Free'}
                    </Text>
            </View>

            

            <View style={[styles.planDisc,styles.planDisc2]}>
                <Text style={[styles.fontCmn, styles.descText,styles.descText2]}>{listData.message}</Text>
            </View>
            <View style={styles.mShipBtn}>
                {/* <TouchableOpacity
             style={styles.primaryBtn}>
            <Text style={[styles.fontCmn, styles.btnTextPrimary]}>Pay now</Text>
           </TouchableOpacity> */}
                {((listData.own_api!=='' 
                && listData.discount_amt>0)) && 
                <TouchableOpacity
                    style={[styles.primaryBtn, { marginTop: 20 },]} onPress={(e) => makePayment(e)}>
                    <Text style={[styles.btnTextPrimary,styles.fontCmn]}>Pay now</Text>
                </TouchableOpacity>
                }
                {/* <TouchableOpacity style={[styles.primaryBtn, { backgroundColor: '#222' }]} onPress={() => onBack()}>
                    <Text style={[styles.btnTextPrimary,styles.fontCmn]}>Back</Text>
                </TouchableOpacity> */}

            </View>

            
            {/*contact-page-cotact*/}
            <View style={[styles.contactBox,styles.contactBox2]}>
                <View style={{}}>
                    <TouchableOpacity onPress={() => initiateWhatsApp(listData.contact_mobile)}>
                        <View style={styles.contactItem}>
                           <FontAwesome name="whatsapp"  style={styles.contactItemIcon} size={35} color='#99c96a' />
                            <Text style={styles.contactItemText} >Chat with us</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <View >
                    <TouchableOpacity onPress={() => Linking.openURL('tel:'+listData.contact_tele)}>
                        <View style={styles.contactItem}>
                            {/* <MaterialIcons   icon={faTelegram} size={35} color='#099ae1'   /> */}
                            <MaterialIcons  name='call' size={25} style={styles.leadBoxIcon}  color='#97c16f' />
                            <Text style={styles.contactItemText}  >Talk with us</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <View >
                    <TouchableOpacity onPress={() => Linking.openURL('mailto:' + listData.contact_email)}>
                        <View style={styles.contactItem}>
                            <Text style={styles.contactItemText}>{listData.contact_email}</Text>
                        </View>
                    </TouchableOpacity>
                </View>


            </View>
        </View>
        
    </View>
</SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    fontCmn: { fontFamily: 'Poppins-Regular', fontSize: 16 },
     hidenCls:{display:'none'},
     showCls:{display:'flex'},
    mshipBox: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 8,
        backgroundColor: '#fff',
        elevation: 3,
        shadowColor: '#c31a2f',
       // width:'100%'
    },
    mHeading: { fontSize: 30, color: '#000', textAlign: 'center', },
    subHeading: { fontSize: 16, textAlign: 'center', fontWeight: '400', color: '#c31a2f', marginTop: -5, },
    textBefore: { fontSize: 25, marginBottom: 40, color: '#555', fontWeight: '500' },
    textAfter: { fontSize: 18, marginTop: 6,marginLeft:2, color: '#555', fontWeight: '600' },
    textPrice: { fontSize: 50, color: '#000', fontFamily: 'Poppins-Bold' },
    priceBox: { flexDirection: 'row', alignItems: 'center',marginBottom:-10, },
    offPriceBox: { marginBottom: -10,marginTop:10,},
    offTextBefore: { fontSize: 18, marginBottom: 30, color: '#808080'},
    offTextPrice: { fontSize: 35, color: '#808080',textDecorationLine: 'line-through',textDecorationStyle: 'solid',textDecorationColor: '#000'},
    offTextAfter: { fontSize: 14, marginTop: 5,marginLeft:4, color: '#808080', fontWeight: '600' },
    planDisc: { paddingHorizontal: 40, },
    descText: { textAlign: 'center', fontWeight: '400' },
    mShipBtn: { width: '100%', flexDirection: 'row', justifyContent: 'space-evenly', },
    primaryBtn: {
        backgroundColor: '#c31a2f',
        paddingHorizontal: 10,
        paddingVertical: 5,
        width: 100,
        alignItems: 'center',
        borderRadius: 50,
        marginTop: 20,
    },
    btnTextPrimary: {
        color: '#fff',
        fontFamily:'Poppins-Regular',
    },
    contactBox: {
        marginVertical: 20,
        width: '100%',
    },
    contactItem: {
        flexDirection: "row",
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        borderBottomWidth: 2,
        borderColor: '#a5273f',
        height: 60,
    },
    contactItemIconTelegram: {
        //color: '#009ae1',
        paddingHorizontal: 2,
        paddingVertical: 4,
        borderRadius: 20,
    },
    contactItemText: {
        color: '#040404',
        fontSize: 18,
        fontFamily: 'Poppins-SemiBold',
        marginLeft: 10,
        fontWeight:'700',

    },
  
    leadBoxIcon: {
       // color: '#97c16f',
    },
  
    // 2nd mShipBox 
    textBefore2: { fontSize: 20, marginBottom: 30, },
    textAfter2: { fontSize: 15, marginTop: 3},
    textPrice2: { fontSize: 25,fontWeight:'bold',color: '#c31a2f',marginBottom:10},
    priceBox2: {marginBottom:0,marginTop:-15, },
    offPriceBox2: { marginBottom: -5,marginTop:10,},
    offTextBefore2: { fontSize: 15, marginBottom: 30, color: '#808080'},
    offTextPrice2: { fontSize: 25},
    offTextAfter2: { fontSize: 14, marginTop: 5,marginLeft:4, color: '#808080', fontWeight: '600' },
    planDisc2: { paddingHorizontal: 40, },
    descText2: { textAlign: 'center', fontWeight: '400',color: '#808080' },
    contactBox2: { marginVertical: 10},
  });

export default Mship;
