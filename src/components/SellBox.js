import React, { useEffect , useContext, useState } from "react";
import {   StyleSheet,
  View,
  Text,
  Button,
  TouchableOpacity,
  Animated,
 FlatList, TextInput,ActivityIndicator,Linking ,Alert,Modal,ScrollView} from "react-native";
 
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';


import {AuthStore} from '../store/auth';
import axios from 'axios';
import {BASE_URL} from '../store/url';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused} from '@react-navigation/native';


export default function AllLeadBox1(pops) {
  const [listData, setListData] = useState([]);
  const [adminData, setAdminData] = useState([]);
  const [filteredData, setFilterData] = useState([]);

  


  const [loading, setLoading] = useState(false);
  const [dataSource, setDataSource] = useState([]);
  const [offset, setOffset] = useState(2);
  const [text, setText] = useState("");
  const [loaderButton, setLoaderButton] = useState(true);

const [editModalVisible, setEditModalVisible] = useState(false);
const [editingField, setEditingField] = useState({ 
  label: '', 
  value: '', 
  lead_id: null,
  type: 'text', // 'text' or 'dropdown'
  options: []   // array of options for dropdown
});

const openEditPopup = (label, value, lead_id, type = 'text', options = []) => {
  setEditingField({ label, value, lead_id, type, options });
  setEditModalVisible(true);
};
  const isFocused = useIsFocused();

  
  const {
    state: {customConfig,jwt},
  } = AuthStore;

  async function sessData() {

    await AsyncStorage.getItem('user').then((islogin) => {
      let parsed = JSON.parse(islogin); 
        setAdminData({allow_delete:parsed.allow_delete});
    }).catch((error) => {
      console.log(error)
  })
}



  useEffect(() => {
    console.log(pops.listData);
    sessData();
    setLoaderButton(true);
    setListData(pops.listData);
    }, [pops]);

  const ListContext = React.createContext({
    list: [],
    setList: () => {}
  });

  confirmDelete= (lead_id) => {


    try {
      const params = JSON.stringify({
        "jwt": jwt,
        "lead_id": lead_id,

        });
        
         axios.post(`${BASE_URL}/deletelead`, params,customConfig).then(response => {
          
          AuthStore.createToast(response.data.message)
          if(response.data.status===200){
            const newData= [...listData];
            const index = listData.findIndex(item => item.lead_id === lead_id);
            newData.splice(index, 1);
            setListData(newData);

              }
      })

      
      
    } catch (err) {
      console.log(err);

    }



    
  }
  const deleteItem = (lead_id) => {
    Alert.alert(
      "Delete",
      "Do you sure want to delele this list?",
      [
         
         {
            text: "Cancel",
            onPress: () => console.log("Cancel Pressed"),
            style: "cancel"
         },
         { text: "OK",
            onPress: () => this.confirmDelete(lead_id)
         }
      ],
      { cancelable: false }
   );
        

 
 }

  const EmptyListMessage = ({item}) => {
    return (
      // Flat List Item
      <Text
        style={styles.emptyListStyle}>
        No data available at the moment!
      </Text>
    );
  };

  const getData = () => {
    setLoading(true);    
   

    fetch(`${BASE_URL}/listingmore?page=${offset}&jwt=${jwt}&purpose=${pops.type}&name=${pops.name}&type=${pops.category}&size=${pops.size}&budget=${pops.budget}&prop_detail=${pops.prop_detail}&building_status=${pops.building_status}`)
      //Sending the currect offset with get request
      .then((response) => response.json())
      .then((responseJson) => {
        //Successful response
        
        //Increasing the offset for the next API call
        if(responseJson.leads.length>0){
             setOffset(offset + 1);
             //console.log(responseJson);
            setListData([...listData, ...responseJson.leads]);
        }else{
            setLoaderButton(false)
        }
        setLoading(false);
      })
      .catch((error) => {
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
            <ActivityIndicator
              color="white"
              style={{marginLeft: 8}} />
          ) : null}
        </TouchableOpacity>
      </View>
    );
  };
  const Item = ({ item ,index }) => {
    return (
      <View style={[styles.leadBox]}  key={item.lead_id}  >
       <View style={{flexDirection:'row'}}>
       <View style={styles.innerLedLeft}>
        <TouchableOpacity style={styles.buyBtnBox} >
          <Text style={styles.buyBtnText}>{item.prop_type}</Text>
        </TouchableOpacity>
        <View>
        <Text style={[styles.innerLedLeftTextup,{fontWeight: '700'}]}>{item.label}
          </Text>
          <Text style={styles.innerLedLeftTextup}><Text style={{fontWeight: '700'}}>Demand</Text> : <Text style={styles.fntFam}>{item.budget}</Text>
          </Text>
          <Text style={styles.innerLedLeftTextup}><Text style={{fontWeight: '700'}}>Listing Date</Text> : <Text style={styles.fntFam}>{item.followup}</Text>
          </Text>
          {/* <Text style={styles.innerLedLeftTextdn}>{item.comment}</Text> */}
        </View>
      </View>

      <View style={styles.innerLedRight}>
      {adminData.allow_delete===1 && 
      <TouchableOpacity onPress={() => deleteItem(item.lead_id)} style={[styles.acceptedBtnBoxDel]}  >
          {/* <MaterialIcons  icon={faDeleteLeft}    size={28} style={[styles.leadBoxIcon,{marginTop:-16,marginRight:-9.5}]} />  */}
          <MaterialIcons  name='highlight-off'    size={28} style={[styles.leadBoxIcon,{marginTop:-13.5,marginRight:-12}]} color='#fff' />  
        </TouchableOpacity>}

        <Text style={styles.innerLedRightName}>{item.owner_name}</Text>
        <View style={styles.iconwithNo}>
        <TouchableOpacity onPress={() => Linking.openURL('whatsapp://send?text=Hi Follow up'+'&phone=91' + item.mobile)}>
          <Text>
            <FontAwesome  name='whatsapp' size={26} style={styles.leadBoxIcon} color='#fff' /> 
            </Text>
            </TouchableOpacity>
        

          

          <Text style={styles.borderAfterWhats}></Text>
          {/*
          <Text style={styles.borderPhone}>
            <MaterialIcons  icon={faPhone}  size={12} style={styles.leadBoxIcon}  /> 
            </Text>
    */}

            <TouchableOpacity onPress={() => Linking.openURL('tel:'+item.mobile)}>
                <Text style={styles.innerLedRightNo}>{item.mobile}</Text>
            </TouchableOpacity>
        </View>
        <Text style={[styles.innerLedRightEmail,styles.fntFam,]}>{item.location}</Text>
        <View style={styles.followBox}>
       

       
        
        
        </View>
        
       

      </View>





      
       </View>
           <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {
           item.custom_data.map((val, key) => {
    const isMedia =
      val.label === 'Photos' || val.label === 'Video';
        const value = val.value;

    return (
      <View key={key} style={{ width: '50%' }}>
        <Text>
          <Text style={styles.detailsTitle}>{val.label}</Text>
          <Text style={[styles.fntFam, styles.detailsSubTit]}> : </Text>

          {isMedia ? (
            <Text
              style={[
                styles.fntFam,
                styles.detailsSubTit,
                { color: 'yellow', textDecorationLine: 'underline' }
              ]}
              onPress={() => {
                  Linking.openURL(value);
              }}
            >
              {val.label}
            </Text>
          ) : (
            <Text style={[styles.fntFam, styles.detailsSubTit]}>
              {value}
            </Text>
          )}
        </Text>
      </View>
    );
  })
           }
       </View>
              <Text style={[styles.innerLedLeftTextdn,styles.fntFam]}>{item.comment}</Text>

    </View>

    
           
    );
  };
  
