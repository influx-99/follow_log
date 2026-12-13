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
  TouchableOpacity,
  Alert,
} from 'react-native';

import CheckBox from 'expo-checkbox';

import {AuthStore} from '../store/auth';
import axios from 'axios';
import {BASE_URL} from '../store/url';
import { useIsFocused } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';



export  const Myteam = ({navigation}) => {
  const isFocused = useIsFocused();
  const [load, setLoad] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false); 
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState(false);
  const [listData, setListData] = useState([]);
  const [toggleCheckBox, setToggleCheckBox] = useState(false)
  const [checkChild, setCheckChild] = useState('')

  const {
    state: {customConfig,jwt},
  } = AuthStore;


  useEffect(() => {
      try {
        const params = JSON.stringify({
          "jwt": jwt,
          });
          axios.post(`${BASE_URL}/teamlist`, params,customConfig).then(response => {
            if(response.data.status===200){
                console.log(response.data.team);
                setListData(response.data.team);
                setLoad(false);
          }else{
            setCheckChild(response.data.message);
          }
        })
      } catch (err) {
        console.log(err);
      }
    }, []);

    useEffect(() => {
      validateForm();
    }, [name,mobile]);

     
    const validateForm = () => { 
      let errors = {}; 
      // Validate name field 
        if (!name) { 
          errors.name = 'required.'; 
        }

        if (!mobile) { 
          errors.mobile = 'required.'; 
        }
        console.log('length'+Object.keys(errors).length);
        setIsFormValid(Object.keys(errors).length === 0); 
  }; 
  const onSubmit = async () => {
    if (!isFormValid) { 
      console.log('in valid');
        setError(true);
    }else{
      console.log('valid');
      try{
        setLoad(true);
        let allow_delete='0';
        if(toggleCheckBox){
            allow_delete='1';
        }
        const params = JSON.stringify({
          "jwt": jwt,
          "name":name,
          "mobile":mobile,
          "allow_delete":allow_delete
          });


          axios.post(`${BASE_URL}/teamadd`, params,customConfig).then(response => {
            if(response.data.status===200){
              //console.log(response.data);
              AuthStore.createToast(response.data.message);
              var newArray = [...listData , {
                "member_id":response.data.member_id,
                "name":name,
                "mobile":mobile,
                "allow_delete":allow_delete
                }];
                console.log(newArray);
                setListData(newArray);
                setName('');
                setMobile('');
                setToggleCheckBox(false);
                AuthStore.updateTeam({list:response.data.team_list,teamOnly:response.data.team_only});

                setLoad(false);
          }else{
            AuthStore.createToast(response.data.message);
            setLoad(false);
          }
        })
      } catch (err) {
        console.log(err);
      }

    }
  };

   
  const EmptyListMessage = ({item}) => {
    return (
      // Flat List Item
      <Text
        style={styles.emptyListStyle}>
        No data available at the moment!
      </Text>
    );
  };

   
  
  confirmDelete= (member_id) => {


    try {
      const params = JSON.stringify({
        "jwt": jwt,
        "member_id": member_id,

        });
        
         axios.post(`${BASE_URL}/teamdelete`, params,customConfig).then(response => {
          
          AuthStore.createToast(response.data.message)
          if(response.data.status===200){
            const newData= [...listData];
            const index = listData.findIndex(item => item.member_id === member_id);
            newData.splice(index, 1);
            setListData(newData);
            AuthStore.updateTeam({list:response.data.team_list,teamOnly:response.data.team_only});

              }
      })

      
      
    } catch (err) {
      console.log(err);

    }



    
  }
  const deleteItem = (member_id) => {
    Alert.alert(
      "Delete",
      "Do you sure want to delele team member?",
      [
         
         {
            text: "Cancel",
            onPress: () => console.log("Cancel Pressed"),
            style: "cancel"
         },
         { text: "OK",
            onPress: () => this.confirmDelete(member_id)
         }
      ],
      { cancelable: false }
   );
        

 
 }


 handleChange = (event) => {    
  const {eventCount, target, text} = event.nativeEvent;
  if (/^(\+91[\-\s]?)?[0]?(91)?[6789]\d{9}$/.test(text)) {
    setMobile(text)
  }else{
    setMobile('')
  } 
};

  return (

    <SafeAreaView style={{ flex: 1 }}>

      <View style={styles.headerContainer}>
                              <View style={styles.row}>
                                <TouchableOpacity onPress={() => navigation.goBack()} style={{marginTop:5}}>
                                  <MaterialIcons name="arrow-back" size={25} color="#000" />
                                </TouchableOpacity>
            
                                <View style={styles.titleWrapper}>
                                  <Text style={styles.title}>Add Team</Text>
                                </View>
                              </View>
                            </View>
            

<View style={[styles.container,{ flex: 1, }]}>



   <View style={styles.mainBox}>
       {checkChild==='' ?<>
        <View style={styles.reviewForm}>
        <View>
            <TextInput
              style={[styles.inputForm,(error && name==='')? (styles.validStyle):('')]}
              placeholder="Name"
              onChangeText={text =>setName(text)}
              value={name}
              placeholderTextColor='#000'
            />
            </View>
          <View>
            <TextInput
              style={[styles.inputForm,(error && mobile==='')? (styles.validStyle):('')]}
              placeholder="Mobile"
              //onChangeText={text => setMobile(text)}
              onChange={this.handleChange}
              //value={mobile}
              maxLength={13}
              keyboardType='numeric'
              placeholderTextColor='#000'
            />
          </View>

          <View style={styles.checkboxContainer}>
          <CheckBox
                disabled={false}
                value={toggleCheckBox}
                onValueChange={(newValue) => setToggleCheckBox(newValue)}
                color={toggleCheckBox ? '#c31a2f' : ''}
            />
            <Text style={styles.label}>Allow data deletion?</Text>
        </View>
            <View style={styles.formBtnBox}>
            {(load)?<>
          <ActivityIndicator animating={true} size="small" 
        color="red" />
         </>:<>
            <TouchableOpacity disabled={!isFormValid} style={[styles.customBtnBG,{ opacity: isFormValid ? 1 : 0.4 }]} onPress={() => onSubmit()}>
              <Text style={styles.customBtnText}>Submit</Text>
            </TouchableOpacity>
            </>}
            <TouchableOpacity style={styles.customBtnBG} onPress={() => navigation.goBack()}>
              <Text style={[styles.customBtnText, styles.customBtnTextBack]}>
                Back
              </Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={[styles.titleForm, styles.cmtContTitle]}>
          List My Team
        </Text>
        <FlatList
          data={listData}
          renderItem={({ item, index }) => (
            <View style={styles.cmtContent}>
             <View style={{width:'60%'}}>
              <Text style={styles.cmtTextRed}>{item.name}</Text>
              <Text style={styles.cmtText}>{item.allow_delete==='1'?'(Delete allowed)':'(Delete not allowed)'}</Text>
              </View>
             
              <Text style={styles.cmtDate}>{item.mobile}</Text>
              {/*
              <TouchableOpacity onPress={() => deleteItem(item.member_id)} style={[styles.acceptedBtnBoxDel]}  >
                    <MaterialIcons  name='highlight-off'   size={26} style={[{marginTop:-15,marginRight:-10}]} color='#c31a2f'  />   
              </TouchableOpacity>
             */}

            </View>
            
          )}
          keyExtractor={(item) => item.index}
          ListEmptyComponent={EmptyListMessage}
          showsVerticalScrollIndicator={false}
          showsHorizontalScrollIndicator={false}
        /></>:(<Text style={styles.cmtTextError}>{checkChild}</Text>)}


      </View>
   
   </View>
    </SafeAreaView>
    );
};

