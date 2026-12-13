import React, {useEffect, useState} from 'react';
import {View, Text, Image,StyleSheet,TouchableOpacity,ActivityIndicator,PermissionsAndroid,
  Platform,Alert,Linking,StatusBar,useColorScheme} from 'react-native';
import Dashboard from '../screens/Dashboard';
import Login from '../screens/Login';
import {Allleads} from '../screens/Allleads';
import {Newlead} from '../screens/Newlead';
import {NewleadGeneral} from '../screens/NewleadGeneral';

import {Leaddetail} from '../screens/Leaddetail';
import {Tleads} from '../screens/Tleads';
import {Upleads} from '../screens/Upleads';
import {Converted} from '../screens/Converted';

import {Pending} from '../screens/Pending';
import {SellList} from '../screens/SellList';
import {Nextleads} from '../screens/Nextleads';
import Mship from '../screens/Mship';
import {Myteam} from '../screens/Myteam';
import Profile from '../screens/Profile';
import {Header} from '../components/Header';
import Menu from '../components/Menu';

import DashboardService from '../screens/DashboardService';
import {ServiceDetail} from '../screens/ServiceDetail';
import {UpdateService} from '../screens/UpdateService';
import {TodayService} from '../screens/TodayService';
import {PendingService} from '../screens/PendingService';
import {DueService} from '../screens/DueService';
import {DoneService} from '../screens/DoneService';
import {OngoingService} from '../screens/OngoingService';
import {AuditService} from '../screens/AuditService';
import {AuditWeb} from '../screens/AuditWeb';
import {PermissionChecklist} from '../screens/PermissionChecklist';
import {CustomWeb} from '../screens/CustomWeb';

import {HappyCustomer} from '../screens/HappyCustomer';
import {Quotations} from '../screens/Quotations';
import {TodoBoardScreen} from '../screens/TodoBoardScreen';





import MaterialIcons from 'react-native-vector-icons/MaterialIcons';


import {AuthStore} from '../store/auth';
import {observer} from 'mobx-react';

import {createDrawerNavigator} from '@react-navigation/drawer';
import {NavigationContainer,getStateFromPath} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNavigationContainerRef} from '@react-navigation/native';

import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { showMessage,hideMessage } from "react-native-flash-message"
import VersionCheck from 'react-native-version-check';


// Navigators
const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

