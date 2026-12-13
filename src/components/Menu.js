import {View, Text, Pressable, TouchableOpacity,Image} from 'react-native';
import React from 'react';
import styles from '../styles';
import {AuthStore} from '../store/auth';

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { DrawerContentScrollView ,DrawerItem} from '@react-navigation/drawer';


const Menu = (props) => {

  return (
  <DrawerContentScrollView {...props}>
 
    <View style={styles.menu}>
      <View style={styles.menuTop}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          
          <Text style={{...styles.headerText, fontSize: 24,color: '#c31a2f',fontFamily:'Poppins-Regular'}}>FollowUp<Text style={{ color: '#404040',fontFamily:'Poppins-Regular', }}> Leads</Text></Text>
        </View>
      </View>



      <View style={styles.menuOptions}>
        <Text style={{...styles.headerText2, fontSize: 18,color: '#c31a2f'}}>  Welcome, {AuthStore.state.user}</Text>

       <DrawerItem
        label="Configure Permission"
        labelStyle={{ fontWeight: 'bold' }} // ← make label bold
        icon={({ color, size }) => (
           <MaterialIcons name="settings" size={24} color='#000' />
       )}
          onPress={() => {props.navigation.navigate('PermissionChecklist')}}>

          
        </DrawerItem>
        <View style={styles.underline} />

        <DrawerItem
        label="Home"
        labelStyle={{ fontWeight: 'bold' }} // ← make label bold
        icon={({ color, size }) => (
          <MaterialIcons name="home" size={24} color='#000' />
        )}
          onPress={() => {props.navigation.navigate('Home', { screen: 'Dashboard' })}}>
          
        </DrawerItem>
        <View style={styles.underline} />

         <DrawerItem
        label="Tomorrow Leads"
        labelStyle={{ fontWeight: 'bold' }} // ← make label bold
        icon={({ color, size }) => (
             <MaterialIcons name="today" size={24} color='#000' />

        )}
          onPress={() => {props.navigation.navigate('Home', { screen: 'Tleads' })}}>
          
        </DrawerItem>
        <View style={styles.underline} />


         <DrawerItem
        label="All Leads"
        labelStyle={{ fontWeight: 'bold' }} // ← make label bold
        icon={({ color, size }) => (
          <MaterialIcons name="grid-on" size={24} color='#000' />
        )}
          onPress={() => {props.navigation.navigate('Home', { screen: 'Allleads' })}}>
          
        </DrawerItem>
        <View style={styles.underline} />

         <DrawerItem
        label="Pending Leads"
        labelStyle={{ fontWeight: 'bold' }} // ← make label bold
        icon={({ color, size }) => (
           <MaterialIcons name="remove-circle" size={24} color='#000' />
       )}
          onPress={() => {props.navigation.navigate('Home', { screen: 'Pending' })}}>
          
        </DrawerItem>

      
        <View style={styles.underline} />


         <DrawerItem
        label="Updated Leads"
        labelStyle={{ fontWeight: 'bold' }} // ← make label bold
        icon={({ color, size }) => (
           <MaterialIcons name="update" size={24} color='#000' />
       )}
          onPress={() => {props.navigation.navigate('Upleads')}}>

          
        </DrawerItem>
        <View style={styles.underline} />



    <DrawerItem
        label="Next Followups"
        labelStyle={{ fontWeight: 'bold' }} // ← make label bold
        icon={({ color, size }) => (
          <MaterialIcons name="call"  size={24} color='#000'/>
        )}
          onPress={() => {props.navigation.navigate('Nextleads')}}>
          
        </DrawerItem>

    <View style={styles.underline} />



         <DrawerItem
        label="Converted Leads"
        labelStyle={{ fontWeight: 'bold' }} // ← make label bold
        icon={({ color, size }) => (
           <MaterialIcons name="today" size={24} color='#000' />
       )}
          onPress={() => {props.navigation.navigate('Converted')}}>
          
        </DrawerItem>
        <View style={styles.underline} />

 {(AuthStore.state.customlink_label) && 
 <>
         <DrawerItem
        label={AuthStore.state.customlink_label}
        labelStyle={{ fontWeight: 'bold' }} // ← make label bold
        icon={({ color, size }) => (
           <MaterialIcons name="today" size={24} color='#000' />
       )}
          onPress={() => {props.navigation.navigate('CustomWeb')}}>
          
        </DrawerItem>
        <View style={styles.underline} />
</>
}
    


{(AuthStore.state.userType!==3) && 
<>
<DrawerItem
        label="All Listing"
        labelStyle={{ fontWeight: 'bold' }} // ← make label bold
        icon={({ color, size }) => (
          <MaterialIcons name="format-list-bulleted"  size={24} color='#000' />
        )}
          onPress={() => {props.navigation.navigate('SellList')}}>
          
        </DrawerItem>

        <View style={styles.underline} />

      
  </>
}
{(AuthStore.state.userType===3) && 
<>
<DrawerItem
  label="Happy Customers"
  labelStyle={{ fontWeight: 'bold' }} // ← make label bold
  icon={({ color, size }) => (
    <MaterialIcons name="sentiment-satisfied-alt" size={24} color="#000" />
  )}
  onPress={() => {
    props.navigation.navigate('HappyCustomer');
  }}
/>

<View style={styles.underline} />

<DrawerItem
  label="Quotations"
  labelStyle={{ fontWeight: 'bold' }} // ← make label bold
  icon={({ color, size }) => (
    <MaterialIcons name="request-quote" size={24} color="#000" />
  )}
  onPress={() => {
    props.navigation.navigate('Quotations');
  }}
/>

<View style={styles.underline} />

<DrawerItem
  label="Todo List"
  labelStyle={{ fontWeight: 'bold' }} // ← make label bold
  icon={({ color, size }) => (
    <MaterialIcons name="check-box" size={24} color="#000" />
  )}
  onPress={() => {
    props.navigation.navigate('TodoBoardScreen');
  }}
/>

<View style={styles.underline} />

      
  </>
  
}
    <DrawerItem
        label="My Team"
        labelStyle={{ fontWeight: 'bold' }} // ← make label bold
        icon={({ color, size }) => (
          <MaterialIcons name="person"  size={24} color='#000'/>
        )}
          onPress={() => {props.navigation.navigate('Myteam')}}>
          
        </DrawerItem>

        <View style={styles.underline} />


      <DrawerItem
        label="Logout"
        labelStyle={{ fontWeight: 'bold' }} // ← make label bold
        icon={({ color, size }) => (
          <MaterialIcons name="exit-to-app"  size={24} color='#000' />
        )}
         onPress={() => {AuthStore.logout();}}>
          
        </DrawerItem>

        <View style={styles.underline} />



      </View>
    </View>
  </DrawerContentScrollView>

  );
};

export default Menu;
