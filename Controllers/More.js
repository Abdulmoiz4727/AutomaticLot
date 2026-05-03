import React, { useState, useEffect } from "react";
import {
  Text,
  View,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
} from "react-native";
import appStyles from "../Styles/appStyles";
import AppColors from "../Designables/AppColors";
import { getImage } from "../Designables/Images";
// Import your images directly
import iconImage from "../assets/icon.png";
import TopHeader from "./TopHeader";
import { AntDesign } from "@expo/vector-icons";
import AppUtils from "../Helpers/AppUtils";
import { Constants } from "./Constant";
import AsyncStorage from "@react-native-async-storage/async-storage";
const More = ({ navigation }) => {
  const [permissions, setPermissions] = useState([]);

  useEffect(() => {
    const fetchPermissions = async () => {
      const perms = await AppUtils.get(Constants.Permissions);
      setPermissions(perms || []);
    };
    fetchPermissions();
  }, []);
  // console.log("permission--------", permissions);
  const Arr = [
    permissions.includes("Dashboard") && {
      key: "Dashboard",
      label: "Inventory Dashboard",
    },

    permissions.includes("ViewInvList") && {
      key: "Inventory",
      label: "Vehicle List",
    },

    permissions.includes("ManageAppraisal") && {
      key: "ManageAppraisal",
      label: "Manage Appraisal",
    },

    permissions.includes("ViewCheckinList") && {
      key: "CheckInScan",
      label: "Check In/Scan",
    },

    // { key: "BuyListScreen", label: "Buy List" },

    permissions.includes("ManageAudit") && {
      key: "Audits",
      label: "Audits",
    },

    { key: "Reports", label: "Reports" },

    // permissions.includes("InvAdmin") && { key: "Admin", label: "Admin" },

    permissions.includes("ManageTitle") && {
      key: "TitlesScreen",
      label: "Titles",
    },

    permissions.includes("ManageProjects") && {
      key: "Project",
      label: "Projects",
    },

    permissions.includes("ManageTasks") && {
      key: "Task",
      label: "Tasks",
    },

    { key: "LogOut", label: "Log Out" },
  ].filter(Boolean);

  const [dropdowns, setDropdowns] = useState({
    Audits: false,
    Reports: false,
    Admin: false,
  });

  const toggleDropdown = (key) => {
    setDropdowns((prev) => ({ ...prev, [key]: !prev[key] }));
  };
  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "OK",
          onPress: () => {
            // Handle your logout logic here
            AppUtils.removeItemFromAsyncStore(AppUtils.get(Constants.token));
            AppUtils.removeItemFromAsyncStore(
              AppUtils.get(Constants.EmployeeVendorId)
            );
            navigation.navigate("Auth");
          },
        },
      ],
      { cancelable: false }
    );
  };
  return (
    <>
      <TopHeader navigation={navigation} />
      <StatusBar barStyle="light-content" />
      <ScrollView
        style={appStyles.scroll}
        contentContainerStyle={appStyles.scrollContainer}
      >
        <View testID="main" style={appStyles.whiteBG}>
          {Arr.map((item, index) => (
            <View key={index}>
              <TouchableOpacity
                onPress={() => {
                  if (
                    item.key === "Audits" ||
                    item.key === "Reports" ||
                    item.key === "Admin" ||
                    item.key === "SettingsScreen"
                  ) {
                    toggleDropdown(item.key);
                  } else {
                    HandleButtonClick({ key: item.key, navigation });
                  }
                }}
              >
                <View style={Styles.innerBox}>
                  <Image source={getImage(item.key)} style={Styles.icon} />
                  <Text style={Styles.textStyle}>{item.label}</Text>
                  {(item.key === "Audits" ||
                    item.key === "Reports" ||
                    item.key === "Admin" ||
                    item.key === "SettingsScreen") && (
                    <AntDesign
                      name="down"
                      size={15}
                      color="gray"
                      style={Styles.rightArrow}
                    />
                  )}
                </View>
              </TouchableOpacity>
              <HorizentallLine />
              {dropdowns[item.key] && (
                <View style={Styles.dropdownContainer}>
                  {item.key === "Audits" && (
                    <>
                      {permissions?.includes("ManageAudit") && (
                        <TouchableOpacity
                          onPress={() => {
                            AppUtils.set(
                              "isSearchInventorymodalVisible",
                              false
                            );
                            navigation.navigate("InventoryAudit");
                          }}
                        >
                          <Text style={Styles.dropdownItem}>
                            Inventory Audit
                          </Text>
                        </TouchableOpacity>
                      )}
                      {permissions?.includes("ViewAuditSummary") && (
                        <TouchableOpacity
                          onPress={() =>
                            navigation.navigate("InventoryAuditSummary")
                          }
                        >
                          <Text style={Styles.dropdownItem}>
                            Inventory Audit Summary
                          </Text>
                        </TouchableOpacity>
                      )}
                      {permissions?.includes("ManageKeyAudit") && (
                        <TouchableOpacity
                          onPress={() => {
                            AppUtils.set("isSearchKeymodalVisible", false);
                            navigation.navigate("KeyAudit");
                          }}
                        >
                          <Text style={Styles.dropdownItem}>Key Audit</Text>
                        </TouchableOpacity>
                      )}
                      {permissions?.includes("ViewKeyAuditSummary") && (
                        <TouchableOpacity
                          onPress={() => navigation.navigate("KeySummary")}
                        >
                          <Text style={Styles.dropdownItem}>
                            Key Audit Summary
                          </Text>
                        </TouchableOpacity>
                      )}

                      {permissions?.includes("ManageTitleAudit") && (
                        <TouchableOpacity
                          onPress={() => {
                            AppUtils.set("isSearchTitlemodalVisible", false);
                            navigation.navigate("TitleAudit");
                          }}
                        >
                          <Text style={Styles.dropdownItem}>Title Audit</Text>
                        </TouchableOpacity>
                      )}

                      {permissions?.includes("ViewTitleAuditSummary") && (
                        <TouchableOpacity
                          onPress={() => navigation.navigate("TitleSummary")}
                        >
                          <Text style={Styles.dropdownItem}>
                            Title Audit Summary
                          </Text>
                        </TouchableOpacity>
                      )}
                    </>
                  )}
                  {item.key === "Reports" && (
                    <>
                      {/* <TouchableOpacity
                        onPress={() => navigation.navigate("AuditReport")}
                      >
                        <Text style={Styles.dropdownItem}>Audit Report</Text>
                      </TouchableOpacity> */}

                      <TouchableOpacity
                        onPress={() => navigation.navigate("CrReport")}
                      >
                        <Text style={Styles.dropdownItem}>CR Report</Text>
                      </TouchableOpacity>
                    </>
                  )}
                  {item.key === "Admin" && (
                    <>
                      <TouchableOpacity
                        onPress={() => navigation.navigate("CrTemplate")}
                      >
                        <Text style={Styles.dropdownItem}>CR Template</Text>
                      </TouchableOpacity>
                    </>
                  )}
                  {item.key === "SettingsScreen" && (
                    <>
                      <TouchableOpacity onPress={handleLogout}>
                        <Text style={Styles.dropdownItem}>Log Out</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </>
  );
};

const HandleButtonClick = ({ key, navigation }) => {
  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "OK",
          onPress: () => {
            // Handle your logout logic here
            AppUtils.removeItemFromAsyncStore(AppUtils.get(Constants.token));
            AppUtils.removeItemFromAsyncStore(
              AppUtils.get(Constants.EmployeeVendorId)
            );
            AsyncStorage.removeItem(Constants.Permissions);
            console.log("Item removed successfully");
            AsyncStorage.clear();
            navigation.navigate("Auth");
          },
        },
      ],
      { cancelable: false }
    );
  };
  console.log(`Index ${key} clicked`);
  switch (key) {
    case "Dashboard":
      navigation.navigate("Dashboard");
      break;
    case "Inventory":
      console.log("This is case 1");
      navigation.navigate("Inventory");
      break;
    case "ManageAppraisal":
      console.log("This is case 2");
      navigation.navigate("ManageAppraisal");
      break;
    case "CheckInScan":
      console.log("This is case 3");
      navigation.navigate("Check In/Scan");
      break;
    case "BuyListScreen":
      console.log("This is case 4");
      navigation.navigate("BuyListScreen");
      break;
    case "Audits":
      console.log("This is case 7");
      navigation.navigate("Audits");
      break;
    case "Reports":
      console.log("This is case 8");
      navigation.navigate("Reports");
      break;
    case "TitlesScreen":
      console.log("This is case 9");
      navigation.navigate("TitlesScreen");
      break;
    case "Project":
      console.log("This is case 10");
      navigation.navigate("Project");
      break;
    case "Task":
      console.log("This is case 11");
      navigation.navigate("Task");
      break;
    case "LogOut":
      console.log("This is case 12");
      handleLogout();
      break;
    default:
      console.log("This is default");
  }
};

const HorizentallLine = () => {
  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: AppColors.border,
        flex: 1,
      }}
    />
  );
};

const Styles = StyleSheet.create({
  innerBox: {
    flexDirection: "row",
    height: 60,
    alignItems: "center",
  },
  icon: {
    marginLeft: 24,
    height: 20,
    width: 20,
    marginRight: 16,
  },
  textStyle: {
    fontFamily: "LatoRegular",
    fontSize: 16,
    color: AppColors.purple,
    opacity: 0.6,
  },
  rightArrow: {
    right: 16,
    position: "absolute",
  },
  dropdownContainer: {
    alignItems: "center",
    backgroundColor: "rgba(237, 240, 248, 1)",
    width: "100%",
  },
  dropdownItem: {
    fontFamily: "LatoRegular",
    fontSize: 16,
    color: AppColors.purple,
    paddingVertical: 15,
    paddingHorizontal: 20,
    opacity: 0.6,
    height: 54,
  },
});

export default More;
