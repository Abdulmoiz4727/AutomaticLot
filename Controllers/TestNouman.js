import React from "react"
import { Text, View }  from "react-native"
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from '../Styles/appStyles';
const TestNouman = () => {
  return (
    <SafeAreaView style={{backgroundColor:"#ffffff",flex:1}}>
    <View style={{backgroundColor:'red', flex:1}}>
        <View style={{backgroundColor:'green',flex:1,borderBottomStartRadius:10,borderBottomEndRadius:10}}>
        
        <View style={{backgroundColor:'yellow',width:100,height:100,marginLeft:10,top:100,borderBottomStartRadius:10,borderBottomEndRadius:10}}>
           
        <Text style={{color:'gray',textAlign:"center",top:10}}>welcome niki my motu motu friend</Text>  
           
            </View>
        
        <Text style={{color:'gray',textAlign:"center",top:100}}>welcome niki my motu motu friend</Text>  
        </View>
        <View style={{backgroundColor:'gray',flex:1,borderTopLeftRadius:10,borderTopRightRadius:10}}>
        <Text style={{color:'green',textAlign:"center",top:100}}>welcome niki my motu  friend</Text>  
        </View>
        
      {/* <Text style={{color:'green',textAlign:"center",top:100}}>welcome niki my motu friend</Text> */}
    </View>
    </SafeAreaView>
  )
};

export default TestNouman
