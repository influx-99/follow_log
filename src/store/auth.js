import axios from 'axios';
import {makeObservable, observable, action, runInAction} from 'mobx';
import {BASE_URL} from './url';
import {Image,Platform} from 'react-native';

import { showMessage, hideMessage } from "react-native-flash-message";
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';


class Auth {
  state = {
    isAuthenticated: false,
    userType:null,
    user: null,
    disable:false,
    loginCheck:true,
    jwt:null,
    page:'',
    lead_id:'',
    payStatus:1,
    mobile_exist:1,
    select_team:0,
    customTitle:null,
    customMessage:null,
    teamArray:[],
    teamOnly:[],
    show_support:0,
    profileimg:'',
    user_role:0,
     main_role:0,
    techArray:[],
    select_tech:0,
    designation:0,
    isHydrated: false,
    customlink_label: null,
    customlink_url: null,
    customConfig: {headers: {'Content-Type': 'application/json'}
    },
    multipartConfig: {
      headers: { 'Content-Type': 'multipart/form-data' }
    }

  };

  constructor() {
    makeObservable(this, {
      state: observable,
      login: action,
      register: action,
      logout: action,
    });
  }




  updateTeam =data =>{
    console.log('call');
    this.state.teamArray=data.list
    this.state.teamOnly=data.teamOnly

  }

 createToast = (message) => {
  showMessage({
    message: message,
   // description: message,
    type: "default",
    backgroundColor: "#766d6eff", // A slightly more vibrant purple
    color: "#fff",           // Changed to White for better contrast on purple
    icon: "info",               // Adds a built-in icon
    duration: 3000,
    floating: true,             // Makes it look like a popup rather than a flat bar
    style: {
      marginTop: 10,            // Extra spacing from the top
      borderRadius: 12,         // Rounded corners
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.2)",
    },
    titleStyle: {
      fontWeight: "bold",
      fontSize: 16,
    },
    textStyle: {
      fontSize: 14,
    },
    renderFlashMessageIcon: () => (
    <Image resizeMode={'contain'}
       source={
                          this.state.profileimg
                            ? { uri: this.state.profileimg }
                            : require('../../assets/icons/logo.png')
                        }
      style={{ width: 50, height: 20, marginRight: 5}} 
    />
  ),
  });
};




storeJwt = async () => {
  try {
    console.log('fffvf');
    const uniqueId = await DeviceInfo.getUniqueId();
    const islogin = await AsyncStorage.getItem('user');

    if (!islogin) {
      this.logout();
      this.state.loginCheck = false;
       this.state.isHydrated = true
      return;
    }

    const parsed = JSON.parse(islogin);

    const params = JSON.stringify({
      jwt: parsed.jwt,
      device_id: uniqueId
    });

    const response = await axios.post(
      `${BASE_URL}/tokenverify`,
      params,
      {
        ...this.state.customConfig,
        timeout: 8000 // 5-second timeout
      }
    );

    const data = response.data;
    console.log(data);

    if (data.status === 200) {
      if (data.valid_token === 0) {
        this.logout();
        this.state.loginCheck = false;

      } else {
        this.state.jwt = parsed.jwt;
        this.state.isAuthenticated = true;
        this.state.userType = parsed.user_type;
        this.state.customTitle = data.customtitle;
        this.state.customMessage = data.custommessage;
        this.state.teamArray = data.team_list;
        this.state.teamOnly = data.team_only;
        this.state.loginCheck = false;
        this.state.show_support = data.show_support;
        this.state.user= parsed.uname
        this.state.profileimg= data.profileimg
        this.state.user_role= parsed.user_role
        this.state.main_role= parsed.main_role
        this.state.techArray = data.tech_list
        this.state.designation = parsed.designation
        this.state.isHydrated = true
        this.state.customlink_label=parsed.customlink_label
        this.state.customlink_url=parsed.customlink_url
        

      }
    } else {
      this.logout();
     

    }
  } catch (error) {
    console.error("Error during storeJwt:", error.message);

    if (error.code === 'ECONNABORTED') {
      console.error("Request timed out!");
    }

   // this.logout();
    

  }
};

selectTeam =  data => {
  console.log(data);
  this.state.select_team=data.value
}

