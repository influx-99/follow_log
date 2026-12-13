import React, {useState, useEffect,useContext} from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
  Pressable
} from 'react-native';


import ServiceBox1 from '../components/ServiceBox1';
import {AuthStore} from '../store/auth';
import axios from 'axios';
import {BASE_URL} from '../store/url';
import { useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';




  export  const DueService = ({navigation,route}) => {
    const { titleShown } = route?.params ?? {};

    const isFocused = useIsFocused();
    const [load, setLoad] = useState(true);
    const [listData, setListData] = useState([]);
        const [userType, setUserType] = useState(3);
    
    const {
      state: {customConfig,jwt,select_tech},
    } = AuthStore;
   
    

    const chooseMessage = (message) => {
  
    };

    
    useEffect(() => {
      if(isFocused){ 
        setLoad(true);
      try {
        const params = JSON.stringify({
          "jwt": jwt,
          "tab":'due',
           "team_id":select_tech,
          });
          console.log(select_tech);
           axios.post(`${BASE_URL}/services`, params,customConfig).then(response => {
            if(response.data.status===200){
              console.log(response.data);
              setListData(response.data.services);
               console.log("tect All id:"+select_tech);

              //setSelected(response.data.total.latest);
              setLoad(false);
          }
        })
      } catch (err) {
        console.log(err);
        setLoad(false);
      }
      }
    }, [isFocused,route]);

    
  
    
    const chooseValue = (val) => {
      setSelected(val)
    };

  return (

    <SafeAreaView style={{ flex: 1 }}>
         <View style={[styles.container]}>
          {(titleShown!==0) && 
                    <View style={{backgroundColor:'#fff',paddingTop:8,paddingBottom:12,}}>
                                <Text style={styles.titleForm}>Upcoming Jobs</Text>
                       </View>
            }
      
           <ServiceBox1 listData={listData} pageName='assigned' tab='due' chooseMessage={chooseMessage} navigation={navigation}  ></ServiceBox1>
        </View>
    </SafeAreaView>
    );
};
const stylesList = StyleSheet.create({
  switch: {
    flexDirection: 'row',
    paddingTop:10,
  },

  switchBtn: {
    flex: 1,
    alignItems: 'center',
    paddingBottom:10,
    borderBottomColor: '#ccc',
    borderBottomWidth: 2,
  },

  switchBtnSelected: {
    flex: 1,
    alignItems: 'center',
    borderBottomColor: '#000',
    borderBottomWidth: 2,
    paddingBottom:10,
  },

  switchText: {
    fontFamily: 'Poppins-Regular',
    color:'#808080',
  },

  switchTextSelected: {
    fontFamily: 'Poppins-SemiBold',
    color: '#000',
    fontWeight:'700',
  },

});


