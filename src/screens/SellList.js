import React, {useState, useEffect,useContext} from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  UIManager,
  LayoutAnimation, // Added for smooth transition.
  Platform,
} from 'react-native';


import SellBox from '../components/SellBox';

import {AuthStore} from '../store/auth';
import axios from 'axios';
import {BASE_URL} from '../store/url';
import { useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons'; // or FontAwesome
import { Dropdown } from 'react-native-element-dropdown';


  export  const SellList = ({navigation,route}) => {
    const isFocused = useIsFocused();
    const [load, setLoad] = useState(true);
    const [selected, setSelected] = useState('sell');
    const [sellData, SetSellData] = useState([]);
    const [rentData, SetRentData] = useState([]);
    const [pgData, SetPgData] = useState([]);
    const [total, setTotal] = useState([]);
    const [userType, setUserType] = useState(3);
    // --- Textbox States ---
    const [search, setSearch] = useState('');
    const [budget, setBudget] = useState('');
    const [size, setSize] = useState('');
   const [propDetail, setPropDetail] = useState(null);
    const [buildingStatus, setBuildingStatus] = useState(null);
    const [type, setType] = useState(null);
    const [category, setCategory] = useState(1); // Default

    // --- Dropdown States ---
    const [statusData, setStatusData] = useState([]);
    const [detail, setDetail] = useState([]);
    const [items, setItems] = useState([]);
    const propDetailData = [{ label: 'Residential', value: 1 }, { label: 'Commercial', value: 2 }];

    const [showFilter, setShowFilter] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(false);
  // Enable LayoutAnimation for Android
  if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }

    const {
      state: {customConfig,jwt,select_team},
    } = AuthStore;
  

    const chooseMessage = (message) => {
  
    };
   
        
const searchLiist = async (click_search=0) => {
    
    setLoad(true);
     setRefreshTrigger(false)
     let payload = {
        "jwt": jwt,
        "team_id": select_team,
      };
   
    try {
       if(click_search===1){
        setRefreshTrigger(true)
        setShowFilter(!showFilter)
        payload = {
          ...payload,
          "name": search,
          "type": category, // Simplified: use direct state
          "size": category === 1 ? type : size,
          "budget": budget,
          "prop_detail": propDetail,
          "building_status": buildingStatus,
        };
    }


     

      console.log(payload)

      const response = await axios.post(`${BASE_URL}/listing`, payload, customConfig);

      if (response.data.status === 200) {
        console.log(response)
              SetSellData(response.data.sell);
              SetRentData(response.data.rent);
              SetPgData(response.data.pg);
              setTotal(response.data.total)
              setStatusData(response.data.building_status)
              setDetail(response.data.prop_detail)
  
      }
    } catch (err) {
      console.error("Search Error:", err);
    } finally {
      setLoad(false);
     // toggleFilter()
    }
  };

  // Initial Load
  
  useEffect(() => {
  const prepareData = async () => {
    try {
      // 1. Fetch User Data first
      const islogin = await AsyncStorage.getItem('user');
      if (islogin) {
        let parsed = JSON.parse(islogin);
        // Update states
        setItems(parsed.property_type);
        setUserType(parsed.user_type)
      }
    } catch (error) {
      console.log("Initialization Error:", error);
    }
  };

  if (isFocused) {
    prepareData();
     searchLiist();
  }
}, [isFocused]);



  /**
   * Clear Filters
   * Sets the state to empty, but passes "" directly to the function
   * because state updates are asynchronous.
   */

  
const clearFilters = () => {
    setSearch('');
    setBudget('');
    setSize('');
    setPropDetail(null);
    setBuildingStatus(null);
    setType(null);
   // setCategory(null)
    //setCategory(null);
  //LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  searchLiist();
  setShowFilter(!showFilter)


  };
const isFilterActive = search || budget || size || propDetail || buildingStatus || type || category ;
    

    
    const chooseValue = (val) => {
      setSelected(val)
    };

const toggleFilter = () => {
    LayoutAnimation.configureNext({
    duration: 150,
    create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
    update: { type: LayoutAnimation.Types.easeInEaseOut },
    delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
  });
    setShowFilter(!showFilter);


  };
  
const handleCategoryChange = (val) => {
    setCategory(val);
    setPropDetail(null); // Reset detail when switching Res/Com
    //searchLiist(false, val); // Fetch data for new category
  };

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

  return (

    <SafeAreaView style={{ flex: 1 }}>

       <View style={stylesList.headerContainer}>
                        <View style={stylesList.row}>
                          <TouchableOpacity onPress={() => navigation.goBack()} style={{marginTop:5}}>
                            <MaterialIcons name="arrow-back" size={25} color="#000" />
                          </TouchableOpacity>
      
                          <View style={stylesList.titleWrapper}>
                            <Text style={styles.titleForm}>All Listing</Text>
                          </View>
                        </View>
                      </View>

                {/* TOGGLE BUTTON */}
                <TouchableOpacity style={stylesList.toggleHeader}  onPress={(e) => toggleFilter()} >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Icon name="filter-variant" size={20} color="#c31a2f" />
                    <Text style={stylesList.toggleTitle}>Search Filters</Text>
                  </View>
                  <Icon name={showFilter ? "chevron-up" : "chevron-down"} size={24} color="#666" />
                </TouchableOpacity>
                {showFilter && (
                  <View style={stylesList.filterCard}>


                    {/* 1. RESIDENTIAL / COMMERCIAL TOGGLE (Now inside filter) */}
                    <View style={stylesList.innerTabContainer}>
                      {propDetailData.map((item) => (
                        <TouchableOpacity 
                          key={item.value}
                          style={[stylesList.innerTab, category === item.value && stylesList.activeInnerTab]}
                          onPress={() => handleCategoryChange(item.value)}
                        >
                          <Text style={[stylesList.innerTabText, category === item.value && stylesList.activeInnerTabText]}>
                            {item.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>


                    
                    {/* ROW 1: TWO TEXTBOXES (Budget & Size) */}
                    <View style={[stylesList.searchClearRow, { marginBottom: 10 }]}>

                       {category===1 ?
                        <Dropdown
                        style={stylesList.dropdown}
                        placeholderStyle={stylesList.placeholderStyle}
                        selectedTextStyle={stylesList.selectedTextStyle}
                        itemContainerStyle={stylesList.itemContainerStyle}
                        itemTextStyle={stylesList.itemTextStyle}
                        containerStyle={stylesList.containerStyle}
                        data={items}
                        labelField="label"
                        valueField="value"
                        placeholder="Size"
                        value={type}
                        onChange={item => setType(item.value)}
                      />:
                      <TextInput
                        style={stylesList.searchInput}
                        value={size}
                        onChangeText={setSize}
                        placeholder="Size (Sq.Ft)"
                        keyboardType="numeric"
                        placeholderTextColor="#888"
                      />}


                      <TextInput
                        style={[stylesList.searchInput, { marginLeft: 6 }]}
                        value={budget}
                        onChangeText={setBudget}
                        placeholder="Demand"
                        keyboardType="numeric"
                        placeholderTextColor="#888"
                      />
                       {budget !== '' && (
                                  <View style={stylesList.absoluteLabelBox}>
                                    <Text style={stylesList.shortLabel}>
                                      {getSuperShort(budget)}
                                    </Text>
                                  </View>
                                )}
                     

                      

                    </View>

                    {/* ROW 2: THREE DROPDOWNS (Prop Detail, Building Status, Type) */}
                    <View style={[stylesList.searchClearRow, { marginBottom: 10 }]}>
                      <Dropdown
                        style={stylesList.dropdown}
                        placeholderStyle={stylesList.placeholderStyle}
                        selectedTextStyle={stylesList.selectedTextStyle}
                        itemContainerStyle={stylesList.itemContainerStyle}
                        itemTextStyle={stylesList.itemTextStyle}
                        containerStyle={stylesList.containerStyle}
                        data={detail}
                        labelField="label"
                        valueField="value"
                        placeholder="Property Detail"
                        value={propDetail}
                        onChange={item => setPropDetail(item.value)}
                      />
                      <Dropdown
                        style={[stylesList.dropdown, { marginLeft: 6 }]}
                        placeholderStyle={stylesList.placeholderStyle}
                        selectedTextStyle={stylesList.selectedTextStyle}
                        itemContainerStyle={stylesList.itemContainerStyle}
                        itemTextStyle={stylesList.itemTextStyle}
                        containerStyle={stylesList.containerStyle}
                        data={statusData}
                        labelField="label"
                        valueField="value"
                        placeholder="Building Status"
                        value={buildingStatus}
                        onChange={item => setBuildingStatus(item.value)}
                      />
                    
                    </View>

                    {/* ROW 3: SEARCH + CLEAR (Now in last) */}
                    <View style={stylesList.searchClearRow}>
                      <TextInput
                        style={stylesList.searchInput}
                        value={search}
                        onChangeText={setSearch}
                        placeholder="Name / Mobile / Location"
                        placeholderTextColor="#888"
                      />
                      <TouchableOpacity 
                        style={stylesList.searchButton} 
                        onPress={() => searchLiist(1)}
                      >
                        {load ? (
                          <ActivityIndicator color="#fff" size="small" />
                        ) : (
                          <Icon name="magnify" size={20} color="#fff" />
                        )}
                      </TouchableOpacity>
                      
                      <TouchableOpacity 
                        disabled={!isFilterActive}
                        style={[stylesList.clearButtonInline, !isFilterActive && { opacity: 0.4 }]}
                        onPress={clearFilters}
                      >
                        <Text style={stylesList.clearButtonText}>Clear</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

{(userType!==3) && 
<View style={stylesList.switch}>
        <Pressable
          onPress={() => chooseValue('sell')}
          style={
            selected === 'sell' ? stylesList.switchBtnSelected : stylesList.switchBtn
          }>
          <Text
            style={
              selected === 'sell'
                ? stylesList.switchTextSelected
                : stylesList.switchText
            }>
            SELL({total.sell})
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
          onPress={() => chooseValue('PG')}
          style={
            selected === 'PG' ? stylesList.switchBtnSelected : stylesList.switchBtn
          }>
          <Text
            style={
              selected === 'PG'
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

    
      {selected==='sell' && (
        <SellBox name={search} category={refreshTrigger? category:null} size={category===1 ?type:size} budget={budget} prop_detail={propDetail} building_status={buildingStatus}  type='Sell' listData={sellData} chooseMessage={chooseMessage} navigation={navigation} pageName='Sell' ></SellBox>
      )
          }
    {selected==='rent' && (
         <SellBox name={search}  category={refreshTrigger? category:null}  size={category===1 ?type:size} budget={budget} prop_detail={propDetail} building_status={buildingStatus} type='Rent' listData={rentData} chooseMessage={chooseMessage} navigation={navigation} pageName='Rent' ></SellBox>
    )
          } 
          {selected==='PG' && (
          <SellBox name={search}  category={refreshTrigger? category:null}  size={category===1 ?type:size} budget={budget} prop_detail={propDetail} building_status={buildingStatus} type='PG' listData={pgData} chooseMessage={chooseMessage} navigation={navigation} pageName='Pg' ></SellBox>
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
toggleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 12,
    marginHorizontal: 10,
    marginTop: 5,
    borderRadius: 8,
    elevation: 2,
  },
  toggleTitle: {
    marginLeft: 8,
    fontWeight: '700',
    color: '#333',
    fontSize: 15,
  },
  filterCard: {
    backgroundColor: '#fff',
    padding: 12,
    marginHorizontal: 10,
    marginTop: 5,
    borderRadius: 10,
    elevation: 3,
  },
  searchClearRow: { flexDirection: 'row', alignItems: 'center' },
  searchInput: { fontSize: 12,flex: 1, height: 44, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, paddingHorizontal: 10, color: '#000' },
  searchButton: { marginLeft: 6, backgroundColor: '#c31a2f', height: 44, width: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  clearButtonInline: { marginLeft: 6, height: 44, paddingHorizontal: 12, borderRadius: 8, backgroundColor: '#F2F2F2', borderWidth: 1, borderColor: '#ccc', justifyContent: 'center' },
  clearButtonText: { fontSize: 13, fontWeight: '600', color: '#333' },
  dropdown: { flex: 1, height: 44, borderColor: '#ddd', borderWidth: 1, borderRadius: 8, paddingHorizontal: 8 },
  placeholderStyle: { fontSize: 12, color: '#888' },
  selectedTextStyle: { fontSize: 12, color: '#000' },
  innerTabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F2F2F2', // Light grey background for the toggle track
    borderRadius: 8,
    padding: 3,
    marginBottom: 12,
  },
  innerTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeInnerTab: {
    backgroundColor: '#fff', // White "pill" on grey background
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
  },
  innerTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#777',
  },
  activeInnerTabText: {
    color: '#c31a2f', // Red text for active selection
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

