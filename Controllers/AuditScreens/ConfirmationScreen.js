import { StyleSheet, Text, View, Image, TouchableOpacity,FlatList } from 'react-native'
import React from 'react'
import BackArrow from '../../Helpers/BackArrow'
import { SafeAreaView } from 'react-native-safe-area-context'
import appStyles from '../../Styles/appStyles'
import AppColors from '../../Designables/AppColors'

const ConfirmationScreen = ({value}) => {
    var dataVal = []
  var heading = ""
    if (value === 'checkin') {
        dataVal = [0, 2, 3, 4, 5, 4, 5]
        heading = ""
    }
    else {
        dataVal = [1, 2, 3, 4, 5,]
        heading = ""
    }
    console.log(dataVal)
  return (
    <SafeAreaView style={appStyles.whiteBG}>
        <View style={{flex:1}}>
    <View style={appStyles.header}>
      <BackArrow/>
        <Text style={appStyles.headingtext}>Confirmation</Text>
      </View>
      <View testID="mainBox" style={{ marginTop: 25, borderWidth: 1, borderColor: AppColors.border, borderRadius: 16,marginHorizontal:10 }}>
                <View testID="topBlueBox" style={styles.topContent}>
                    <TopBlueBox />
                    <HorizentallLine />
                    <BottomBlueBox />
                </View>
                <View testID="checkInView" style={styles.dashboardTable}>
                    <FlatList data={dataVal} renderItem={({ item, index }) =>
                        <CheckInCell key={index} index={index} value={item} />}
                        keyExtractor={(item, index) => index.toString()}
                        horizontal={false}
                        scrollEnabled={false}
                        showsVerticalScrollIndicator={false}
                        ItemSeparatorComponent={() => <View style={{ borderColor: AppColors.border,backgroundColor: AppColors.border, borderWidth: 0.5 }} />}
                    />
                </View>
            </View>
            </View>
            <View style={{flexDirection:'row'}}>
            <TouchableOpacity style={[styles.button,{backgroundColor: 'red',}]} onPress={()=>navigation.navigate('ValutionScreen')}>
                <Text style={styles.btntext}>ABANDONED AUDIT</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={()=>navigation.navigate('ValutionScreen')}>
                <Text style={styles.btntext}>CONTINUE</Text>
            </TouchableOpacity>
            </View>
    </SafeAreaView>
  )
}
const TopBlueBox = () => {
    return (
        <View style={styles.topBlueBox}>
            <Text style={[appStyles.mediumLato, { opacity: 0.6, fontSize: 16 }]}>TOTAL: 13</Text>
            <View style={styles.buttonBoxMain}>
                <View testID="download" style={styles.buttonBox}>
                    <VerticalLine />
                    <TouchableOpacity onPress={() => HandleDownload()} >
                        <Image source={require('../../assets/download.png')} style={styles.InnerButtonImg} />
                    </TouchableOpacity>
                </View>
                <View testID="download" style={styles.buttonBox}>
                    <VerticalLine />
                    <TouchableOpacity onPres={() => HandleDownload()} >
                        <Image source={require('../../assets/list.png')} style={styles.InnerButtonImg} />
                    </TouchableOpacity>
                </View>
                <View testID="download" style={styles.buttonBox}>
                    <VerticalLine />
                    <TouchableOpacity onPres={() => HandleDownload()} >
                        <Image source={require('../../assets/scan2.png')} style={styles.InnerButtonImg} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    )
}
const BottomBlueBox = () => {
    return (
        <View style={styles.bottomBlueBox}>
            <Text style={[styles.lightLbl,{width:60}]}>Id</Text>
            <Text style={[styles.lightLbl,{width:100}]}>Started By</Text>
            <Text style={[styles.lightLbl,{width:130}]}>Started On</Text>
            <Text style={[styles.lightLbl,{width:80}]}>Completed</Text>
        </View>
    )
}
const VerticalLine = () => {
    return <View style={{ borderRightWidth: 1, borderRightColor: AppColors.border, margin: 0 }} />;
}
const HorizentallLine = () => {
    return <View style={{ borderBottomWidth: 1, borderBottomColor: AppColors.border, flex: 1 }} />;
}
const CheckInCell = ({ index, value, label = "Total " }) => {
    return (
        <TouchableOpacity key={index} onPress={() => HandleButtonClick({ index, value })} testID={`box${index}`} style={styles.tableBox}>
            <View>
                {/* <View style={[Styles.contentContainer, { alignContent: "center" }]}> */}
  
                <View style={styles.textTableContainer}>
                    <Text style={[appStyles.mediumLato, { opacity: 0.6, fontSize: 14,width:60 }]}>320</Text>
                    <Text style={[appStyles.mediumLato, { opacity: 0.6, fontFamily: "LatoMedium", width:100  }]}>Jon M</Text>
                    {/* <View style={{ flexDirection: 'row', }}> */}
                        <Text style={[appStyles.mediumLato, { opacity: 0.6, fontFamily: "LatoMedium", width:130 }]}>12-01-2023 06:52</Text>
                        <Text style={[appStyles.mediumLato, { opacity: 0.6, fontFamily: "LatoMedium",}]}>N/A</Text>
                    {/* </View> */}
                </View>
  
                {/* </View> */}
            </View>
        </TouchableOpacity>
    )
  
  }

const styles = StyleSheet.create({
    textTableContainer: {
        flexDirection: 'row',
        marginHorizontal: 11,
        flex: 1,
        marginVertical: 23,
      },
      dashboardTable: {
        backgroundColor: AppColors.clear,
        height: "auto",
        borderWidth: 0,
        borderRadius: 0,
      },
      imageStyle: {
        width: 15,
        height: 17
      },
      topContent: {
        backgroundColor: AppColors.lightBlue,
        height: 96,
        borderTopStartRadius: 16,
        borderTopEndRadius: 16
      },
      topBlueBox: {
        flexDirection: "row",
        height: 60,
        marginLeft: 11,
        alignItems: "center",
      },
      bottomBlueBox: {
        flexDirection: "row",
        height: 36,
        marginLeft: 11,
        alignItems: "center",
      },
      InnerButtonImg: {
        width: 20,
        height: 20,
        marginHorizontal: 18,
        marginVertical: 20,
      },
      buttonBoxMain: {
        flexDirection: "row",
        justifyContent: "flex-end",
        flex: 1,
      },
      buttonBox: {
        flexDirection: "row",
      },
      lightLbl: {
        color: "rgba(40, 4, 61, 1)",
        fontFamily: "LatoLight",
        fontSize: 15,
        opacity: 0.6,
        textAlign: "left",
      },
      button: {
        height: 62,
        width:210,
        backgroundColor: '#4285F4',
        justifyContent: 'center',
        alignItems: 'center',
    },
    btntext: {
        color: 'white',
        fontSize: 14,
        lineHeight: 16,
    },
      })
export default ConfirmationScreen