selectTech =  data => {
  console.log(data);
  this.state.select_tech=data.value
}


  login = async data => {
    try {
      this.state.isAuthenticated = false;
      this.state.disable = true;
      this.state.mobile_exist=1;
     this.state.select_team=0;
      this.state.select_tech=0;


      const params = JSON.stringify({
        "username": data.name,
        "mobile": data.mobile,
        "business": data.business,
        "business_type": data.business_type,

       // "calllogs": data.calllogs,
       // "device_id":data.device_id,
       // "device_token":data.device_token,

        });
       await axios.post(`${BASE_URL}/login`, params,this.state.customConfig).then(response => {
        this.state.disable = false;

          if(response.data.status===200){
              this.state.mobile_exist=response.data.mobile_exist
          this.createToast(response.data.message);
        }else{
          this.createToast(response.data.message);
        }
      })
    } catch (err) {
      this.createToast('Something wrong please try again!');
      this.state.disable = false;

    }
    return this.state.mobile_exist;
  };

  otpVerify = async data => {
    try {
      this.state.isAuthenticated = false;
      this.state.disable = true;
      this.state.payStatus =1;
      this.state.select_team=0;
      this.state.customTitle=null;
      this.state.customMessage=null;
      this.state.select_tech=0;



      const params = JSON.stringify({
        "mobile": data.mobile,
        "otp": data.otp,
        "device_id":data.device_id,
        "device_token":data.device_token,
        "device_type":Platform.OS,

        });
       // console.log(params);
       await axios.post(`${BASE_URL}/otpverify`, params,this.state.customConfig).then(response => {
        this.state.disable = false;
       // console.log(response);
          if(response.data.status===200){
            this.state.jwt=response.data.jwt;
            this.createToast(response.data.message);
            
            if(response.data.pay_status===1)
            { 
             
            let obj = {  
              jwt: response.data.jwt, 
              contact_mobile:response.data.contact_mobile,
              contact_email:response.data.contact_email,
              contact_tele:response.data.contact_tele,
              property_type:response.data.property_type,
              business:response.data.business,
              validity_text:response.data.validity_text,
              google_search_key:response.data.google_search_key,
              allow_delete:response.data.allow_delete,
              select_team:response.data.select_team,
              team_list:response.data.team_list,
              team_only:response.data.team_only,
              user_type:response.data.user_type,
              uname:response.data.uname,
              profileimg:response.data.profileimg,
              user_role:response.data.user_role,
              main_role:response.data.user_role,
             tech_list:response.data.tech_list,
             select_tech:response.data.select_tech,
             designation:response.data.designation,
             customlink_label:response.data.customlink_label,
             customlink_url:response.data.customlink_url,

              
            }  
           
           AsyncStorage.setItem('user',JSON.stringify(obj));  
          this.state.isAuthenticated = true;
          this.state.customTitle = response.data.customtitle
          this.state.customMessage = response.data.custommessage
          this.state.userType = response.data.user_type;
          this.state.teamArray=response.data.team_list
          this.state.teamOnly=response.data.team_only
          this.state.show_support=response.data.show_support
          this.state.user=response.data.uname
          this.state.profileimg= response.data.profileimg
           this.state.user_role=response.data.user_role
          this.state.main_role=response.data.user_role
         this.state.techArray = response.data.tech_list
         this.state.designation=response.data.designation
         this.state.customlink_label=response.data.customlink_label
         this.state.customlink_url=response.data.customlink_url
         

          
            }else{
              this.state.payStatus =0;
            }
        }else{
          this.createToast(response.data.message);
          
        }
      })
    } catch (err) {
      this.createToast('Something wrong please try again!');
      this.state.disable = false;

    }
    return this.state.payStatus;

  };

  resend = async data => {
    try {
      const params = JSON.stringify({
        "mobile": data.mobile,

        });
       await axios.post(`${BASE_URL}/resend`, params,this.state.customConfig).then(response => {
        this.state.disable = false;

          if(response.data.status===200){
          this.createToast(response.data.message);
        }else{
          this.createToast(response.data.message);
        }
      })
    } catch (err) {
      this.createToast('otp send failed');
      this.state.disable = false;

    }
  };
  successlogin = async data => {
    try {
      const params = JSON.stringify({
        "jwt": this.state.jwt,
        });
       // console.log(params);
       await axios.post(`${BASE_URL}/successlogin`, params,this.state.customConfig).then(response => {
        console.log(response);
          if(response.data.status===200){
            this.state.jwt=response.data.jwt;
            this.createToast(response.data.message);
            
            if(response.data.pay_status===1)
            {
              

            let obj = {  
              jwt: response.data.jwt, 
              contact_mobile:response.data.contact_mobile,
              contact_email:response.data.contact_email,
              contact_tele:response.data.contact_tele,
              property_type:response.data.property_type,
              business:response.data.business,
              validity_text:response.data.validity_text,
              google_search_key:response.data.google_search_key,
              allow_delete:response.data.allow_delete,
              select_team:response.data.select_team,
              team_list:response.data.team_list,
              team_only:response.data.team_only,
              user_type:response.data.user_type,
              tech_list:response.data.tech_list,
              select_tech:response.data.select_tech,
              
            }  
           
           AsyncStorage.setItem('user',JSON.stringify(obj));  
          this.state.isAuthenticated = true;
          this.state.customTitle = response.data.customtitle
          this.state.customMessage = response.data.custommessage
          this.state.userType = response.data.user_type
          this.state.teamArray=response.data.team_list
          this.state.teamOnly=response.data.team_only
          this.state.show_support=response.data.show_support
          this.state.techArray=response.data.tech_list

          this.state.teamArray=[];
          this.state.teamOnly=[];
            }
        }else{
          this.createToast(response.data.message);
          
        }
      })
    } catch (err) {
      this.createToast('Something wrong please try again!');
      this.state.disable = false;

    }

  };


  register = async data => {
    try {
      this.state.isAuthenticated = true;
      this.createToast('Account created successfully');
    } catch (err) {
      this.state.isAuthenticated = false;
      this.createToast('Please enter correct data');
    }
  };

  logout = async() => {

    try {
      await AsyncStorage.clear();

      this.state.loginCheck=false;
      this.state.isAuthenticated = false;
      this.state.jwt=null;
      this.state.payStatus=1;
      this.state.select_team=0;
      this.state.customTitle = null;
      this.state.customMessage = null;
    this.state.select_tech=0;
      this.state.isHydrated = true

      this.createToast('Logged out');


  } catch(e) {
      console.log(err);
  }
    
  };
  hideBottom = async data => {
    this.state.page=data.page;
    this.state.lead_id=data.lead_id;
  };
  BackPage = async data => {
    this.state.page='';
    this.state.lead_id='';
  };
  swtchUser = async data => {
    
     this.state.user_role= (data.user_role===2) ?3:2
  };  

}

export const AuthStore = new Auth();
