import { StyleSheet, Text, View, Image, TouchableOpacity, TextInput, ScrollView, FlatList } from 'react-native'
import React from 'react'
import BackArrow from '../../Helpers/BackArrow'
import { SafeAreaView } from 'react-native-safe-area-context'
import appStyles from '../../Styles/appStyles'
import AppColors from '../../Designables/AppColors'
import { CheckBox } from 'react-native-elements'

const InvStatsScreen = ({value}) => {
  var dataVal = []
    var heading = ""
    if (value === '') {
        dataVal = [0,2,3,4,5]
        heading = ""
    }
    else{
        dataVal = [1,2,3]
        heading = "Purchased"
    }
    console.log(dataVal)
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
      <BackArrow/>
        <Text style={appStyles.headingtext}>Inv Stats</Text>
      </View>
      <SearchBar/>
      <Text style={[appStyles.boldLato, { marginTop: 20, marginHorizontal:15 }]}> {heading}</Text>
      <ScrollView 
      showsVerticalScrollIndicator={false}
      style={{marginHorizontal:15}}>
      <View  style={{ flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between', marginTop:20}}>
        <TouchableOpacity style={styles.Costbtn}>
          <Text style={styles.Costbtntext1}>80 | 70</Text>
          <Text style={styles.Costbtntext2}>Avg Time | Avg Count</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.Costbtn}>
          <Text style={styles.Costbtntext1}>75</Text>
          <Text style={styles.Costbtntext2}>T2G</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.Costbtn}>
          <Text style={styles.Costbtntext1}>70</Text>
          <Text style={styles.Costbtntext2}>CR</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.Costbtn}>
          <Text style={styles.Costbtntext1}>65</Text>
          <Text style={styles.Costbtntext2}>RO</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.Costbtn}>
          <Text style={styles.Costbtntext1}>60</Text>
          <Text style={styles.Costbtntext2}>Car detail</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.Costbtn}>
          <Text style={styles.Costbtntext1}>55</Text>
          <Text style={styles.Costbtntext2}>T2L</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.Costbtn}>
          <Text style={styles.Costbtntext1}>50</Text>
          <Text style={styles.Costbtntext2}>Sold Days</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.Costbtn}>
          <Text style={styles.Costbtntext1}>45</Text>
          <Text style={styles.Costbtntext2}>Delivered Days</Text>
        </TouchableOpacity>
        </View>
            <View testID="mainBox">
                <View testID="InventoryView" style={appStyles.dashboardTable}>
                    <FlatList data={dataVal} renderItem={({ item,index }) =>
                        <InventoryCell key={index} index={index} value={item}/>}
                        keyExtractor={(item, index) => index.toString()} 
                        horizontal={false}
                        scrollEnabled={false}
                        showsVerticalScrollIndicator={false}
                        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                    />
                </View>
            </View>
        </ScrollView>
    </SafeAreaView>
  )
}
const SearchBar = () => {
  return (
      <>
          <View testID="Search" style={searchStyles.searchContainer}>
              <Image source={require('../../assets/search.png')} style={searchStyles.icon} />
              <TextInput
                  style={searchStyles.input}
                  placeholder="Search Product..."
                  placeholderTextColor="#A0A0A0"
              />
          </View>
          <View style={{ alignItems: "center", marginTop: -15 }}>
              <TouchableOpacity style={{ width: 30, height: 30 }} 
              >
                  <Image source={require('../../assets/filterDown.png')} style={searchStyles.buttonIcon} />
              </TouchableOpacity>
          </View>
      </>
      
  );
}
const InventoryCell = ({ index  ,value, label = "Total " }) => {
  return (
      <View>
          <View style={{borderColor:AppColors.border, borderWidth:1, borderRadius:10,}}>
      <View style={{paddingTop:15,paddingHorizontal:15}}>
               <Text style={[appStyles.boldLato, { fontSize: 16 }]}>(N) 2020 Chevrolet</Text> 
                </View>
                <View style={{paddingHorizontal:15,paddingVertical:10}}>
                <Text style={[appStyles.purpleLato, { opacity: 0.6, fontFamily: "LatoMedium" }]}>Traverse LT Cloth | Cross... | 1Genvgkw1lj324792</Text>
                </View>
                <Checkbox/>
                <View style={{ width: '100%', borderColor: AppColors.border, borderBottomWidth: 1, marginTop: 20 }} />
                <View style={{flexDirection:'row', height:45, alignItems:'center',paddingHorizontal:20, justifyContent:'space-around' }}>
                 <TouchableOpacity>
                 <Text style={styles.text}>11-20-2023</Text>
                 </TouchableOpacity>
                 <View style={{borderWidth: 0.5, height: 35, borderColor:AppColors.border,marginHorizontal:10}}/>
                 <TouchableOpacity>
                 <Text style={styles.text}>2 Days</Text>
                 </TouchableOpacity>
             </View>
    </View>
          </View>
  )
}
const Checkbox = ()=>{
  return(
    <ScrollView 
    horizontal={true}
    showsHorizontalScrollIndicator={false}
    >
    <View style={{flexDirection:'row',marginHorizontal:15,}}>
      <View style={{ flexDirection: 'column', alignItems: 'center',width:70 }}>
      <CheckBox
      checkedIcon='check-circle'
      uncheckedIcon='circle-o'
      checkedColor='#4285F4'
      checked={true}
      containerStyle={{ margin: 0, padding: 0}}
      />
       <Text style={[styles.text, {marginTop: 5 }]}>Purchased</Text>
      </View>
      <Image style={{width:131,height:18, marginHorizontal:-22}}
      source={require('../../assets/line.png')}/>
      
      <View style={{ flexDirection: 'column', alignItems: 'center',width:70 }}>
      <CheckBox
      checkedIcon='check-circle'
      uncheckedIcon='circle-o'
      checkedColor='#4285F4'
      containerStyle={{ margin: 0, padding: 0}}
      />
       <Text style={[styles.text, {marginTop: 5 }]}>T2G</Text>
      </View>
      <Image style={{width:131,height:18, marginHorizontal:-22}}
      source={require('../../assets/line.png')}/>
      
      <View style={{ flexDirection: 'column', alignItems: 'center',width:70 }}>
      <CheckBox
      checkedIcon='check-circle'
      uncheckedIcon='circle-o'
      checkedColor='#4285F4'
      containerStyle={{ margin: 0, padding: 0}}
      />
       <Text style={[styles.text, {marginTop: 5 }]}>CR</Text>
      </View>
      <Image style={{width:131,height:18, marginHorizontal:-22}}
      source={require('../../assets/line.png')}/>

      <View style={{ flexDirection: 'column', alignItems: 'center',width:70 }}>
      <CheckBox
      checkedIcon='check-circle'
      uncheckedIcon='circle-o'
      checkedColor='#4285F4'
      containerStyle={{ margin: 0, padding: 0}}
      />
       <Text style={[styles.text, {marginTop: 5 }]}>RO</Text>
      </View>
    </View>
    </ScrollView>
  )
}
const styles = StyleSheet.create({
  Costbtn:{
    height: 64,
    width: 188,
    justifyContent: 'center',
    paddingHorizontal:13,
    borderRadius: 5,
    borderWidth:1,
    borderColor:AppColors.border,
    marginBottom:10
  },
  Costbtntext1:{
    fontSize:20,
    fontFamily:"LatoBold",
    lineHeight:18.79,
    color:AppColors.purple
  },
  Costbtntext2:{
    fontSize:15,
    fontFamily:"LatoMedium",
    lineHeight:18.79,
    color:AppColors.purple,
    opacity:0.5,
  },
  text:{
    fontSize:14,
    fontFamily:'LatoSemibold',
    lineHeight:19,
    color:AppColors.purple,
    opacity:0.6,
  }
})
export default InvStatsScreen
