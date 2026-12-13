import { StyleSheet } from "react-native";

export default styles = StyleSheet.create({
    bgMain: {
      flex:1,
      paddingTop: 20,
      paddingHorizontal: 15,
    },
  /*---Contact page css ----------*/
  logoBox:{
    flex:1,
    alignItems:'center',
    // gap:15,
     marginTop:20,
    //  marginBottom:80,
    //  justifyContent:'center',
  },
 logoText: {
    fontSize: 40,
    fontFamily:'Poppins-Bold',
  },
  contactBox:{
    justifyContent:'center',
    marginBottom:40,
  },  
  contactItem:{
    flexDirection:"row",
    alignItems:'center',
    justifyContent:'center',
    gap:10,
    borderBottomWidth:2,
    borderColor:'#a5273f',
    height:60,  
  },
  contactItemIcon:{
    
  },
  contactItemIconTelegram:{
    color:'#009ae1',
    paddingHorizontal:2,
    paddingVertical:4,
    borderRadius:20,
  },
  contactItemText:{
    color:'#040404',
    fontSize:18,
fontFamily:'Poppins-SemiBold',
    marginLeft:10,
        fontWeight:'700',

  },
  coppyRightText:{
    textAlign:'center',
    color:'#808080',
    paddingBottom:15,
    fontSize:13,
    fontFamily:'Poppins-Regular'
  },

/*---Dashboard page----------*/
  container:{
    flex:1,
    paddingTop: 20,
    paddingHorizontal: 15,
   // paddingBottom:20,
  },
  
   titleText:{
      fontSize:20,
      color:'#c31a2f',
      fontFamily: 'Poppins-SemiBold',
      fontWeight:'700',
      textAlign:'center',
     },
     subTitleText:{
      fontSize:17,
      color:'#808080',
      fontFamily: 'Poppins-SemiBold',
      fontWeight:'400',
      textAlign:'center',
      marginTop:-7,
      marginBottom:-14,
          fontWeight:'700',

     },

     imageContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      
    },
    imageHero: {
      flex: 1,
      width: "100%",
    },
    dashboardCard: {
  flexDirection: 'row',
  flexWrap: 'wrap',
  alignSelf: 'center',        // centers the card in parent
  width: '95%',               // takes 95% of screen width, leaving space for left & right margins
  borderRadius: 20,
  overflow: 'hidden',
  backgroundColor: '#dbd7d7ff',     
  marginVertical: 5,          // vertical spacing
},
  dashPannelInnerBox: {
    width: '50%',             // two columns per row
    height: 50,               // smaller height
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 0.5,         // optional divider line
    borderColor: '#fff',
  },

  dashPannelBoxText: {
    color: '#c31a2f',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },

  dashPannelBoxTextUp: {
    color: '#c31a2f',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
    borderRadOne:{
      borderTopLeftRadius:25,
    },
    borderRadTwo:{
      borderTopRightRadius:25,
    },
    borderRadThree:{
      borderBottomLeftRadius: 25,
    },
    borderRadFour:{
      borderBottomRightRadius: 25,
    },
    
/*--Leads-Page --*/
searchBoxLeads:{
  backgroundColor:'#fff',
  width:'100%',
  height:50,
  borderColor:'#989898',
  borderWidth:1,
  borderRadius:5,
  flexDirection:'row',
  alignItems:'center',
  paddingLeft:5,
  marginTop:10,
  overflow:'hidden'
},
leadBoxSearchIcon:{
color:'#404040',
fontWeight:'bold',
},
leadsInput:{
flex:1,
marginLeft:0,
fontSize:18,

},
 titleForm: {
    fontWeight: '500',
    fontSize: 20,
    marginTop: 5,
    textAlign: "center",
    color: "#b22332",
  },

/*--Login-Page --*/

  
  });
