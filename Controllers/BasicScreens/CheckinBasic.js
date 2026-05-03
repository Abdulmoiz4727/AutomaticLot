import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Alert,
  Modal,
} from "react-native";
import React, { useState, useEffect } from "react";
import BackArrow from "../../Helpers/BackArrow";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../../Styles/appStyles";
import DropDownNew from "../../Helpers/DropDownNew";
import AppUtils from "../../Helpers/AppUtils";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import CustomDatePicker from "../../Helpers/CustomDatePicker";
import CustomTextArea from "../../Designables/CustomTextArea";
import AppColors from "../../Designables/AppColors";
import * as ImagePicker from "expo-image-picker";
import { useIsFocused } from "@react-navigation/native";
import { fetchDataGetApi, fetchDataPostApi, fetchDataWithHeader } from "../Api";
import { API, Constants } from "../Constant";
import CheckoutBasic from "./CheckoutBasic";
import moment from "moment";
import AntDesign from "@expo/vector-icons/AntDesign";
import Indicator from "../../Helpers/Indicator";
import CustomTextInput from "../../Designables/CustomTextInput";

const CheckinBasic = ({ route, navigation, value }) => {
  const [token, setToken] = useState(null); // Store token in state
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const [milesData, setMilesData] = useState();
  const isFocused = useIsFocused();
  const InventoryId = route.params?.id || "";
  const Id = dataVal?.Id;
  console.log("inven", Id);

  const { type } = route.params;
  const [image, setImage] = useState();
  const currentUser = AppUtils.get(Constants.currentUser);
  const [errorMessage, setErrorMessage] = useState("");
  const [dropDown, setDropDown] = useState({
    CheckinById: "",
    CheckinGasLevelId: "",
    DriverLicenseState: "",
  });
  const [textField, setTextField] = useState({
    CheckinMiles: "",
    CheckinConditionNotes: "",
    issueDescription: "",
    InsuranceCompanyName: "",
    InsurancePolicyNumber: "",
    DriverLicenseNumber: "",
    CheckoutConditionNotes: "",
    CheckoutMiles: "",
    AllowedMilesDriven: 150,
    InsuranceCompanyName: "",
    InsurancePolicyNumber: "",
    DriverLicenseNumber: "",
  });
  const [checkinDate, setCheckinDate] = useState("");
  const gaslvl = [
    { key: "0", value: "0%" },
    { key: "5", value: "5%" },
    { key: "10", value: "10%" },
    { key: "15", value: "15%" },
    { key: "20", value: "20%" },
    { key: "30", value: "30%" },
    { key: "40", value: "40%" },
    { key: "50", value: "50%" },
    { key: "60", value: "60%" },
    { key: "70", value: "70%" },
    { key: "80", value: "80%" },
    { key: "90", value: "90%" },
    { key: "100", value: "100%" },
  ];
  const handleChangeText = (field, value) => {
    if (field === "CheckinMiles") {
      const numericValue = value.replace(/[^0-9]/g, "");
      setTextField((prev) => ({
        ...prev,
        [field]: numericValue,
      }));
    } else {
      setTextField((prev) => ({ ...prev, [field]: value }));
    }
  };
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
    AppUtils[type] = value.key;
  };
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };
  const handleImagePress = () => {
    Alert.alert(
      "Select Option",
      "Would you like to delete the image or upload a new one?",
      [
        {
          text: "Delete",
          onPress: () => setImage(null),
          style: "destructive",
        },
        { text: "Upload New", onPress: pickImage },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      fetchDataFromApi(token);
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused]);

  const fetchDataFromApi = async (token) => {
    try {
      const requestBody = {
        inventoryId: InventoryId,
        id: 0,
      };
      const inventorycall = {
        id: InventoryId,
      };
      const milescall = {
        id: InventoryId,
      };
      setLoading(true);
      const [response, response1, response2] = await Promise.all([
        fetchDataGetApi(API.GetLoaner, requestBody, token),
        fetchDataGetApi(API.GetInventory, inventorycall, token),
        fetchDataGetApi(API.GetMilesFromInvId, milescall, token),
      ]);

      if (response?.success && response1?.success && response2?.success) {
        if (
          response.status === 200 &&
          response1.status === 200 &&
          response2.status === 200
        ) {
          const responseDataVal = response.data.data;
          const responseDataInventory = response1.data;
          const responseMilesData = response2.data;
          setResponseData(responseDataVal);
          setDataVal(responseDataInventory);
          setMilesData(responseMilesData);
          console.log("Loaner Data-------", responseData);
          if (responseMilesData?.data) {
            setTextField((prev) => ({
              ...prev,
              CheckinMiles: responseMilesData.data.toString(),
              CheckOutMiles: responseMilesData.data.toString(),
            }));
          }
          if (responseDataVal?.attachment) {
            setImage(responseDataVal.attachment);
            setAttachmentPath(
              responseDataVal.attachment.split("/").pop() || "document.jpg"
            );
          }
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          alert(response.data.message);
          setLoading(false);
        }
      } else {
        console.log(
          "Response error:",
          response?.error || response1?.error || response2?.error
        );
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveCheckin = async () => {
    // if (!textField.checkinMiles) {
    //   Alert.alert("Alert", " (*) Text field cannot be empty.");
    //   return;
    // }
    saveDataCheckin(token);
  };
  const saveDataCheckin = async (token) => {
    const safeToUTCString = (val) => {
      if (!val) return null; // skip invalid values
      const d = new Date(val);
      return isNaN(d.getTime()) ? null : d.toUTCString();
    };
    try {
      const requestBody = {
        storeId: AppUtils.get(Constants.defualtStore),
        isLoanerCheckin: isCheckin ? true : false,
        IsLoanerCheckedOut: isCheckout ? true : false,
        Id: Id || 0,
        InventoryId: InventoryId,
        InsuranceCompanyName: textField.InsuranceCompanyName,
        InsurancePolicyNumber: textField.InsurancePolicyNumber,
        InsuranceExpireDate: "",
        DriverLicenseNumber: textField.DriverLicenseNumber,
        DriverLicenseState: dropDown.DriverLicenseState,
        DriverLicenseExpireDate: "",
        CheckoutConditionNotes: textField.CheckoutConditionNotes,
        Document: "",
        agree: "",
        sign: new Date(AppUtils.getTodayDate()).toISOString(),
        CheckinById: dropDown.CheckinById || currentUser.EmployeeVendorId,
        CheckinMiles: textField.CheckinMiles,
        // CheckinDate: checkinDate || AppUtils.getTodayDate(),
        CheckinDate: checkinDate
          ? safeToUTCString(checkinDate)
          : safeToUTCString(AppUtils.getTodayDate()),
        CheckinGasLevelId:
          dropDown.CheckinGasLevelId || responseData?.CheckinGasLevelId || "",
        CheckinConditionNotes:
          textField.CheckinConditionNotes ||
          responseData?.CheckinConditionNotes,
        issueDescription:
          textField.issueDescription || responseData?.IssueDescription,
        Document: "",
      };
      setLoading(true);
      console.log("xcyuyf", requestBody);
      // return;
      const response = await fetchDataPostApi(
        API.InventoryLoanReturn,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          // Update the milesInField in Step1Basic
          // if (textField.checkinMiles) {
          //   AppUtils.setTextFieldValue("milesInField", textField.checkinMiles);
          // }
          Alert.alert("Alert", responseDataVal.message, [
            {
              text: "OK",
              onPress: () => navigation.goBack(),
            },
          ]);
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          alert(response.data.message);
        }
      } else {
        console.log("Response error:", response?.error);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  const [selectedOption, setSelectedOption] = useState(type);
  const handleSelect = (option) => {
    setSelectedOption(option);
  };
  const isCheckout = selectedOption === "checkout";
  const isCheckin = selectedOption === "checkin";
  const checkintype = type === "checkin";
  const checkouttype = type === "checkout";
  const [isMissingModalVisible, setMissingModalVisible] = useState(false);
  const saveMissing = async () => {
    saveDataMissing();
  };
  const saveDataMissing = async () => {
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        invId: InventoryId,
        storeId: AppUtils.get(Constants.defualtStore),
      };
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.InventoryMissing,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setMissingModalVisible(false);
          navigation.goBack();
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          alert(response.data.message);
        }
      } else {
        console.log("Response error:", response?.error);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        {isCheckin ? (
          <Text style={appStyles.headingtext}>Check In</Text>
        ) : (
          <Text style={appStyles.headingtext}>Check Out</Text>
        )}
      </View>
      <View
        style={{
          flexDirection: "row",
          margin: 10,
          justifyContent: "flex-end",
          alignItems: "center",
        }}
      >
        <TouchableOpacity onPress={() => handleSelect("checkout")}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text
              style={{
                color: isCheckout ? AppColors.blue : AppColors.purple,
                fontWeight: isCheckout ? "bold" : "normal",
                textDecorationLine: isCheckout ? "underline" : "normal",
                fontFamily: "LatoBold",
                fontSize: 15,
              }}
            >
              Checkout Details
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleSelect("checkin")}>
          <View style={{ flexDirection: "row" }}>
            <Text
              style={{
                color: isCheckin ? AppColors.blue : AppColors.purple,
                fontWeight: isCheckin ? "bold" : "normal",
                textDecorationLine: isCheckin ? "underline" : "normal",
                fontSize: 15,
                fontFamily: "LatoBold",
                paddingLeft: 10,
              }}
            >
              Checkin Details
            </Text>
          </View>
        </TouchableOpacity>
      </View>
      {isCheckin && (
        <>
          <ScrollView>
            <DropDownNew
              label="Checkin By*"
              type={"CheckinById"}
              defaultId={
                responseData?.CheckinById || currentUser.EmployeeVendorId
              }
              onSelectionChange={(value) =>
                handleDropDownChange(value, "CheckinById")
              }
              data={AppUtils.get(Constants.EmployeeBDC)}
              disabled={checkouttype}
            />
            <View style={appStyles.fieldBox}>
              <CustomOutlinedTextField
                label="checkin Miles*"
                value={textField.CheckinMiles}
                onChangeText={(value) =>
                  handleChangeText("CheckinMiles", value)
                }
                keyboardType="number-pad"
                backgroundColor={checkintype ? "white" : "#ECECEC"}
                editable={checkintype}
              />
            </View>
            {errorMessage ? (
              <Text style={{ color: "red", marginHorizontal: 10 }}>
                {errorMessage}
              </Text>
            ) : null}
            <View
              style={[
                styles.ListBox,
                { backgroundColor: checkintype ? "white" : "#ECECEC" },
              ]}
            >
              <CustomDatePicker
                label="CheckIn Date"
                defaultDateString={responseData?.CheckinDate}
                onConfirm={(dateTime) => {
                  setCheckinDate(moment(dateTime).toISOString()); // safe for API
                  console.log(
                    "Checkin Date set to:",
                    moment(dateTime).toISOString()
                  );
                }}
                disabled={!checkintype}
                // }}
              />
            </View>
            <DropDownNew
              label="Fuel/EV Level"
              type={"CheckinGasLevelId"}
              defaultId={responseData?.CheckinGasLevelId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "CheckinGasLevelId")
              }
              data={gaslvl}
              disabled={checkouttype}
            />
            <View style={appStyles.fieldBox}>
              <CustomTextArea
                label="Checkin Condition Notes"
                value={
                  textField?.CheckinConditionNotes ||
                  responseData?.CheckinConditionNotes
                }
                onChangeText={(value) =>
                  handleChangeText("CheckinConditionNotes", value)
                }
                backgroundColor={checkintype ? "white" : "#ECECEC"}
                editable={checkintype}
              />
            </View>
            <View style={appStyles.fieldBox}>
              <CustomTextArea
                label="Issue Description"
                value={
                  textField?.issueDescription || responseData?.IssueDescription
                }
                onChangeText={(value) =>
                  handleChangeText("issueDescription", value)
                }
                backgroundColor={checkintype ? "white" : "#ECECEC"}
                editable={checkintype}
                textAlignVertical="top"
              />
            </View>
            {/* <HorizentallLine /> */}
            <Text style={[appStyles.headingtext, { marginHorizontal: 6 }]}>
              Other Details
            </Text>
            <View style={appStyles.fieldBox}>
              <CustomOutlinedTextField
                label="Insurance Company"
                value={responseData?.InsuranceCompanyName}
                onChangeText={(value) =>
                  handleChangeText("InsuranceCompanyName", value)
                }
                backgroundColor={checkouttype ? "white" : "#ECECEC"}
                editable={checkouttype}
              />
            </View>
            <View style={appStyles.fieldBox}>
              <CustomOutlinedTextField
                label="Policy Number"
                value={responseData?.InsurancePolicyNumber}
                onChangeText={(value) =>
                  handleChangeText("InsurancePolicyNumber", value)
                }
                backgroundColor={checkouttype ? "white" : "#ECECEC"}
                editable={checkouttype}
              />
            </View>
            <View
              style={[
                styles.ListBox,
                { backgroundColor: checkouttype ? "white" : "#ECECEC" },
              ]}
            >
              <CustomDatePicker
                label="Insurance Exp Date"
                defaultDateString={responseData?.InsuranceExpireDate}
                onConfirm={(dateTime) => {
                  setStartDate(moment(dateTime).format("MM/DD/YYYY"));
                  setStartTime(moment(dateTime).format("HH:mm"));
                }}
                disabled={checkintype}
              />
            </View>
            <View style={appStyles.fieldBox}>
              <CustomOutlinedTextField
                label="Driver Lic#"
                value={responseData?.DriverLicenseNumber}
                onChangeText={(value) =>
                  handleChangeText("DriverLicenseNumber", value)
                }
                backgroundColor={checkouttype ? "white" : "#ECECEC"}
                editable={checkouttype}
              />
            </View>
            <DropDownNew
              label="Diving Lic State"
              type={"DriverLicenseState"}
              defaultId={responseData?.DriverLicenseState}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "DriverLicenseState")
              }
              data={AppUtils.get(Constants.emissionType)}
              disabled={checkintype}
            />
            <View
              style={[
                styles.ListBox,
                { backgroundColor: checkouttype ? "white" : "#ECECEC" },
              ]}
            >
              <CustomDatePicker
                label="Driver Lic Exp"
                defaultDateString={responseData?.DriverLicenseExpireDate}
                onConfirm={(dateTime) => {
                  setStartDate(moment(dateTime).format("MM/DD/YYYY"));
                  setStartTime(moment(dateTime).format("HH:mm"));
                }}
                disabled={checkintype}
              />
            </View>
            <View style={appStyles.fieldBox}>
              <CustomTextArea
                label="Checkout Condition Notes"
                value={responseData?.CheckoutConditionNotes}
                onChangeText={(value) =>
                  handleChangeText("CheckoutConditionNotes", value)
                }
                backgroundColor={checkouttype ? "white" : "#ECECEC"}
                editable={checkouttype}
              />
            </View>
            <View>
              {image ? (
                <TouchableOpacity
                  onPress={handleImagePress}
                  style={styles.browser}
                >
                  <Image
                    source={{ uri: image }}
                    style={{ height: 200, width: 300, borderRadius: 16.16 }}
                  />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  onPress={pickImage}
                  style={[
                    styles.browser,
                    { backgroundColor: checkouttype ? "white" : "#ECECEC" },
                  ]}
                >
                  <View
                    style={{
                      padding: 20,
                      justifyContent: "center",
                      alignItems: "center",
                      alignSelf: "center",
                    }}
                  >
                    <Image
                      style={{ width: 55, height: 46.67 }}
                      source={require("../../assets/image.png")}
                    />
                    <Text
                      style={{
                        color: "#100942",
                        fontSize: 16,
                        fontFamily: "LatoRegular",
                        lineHeight: 23.92,
                        fontWeight: "700",
                        paddingTop: 20,
                        paddingBottom: 10,
                      }}
                    >
                      UPLOAD IMAGE
                    </Text>
                    <Text
                      style={{
                        fontSize: 16,
                        fontFamily: "LatoRegular",
                        lineHeight: 19.2,
                        fontWeight: "400",
                      }}
                    >
                      Drag & drop here or just click for Browse files.
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
          <View
            style={{
              flexDirection: "row",
              marginHorizontal: 16,
              justifyContent: "center",
              alignItems: "center",
              marginVertical: 8,
            }}
          >
            {type === "checkout" ? (
              <TouchableOpacity
                onPress={() => {
                  setMissingModalVisible(true);
                }}
              >
                <Text
                  style={[
                    styles.btn,
                    { backgroundColor: "red", marginRight: 10 },
                  ]}
                >
                  MISSING
                </Text>
              </TouchableOpacity>
            ) : (
              <View
                style={{
                  flexDirection: "row",
                  marginHorizontal: 16,
                  justifyContent: "center",
                  alignItems: "center",
                  marginVertical: 8,
                }}
              >
                <TouchableOpacity
                  onPress={() => {
                    setMissingModalVisible(true);
                  }}
                >
                  <Text
                    style={[
                      styles.btn,
                      { backgroundColor: "red", marginRight: 10 },
                    ]}
                  >
                    MISSING
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={saveCheckin}>
                  <Text style={[styles.btn, { marginLeft: 10 }]}>CHECK IN</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </>
      )}
      {isCheckout && (
        <CheckoutBasic
          route={route}
          dataVal={dataVal}
          milesData={milesData}
          loanerdata={responseData}
          selectedOption={selectedOption}
          navigation={navigation}
          textField={textField}
          setTextField={setTextField}
          InventoryId={InventoryId}
        />
      )}
      {/* Missing Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isMissingModalVisible}
        onRequestClose={() => setMissingModalVisible(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            marginHorizontal: 16,
          }}
        >
          <View
            style={{
              backgroundColor: AppColors.lightBlue,
              padding: 20,
              borderRadius: 20,
              width: "100%",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <AntDesign name="exclamationcircle" size={22} color="orange" />
              <Text
                style={{
                  fontFamily: "LatoRegular",
                  color: AppColors.purple,
                  marginLeft: 10,
                }}
              >
                Do you want to mark is Missing?
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "flex-end",
                alignItems: "center",
                marginVertical: 10,
              }}
            >
              <TouchableOpacity onPress={() => setMissingModalVisible(false)}>
                <Text
                  style={{
                    borderWidth: 1,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    fontFamily: "LatoRegular",
                    borderRadius: 5,
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveMissing}>
                <Text
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    fontFamily: "LatoSemibold",
                    borderRadius: 5,
                    marginLeft: 10,
                    backgroundColor: AppColors.blue,
                    color: "white",
                  }}
                >
                  Yes, Missing
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {loading && <Indicator />}
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  ListBox: {
    borderWidth: 0.5,
    borderColor: "gray",
    borderRadius: 10,
    height: 58,
    justifyContent: "center",
    paddingHorizontal: 15,
    marginVertical: 10,
    marginHorizontal: 10,
  },
  browser: {
    marginHorizontal: 10,
    backgroundColor: "white",
    borderWidth: 1,
    borderRadius: 16.96,
    borderStyle: "dashed",
    borderColor: "rgba(66, 133, 244, 0.52)",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginVertical: 10,
  },
  btn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: "green",
    color: "white",
    fontFamily: "LatoSemibold",
    borderRadius: 8,
  },
});
export default CheckinBasic;
