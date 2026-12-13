import React, {useRef,useEffect, useContext, useState} from 'react';
import {
  StyleSheet,
  View,
  Text,
  Button,
  TouchableOpacity,
  Animated,
  FlatList,
  TextInput,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';

import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Icon from 'react-native-vector-icons/Ionicons';

import {AuthStore} from '../store/auth';
import axios from 'axios';
import {BASE_URL} from '../store/url';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useIsFocused} from '@react-navigation/native';
import { Modalize } from 'react-native-modalize';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function AllLeadBox1(pops) {
  const [listData, setListData] = useState([]);
  const [adminData, setAdminData] = useState([]);
  const [filteredData, setFilterData] = useState([]);

  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState([]);
  const [offset, setOffset] = useState(2);
  const [text, setText] = useState('');
  const [loaderButton, setLoaderButton] = useState(true);

  const isFocused = useIsFocused();

  const {
    state: {customConfig, jwt, select_team},
  } = AuthStore;

  
    const sendWhatsApp = (message) => {
      const phone = selectedItem?.mobile;
     // const phone = '7701993136'
      if (!phone) return;
      const url = `https://wa.me/${phone}?text=${message}`;
      Linking.openURL(url).catch(err => console.error('Error opening WhatsApp:', err));
    };
    
    const modalRef = useRef(null);
     const [selectedItem, setSelectedItem] = useState([null]);
  
  
  const openModal = (item) => {
            setSelectedItem(item); // triggers modal open in useEffect
             modalRef.current?.open();
  };
  

  async function sessData() {
    await AsyncStorage.getItem('user')
      .then(islogin => {
        let parsed = JSON.parse(islogin);
        setAdminData({allow_delete: parsed.allow_delete});
      })
      .catch(error => {
        console.log(error);
      });
  }

  useEffect(() => {
    console.log('offset' + offset);
    sessData();
    setLoaderButton(true);
    setListData(pops.listData);
  }, [pops]);

  const ListContext = React.createContext({
    list: [],
    setList: () => {},
  });

  confirmDelete = lead_id => {
    try {
      const params = JSON.stringify({
        jwt: jwt,
        lead_id: lead_id,
      });

      axios
        .post(`${BASE_URL}/deletelead`, params, customConfig)
        .then(response => {
          AuthStore.createToast(response.data.message);
          if (response.data.status === 200) {
            const newData = [...listData];
            const index = listData.findIndex(item => item.lead_id === lead_id);
            newData.splice(index, 1);
            setListData(newData);
          }
        });
    } catch (err) {
      console.log(err);
    }
  };
  const deleteItem = lead_id => {
    Alert.alert(
      'Delete',
      'Do you sure want to delele this list?',
      [
        {
          text: 'Cancel',
          onPress: () => console.log('Cancel Pressed'),
          style: 'cancel',
        },
        {text: 'OK', onPress: () => this.confirmDelete(lead_id)},
      ],
      {cancelable: false},
    );
  };

  const EmptyListMessage = ({item}) => {
    return (
      // Flat List Item
      <Text style={styles.emptyListStyle}>
        No data available at the moment!
      </Text>
    );
  };


  useEffect(() => {
    updateQuery(text);
    
  }, [listData]); // triggered when listData changes

  const getData = () => {
    setLoading(true);

      const date_from = pops.from_date
        ? `${String(pops.from_date.getDate()).padStart(2, '0')}-${String(pops.from_date.getMonth() + 1).padStart(2, '0')}-${pops.from_date.getFullYear()}`
        : null;
      const date_to = pops.to_date
        ? `${String(pops.to_date.getDate()).padStart(2, '0')}-${String(pops.to_date.getMonth() + 1).padStart(2, '0')}-${pops.to_date.getFullYear()}`
        : null;

    //&searchtxt=${text}
    console.log(`${BASE_URL}/leadsmore?page=${offset}&jwt=${jwt}&purpose=${pops.type}&tab=${pops.tab}&search=${pops.search}&date_to=${date_to}&date_from=${date_from}}&fld_name=${pops.fld_name}&fld_value=${pops.fld_value}&team_id=${select_team}`);
    fetch(
      `${BASE_URL}/leadsmore?page=${offset}&jwt=${jwt}&purpose=${pops.type}&tab=${pops.tab}&search=${pops.search}&date_to=${date_to}&date_from=${date_from}&fld_name=${pops.fld_name}&fld_value=${pops.fld_value}&team_id=${select_team}`,
    )
      //Sending the currect offset with get request
      .then(response => response.json())
      .then(responseJson => {
        //Successful response

        //Increasing the offset for the next API call

         console.log('dddd1'+responseJson.leads.length);
        if (responseJson.leads.length > 0) {
          setOffset(offset + 1);
          console.log('dddd');
          setListData([...listData, ...responseJson.leads]);
         
        } else {
          setLoaderButton(false);
        }
        setLoading(false);
      })
      .catch(error => {
        console.error(error);
      });
  };

  const renderFooter = () => {
    return (
      //Footer View with Load More button

      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.3}
          onPress={() => getData()}
          //On Click of button load more data
          style={styles.loadMoreBtn}>
          <Text style={styles.btnText}>Load More</Text>
          {loading ? (
            <ActivityIndicator color="white" style={{marginLeft: 8}} />
          ) : null}
        </TouchableOpacity>
      </View>
    );
  };