// Bottom Tabs
function BottomTabs({support,user_role}) {
  return (
    <Tab.Navigator
      screenOptions={({ navigation }) => ({
        header: () => <Header navigation={navigation}  />,
      })}
    >

       <Tab.Screen
                name="Dashboard"
                component={(user_role===2)? DashboardService:Dashboard}
                options={{
                   // title: 'Add New Lead/Listing',
                  headerTitle:'',
                  tabBarLabel: ({focused, color, size}) => (
                    <Text style={[{
                      color: '#000',
                      fontFamily: 'Poppins-Regular',
                      fontSize: 10,
                    }]}>
                      Home
                    </Text>
                  ),
                  tabBarIcon: ({focused}) => (
                  <MaterialIcons  size={28}    name={focused ? 'home' : 'house-siding'} color='black'  />            

                  ),
                   tabBarItemStyle: user_role === 2 ? { display: 'none' } : {},
                }}
              />
              <Tab.Screen
               name={(user_role===2)? 'Today Jobs':'Tleads'}
                component={(user_role===2)? TodayService:Tleads}
                options={{
                 // tabBarButton: () => null,
                  headerTitle:'',
                  tabBarLabel: ({focused, color, size}) => (
                    <Text style={[{
                      color: '#000',
                      fontFamily: 'Poppins-Regular',
                      fontSize: 10,
                    }]}>
                      {(user_role===2)? 'Today Jobs':'Tomorrow'}
                    </Text>
                  ),
                  tabBarIcon: ({focused}) => (
                     <MaterialIcons  size={26}    name={focused ? 'today' : 'calendar-today'} color='black'  />            
                  ),
                   tabBarItemStyle: user_role === 2 ? { display: 'none' } : {},
                }}
              />
              <Tab.Screen
                 name={(user_role===2)? 'Pending Jobs':'Allleads'}
                component={(user_role===2)? PendingService:Allleads}
                options={{
                   headerTitle:'',
                  tabBarLabel: ({focused, color, size}) => (
                    <Text style={[{
                      color: '#000',
                      fontFamily: 'Poppins-Regular',
                      fontSize: 10,
                    }]}>
                     {(user_role===2)? 'Pending':'All Leads'}
                    </Text>
                  ),
                  tabBarIcon: ({focused}) => (
                    <MaterialIcons  size={26}    name={focused ? 'grid-on' : 'grid-view'} color='black'  />
      
                    
                  ),
                   tabBarItemStyle: user_role === 2 ? { display: 'none' } : {},
                }}
              />
               <Tab.Screen
                name={(user_role===2)? 'Assigned Jobs':'Pending'}
                component={(user_role===2)? DueService:Pending}
                options={{
                   headerTitle:'',
                  tabBarLabel: ({focused, color, size}) => (
                    <Text style={[{
                      color: '#000',
                      fontFamily: 'Poppins-Regular',
                      fontSize: 10,
                      
                    }]}>
                        {(user_role===2)? 'Assigned':'Pending'}
                    </Text>
                  ),
                  tabBarIcon: ({focused}) => (
                    <MaterialIcons  size={28}    name={focused ? 'remove-circle' : 'remove-circle-outline'} color='black'  />            
      
                  ),
                   tabBarItemStyle: user_role === 2 ? { display: 'none' } : {},
      
                }}
              />
        <Tab.Screen
          name={(user_role===2)? 'Finished Jobs':'Profile'}
          component={(user_role===2)? DoneService:Profile}
          options={{
             headerTitle:'',
            headerShown: true,
            
            tabBarLabel: ({focused, color, size}) => (
              
              <Text style={[{
                color: '#000',
                fontFamily: 'Poppins-Regular',
                fontSize: 10,
              }]}>
              {(user_role===2)? 'Finished Jobs':'Support'}

              </Text>
              
            ),
            tabBarIcon: ({focused}) => (
              <MaterialIcons size={28}  name={focused ? 'people' : 'people-outline'} color='black'  />
            ),
             tabBarItemStyle: user_role === 2 ? { display: 'none' } : {},
            
          }}
        />
       

    </Tab.Navigator>
  );
}




// Drawer that wraps Tabs and Settings
function DrawerNavigator({showSupport,user_role}) {
  return (
    <Drawer.Navigator
          drawerContent={(props) => <Menu {...props} />}
        >
     <Drawer.Screen
        name="Home"
        options={{ headerShown: false }}
      >
        {(props) => <BottomTabs {...props} support={showSupport}  user_role={user_role}/>}
      </Drawer.Screen>

   <Drawer.Screen name="Converted" component={Converted}  options={({ navigation }) => ({
        header: () => <Header navigation={navigation}  />,
          headerTitle: "",
      })}/>

      

    <Drawer.Screen name="Upleads" component={Upleads}  options={({ navigation }) => ({
        header: () => <Header navigation={navigation}  />,
        headerTitle: "",
      })}/>

    
      
      <Drawer.Screen name="Nextleads" component={Nextleads}  options={({ navigation }) => ({
        header: () => <Header navigation={navigation}  />,
          headerTitle: "",
      })}/>


       <Drawer.Screen name="SellList" component={SellList}  options={({ navigation }) => ({
        header: () => <Header navigation={navigation}  />,
          headerTitle: "",
      })}/>

       <Drawer.Screen name="Myteam" component={Myteam}  options={({ navigation }) => ({
        header: () => <Header navigation={navigation}  />,
          headerTitle: "",
      })}/>



      <Drawer.Screen name="Menu" component={Menu}  options={({ navigation }) => ({
        header: () => <Header navigation={navigation}  />,
          headerTitle: "",
      })}/>

           <Drawer.Screen name="HappyCustomer" component={HappyCustomer}  options={({ navigation }) => ({
        header: () => <Header navigation={navigation}  />,
          headerTitle: "",
      })}/>
      <Drawer.Screen name="Quotations" component={Quotations}  options={({ navigation }) => ({
        header: () => <Header navigation={navigation}  />,
          headerTitle: "",
      })}/>

      <Drawer.Screen name="TodoBoardScreen" component={TodoBoardScreen}  options={({ navigation }) => ({
        header: () => <Header navigation={navigation}  />,
          headerTitle: "",
      })}/>


    </Drawer.Navigator>
  );
}


