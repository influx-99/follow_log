import React, {useState, useEffect} from 'react';
import {View, Text, Pressable, Image,TouchableOpacity,StyleSheet,StatusBar,Dimensions} from 'react-native';

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';


import {AuthStore} from '../store/auth';
import {observer} from 'mobx-react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import DropDownPicker from "react-native-dropdown-picker";

import { Dropdown } from 'react-native-element-dropdown';
import {useNavigationState,DrawerActions,useNavigation} from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
export const Header = observer(({navigation,route}) => {

  const [adminData, setAdminData] = useState('');
  const [currentValue1, setCurrentValue1] = useState('');
  const [items, setItems] = useState(AuthStore.state.teamArray);
  const [selectTeam, setSelectTeam] = useState(0);
  const [isFocus, setIsFocus] = useState(false);
  const insets = useSafeAreaInsets(); 
  const [selectTech, setSelectTech] = useState(0);
  const [techValue, setTechValue] = useState('');
  const [tech, setTech] = useState(AuthStore.state.techArray);

const {
      state: {customConfig,jwt,select_team,profileimg,select_tech},
    } = AuthStore;

  useEffect(() => {

    console.log('header call');
    setItems(AuthStore.state.teamArray);
      }, [AuthStore.state.teamArray]);

    useEffect(() => {
      setCurrentValue1(select_team)
      }, [select_team]);


      //////tech/////

    useEffect(() => {
    console.log('header call tech');
    console.log(AuthStore.state.techArray);
    setTech(AuthStore.state.techArray);
    }, [AuthStore.state.techArray]);

       useEffect(() => {
         setTechValue(select_tech)
      }, [select_tech]);
      ///////////////
  useEffect(() => {

  async function fetchData() {

    await AsyncStorage.getItem('user').then((islogin) => {
      let parsed = JSON.parse(islogin); 
        setAdminData(parsed.business);
        //setItems(parsed.team_list);
        setSelectTeam(parsed.select_team);
        setSelectTech(parsed.select_tech);


    }).catch((error) => {
      console.log(error)
  })
}

fetchData()
  }, []);

  const currentRoute = useNavigationState(state => {
    const route = state.routes[state.index];
    return route.name;
  });


  return (
<View style={[styles.headerContainer, { paddingTop: insets.top }]}>
      <View style={styles.headerContent}>
        
         {AuthStore.state.user_role!==2 && 
        <View style={styles.leftColumn}>
          <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())}>
            <MaterialIcons name='menu' color='black' size={32} />
          </TouchableOpacity></View>}

        {/* CENTER: Expanded width */}
        <View style={styles.centerColumn}>
           <Image
            style={styles.logo}
            resizeMode={'contain'}
            source={
              profileimg
                ? { uri: profileimg }
                : require('../../assets/icons/logo.png')
            }
          />
        
          <View style={styles.dropdownWrapper}>
             {
            (AuthStore.state.user_role!==2)?
              items && items.length  ? (
              <Dropdown
                style={styles.dropdown}
                placeholderStyle={styles.placeholderStyle}
                selectedTextStyle={styles.selectedTextStyle}
                inputSearchStyle={styles.inputSearchStyle}
                itemTextStyle={styles.itemTextStyle}
                itemContainerStyle={styles.itemContainerStyle}
                containerStyle={styles.containerStyle}
                data={items}
                labelField="label"
                valueField="value"
                placeholder={adminData}
                value={currentValue1}
                onChange={item => {
                  setCurrentValue1(item.value);
                  AuthStore.selectTeam({ value: item.value });
                  navigation.navigate(currentRoute, { select_value: item.value });
                }}
              />
            ) : (
              <View style={styles.centerTextWrapper}>
                <Text
                  style={styles.centerText}
                  numberOfLines={1}
                >
                  {adminData}
                </Text>
              </View>
            ):<>
        { (tech && tech.length)?<>
          <View>
          <Dropdown
          style={[styles.dropdown]}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          inputSearchStyle={styles.inputSearchStyle}
          itemTextStyle={styles.itemTextStyle}
          itemContainerStyle={styles.itemContainerStyle}
          containerStyle={styles.containerStyle}
          data={tech}
          dropdownPosition="bottom"
          //search
          maxHeight={200}
          labelField="label"
          valueField="value"
          placeholder={adminData}
          searchPlaceholder="Search..."
          value={techValue}
          setValue={val=> setTechValue(val)}
          onFocus={() => setIsFocus(true)}
          onBlur={() => setIsFocus(false)}
          onChange={item => {
          setTechValue(item.value)
           AuthStore.selectTech({'value':item.value});
            navigation.navigate(currentRoute, {'select_value': item.value});
           
          }}
          
        />
        </View></>:<><Text style={[styles.headerText, { color: '#1B3B62',fontSize:14,textAlign:'center',fontWeight:'bold' }]}>
          {adminData}</Text></>}
            </>}




          </View>

        </View>

        {/* RIGHT: Fixed width */}
        <View style={styles.rightColumn}>
           {AuthStore.state.user_role!==2 ?
          <TouchableOpacity
            onPress={() => navigation.navigate(AuthStore.state.userType === 3 ? 'NewleadGeneral' : 'Newlead')}
            style={styles.addLeadButton}
          >
            <Text style={styles.addLeadText}>Add Lead</Text>
          </TouchableOpacity>:<><TouchableOpacity
         // onPress={() => navigationRef.navigate('Newlead')}
          onPress={() => {AuthStore.logout();}}
          style={{
            flexDirection: 'row',
            width: 20,
            height: 20,
            marginHorizontal: 30,
          }}>
            <Text
              style={{
                backgroundColor: '#E53935',
                color: '#fff',
                width: 92,
                height: 30,
                top: -4,
                right: 40,
                textAlign: 'center',
                borderRadius: 20,
                fontSize: 16,
                paddingTop:3,
                fontFamily: 'Poppins-SemiBold',
                fontWeight:'700',
                
              }}>Logout</Text>
        </TouchableOpacity></>}


        </View>

      </View>
</View>
  );
});

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: '#ffffff',
    width: SCREEN_WIDTH, // Force full device width
    zIndex: 1000,
    // Shadow for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    // Elevation for Android
    elevation: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerContent: {
    width: '100%',
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  leftColumn: {
    width: 25, // Fixed width so it doesn't squeeze the center
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  centerColumn: {
    flex: 1, // THIS IS THE FIX: Takes all remaining space
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 5,
  },
  rightColumn: {
    width: 100, // Fixed width for the button
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  logo: {
    width: 40,
    height: 40,
    marginRight: 2,
  },
  dropdownWrapper: {
    justifyContent: 'center',
    flex: 1, // Ensures the dropdown fills the centerColumn
    zIndex: 5000, // Critical for iOS dropdown list visibility
  },
  dropdown: {
    height: 38,
    width: '100%', // Fills the wrapper
    borderColor: '#c31a2f',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    backgroundColor: '#fff',
  },
  addLeadButton: {
    backgroundColor: '#c31a2f',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    width: '100%',
  },
  addLeadText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  selectedTextStyle: {
    color:'#c31a2f',
    fontWeight:'500',
    textAlign:'center',
     fontSize:14,
    
  },
   selectedItemStyle: {
    backgroundColor: '#c31a2f',
 },
  
  itemTextStyle:{
    color:'#000',
    height:35,
    marginTop:-8,
    fontSize:14,
    fontWeight:'500',
    textAlign:'center'
  },
  itemContainerStyle:{
    // marginTop:-8,
     backgroundColor:'#fff',
     borderColor: '#c31a2f',
     //borderBottomWidth: 0.5,
     borderWidth: 0.5,
     height:40,
   
  },
  containerStyle:{
    //backgroundColor:'#fff',
    borderColor: '#c31a2f',
    borderWidth: 0.5,
     zIndex: 9999,
  elevation: 10,
  
 },
 centerTextWrapper: {
  flex: 1,                 // Takes full available width
  justifyContent: 'center',
  alignItems: 'center',    // Horizontally center
},

centerText: {
  fontSize: 14,
  fontWeight: '600',
  textAlign: 'center',     // Ensures text is centered inside
   color:'#c31a2f',
},
  placeholderStyle: {
    color:'#c31a2f',
    fontSize:14,
   },
});

