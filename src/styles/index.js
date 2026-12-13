import {StyleSheet} from 'react-native';
import {color} from 'react-native-reanimated';
import {PrimaryColor, SecondaryColor, btnTextPrimary} from './theme';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    backgroundColor: '#fff',
  },

  heading: {
    marginVertical: 10,
    marginHorizontal: 20,
    fontFamily: 'Poppins-SemiBold',
    fontSize: 24,
    color: '#21282F',
    fontWeight:'700',

  },

  form: {
    width: '100%',
    backgroundColor: '#eee',
    padding: 20,
    flex: 1,
  },

  label: {
    fontSize: 16,
    marginVertical: 5,
    fontFamily:'Poppins-Regular',

  },
  mobInputBox:{
    backgroundColor:'#fff',
    width:'100%',
    height:47,
    borderRadius:5,
    flexDirection:'row',
    alignItems:'center',
    paddingLeft:10,
    marginTop:10,
    overflow:'hidden'
  },
  mobInput:{
    flex:1,
    paddingLeft:10,
    },

  inputView: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#fff',
    // borderWidth: 1,
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 5,
    paddingLeft: 10,
  },

  inputViewFocused: {
    flexDirection: 'row',
    alignItems: 'center',
    // borderColor: '#c31a2f',
    // borderWidth: 1,
    marginBottom: 10,
    backgroundColor: '#fff',
    borderRadius: 5,
    paddingLeft: 10,
  },

  input: {
    borderRadius: 5,
    padding: 10,
    flex: 1,
  },

  inputFocused: {
    borderRadius: 5,
    padding: 10,
    flex: 1,
  },

  btnPrimary: {
    backgroundColor: SecondaryColor,
    marginVertical: 10,
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
  },

  btnTextPrimary: {
    color: btnTextPrimary,
    fontSize: 16,
    fontFamily:'Poppins-Regular',
  },
  signBtn:{
    flexDirection:'row',
    justifyContent: "space-between",
  },

  header: {
    backgroundColor: '#eee',
    padding: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerText: {
    color: '#000',
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    marginTop: 0,
  },

  product: {
    height: 150,
    width: '100%',
    borderRadius: 10,
    justifyContent: 'flex-end',
    marginBottom: 10,
  },

  categoryList: {
    marginLeft: 20,
    marginBottom: 10,
  },

  category: {
    paddingVertical: 5,
    marginHorizontal: 3,
    borderRadius: 5,
    backgroundColor: '#eee',
  },

  categoryText: {
    fontSize: 16,
    color: '#A2A0A1',
    fontFamily: 'Poppins-Regular',
    paddingHorizontal: 15,
  },

  categoryTextSelected: {
    fontSize: 16,
    color: '#fff',
    fontFamily: 'Poppins-SemiBold',
    backgroundColor: PrimaryColor,
    paddingHorizontal: 20,
    borderRadius: 5,
    fontWeight:'700',

  },

  productSlider: {
    flexDirection: 'row',
  },

  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    margin: 20,
    marginLeft: 10,
  },

  sliderItem: {
    width: 150,
    marginLeft: 10,
  },

  sliderImg: {
    width: 150,
    height: 150,
    resizeMode: 'cover',
  },

  sliderText: {
    fontFamily: 'Poppins-SemiBold',
        fontWeight:'700',

  },

  sliderPrice: {
    fontFamily: 'Poppins-Regular',
  },

  productBtn: {
    position: 'absolute',
    bottom: 0,
    backgroundColor: '#21282F',
    padding: 20,
    width: 200,
    alignSelf: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopLeftRadius: 100,
  },

  productText: {
    color: '#fff',
    fontFamily: 'Poppins-Regular',
    fontSize: 16,
  },

  searchBar: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    position: 'absolute',
    zIndex: 111,
    background: 'transparent',
    top: 20,
  },

  searchText: {
    fontFamily: 'Poppins-Regular',
    margin: 20,
    marginBottom: 0,
    fontSize: 16,
  },

  searchInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    flex: 1,
    backgroundColor: '#eee',
    borderRadius: 30,
    paddingHorizontal: 20,
  },

  searchInputFocused: {
    borderWidth: 1,
    borderColor: '#ccc',
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 30,
    paddingHorizontal: 20,
  },

  searchBtn: {
    position: 'absolute',
    right: 0,
    paddingVertical: 15,
    paddingHorizontal: 25,
  },

  primaryBtn: {
    backgroundColor: PrimaryColor,
    padding: 15,
    width: 200,
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: 50,
    marginBottom: 20,
    fontFamily: 'Poppins-Regular',
  },

  secondaryBtn: {
    borderColor: '#000',
    borderWidth: 2,
    padding: 10,
    width: 200,
    alignItems: 'center',
    alignSelf: 'center',
    marginVertical: 20,
  },

  cartItem: {
    borderColor: '#ccc',
    borderBottomWidth: 1,
    margin: 10,
    padding: 5,
    flexDirection: 'row',
    marginBottom: 0,
  },

  cartName: {
    marginLeft: 5,
    fontSize: 16,
    color: '#000',
    fontFamily: 'Poppins-SemiBold',
  },

  cartPrice: {
    marginLeft: 5,
    fontSize: 14,
    color: '#000',
    fontFamily: 'Poppins-Regular',
  },

  wishlistItem: {
    borderColor: '#ccc',
    borderBottomWidth: 1,
    margin: 10,
    padding: 5,
    flexDirection: 'row',
    marginBottom: 0,
  },

  wishlistName: {
    marginLeft: 5,
    fontSize: 16,
    color: '#000',
    fontFamily: 'Poppins-SemiBold',
    width: '80%',
  },

  wishlistPrice: {
    marginLeft: 5,
    fontSize: 14,
    color: '#000',
    fontFamily: 'Poppins-Regular',
  },

  cartQuantity: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 30,
    borderColor: '#eee',
    borderWidth: 1,
    alignSelf: 'flex-end',
  },

  menuTop: {
    height: 60,
    justifyContent: 'flex-end',
    alignItems: 'flex-start',
    padding: 10,
  },

  menuOptions: {
    height: '100%',
    backgroundColor: '#fff',
   // paddingVertical: 20,
  },

  menuOption: {
    flexDirection: 'row',
    paddingVertical: 10,
    marginHorizontal: 10,
    borderBottomColor: '#eee',
    borderBottomWidth: 1,
    alignItems: 'center',
  },

  menuText: {
    fontFamily: 'Poppins-SemiBold',
    color: '#000',
    marginLeft: 10,
    flex: 1,
        fontWeight:'700',

  },

  profile: {
    backgroundColor: '#fff',
    alignItems: 'center',
  },

  profileName: {
    fontFamily: 'Poppins-Regular',
    fontSize: 20,
    color: '#000',
  },

  switch: {
    flexDirection: 'row',
  },

  switchBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomColor: '#ccc',
    borderBottomWidth: 2,
  },

  switchBtnSelected: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
    borderBottomColor: '#000',
    borderBottomWidth: 2,
  },

  switchText: {
    fontFamily: 'Poppins-Regular',
    color:'#808080',
  },

  switchTextSelected: {
    fontFamily: 'Poppins-SemiBold',
    color: '#000',
    fontWeight:'700',
  },

  orderItem: {
    padding: 10,
    backgroundColor: '#fff',
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  orderNo: {
    fontFamily: 'Poppins-SemiBold',
    color: '#000',
    fontSize: 16,
  },

  orderItemCount: {
    fontFamily: 'Poppins-Regular',
  },

  orderDate: {
    fontFamily: 'Poppins-Regular',
    fontStyle: 'italic',
  },
  errorCls:{

    borderColor: 'red',
     borderWidth: 1.5,
  },
  dropdown: {
    width:'100%',
    paddingHorizontal: 22,
    marginLeft:-10
  },
  

  selectedTextStyle: {
    color:'#000',
    fontSize:14,
    
    //fontWeight:'500'
    
  },
   
  itemTextStyle:{
    color:'#000',
    height:30,
    marginTop:-8,
    fontSize:14,
    //fontWeight:'500'
  },
  itemContainerStyle:{
     backgroundColor:'#fff',
     borderColor: '#ccc',
     borderWidth: 0.5,
     height:40,
     paddingHorizontal: 20,
  },
  containerStyle:{
    width: '83%',
  },
  placeholderStyle: {
    color:'#000',
    fontSize:14,
   },
   underline: {
    borderBottomWidth: 0.5,
    borderBottomColor: '#ccc',
    marginHorizontal: 15,
   // marginBottom: 8,
  },
 
});

export default styles;