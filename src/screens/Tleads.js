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


import LeadBox1 from '../components/LeadBox1';
import {AuthStore} from '../store/auth';
import axios from 'axios';
import {BASE_URL} from '../store/url';
import { useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';




  export  const Tleads = ({navigation,route}) => {
    const isFocused = useIsFocused();
    const [load, setLoad] = useState(true);
    const [listData, setListData] = useState([]);
    const {
      state: {customConfig,jwt,select_team},
    } = AuthStore;
    const [buyData, SetBuyData] = useState([]);
    const [rentData, SetRentData] = useState([]);
    const [pgData, SetPgData] = useState([]);
    const [total, setTotal] = useState([]);
    const [selected, setSelected] = useState('buy');
    const [userType, setUserType] = useState(3);

    const chooseMessage = (message) => {
  
    };
    useEffect(() => {
      async function sessData() {
    
        await AsyncStorage.getItem('user').then((islogin) => {
          let parsed = JSON.parse(islogin); 
           setUserType(parsed.user_type);
          //setUserType(1);
        }).catch((error) => {
          console.log(error)
      })
    }
    sessData();
    }, []);
    
    useEffect(() => {
      if(isFocused){ 
        setLoad(true);
      try {
        const params = JSON.stringify({
          "jwt": jwt,
          "team_id":select_team,
          });
           axios.post(`${BASE_URL}/tomorrowleads`, params,customConfig).then(response => {
            if(response.data.status===200){
              //console.log(response.data);
              SetBuyData(response.data.buy);
              SetRentData(response.data.rent);
              SetPgData(response.data.pg);
              setTotal(response.data.total)
              console.log("team tlead id:"+select_team);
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

             <View style={{backgroundColor:'#fff',paddingTop:8,paddingBottom:12,}}>
                      <Text style={styles.titleForm}>Tomorrow Leads</Text>
             </View>
      
      

      {(userType!==3) && 
      <View style={stylesList.switch}>
        <Pressable
          onPress={() => chooseValue('buy')}
          style={
            selected === 'buy' ? stylesList.switchBtnSelected : stylesList.switchBtn
          }>
          <Text
            style={
              selected === 'buy'
                ? stylesList.switchTextSelected
                : stylesList.switchText
            }>
            BUY({total.buy})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => chooseValue('rent')}
          style={
            selected === 'rent' ? stylesList.switchBtnSelected : stylesList.switchBtn
          }>
          <Text
            style={
              selected === 'rent'
                ? stylesList.switchTextSelected
                : stylesList.switchText
            }>
            RENT({total.rent})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => chooseValue('pg')}
          style={
            selected === 'pg' ? stylesList.switchBtnSelected : stylesList.switchBtn
          }>
          <Text
            style={
              selected === 'pg'
                ? stylesList.switchTextSelected
                : stylesList.switchText
            }>
            PG({total.pg})
          </Text>
        </Pressable>
      </View>
  }
    <View style={[styles.container,{paddingTop:0}]}>


    {(load)?<>
     <ActivityIndicator animating={true} size="small" 
        color="red" />
   </>:<>

   
      {selected==='buy' && (
        <LeadBox1 listData={buyData} chooseMessage={chooseMessage} navigation={navigation} pageName='Tleads' ></LeadBox1>
      )
          }
    {selected==='rent' && (
         <LeadBox1 listData={rentData} chooseMessage={chooseMessage} navigation={navigation} pageName='Tleads' ></LeadBox1>
    )
          } 
          {selected==='pg' && (
          <LeadBox1 listData={pgData} chooseMessage={chooseMessage} navigation={navigation} pageName='Tleads' ></LeadBox1>
          )
           }

   </>}
   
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