const styles = StyleSheet.create({
checkboxContainer: {
    flexDirection: 'row',
    marginTop: 10,
    alignItems:'center',
    justifyContent:'center'
      },
 checkbox: {
    alignSelf: 'center',
      },
  label: {
     margin: 8,
     color:'#000000',
     fontFamily:'Poppins-SemiBold',
     fontWeight:700,
      },
  emptyListStyle: {
    padding: 50,
    fontSize: 16,
    textAlign: 'center',
    color:'#000000',
    fontFamily:'Poppins-Regular',
  },
  pickerStyle: {
    alignSelf: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 50,
    padding: 5,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    color: '#ccc',
  },
  validStyle:{
    borderColor: '#b22332',
    borderRadius: 8,
    borderWidth: 1,
  },
  pickerText: {
    width:'00%',
  },

  mainBox: {
    flex: 1,
    // alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  reviewForm: {
    gap: 20,
    marginInline: 30,
  },
  budgetBox:{
    flexDirection:'row',
    justifyContent: "space-between",
    marginBottom: -8,

  },
 
  cmntBox: {
    marginTop: 20,
  },
 
  formBtnBox: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  customBtnText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
    textAlign: "center",
    backgroundColor: "#c31a2f",
    width: 100,
    borderRadius: 20,
    height: 36,
    paddingTop:6,
    fontFamily:'Poppins-Regular',
    
  },
  customBtnBG: {
    marginTop: 20,
  },
  customBtnTextBack: {
    backgroundColor: "#141603",
  },
  cmtContent: {
    flexDirection:'row',
    justifyContent:'space-between',
    alignItems:'flex-start',
    // backgroundColor: "#c31a2f",
    backgroundColor: "#fff",
    marginTop: 10,
    borderRadius: 10,
    color: "#fff",
    padding: 10,
    width:'100%',
  },
  cmtContTitle: {
    marginTop: 25,
    marginBottom: 0,
    color: "#000",
    fontSize: 20,
    fontFamily:'Poppins-Regular',
  },
  cmtText: {
    fontSize: 14,
    color: "#222",
    fontFamily: "Poppins-SemiBold",
    fontWeight:700,

  },
  cmtTextRed: {
    fontSize: 14,
    color: "#c31a2f",
    fontFamily: "Poppins-SemiBold",
    fontWeight:700,

  },
  cmtTextError: {
    marginTop: 100,
    fontSize: 14,
    color: "#c31a2f",
    fontFamily: "Poppins-SemiBold",
    fontWeight:700,

  },
  cmtDate: {
   // width: '27%',
    fontWeight:700,
    fontFamily: "Poppins-SemiBold",
    color: "#222",
    fontSize: 12,
    
  },
  titleForm: {
    fontSize: 16,
    marginVertical: 10,
    textAlign: "center",
    color: "#b22332",
    fontFamily: "Poppins-SemiBold",
     fontWeight:700,

  },
  inputForm: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginBottom: 6,
    width: "100%",
    borderRadius: 10,
    color:'#000',
    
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
    color: '#c31a2f',
  },
});