const updateQuery = (str) => {
      /////
      const excludeColumns = ["lead_id","budget","comment","followup","status","today_updated"];
      const lowercasedValue = str.toLowerCase().trim();
      if(lowercasedValue!=='') {
        console.log(listData)
        const filteredData = listData.filter(item => {
          const matchesMainFields = Object.keys(item).some(key =>
            !excludeColumns.includes(key) &&
            item[key]?.toString().toLowerCase().includes(lowercasedValue)
          );

          const matchesCustomData = item.custom_data?.some(obj =>
            Object.values(obj).some(val =>
              val?.toString().toLowerCase().includes(lowercasedValue)
            )
          );

          return matchesMainFields || matchesCustomData;
        });

        setFilterData(filteredData);
      }
              setText(str);

      /////
     
    };
const handleSave = async () => {
    const fieldMap = {
      'Demand': 'budget',
      'Status': 'status',
      'Comment': 'last_comment'
    };

    const keyToUpdate = fieldMap[editingField.label];
   try {
      
     const payload = {
        "jwt": jwt,
        "listing_id": editingField.lead_id,
         //[keyToUpdate]: editingField.value,
         fld_name:keyToUpdate,
         fld_value:editingField.value,
      };

        console.log(payload);
        
         axios.post(`${BASE_URL}/listingupdate`, payload,customConfig).then(response => {
          
          if(response.data.status===200){
                ////////////////
                 AuthStore.createToast(response.data.message)
                // Logic to update the list state
                  const updateItemInList = (list) => 
                    list.map((item) => {
                      if (item.lead_id === editingField.lead_id) {
                        // Handle Standard Fields
                        if (keyToUpdate) {
                          return { ...item, [keyToUpdate]: editingField.value };
                        }

                        // Handle Custom Data Fields (Nested Array)
                        const updatedCustomData = item.custom_data?.map((custom) =>
                          custom.label === editingField.label
                            ? { ...custom, value: editingField.value }
                            : custom
                        );

                        return { ...item, custom_data: updatedCustomData };
                      }
                      return item;
                    });

                  // Update BOTH lists to ensure the UI refreshes regardless of search/filter
                  setListData(updateItemInList(listData));
                  
                  if (filteredData) {
                    setFilterData(updateItemInList(filteredData));
                  }

                  
                  setEditModalVisible(false);


                ///////////////

              }
      })

    } catch (err) {
      console.log(err);

    }


};