export const Navigator = observer(() => {
  const {
    state: {customTitle,customMessage,userType,isAuthenticated,page,show_support,user_role,isHydrated},
  } = AuthStore;

  // 1. Initial Load Check


    const checkAppVersion = async () => {
        try {
          const dateNow = new Date().getTime();
  
          const latestVersion =
            Platform.OS === 'ios'
              ? await fetch(
                  `https://itunes.apple.com/in/lookup?bundleId=com.followuplead&date=${dateNow}`,
                )
                  .then(r => r.json())
                  .then(res => {
                    return res?.results[0]?.version;
                  })
              : await VersionCheck.getLatestVersion({
                  provider: 'playStore',
                  packageName: 'com.followuplead',
                  ignoreErrors: true,
                });
  
          //const latestVersion =2;
          const currentVersion = VersionCheck.getCurrentVersion();
          console.log('latest', latestVersion);
          console.log('current' + currentVersion);
  
          if (latestVersion > currentVersion) {
            Alert.alert(
              'Update Required',
              'A new version of the app is available. Please update to continue using the app.',
              [
                {
                  text: 'Update Now',
                 onPress: async () => {
                  try {
                    // 1. Get the URL and wait for the promise to resolve
                    const url = Platform.OS === 'ios'
                      ? await VersionCheck.getAppStoreUrl({ appID: '6569246660' }) // REPLACE with your numeric Apple ID
                      : await VersionCheck.getPlayStoreUrl({ packageName: 'com.followuplead' });
  
                    // 2. Open the resolved string URL
                    if (url) {
                      await Linking.openURL(url);
                    }
                  } catch (error) {
                    console.error("Store URL Error:", error);
                    // Optional: Fallback to a hardcoded link if VersionCheck fails
                    Linking.openURL('https://play.google.com/store/apps/details?id=com.followuplead');
                  }
                }
                },
              ],
              {cancelable: false},
            );
          } else {
            // App is up-to-date; proceed with the app
          }
        } catch (error) {
          // Handle error while checking app version
          console.error('Error checking app version:', error);
        }
      };
  



  useEffect(() => {
  (async () => {
     //await checkAppVersion();
    await AuthStore.storeJwt();
   
  })();
}, []);

// 2. Do not render the NavigationContainer until data is ready
  if (!isHydrated) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="small" color="#c31a2f" />
      </View>
    );
  }


