import React, {useState, useEffect,useContext} from 'react';
import {
  SafeAreaView,
  View, Text, FlatList, TextInput, TouchableOpacity, 
  StyleSheet, Platform, Linking, Alert,ActivityIndicator
} from 'react-native';

import { WebView } from 'react-native-webview';
import ServiceBox1 from '../components/ServiceBox1';
import {AuthStore} from '../store/auth';
import axios from 'axios';
import {BASE_URL} from '../store/url';
import { useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import moment from 'moment';


  export  const AuditWeb = ({navigation,route}) => {
    const { titleShown } = route?.params ?? {};

    const isFocused = useIsFocused();
    const [load, setLoad] = useState(true);
    const [listData, setListData] = useState([]);
    const [userType, setUserType] = useState(3);
    
    const {
      state: {customConfig,jwt,select_tech},
    } = AuthStore;
   const { url } = route.params; // Get the URL passed from the list
  

    
    useEffect(() => {
      if(isFocused){ 
        setLoad(true);
      try {
        const params = JSON.stringify({
          "jwt": jwt,
           "team_id":select_tech,
          "tab":'today',
          });
           console.log(params);
             console.log('ddd ddd');
           axios.post(`${BASE_URL}/services`, params,customConfig).then(response => {
            if(response.data.status===200){
              console.log(response.data);
              setListData(response.data.services);
             
              //setSelected(response.data.total.latest);
              setLoad(false);
          }else{
             console.log(response);
          }
        })
      } catch (err) {
        console.log(err);
        setLoad(false);
      }
      }
    }, [isFocused,route]);

 

  return (
    <View style={styles.container}>
      <WebView 
        source={{ uri: url}} 
        startInLoadingState={true}
        renderLoading={() => (
          <ActivityIndicator size="large" color="#007AFF" style={styles.loader} />
        )}
      />
    </View>
    );
};
const styles = StyleSheet.create({
  container: { flex: 1 },
  loader: { position: 'absolute', top: '50%', left: '45%' }

});