const EditableField = ({ label, value, lead_id,type = 'text', options = [] }) => (
      <View style={styles.fieldBox}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.fieldLabel}>{label}</Text>
          <TouchableOpacity 
            onPress={() => openEditPopup(label, value, lead_id, type, options)}
          >
            <MaterialIcons name="edit" size={16} color="#c31a2f" />
          </TouchableOpacity>
        </View>
        <Text style={styles.fieldValue} numberOfLines={1}>{value}</Text>
      </View>
    );



const LeadBox = ({ item }) => {

  
  return (
    <View style={styles.card}>
      {/* Top Section */}
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.leadName} numberOfLines={1}>{item.owner_name}</Text>
          <Text style={styles.companyName} numberOfLines={1}>{item.location}</Text>
        </View>
        
        <View style={styles.actionButtons}>
          <TouchableOpacity onPress={() => Linking.openURL('tel:'+item.mobile)} style={[styles.iconBtn, styles.callBtn]}>
            <MaterialIcons name="call" size={16} color="white" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Linking.openURL('whatsapp://send?text=Hi Follow up'+'&phone=91' + item.mobile)} style={[styles.iconBtn, styles.waBtn]}>
            <FontAwesome name="whatsapp" size={18} color="white" />
          </TouchableOpacity>

           <TouchableOpacity onPress={() => shareToWhatsApp(item)} style={[styles.iconBtn, styles.waBtn]}>
            <FontAwesome name="share" size={18} color="white" />
          </TouchableOpacity>


            {adminData.allow_delete===1 && 
            <TouchableOpacity onPress={() => deleteItem(item.lead_id)} style={[styles.iconBtn]}  >
                {/* <MaterialIcons  icon={faDeleteLeft}    size={28} style={[styles.leadBoxIcon,{marginTop:-16,marginRight:-9.5}]} />  */}
                <MaterialIcons name='delete-outline' size={24} color="#c31a2f"/>
              </TouchableOpacity>}

        </View>
      </View>

      {/* Grid Section: Label and Value same line, 2 per row */}
      <View style={styles.twoColumnContainer}>
        {/* Core Fields */}

        <View style={styles.column}>
         <EditableField 
            label="Demand" 
            value={item.budget} 
            lead_id={item.lead_id} // Pass it here
            type="text" 
          />
        </View>

       <View style={styles.column}>
         <EditableField 
              label="Status" 
              value={item.status} 
              lead_id={item.lead_id} // Pass it here
              type="dropdown" 
              options={['Available', 'Not Available']} 
            />
        </View>

        <View style={styles.column}>
          <View style={styles.fieldBox}>
            <Text style={styles.fieldLabel}>Area</Text>
            <Text style={[styles.fieldValue, { color: item.status === 'Hot' ? '#d32f2f' : '#f57c00' }]} numberOfLines={1}>
              {item.label}
            </Text>
          </View>
        </View>

         <View style={styles.column}>
          <View style={styles.fieldBox}>
            <Text style={styles.fieldLabel}>Added</Text>
            <Text style={styles.fieldValue} numberOfLines={1}>{item.followup}</Text>
          </View>
        </View>

         <View style={styles.column}>
          <View style={styles.fieldBox}>
            <Text style={styles.fieldLabel}>Type</Text>
            <Text style={[styles.fieldValue, { color: '#d32f2f' }]} numberOfLines={1}>{item.prop_type}</Text>
          </View>
        </View>
        
         <View style={styles.column}>
          <View style={styles.fieldBox}>
            <Text style={styles.fieldLabel}>Detail</Text>
            <Text style={styles.fieldValue} numberOfLines={1}>{item.prop_detail}</Text>
          </View>
        </View>

         <View style={styles.column}>
          <View style={styles.fieldBox}>
            <Text style={styles.fieldLabel}>Building Status</Text>
            <Text style={styles.fieldValue} numberOfLines={1}>{item.building_status}</Text>
          </View>
        </View>

        {/* Dynamic Custom Fields */}
       {item.custom_data?.map((val, key) => {
                const isMedia =
                  val.label === 'Photos' || val.label === 'Video';

                return (
                  <View key={key} style={styles.column}>
                    <View style={styles.fieldBox}>
                      <Text
                        style={styles.fieldLabel}
                        numberOfLines={1}
                      >
                        {val.label}
                      </Text>

                      <Text
                        style={[
                          styles.fieldValue,
                          isMedia && {
                            color: 'red',
                            textDecorationLine: 'underline',
                          },
                        ]}
                        numberOfLines={1}
                        onPress={
                          isMedia && typeof val.value === 'string'
                            ? () => {
                                if (val.value.startsWith('http')) {
                                  Linking.openURL(val.value);
                                }
                              }
                            : undefined
                        }
                      >
                        {isMedia ? val.label:val.value}
                      </Text>
                    </View>
                  </View>
                );
              })}


      </View>
              <TouchableOpacity 
                onPress={() => openEditPopup("Comment", item.last_comment, item.lead_id, 'text')}
                style={styles.commentWrapper}
              >
                <Text style={styles.fieldLabelComment} numberOfLines={2}>
                  {item.comment && item.comment !== "" ? item.comment + item.last_comment : "Add a comment..."}
                </Text>
                
                <MaterialIcons 
                  name="edit" 
                  size={16} 
                  color="#c31a2f" 
                  style={styles.commentEditIcon} 
                />
              </TouchableOpacity>

    </View>
  );
};

 