const linking = {
  prefixes: ['https://followupleads.in', 'followupleads://'],
  config: {
    screens: {
      Newlead: 'add',
      NewleadGeneral: 'add-general',
      Leaddetail: 'detail/:lead_id',
    },
  },
getStateFromPath: (path, options) => {
  if (path.includes('add')) {
    const params = {};
    
    // Manual parsing for Hermes
    if (path.includes('?')) {
      const queryString = path.split('?')[1];
      const pairs = queryString.split('&');
      
      pairs.forEach(pair => {
        const [key, value] = pair.split('=');
        if (key === 'phone') {
          params.phone = decodeURIComponent(value);
        }
      });
    }
    const screenName = userType === 3 ? 'NewleadGeneral' : 'Newlead';
    
    return {
      routes: [
        {
          name: screenName,
          params: params,
        },
      ],
    };
  }
  
  return getStateFromPath(path, options);
},
};

  return (
    <>
    <StatusBar hidden={false} translucent={false} // make it solid
  backgroundColor="#fff" // your theme color
  barStyle="dark-content" />
    <GestureHandlerRootView style={{ flex: 1 }}>

    <NavigationContainer linking={linking}>
                {isAuthenticated ? (
        <>
                  {(customTitle) &&
                        <View>
                            { showMessage({
                                  message: customTitle,
                                  description: customMessage,
                                  type: "warning",
                                  autoHide:false,
                                  hideOnPress:true,
                                  icon: "danger",
                                })
                              }
                            </View>
                    }

                    <Stack.Navigator screenOptions={{ headerShown: false }}>
                      <Stack.Screen name="DrawerRoot">
                          {(props) => <DrawerNavigator {...props} showSupport={show_support}  user_role={user_role} />}
                        </Stack.Screen>
                      <Stack.Screen name="Newlead" component={Newlead} options={({ navigation , route}) => ({
                        headerShown: true,
                        title: route.params?.lead_id ? 'Edit Lead' : 'Add New Lead/Listing',
                        headerTitleStyle: {
                        color: '#c31a2f',     
                        fontSize: 20,          
                      },
                      headerTitleAlign: 'center'
                      })}/>
                      <Stack.Screen name="NewleadGeneral" component={NewleadGeneral} options={({ navigation, route }) => ({
                        headerShown: true,
                        title: route.params?.lead_id ? 'Edit Lead' : 'Add New Lead',
                        headerTitleStyle: {
                        color: '#c31a2f',     
                        fontSize: 20,          
                      },
                      headerTitleAlign: 'center'
                      })}/>
                      <Stack.Screen name="Leaddetail" component={Leaddetail} 
                       options={({ navigation, route }) => ({
                         headerShown: true,
                        headerTitle: 'Lead Detail',
                        headerTitleAlign: 'center',
                        headerTitleStyle: {
                          color: '#c31a2f',
                          fontSize: 20,
                        },

                        // Custom back arrow without label
                        headerLeft: ({ canGoBack }) =>
                          canGoBack ? (
                            <TouchableOpacity
                              onPress={() => navigation.goBack()} // ✅ navigation is available here
                              style={{ paddingHorizontal: 10 }}
                            >
                              <MaterialIcons name="arrow-back" size={30} color="#000" />
                            </TouchableOpacity>
                          ) : null,

                        // Optional: arrow color default fallback
                        //headerTintColor: '#c31a2f',
                      })}/>

                       <Stack.Screen name="ServiceDetail" component={ServiceDetail} options={({ navigation }) => ({
                        headerShown: true,
                        title: 'Service Detail',
                        headerTitleStyle: {
                        color: '#1B3B62',     
                        fontSize: 20,          
                      },
                      headerTitleAlign: 'center'
                      })}/>
                      <Stack.Screen name="UpdateService" component={UpdateService} options={({ navigation }) => ({
                        headerShown: true,
                        title: 'Update Service',
                        headerTitleStyle: {
                        color: '#1B3B62',     
                        fontSize: 20,          
                      },
                      headerTitleAlign: 'center'
                      })}/>
                      <Stack.Screen name="TodayService" component={TodayService} options={({ navigation }) => ({
                        headerShown: true,
                        title: 'Today Services',
                        headerTitleStyle: {
                        color: '#1B3B62',     
                        fontSize: 20,          
                      },
                      headerTitleAlign: 'center'
                      })}/>
                        <Stack.Screen name="PendingService" component={PendingService} options={({ navigation }) => ({
                        headerShown: true,
                        title: 'Pending Services',
                        headerTitleStyle: {
                        color: '#1B3B62',     
                        fontSize: 20,          
                      },
                      headerTitleAlign: 'center'
                      })}/>
                      <Stack.Screen name="OngoingService" component={OngoingService} options={({ navigation }) => ({
                        headerShown: true,
                        title: 'Ongoing Service',
                        headerTitleStyle: {
                        color: '#1B3B62',     
                        fontSize: 20,          
                      },
                      headerTitleAlign: 'center'
                      })}/>
                        <Stack.Screen name="DueService" component={DueService} options={({ navigation }) => ({
                        headerShown: true,
                        title: 'Upcoming Services',
                        headerTitleStyle: {
                        color: '#1B3B62',     
                        fontSize: 20,          
                      },
                      headerTitleAlign: 'center'
                      })}/>
                        <Stack.Screen name="DoneService" component={DoneService} options={({ navigation }) => ({
                        headerShown: true,
                        title: 'Completed Services',
                        headerTitleStyle: {
                        color: '#1B3B62',     
                        fontSize: 20,          
                      },
                      headerTitleAlign: 'center'
                      })}/>

                        <Stack.Screen name="AuditService" component={AuditService} options={({ navigation }) => ({
                        headerShown: true,
                        title: 'Audit Report',
                        headerTitleStyle: {
                        color: '#1B3B62',     
                        fontSize: 20,          
                      },
                      headerTitleAlign: 'center'
                      })}/>

                       <Stack.Screen name="AuditWeb" component={AuditWeb} options={({ navigation }) => ({
                        headerShown: true,
                        title: 'Audit Detail',
                        headerTitleStyle: {
                        color: '#1B3B62',     
                        fontSize: 20,          
                      },
                      headerTitleAlign: 'center'
                      })}/>

                       <Stack.Screen name="PermissionChecklist" component={PermissionChecklist} options={({ navigation }) => ({
                        headerShown: true,
                        title: 'Configure Permission',
                        headerTitleStyle: {
                        color: '#1B3B62',     
                        fontSize: 20,          
                      },
                      headerTitleAlign: 'center'
                      })}/>


                       <Stack.Screen name="CustomWeb" component={CustomWeb} options={({ navigation }) => ({
                        headerShown: false,
                        title: 'Custom Detail',
                        headerTitleStyle: {
                        color: '#1B3B62',     
                        fontSize: 20,          
                      },
                      headerTitleAlign: 'center'
                      })}/>





                      <Stack.Screen name="mship" component={Mship}   
                      options={({ navigation, route }) => ({
                         headerShown: true,
                        headerTitle: 'Membership Plan',
                        headerTitleAlign: 'center',
                        headerTitleStyle: {
                          color: '#c31a2f',
                          fontSize: 20,
                        },

                        // Custom back arrow without label
                        headerLeft: ({ canGoBack }) =>
                          canGoBack ? (
                            <TouchableOpacity
                              onPress={() => navigation.goBack()} // ✅ navigation is available here
                              style={{ paddingHorizontal: 10 }}
                            >
                              <MaterialIcons name="arrow-back" size={30} color="#000" />
                            </TouchableOpacity>
                          ) : null,

                        // Optional: arrow color default fallback
                        //headerTintColor: '#c31a2f',
                      })}
                      
                      />
                      
                                        
                    </Stack.Navigator>
                      </>  
      ) : (
                  <Stack.Navigator
                    screenOptions={{
                      headerShown: false,
                    }}
                    initialRouteName="login">
                    <Stack.Screen name="login" component={Login} />
                    <Stack.Screen name="mship" component={Mship} />

                  </Stack.Navigator>
      
      )}

   </NavigationContainer></GestureHandlerRootView>
   </>
  );
});
const styles = StyleSheet.create({
  tabText:{
    color: '#000',
    fontFamily: 'Poppins-Regular',
    fontSize: 10,
  },
  tabTextSelect:{
    color: '#000',
    fontFamily: 'Poppins-SemiBold',
    fontSize: 10,
    fontWeight:'700'
  },
  appButtonContainer: {
    backgroundColor: "#99c96a",
    borderRadius: 14,
    paddingVertical: 5,
    paddingHorizontal: 14,
    //paddingRight:50,
    marginRight:15
  },
  appButtonText: {
    fontSize: 16,
    color: "#fff",
    alignSelf: "center",
    fontFamily: 'Poppins-SemiBold',
    fontWeight:'700',

    //textTransform: "uppercase"
  }
});
