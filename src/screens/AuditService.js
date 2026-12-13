import React, {useState, useEffect,useContext} from 'react';
import {
  SafeAreaView,
  View, Text, FlatList, TextInput, TouchableOpacity, 
  StyleSheet, Platform, Linking, Alert
} from 'react-native';


import ServiceBox1 from '../components/ServiceBox1';
import {AuthStore} from '../store/auth';
import axios from 'axios';
import {BASE_URL} from '../store/url';
import { useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import moment from 'moment';


  export  const AuditService = ({navigation,route}) => {
    const { titleShown } = route?.params ?? {};

    const isFocused = useIsFocused();
    const [load, setLoad] = useState(true);
    const [listData, setListData] = useState([]);
    const [userType, setUserType] = useState(3);
    
    const {
      state: {customConfig,jwt,select_tech},
    } = AuthStore;
   
    const [search, setSearch] = useState('');
   

      const [auditData, setAuditData] = useState([]);


  const filteredData = auditData.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.label}>CUSTOMER</Text>
          <Text style={styles.customerName}>{item.name}
            
          </Text>
        </View>
        <View><TouchableOpacity onPress={() => Linking.openURL('tel:' + item.mobile)}>
                      <Icon name="call" size={18} color="#007AFF" />
           </TouchableOpacity></View>
        <View style={[styles.statusBadge, styles.bgWarning]}>
          <Text style={[styles.statusText, styles.txtWarning]}>
            Pending
          </Text>
        </View>
      </View>

      <View style={styles.grid}>
        <View style={styles.gridItem}>
          <Text style={styles.label}>AUDIT DATE</Text>
          <Text style={styles.value}>📅 {item.audit_date}</Text>
        </View>
        <View style={styles.gridItem}>
          <Text style={styles.label}>ADDRESS</Text>
          <Text style={styles.value}>{item.address}</Text>

        </View>
      </View>

      <TouchableOpacity style={styles.footerAction} onPress={() => navigation.navigate('AuditWeb', { 
    url: item.audit_link
  })}>
        <Text style={styles.actionText}>Complete Audit</Text>
        <Icon name="chevron-forward" size={18} color="#007AFF" />
      </TouchableOpacity>
    </View>
  );


    
    useEffect(() => {
      if(isFocused){ 
        setLoad(true);
      try {
        const params = JSON.stringify({
          "jwt": jwt,
           "team_id":select_tech,
          });
           console.log(params);
             console.log('ddd audit');
           axios.post(`${BASE_URL}/auditReport`, params,customConfig).then(response => {
            if(response.data.status===200){
              console.log(response.data);
              setAuditData(response.data.audit);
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

    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.container}>
      {/* Search Header */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Icon name="search" size={20} color="#8E8E93" />
          <TextInput 
            placeholder="Search customer..." 
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
             placeholderTextColor='#000'
          />
        </View>
      </View>

      <FlatList
        data={filteredData}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16 }}
      />
    </View>
    </SafeAreaView>
    );
};
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F7' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  searchSection: { backgroundColor: '#FFF', padding: 15, borderBottomWidth: 1, borderBottomColor: '#E5E5EA' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F2F2F7', borderRadius: 10, paddingHorizontal: 12, height: 45 },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16, color: '#000' },
  card: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  label: { fontSize: 10, fontWeight: '800', color: '#8E8E93', marginBottom: 2 },
  customerName: { fontSize: 17, fontWeight: '700', color: '#1C1C1E' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 12, borderRadius: 6 },
  statusText: { fontSize: 11, fontWeight: '800' },
  grid: { flexDirection: 'row', paddingVertical: 12, borderTopWidth: 1, borderTopColor: '#F2F2F7' },
  gridItem: { flex: 1 },
  value: { fontSize: 14, fontWeight: '600',color: '#000' },
  footerAction: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F2F2F7' },
  actionText: { color: '#007AFF', fontWeight: '700', fontSize: 15 },
  bgSuccess: { backgroundColor: '#E8F5E9' }, txtSuccess: { color: '#2E7D32' },
  bgWarning: { backgroundColor: '#FFF3E0' }, txtWarning: { color: '#E65100' },
  primaryBtn: { backgroundColor: '#007AFF', padding: 15, borderRadius: 12, marginTop: 20, width: '100%' },
  primaryBtnText: { color: '#FFF', textAlign: 'center', fontWeight: '700', fontSize: 16 },
  title: { fontSize: 22, fontWeight: '700', marginTop: 20 },
  subtitle: { textAlign: 'center', color: '#8E8E93', marginTop: 10 }

});