const shareToWhatsApp = (item) => {
  // 1. Start with the Main Property Info
  let message = `  *Property Details*\n\n`;
  
  // Add Budget/Price at the top if it exists in the main item
  if (item.budget_view) message += `💰 *Demand:* ${item.budget_view}\n`;
  if (item.label) message += `📏 *Area:* ${item.label}\n`;
    if (item.prop_type) message += `🏠 *Type:* ${item.prop_type}\n`;
    if (item.prop_detail)
      message += `🧾 *Detail:* ${item.prop_detail}\n`;

if (item.building_status)
  message += `🏗️ *Building Status:* ${item.building_status}\n`;

  message += `--------------------------\n`;

  // 2. Loop through custom_data
  if (item.custom_data && Array.isArray(item.custom_data)) {
    item.custom_data.forEach((val) => {
      const isMedia = val.label === 'Photos' || val.label === 'Video';

      if (isMedia) {
        // Ensure val.value is a string and contains a link
        const link = (typeof val.value === 'string' && val.value.startsWith('http')) 
          ? val.value 
          : 'No link provided';
          
        message += `🔗 *${val.label} Link:* ${link}\n\n`; 
      } else {
        message += `📍 *${val.label}:* ${val.value}\n`;
      }
    });
  }

    message += `\n*${item.share_msg}*`;

  // 3. Encode and Open WhatsApp
  const url = `whatsapp://send?text=${encodeURIComponent(message)}`;
  
  Linking.canOpenURL(url).then((supported) => {
    if (supported) {
      Linking.openURL(url);
    } else {
      // Use the wa.me API as a reliable fallback for all devices
      Linking.openURL(`https://wa.me/?text=${encodeURIComponent(message)}`);
    }
  });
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
  return ( <>
    {/*
          <View style={{ flex: 1 }}>
            <FlatList
              data={text && text.length > 0 ? filteredData : listData}
              keyExtractor={(i) => i.name}
              renderItem={({ item ,i}) => <Item item={item} index={i}/>}
              ListHeaderComponent={
                <View style={styles.searchBoxLeads}>
                <MaterialIcons  name='search' size={18} color='#989898' style={styles.leadBoxSearchIcon} />
                <TextInput placeholderTextColor='#000' style={[styles.leadsInput,{color : "black"}]} value={text} onChangeText={updateQuery} placeholder="search"  cursorColor='#404040'/>
              </View>
              }
              ListEmptyComponent={EmptyListMessage}
              showsVerticalScrollIndicator={false}
              showsHorizontalScrollIndicator={false}
              removeClippedSubviews={false}
              ListFooterComponent={(listData.length >=10 && loaderButton ===true )&& (renderFooter)}
        
            />
          </View>
        */}
      <View style={styles.listContainer}>
        <FlatList
          data={text && text.length > 0 ? filteredData : listData}
        //  scrollEnabled={false} // Since this is likely inside a parent ScrollView
        showsVerticalScrollIndicator={false}
              showsHorizontalScrollIndicator={false}
              removeClippedSubviews={false}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => <LeadBox item={item} />}
        /*  ListHeaderComponent={
                <View style={styles.searchBoxLeads}>
                <MaterialIcons  name='search' size={18} color='#989898' style={styles.leadBoxSearchIcon} />
                <TextInput placeholderTextColor='#000' style={[styles.leadsInput,{color : "black"}]} value={text} onChangeText={updateQuery} placeholder="search"  cursorColor='#404040'/>
              </View>
              }*/
        ListEmptyComponent={EmptyListMessage}
        ListFooterComponent={(listData.length >=10 && loaderButton ===true )&& (renderFooter)}

        />


         <Modal visible={editModalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Update {editingField.label}</Text>

              {editingField.type === 'text' ? (<>
                <TextInput
                    style={[
                      styles.modalInput, 
                      editingField.label === "Comment" && { height: 100, textAlignVertical: 'top' }
                    ]}
                    value={editingField.value}
                    onChangeText={(text) => setEditingField({ ...editingField, value: text })}
                    multiline={editingField.label === "Comment"} // Enable multiline for comments
                    numberOfLines={editingField.label === "Comment" ? 4 : 1}
                    autoFocus
             // Logic for Numeric vs Standard Keyboard
                    keyboardType={
                      editingField.label === "Demand"
                        ? "numeric" 
                        : "default"
                    }
                    
                    // Optional: For iOS to show the 'Done' button on numeric pads
                    returnKeyType="done"


                  />
              </>) : (
                /* Wrap options in a ScrollView so they stay above the buttons */
                <ScrollView style={styles.dropdownWrapper} bounces={false}>
                  {editingField.options.map((option, index) => (
                    <TouchableOpacity
                      key={index}
                      style={[
                        styles.optionItem,
                        editingField.value === option && styles.activeOption
                      ]}
                      onPress={() => setEditingField({ ...editingField, value: option })}
                    >
                      <Text style={[styles.optionText, editingField.value === option && styles.activeOptionText]}>
                        {option}
                      </Text>
                      {editingField.value === option && <MaterialIcons name="check-circle" size={20} color="#ccc" />}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              )}

              {/* This section is now strictly OUTSIDE the ScrollView/Input logic */}
              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelLink} onPress={() => setEditModalVisible(false)}>
                  <Text style={{ color: '#666', fontWeight: '500' }}>CANCEL</Text>
                </TouchableOpacity>
                
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                  <Text style={{ color: 'white', fontWeight: 'bold' }}>SAVE CHANGES</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

      </View></>

  );

}
const styles = StyleSheet.create({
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
        fontFamily:'Poppins-Regular',
      },
  emptyListStyle: {
    padding: 50,
    fontSize: 16,
    textAlign: 'center',
    color:'#000000',
    fontFamily:'Poppins-Regular',
  },
  searchBoxLeads:{
    backgroundColor:'#fff',
    width:'100%',
    height:50,
    borderColor:'#989898',
    borderWidth:1,
    borderRadius:5,
    flexDirection:'row',
    alignItems:'center',
    paddingLeft:15,
    marginTop:10,
    overflow:'hidden'
  },
  leadBoxSearchIcon:{
   // color:'#404040',
    fontWeight:'bold',
    },
  leadsInput:{
    flex:1,
    marginLeft:5,
    fontSize:16,

    },  
    card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 4,
    //margin:8,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
 
  leadName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1E293B',
  },
  companyName: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  callBtn: {
    backgroundColor: '#10B981',
  },
  waBtn: {
    backgroundColor: '#25D366', // WhatsApp Green
  },
  btnIcon: {
    fontSize: 14,
  },
  
  column: {
    width: '50%',
    paddingHorizontal: 2,
    marginBottom: 6,
  },
  fieldLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: '600',
    flexShrink: 0,
  },
  
  fieldValue: {
    fontSize: 11,
    color: '#334155',
    fontWeight: '700',
    textAlign: 'right',
    flex: 1,
    marginLeft: 4,
  },reviewForm: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    margin:6,
   // marginTop: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    // Shadow for depth
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
   // marginBottom: 2,
    //paddingBottom: 6,
    //borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
     paddingHorizontal: 2,
  },
  valueText1: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  callBtn: {
    backgroundColor: '#10B981',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // GRID SYSTEM
  twoColumnContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    //marginHorizontal: -6,
  },
  fieldBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
   // backgroundColor: '#F8FAFC', // Light tint for better contrast
    //padding: 3,
    //borderRadius: 6,
    //borderWidth: 1,
   // borderColor: '#F1F5F9',
  },
  fieldLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    marginRight: 4,
  },
  fieldValue: {
    fontSize: 12,
    color: '#334155',
    fontWeight: '700',
    flexShrink: 1, // Prevents overflow
    textAlign: 'right',
  },// ... your existing card styles
 
  actionButtonsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8, // Spacing between the three buttons
  },
  headerIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F1F5F9', // Light neutral for edit
  },
  callBtn: {
    backgroundColor: '#10B981', // Green
  },
  deleteBtn: {
    backgroundColor: '#FFEBEE', // Very light red
  },
 
  // ... your existing styles ...
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
    marginBottom: 20,
    color: '#333',
  },
 // ... existing styles ...
  dropdownWrapper: {
    marginVertical: 10,
    maxHeight: 200, // Scrollable if many options
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 8,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 4,
    marginBottom: 4,
    alignItems: 'center'
  },
  activeOption: {
    backgroundColor: '#fdf2f2',
    borderColor: '#ccc',
  },
  optionText: {
    fontSize: 13,
    color: '#333'
  },
  activeOptionText: {
    color: '#333',
    fontWeight: 'bold'
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: 10
  },
  saveBtn: {
    backgroundColor: '#64748B',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    marginLeft: 15
  },
  commentWrapper: {
    flexDirection: 'row',       // Align children horizontally
    alignItems: 'center',       // Vertical center alignment
    justifyContent: 'space-between',
    //marginTop: 2,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#fdf2f2',  // Subtle background color
    borderRadius: 6,
  },
  fieldLabelComment: {
    flex: 1,                    // Important: takes all space except the icon
    fontSize: 12,
    color: '#444',
    //lineHeight: 18,
  },
  commentEditIcon: {
    marginLeft: 10,             // Gap between text and icon
    opacity: 0.8,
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
});