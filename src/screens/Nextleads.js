import React, {useState, useEffect,useContext} from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  SafeAreaView,
  ActivityIndicator,
  StyleSheet,
  Pressable,
  TouchableOpacity
} from 'react-native';



import AllLeadBox1 from '../components/AllLeadBox1';
import {AuthStore} from '../store/auth';
import axios from 'axios';
import {BASE_URL} from '../store/url';
import { useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import DatePicker from 'react-native-date-picker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'; // or FontAwesome
import { Dropdown } from 'react-native-element-dropdown';


  export  const Nextleads = ({navigation,route}) => {
    const isFocused = useIsFocused();
    const [load, setLoad] = useState(true);
    const [listData, setListData] = useState([]);
    const {
      state: {customConfig,jwt,select_team},
    } = AuthStore;
    const [selected, setSelected] = useState('buy');
    const [buyData, SetBuyData] = useState([]);
    const [rentData, SetRentData] = useState([]);
    const [pgData, SetPgData] = useState([]);
    const [total, setTotal] = useState([]);
    const [userType, setUserType] = useState(3);
        const [search, setSearch] = useState('');
        const [buttonClick, setButtonClick] = useState(false);
    
        const [fromDate, setFromDate] = useState(null);
        const [toDate, setToDate] = useState(null);
    
        const [openFrom, setOpenFrom] = useState(false);
        const [openTo, setOpenTo] = useState(false);
        const [field, setField] = useState('');
        const [fldName, setFldName] = useState([]);
        const [fld, setFld] = useState([]);
        const isFilterActive = fromDate || toDate || search || field;

          const clearFilters = () => {
            setFromDate(null);
            setToDate(null);
            setSearch('');
            setField('');
            setButtonClick(prev => !prev); // re-trigger filter
          };
    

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
        const date_from = fromDate
        ? `${String(fromDate.getDate()).padStart(2, '0')}-${String(fromDate.getMonth() + 1).padStart(2, '0')}-${fromDate.getFullYear()}`
        : null;
      const date_to = toDate
        ? `${String(toDate.getDate()).padStart(2, '0')}-${String(toDate.getMonth() + 1).padStart(2, '0')}-${toDate.getFullYear()}`
        : null;

        const params = JSON.stringify({
          "jwt": jwt,
          "team_id":select_team,
          "tab":'followup',
           "search":search,
          "date_from":date_from,
          "date_to":date_to,
          "fld_name":fldName,
          "fld_value":field,
          });
           axios.post(`${BASE_URL}/leads`, params,customConfig).then(response => {
            if(response.data.status===200){
              //console.log(response.data);
              SetBuyData(response.data.buy);
              SetRentData(response.data.rent);
              SetPgData(response.data.pg);
              setTotal(response.data.total)
              console.log("team All id:"+select_team);
               setFld(response.data.searchFld)
              const fldName =
              response?.data?.searchFld?.selectfield?.name ??
              response?.data?.searchFld?.textfield?.name ??
              '';
              setFldName(fldName)

              //console.log(response.data.total.latest);
             // setSelected(response.data.total.latest);
              setLoad(false);
          }
        })
      } catch (err) {
        console.log(err);
        setLoad(false);
      }
      }
    }, [isFocused,route,buttonClick]);

    
  
    
    const chooseValue = (val) => {
      setSelected(val)
    };
    const formatDateOnly = (date) => {
      if (!date) return '';
      const d = String(date.getDate()).padStart(2, '0');
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const y = date.getFullYear();
      return `${d}-${m}-${y}`;
    };
  return (

    <SafeAreaView style={{ flex: 1 }}>

       <View style={stylesList.headerContainer}>
                  <View style={stylesList.row}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={{marginTop:5}}>
                      <MaterialIcons name="arrow-back" size={25} color="#000" />
                    </TouchableOpacity>

                    <View style={stylesList.titleWrapper}>
                      <Text style={styles.titleForm}>Next Followups</Text>
                    </View>
                  </View>
                </View>

      
      <View style={stylesList.filterCard}>
      
       <View style={stylesList.rowTop}>
         {/* FROM DATE */}
         <TouchableOpacity
           style={stylesList.dateButtonBig} 
           onPress={() => setOpenFrom(true)}
         >
           <View style={stylesList.dateContentRight}>
             <Text style={stylesList.dateValue}>
               {fromDate ? formatDateOnly(fromDate) : 'From date'}
             </Text>
             <Icon name="calendar" size={20} color="#c31a2f" />
           </View>
         </TouchableOpacity>
       
         {/* SMALL SEPARATOR */}
         <Text style={stylesList.dateSeparatorSmall}>→</Text>
       
         {/* TO DATE */}
         <TouchableOpacity
           style={[stylesList.dateButtonBig, !fromDate && { opacity: 0.5 }]}
           disabled={!fromDate}
           onPress={() => setOpenTo(true)}
         >
           <View style={stylesList.dateContentRight}>
             <Text style={stylesList.dateValue}>
               {toDate ? formatDateOnly(toDate) : 'To date'}
             </Text>
             <Icon name="calendar" size={20} color="#c31a2f" />
           </View>
         </TouchableOpacity>
       
         {/* CLEAR ICON */}
         <TouchableOpacity
           disabled={!isFilterActive}
           style={[
             stylesList.clearIconButton,
             !isFilterActive && { opacity: 0.4 },
           ]}
           onPress={clearFilters}
         >
           <Icon name="close-circle" size={24} color="#c31a2f" />
         </TouchableOpacity>
       </View>
       
         {/* ROW 2: Name + Size + Search */}
         <View style={stylesList.rowBottom}>
           <TextInput
             style={stylesList.searchInput}
             value={search}
             onChangeText={setSearch}
             placeholder="Name / Mobile"
             placeholderTextColor="#888"
           />
         {fld?.selectfield && 
           <Dropdown
             style={stylesList.dropdown}
             placeholderStyle={stylesList.placeholderStyle}
             selectedTextStyle={stylesList.selectedTextStyle}
             itemContainerStyle={stylesList.itemContainerStyle}
             itemTextStyle={stylesList.itemTextStyle}
             containerStyle={stylesList.containerStyle}
             data={fld?.selectfield?.options}
             keyField="value"
             labelField="label"
             valueField="value"
             placeholder={fld?.selectfield?.placeholder}
             value={field}
             onChange={item => setField(item.value)}
           />}
       
           {fld?.textfield && 
          <TextInput
             style={stylesList.searchInput}
             value={field}
             onChangeText={setField}
             placeholder={fld?.textfield?.placeholder}
             placeholderTextColor="#888"
           />
           }
         <TouchableOpacity
         style={[
           stylesList.clearIconButton1,   // use same style as clear icon
           { backgroundColor: '#c31a2f' } // color for search
         ]}
         onPress={() => setButtonClick(prev => !prev)}
       >
         <Icon name="magnify" size={20} color="#fff" />
       </TouchableOpacity>
       
    </View>
 
      
        {/* FROM DATE PICKER */}
      <DatePicker
        modal
        open={openFrom}
        date={fromDate || new Date()}
        mode="date"
        maximumDate={toDate || undefined}
        onConfirm={(date) => {
          setOpenFrom(false);
          setFromDate(date);
      
          // auto-fix if From > To
          if (toDate && date > toDate) {
            setToDate(date);
          }
        }}
        onCancel={() => setOpenFrom(false)}
      />
      
      {/* TO DATE PICKER */}
      <DatePicker
        modal
        open={openTo}
        date={toDate || new Date()}
        mode="date"
        minimumDate={fromDate || undefined}
        onConfirm={(date) => {
          setOpenTo(false);
          setToDate(date);
        }}
        onCancel={() => setOpenTo(false)}
      />
      
      
      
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
        <AllLeadBox1 type='Buy' tab='followup' fld_name={fldName} fld_value={field} from_date={fromDate} to_date={toDate} search={search} listData={buyData} chooseMessage={chooseMessage} navigation={navigation} pageName='Nextleads' ></AllLeadBox1>
      )
          }
    {selected==='rent' && (
         <AllLeadBox1 type='Rent'tab='followup' fld_name={fldName} fld_value={field}  from_date={fromDate} to_date={toDate} search={search} listData={rentData} chooseMessage={chooseMessage} navigation={navigation} pageName='Nextleads' ></AllLeadBox1>
    )
          } 
          {selected==='pg' && (
          <AllLeadBox1 type='PG' tab='followup' fld_name={fldName} fld_value={field} from_date={fromDate} to_date={toDate} search={search} listData={pgData} chooseMessage={chooseMessage} navigation={navigation} pageName='Nextleads' ></AllLeadBox1>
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
    paddingTop:15,
    marginBottom:5,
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
    paddingBottom:10,
    borderBottomColor: '#000',
    borderBottomWidth: 2,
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
   headerContainer: {
    backgroundColor: '#fff',
    paddingTop: 8,
    paddingBottom: 12,
    paddingHorizontal: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  titleWrapper: {
    flex: 1,
    alignItems: 'center',
    marginLeft: -25, // shift left to visually center around icon
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
 filterCard: {
  backgroundColor: '#fff',
  padding: 6,
  marginTop: 6,
  borderRadius: 12,
  elevation: 3,
  marginHorizontal: 16,
},

/* ROW 1: From / To + Clear */
rowTop: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: 10,
},

dateButtonBig: {
  flex: 4.5,                  // ⬅️ very wide date inputs
  paddingVertical: 10,
  paddingHorizontal: 12,
  borderWidth: 1,
  borderColor: '#ddd',
  borderRadius: 10,
  backgroundColor: '#FAFAFA',
  overflow: 'hidden',         // icon stays inside
},

dateContentRight: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between', // text left, icon right
},

dateValue: {
  fontSize: 14,
  fontWeight: '600',
  color: '#111',
},

dateSeparatorSmall: {
  fontSize: 14,
  color: '#999',
  marginHorizontal: 2,        // ⬅️ very small space for arrow
},

clearIconButton: {
  width: 36,
  height: 36,
  borderRadius: 18,
  backgroundColor: '#fff',
  borderWidth: 1,
  borderColor: '#ddd',
  alignItems: 'center',
  justifyContent: 'center',
  marginLeft: 4,               // small gap from To date
  flexShrink: 0,
},


/* ROW 2: Name / Mobile + Size + Search */
rowBottom: {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
},

searchInput: {
  flex: 1,             // main width
  height: 42,
  borderWidth: 1,
  borderColor: '#ddd',
  borderRadius: 10,
  paddingHorizontal: 12,
  fontSize: 14,
  backgroundColor: '#FAFAFA',
  color: '#000',
},
clearIconButton1: {
  width: 30,
  height: 30,
  borderRadius: 14,
  backgroundColor: '#fff',     // default for clear
  borderWidth: 1,
  borderColor: '#ddd',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
},


placeholderStyle: {
  fontSize: 13,
  color: '#888',
},

selectedTextStyle: {
  fontSize: 13,
  color: '#000',
},

containerStyle: {
  borderRadius: 10,
},

dropdown: { flex: 1.1, height: 42, borderColor: '#ddd', borderWidth: 1, borderRadius: 8, paddingHorizontal: 8 },
  placeholderStyle: { fontSize: 12, color: '#888' },
  selectedTextStyle: { fontSize: 12, color: '#000' },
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
   itemTextStyle:{
    color:'#000',
    height:30,
    marginTop:-8,
    fontSize:14,
    //fontWeight:'500'
  },
});


