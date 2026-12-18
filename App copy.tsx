// App.js
import React,{useEffect} from 'react';
import BootSplash from "react-native-bootsplash";

import { enableScreens } from 'react-native-screens';
enableScreens(); // Must be called before using NavigationContainer
import { Alert } from 'react-native';


import {Navigator} from './src/navigation/navigator';
import messaging from '@react-native-firebase/messaging';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { NavigationContainer, DrawerActions } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();

// Screens
const HomeScreen = () => <View style={styles.screen}><Text>🏠 Home</Text></View>;
const ProfileScreen = () => <View style={styles.screen}><Text>👤 Profile</Text></View>;
const SettingsScreen = () => <View style={styles.screen}><Text>⚙️ Settings (Drawer only)</Text></View>;

// Hamburger for header
const Hamburger = ({ navigation }) => (
  <TouchableOpacity onPress={() => navigation.dispatch(DrawerActions.openDrawer())} style={{ marginLeft: 10 }}>
    <Text style={{ fontSize: 22 }}>☰</Text>
  </TouchableOpacity>
);

// Bottom Tabs (Home + Profile only)
function BottomTabs({ navigation }) {
  return (
    <Tab.Navigator screenOptions={{ headerLeft: () => <Hamburger navigation={navigation} /> }}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// Drawer (Tabs + Settings)
function DrawerNavigator() {
  return (
    <Drawer.Navigator>
      <Drawer.Screen name="Tabs" component={BottomTabs} options={{ headerShown: false }} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
    </Drawer.Navigator>
  );
}


export default function App() {




  useEffect(() => {
    const init = async () => {

      // …do multiple sync or async tasks
    };

    init().finally(async () => {
      await BootSplash.hide({ fade: true });
      console.log("BootSplash has been hidden successfully");
    });
  }, []);
  return (
      <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <DrawerNavigator />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  drawerTitle: { fontSize: 20, fontWeight: 'bold', marginLeft: 20, marginBottom: 20 },
  drawerItem: { fontSize: 18, marginLeft: 20, marginVertical: 10 }
});