const Item = ({ item, index }) => {
  // Your original dynamic date label logic
  const dateLabel = pops.tab === 'all' 
    ? 'Add Date' 
    : (pops.tab === 'pending' && item.prop_type === 'New') 
      ? 'Add Date' 
      : (pops.tab === 'updated' || pops.tab === 'converted') 
        ? 'Updated' 
        : 'Next Date';

  const isFollowed = item.today_updated !== '0';

  return (
    <View style={[styles.card, isFollowed && styles.bgFollowedCard]}>
      {/* HEADER SECTION: Name, Source, and Actions */}
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <TouchableOpacity
            onPress={() =>
              pops.navigation.navigate('Leaddetail', {
                leadId: item.lead_id,
                pageName: pops.pageName,
              })
            }>
            <View style={styles.nameRow}>
              <Text style={styles.cardTitle}>{item.owner_name}</Text>
            
            </View>
            <View style={styles.sourceRow}>
              <View style={styles.sourceTag}>
                <Text style={styles.sourceText}>{item.source}</Text>
              </View>
               
               <View style={styles.stageTag}>
                  <Text style={styles.stageText}>{item.stage}</Text>
                </View>

                 {item.priority && (
                <View style={[styles.priorityBadge, styles.label(item.priority_cls)]}>
                  <Text style={styles.priorityText}>{item.priority}</Text>
                </View>
              )}

            </View>
          </TouchableOpacity>
        </View>

        {/* QUICK ACTIONS */}
        <View style={styles.actionGroup}>
          <TouchableOpacity 
            style={[styles.circleBtn, styles.waBtn]}
            onPress={() => (item.wa_text_arr?.length > 0) ? openModal(item) : Linking.openURL('whatsapp://send?text=' + item.wa_text + '&phone=91' + item.mobile)}
          >
            <FontAwesome name="whatsapp" size={18} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.circleBtn, styles.callBtn]}
            onPress={() => Linking.openURL('tel:' + item.mobile)}
          >
            <MaterialIcons name="call" size={18} color="#fff" />
          </TouchableOpacity>
          
         
        </View>
      </View>
 <TouchableOpacity
            onPress={() =>
              pops.navigation.navigate('Leaddetail', {
                leadId: item.lead_id,
                pageName: pops.pageName,
              })
            }>
      {/* GRID SECTION: Data in 2 columns */}
      <View style={styles.gridContainer}>
        <View style={styles.gridItem}>
          <Text style={styles.gridLabel}>{dateLabel}</Text>
          <Text style={styles.gridValue}>{item.followup}</Text>
        </View>

       

        {item.label2 && (
          <View style={styles.gridItem}>
            <Text style={styles.gridLabel}>{item.label2}</Text>
            <Text style={styles.gridValue}>{item.label2_val}</Text>
          </View>
        )}

      </View>

      {/* FOOTER: Comment */}
      {item.comment && (
        <View style={styles.commentSection}>
          <Text style={styles.commentText} numberOfLines={2}>💬 {item.comment}</Text>
        </View>
      )}
      </TouchableOpacity>
      {/* Ribbon at Bottom Right */}
      <View style={styles.ribbonContainer}>
        <Text style={styles.ribbonText}>{item.prop_type}</Text>
      </View>
    </View>
  );
};

  const updateQuery = str => {
    /////
    const excludeColumns = [
      'lead_id',
      'budget',
      'comment',
      'followup',
      'status',
      'today_updated',
    ];
    const lowercasedValue = str.toLowerCase().trim();
    if (lowercasedValue !== '') {
      const filteredData = listData.filter(item => {
        return Object.keys(item).some(key =>
          excludeColumns.includes(key)
            ? false
            : item[key].toString().toLowerCase().includes(lowercasedValue),
        );
      });
      setFilterData(filteredData);
    }
    setText(str);

    /////
  };

  return (
    <GestureHandlerRootView>
    
    <View style={{flex: 1}}>

      <FlatList
        data={text && text.length > 0 ? filteredData : listData}
        keyExtractor={i => i.id}
        renderItem={({item, i}) => <Item item={item} index={i} />}
       
        ListEmptyComponent={EmptyListMessage}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        removeClippedSubviews={true}
        ListFooterComponent={
          (listData.length || filteredData.length) >= 10 && loaderButton === true && renderFooter
        }

      />
</View>
        <Modalize ref={modalRef}   snapPoint={450} >
                  <View style={{ padding: 20 }}>
                  {/* Heading */}
                    <Text style={styles.heading}>{selectedItem?.owner_name}</Text>
      
                    {/* WhatsApp Text Array */}
                    {selectedItem?.wa_text_arr?.map((item, index,arr) => (
                       <View key={index}>
                          {/* Item Container */}
                          <View style={styles.itemContainer}>
                            <Text style={styles.itemText}>- {item.title}</Text>
                            <TouchableOpacity
                              style={styles.button}
                              onPress={() => sendWhatsApp(item.wa_text)}
                            >
                              <FontAwesome name="whatsapp" size={18} color="#fff" style={styles.icon} />
                              <Text style={styles.buttonText}>Send</Text>
                            </TouchableOpacity>
                          </View>
                          {index < arr.length - 1 && <View style={styles.divider} />}
                      </View>
                      
                    ))}
                  </View>
      
                </Modalize>
      
    </GestureHandlerRootView>

    
  );
}
const styles = StyleSheet.create({
  //hot, cold, warm, followup, ringing
  
  label: (prority) => {
   // console.log(prority);

    const bgColor = () => {
      switch (prority) {
        case 'hot':
          return '#88033fff';
        case 'cold':
          return '#28a745';
        case 'warm':
          return '#ffc107';
        case 'followup':
            return '#17a2b8';
          case 'ringing':
              return '#008970';
          default:
           return '#fa006f';
      }
    }
   
  return {
    borderRadius: 5,
    paddingBottom:1,
    backgroundColor: bgColor(),
    alignItems:'flex-start',
    //justifyContent:'center',
    //marginTop:5,
    alignSelf: 'flex-start',
    paddingHorizontal:5,
    }
  },
  footer: {
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  loadMoreBtn: {
    padding: 10,
    backgroundColor: '#800000',
    borderRadius: 4,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: {
    color: 'white',
    fontSize: 15,
    textAlign: 'center',
  },
  emptyListStyle: {
    padding: 50,
    fontSize: 16,
    textAlign: 'center',
    color: '#000000',
  },
  searchBoxLeads: {
    backgroundColor: '#fff',
    width: '100%',
    height: 50,
    borderColor: '#989898',
    borderWidth: 1,
    borderRadius: 5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 15,
    marginTop: 10,
    overflow: 'hidden',
  },
  leadBoxSearchIcon: {
   // color: '#404040',
    fontWeight: 'bold',
    //fontFamily:'Poppins-Regular',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    //marginHorizontal: 6,
    marginVertical: 3,
    padding: 6,
    elevation: 4, // Android Shadow
    shadowColor: '#000', // iOS Shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  bgFollowedCard: {
    backgroundColor: '#e7dfdaff',
   // borderLeftWidth: 4,
    borderLeftColor: '#c31a2f',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    //borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 4,
    marginBottom: 2,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  cardTitle: {
    fontSize: 16,
    color: '#1E293B',
    fontWeight: '700',
    //textDecorationLine: 'underline',
  },
  priorityBadge: {  borderRadius: 4 },
  priorityText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  sourceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, gap: 8 },
  sourceTag: { backgroundColor: '#c31a2f15', paddingHorizontal: 6, borderRadius: 4 },
  sourceText: { fontSize: 10, color: '#c31a2f',  },
   stageTag: { backgroundColor: '#376285de', paddingHorizontal: 6, borderRadius: 4 },
  stageText: { fontSize: 10, color: '#fff',  },


  locationText: { fontSize: 11, color: '#64748B',  },
  actionGroup: { flexDirection: 'row', gap: 8 },
  circleBtn: { width: 30, height: 30, borderRadius: 17, justifyContent: 'center', alignItems: 'center' },
callBtn: {
    backgroundColor: '#10B981',
  },
  waBtn: {
    backgroundColor: '#25D366', // WhatsApp Green
  },
  shareBtn: { backgroundColor: '#3b82f6' },

  // GRID STYLES
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  gridItem: { width: '50%', flexDirection: 'row', justifyContent: 'space-between', paddingRight: 10},
  gridLabel: { fontSize: 10,
    color: '#64748B',
    fontWeight: '600', },
  gridValue: { fontSize: 11, color: '#334155', fontWeight: '700', flex: 1, textAlign: 'right', marginLeft: 5 },
  mediaLink: { color: '#c31a2f', textDecorationLine: 'underline' },

  commentSection: {  marginTop: 4 },
  commentText: { fontSize: 12, color: '#475569', fontStyle: 'italic',  },

  // RIBBON STYLES
  ribbonContainer: {
    position: 'absolute',
    bottom: 8,
    right: -25,
    backgroundColor: '#0f0f0f99',
    width: 90,
    transform: [{ rotate: "-45deg" }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  ribbonText: { color: '#fff', fontSize: 8, fontWeight: 'bold', paddingVertical: 1 },
eading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 18,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  itemText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#c31a2f',
    flex: 1,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#25D366',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  icon: {
    marginRight: 6,
  },
  buttonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  divider: {
  height: 1,
  backgroundColor: '#ccc',
   marginTop: -3,
  marginBottom: 8,
  width: '100%',
},
});
