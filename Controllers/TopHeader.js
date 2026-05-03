// TopHeader.js
import React from "react";
import {
  Text,
  View,
  StyleSheet,
  Image,
  TouchableOpacity,
  StatusBar,
  Platform,
  Dimensions,
  Alert,
} from "react-native";
import { getImage } from "../Designables/Images";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../Styles/appStyles";
import { useFocusEffect } from "@react-navigation/native";
import AppUtils from "../Helpers/AppUtils";
import { Constants } from "./Constant";

const TopHeader = ({ navigation, addVehicleBtn }) => {
  useFocusEffect(() => {
    StatusBar.setBarStyle("light-content");
  });
  const statusBarHeight =
    Platform.OS === "android" ? StatusBar.currentHeight : 0;
  // const handleLogout = () => {
  //   Alert.alert(
  //     "Logout",
  //     "Are you sure you want to logout?",
  //     [
  //       { text: "Cancel", style: "cancel" },
  //       {
  //         text: "OK",
  //         onPress: () => {
  //           // Handle your logout logic here
  //           AppUtils.removeItemFromAsyncStore(AppUtils.get(Constants.token));
  //           AppUtils.removeItemFromAsyncStore(
  //             AppUtils.get(Constants.EmployeeVendorId)
  //           );
  //           navigation.navigate("Auth");
  //         },
  //       },
  //     ],
  //     { cancelable: false }
  //   );
  // };
  return (
    <SafeAreaView style={Styles.safeArea}>
      <View style={Styles.header}>
        <Image source={getImage("header")} style={Styles.headerImg} />
        <View style={Styles.iconView}>
          <TouchableOpacity
            onPress={() => navigation.navigate("AddInventory", { id: 0 })}
          >
            <Image source={getImage("headerPlus")} style={Styles.iconImg} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate("InventoryScanner")}
          >
            <Image source={getImage("scan1")} style={Styles.iconImg} />
          </TouchableOpacity>
          {/* <TouchableOpacity onPress={handleLogout}>
            <Text
              style={{ color: "white", fontFamily: "LatoBold", fontSize: 12 }}
            >
              LOGOUT
            </Text>
          </TouchableOpacity> */}
        </View>
      </View>
    </SafeAreaView>
  );
};

const HandlePlus = ({ navigation }) => {
  navigation.navigate("AddInventory");
};

const HandleScan = () => {
  navigation.navigate("QRCodeScanner");
};
const getStatusBarHeight = () => {
  if (Platform.OS === "android") {
    return StatusBar.currentHeight || 24;
  } else {
    const dimen = Dimensions.get("window");
    const height = dimen.height;
    const width = dimen.width;

    const iPhoneWithNotch =
      // Portrait & landscape heights in points for notched iPhones
      height >= 812 || width >= 812;
    console.log("iPhoneWithNotch", iPhoneWithNotch);
    return iPhoneWithNotch ? 20 : 60; // 44 = notch, 20 = regular iPhone
  }
};

const Styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#000",
    paddingHorizontal: 10,
    height: getStatusBarHeight(),
    marginBottom: 0,
  },
  headerImg: {
    width: 114,
    height: 29,
  },
  iconImg: {
    width: 24,
    height: 24,
  },
  iconView: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 15,
  },
  safeArea: {
    backgroundColor: "#000",
    flex: 0,
  },
});

export default TopHeader;
