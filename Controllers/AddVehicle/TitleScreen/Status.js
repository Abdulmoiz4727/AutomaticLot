import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../../../Styles/appStyles";
import BackArrow from "../../../Helpers/BackArrow";
import DropDownNew from "../../../Helpers/DropDownNew";
import RadioButton from "../../../Designables/RadioButton";
import AppColors from "../../../Designables/AppColors";
import CustomTextArea from "../../../Designables/CustomTextArea";
import AppUtils from "../../../Helpers/AppUtils";
import { Constants, API } from "../../Constant";
import CustomOutlinedTextField from "../../../Designables/CustomOutlinedTextField";
import Checkbox from "expo-checkbox";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import AntDesign from "@expo/vector-icons/AntDesign";
import { fetchDataPostApi, fetchDataWithHeader } from "../../Api";
import CustomDatePicker from "../../../Helpers/CustomDatePicker";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import TextFieldDropdown from "../../../Helpers/TextFieldDropdown";

const Status = ({ navigation, route }) => {
  const { titleStatus } = route.params;
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [selectDate, setSelectDate] = useState(AppUtils.getTodayDate());
  const [startDate, setStartDate] = useState("Start Date");
  const [endDate, setEndDate] = useState("End date");
  const [checked, setChecked] = useState(true);
  const [method, setMethod] = useState(true);
  const invId = route.params?.invId || 0;
  const titleId = route.params?.titleId || "";
  const token = AppUtils.get(Constants.token);
  const [dropdrow, setDropDown] = useState({
    States: "",
    storeId: "",
    checkInReceivedBy: null,
    checkOutReasonCode: "",
    vendor: "",
    checkInReceived: "",
    checkOutDestination: "",
  });
  const [textField, setTextField] = useState({
    checkInCarrierNameField: null,
    checkInTrackingNumberField: null,
    checkInPickupPersonNameField: null,
    // CHECK OUT
    checkOutCarrierNameField: null,
    checkOutTrackingNumberField: null,
    checkOutPickupPersonNameField: null,
    checkOutDestinationField: null,
    // Floored
    floorPlanDays: "",
    floorPlanIdAssigned: "",
    fee: 0,
    rate: 0,
  });
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };
  const handleChangeText = (field, value) => {
    setTextField((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };
  const handleCheckboxChange = (value) => {
    setChecked(value);
  };

  const handleChange = (value) => {
    // Update state based on "Yes" or "No" selection
    setMethod(value === "Mailed");
  };
  const handleNavigation = () => {
    navigation.goBack();
  };

  const checkout = () => handleApiCall("checkout");
  const checkin = () => handleApiCall("checkin");
  const handleApiCall = async (mode) => {
    const isSaveState = mode === "checkout";
    try {
      // Request body based on mode
      const requestBody = isSaveState
        ? {
            checkOutCarrierName: textField.checkOutCarrierNameField,
            checkOutDestination: dropdrow.checkOutDestination,
            checkOutMethod: method ? "0" : "1",
            checkOutPickupPersonName: textField.checkOutPickupPersonNameField,
            checkOutReasoncode: dropdrow.checkOutReasonCode,
            chekOutTrackingNumber: textField.checkOutTrackingNumberField,
            fK_InventoryId: invId,
            fK_TitleId: titleId,
            isDelivered: false,
            locationHeld: dropdrow.storeId,
            status: dropdrow.States,
            titleStatus: dropdrow.States,
          }
        : {
            checkInCarrierName: textField.checkInCarrierNameField,
            checkInMethod: method ? "0" : "1",
            checkInPickupPersonName: textField.checkInPickupPersonNameField,
            checkInTrackingNumber: textField.checkInTrackingNumberField,
            fK_InventoryId: invId,
            fK_TitleId: titleId,
            isDelivered: checked,
            locationHeld: dropdrow.storeId,
            rcvBy: dropdrow.checkInReceivedBy,
            rcvLoc: dropdrow.checkInReceived,
            rcvOn: null,
            status: dropdrow.States,
            titleStatus: dropdrow.States,
          };

      setLoading(true);
      console.log("Request Body:", requestBody);
      // return;
      const response = await fetchDataWithHeader(
        API.AddInventoryTitleLog,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          Alert.alert("Alert", responseDataVal.message, [
            {
              text: "OK",
              onPress: handleNavigation,
            },
          ]);
        } else {
          console.log("Response data is null or undefined.");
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

  const savefloor = async () => {
    if (!textField.floorPlanIdAssigned || !dropdrow.vendor) {
      Alert.alert("Alert", " (*) Text field cannot be empty.");
      return;
    }
    fetchDatafloor(token);
  };
  const fetchDatafloor = async (token) => {
    try {
      const requestBody = {
        floorAssignedText: textField.floorPlanIdAssigned,
        invId: invId,
        isDelivered: false,
        locationHeld: dropdrow.storeId || AppUtils.get(Constants.defualtStore),
        titleId: titleId,
        titleStatus: dropdrow.States,
        vendorId: dropdrow.vendor,
      };
      setLoading(true);
      console.log("fbhb", requestBody);
      // return;
      const response = await fetchDataWithHeader(
        API.AddTitleFlooredPlan,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          console.log("jfcnv", response);
          Alert.alert("Alert", responseDataVal.message, [
            {
              text: "OK",
              onPress: handleNavigation,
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
  const reasoncode = [
    { key: "1", value: "Location Transfer" },
    { key: "2", value: "DMV" },
    { key: "3", value: "Title Agency" },
    { key: "4", value: "Sent to Owner" },
    { key: "5", value: "Auction Return" },
    { key: "6", value: "Other" },
  ];
  const StatusDropDrown = [
    { key: "1", value: "Never Cheched In" },
    { key: "2", value: "Missing" },
    { key: "3", value: "Check Out Now" },
    { key: "4", value: "Check In Now" },
    { key: "5", value: "Floored" },
  ];
  let filteredStatusDropdown;
  if (titleStatus === 1) {
    filteredStatusDropdown = StatusDropDrown.filter((status) =>
      ["4", "5"].includes(status.key)
    );
  } else if (titleStatus === 3) {
    filteredStatusDropdown = StatusDropDrown.filter((status) =>
      ["4"].includes(status.key)
    );
  } else if (titleStatus === 4) {
    filteredStatusDropdown = StatusDropDrown.filter((status) =>
      ["3", "5"].includes(status.key)
    );
  }
  useEffect(() => {
    getvendor30();
    getvendorfull();
  }, []);
  const getvendor30 = async () => {
    const token = AppUtils.get(Constants.token);
    const params = [30];
    const data = await fetchDataWithHeader(API.GetVendorList, params, token);
    // console.log("data--", data.data.data);
    // return;
    if (data) {
      const response = data.data.data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.GetVendorList30, transformedModuleData);
    }
  };
  const getvendorfull = async () => {
    const token = AppUtils.get(Constants.token);
    const params = [];
    const data = await fetchDataWithHeader(API.GetVendorList, params, token);
    if (data) {
      const response = data.data.data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.GetVendorList, transformedModuleData);
    }
  };
  // console.log("result-------", AppUtils.get(Constants.getStores));
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={{ flex: 1 }}>
        <View style={appStyles.header}>
          <BackArrow />
          <Text style={appStyles.headingtext}>Status</Text>
        </View>
        <DropDownNew
          label="State"
          type={"States"}
          defaultId={titleStatus}
          onSelectionChange={(value) => handleDropDownChange(value, "States")}
          data={filteredStatusDropdown}
        />
        {/* checkout */}
        {dropdrow.States === "3" && (
          <KeyboardAwareScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              flexGrow: 1,
            }}
            keyboardShouldPersistTaps="handled"
            extraScrollHeight={300}
            keyboardOpeningTime={0}
          >
            <DropDownNew
              label="Held Location"
              type={"storeId"}
              defaultId={AppUtils?.storeId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "storeId")
              }
              data={AppUtils.get(Constants.getStores)}
            />
            <View style={{ paddingVertical: 16 }}>
              <RadioButton
                values={[
                  { id: 1, label: "Mailed" },
                  { id: 2, label: "In Person" },
                ]}
                defaultId={1}
                onChange={handleChange}
                type={"method"}
              />
            </View>
            <View
              style={{ height: 54, marginHorizontal: 10, marginVertical: 5 }}
            >
              <CustomOutlinedTextField
                label="Carrier Name"
                onChangeText={(value) =>
                  handleChangeText("checkOutCarrierNameField", value)
                }
                editable={method}
                backgroundColor={method ? "white" : "#ECECEC"}
              />
            </View>
            <View
              style={{ height: 54, marginHorizontal: 10, marginVertical: 5 }}
            >
              <CustomOutlinedTextField
                label="Tracking Number"
                onChangeText={(value) =>
                  handleChangeText("checkOutTrackingNumberField", value)
                }
                keyboardType="numeric"
                editable={method}
                backgroundColor={method ? "white" : "#ECECEC"}
              />
            </View>
            <View
              style={{ height: 54, marginHorizontal: 10, marginVertical: 5 }}
            >
              <CustomOutlinedTextField
                label="Pickup Person Name"
                onChangeText={(value) =>
                  handleChangeText("checkOutPickupPersonNameField", value)
                }
                editable={!method}
                backgroundColor={!method ? "white" : "#ECECEC"}
              />
            </View>
            <DropDownNew
              label="Reason Code"
              type={"reasoncode"}
              defaultId={AppUtils?.reasoncode}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "checkOutReasonCode")
              }
              data={reasoncode}
            />
            <TextFieldDropdown
              label="Destination"
              type={"checkOutDestination"}
              defaultId={AppUtils?.reasoncode}
              onChangeText={(value) =>
                handleDropDownChange(value, "checkOutDestination")
              }
              data={AppUtils.get(Constants.vendor) || []}
            />
            {/* <View
              style={{ height: 54, marginHorizontal: 10, marginVertical: 5 }}
            >
              <CustomOutlinedTextField
                label="Destination"
                onChangeText={(value) =>
                  handleChangeText("checkOutDestinationField", value)
                }
              />
            </View> */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                marginVertical: 10,
              }}
            >
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.cancelbtntext}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={checkout}>
                <Text style={styles.btntext}>SAVE</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAwareScrollView>
        )}
        {/* checkin  */}
        {dropdrow.States === "4" && (
          <KeyboardAwareScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              flexGrow: 1,
            }}
            keyboardShouldPersistTaps="handled"
          >
            <DropDownNew
              label="Held Location"
              type={"storeId"}
              defaultId={AppUtils?.storeId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "storeId")
              }
              data={AppUtils.get(Constants.getStores)}
            />
            <View style={{ paddingVertical: 16 }}>
              <RadioButton
                values={[
                  { id: 1, label: "Mailed" },
                  { id: 2, label: "In Person" },
                ]}
                defaultId={1}
                onChange={handleChange}
                type={"method"}
              />
            </View>
            <DropDownNew
              label="CheckIn Carrier Name*"
              type={"checkinCarrierName"}
              // defaultId={AppUtils?.vendor}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "checkinCarrierName")
              }
              disabled={!method}
              data={AppUtils.get(Constants.GetVendorList30)}
            />
            {method && (
              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  height: 50,
                }}
              >
                <TouchableOpacity
                  style={{ flexDirection: "row" }}
                  onPress={() =>
                    navigation.navigate("AddVender", {
                      id: route.params?.id,
                    })
                  }
                >
                  <AntDesign
                    name="pluscircleo"
                    size={24}
                    color={AppColors.blue}
                  />
                  <Text
                    style={{
                      fontFamily: "LatoRegular",
                      fontSize: 20,
                      paddingLeft: 10,
                      color: AppColors.blue,
                    }}
                  >
                    New vender
                  </Text>
                </TouchableOpacity>
              </View>
            )}
            <View
              style={{ height: 54, marginHorizontal: 10, marginVertical: 5 }}
            >
              <CustomOutlinedTextField
                label="CheckIn Tracking Number"
                onChangeText={(value) =>
                  handleChangeText("checkInTrackingNumberField", value)
                }
                editable={method}
                backgroundColor={method ? "white" : "#ECECEC"}
              />
            </View>
            <View
              style={{ height: 54, marginHorizontal: 10, marginVertical: 5 }}
            >
              <CustomOutlinedTextField
                label="CheckIn Person Name"
                onChangeText={(value) =>
                  handleChangeText("checkInPickupPersonNameField", value)
                }
              />
            </View>
            {/* <View
              style={{ height: 54, marginHorizontal: 10, marginVertical: 5 }}
            >
              <CustomOutlinedTextField
                label="Received Loc"
                onChangeText={(value) =>
                  handleChangeText("checkInReceivedField", value)
                }
              />
            </View> */}
            <DropDownNew
              label="Received Loc"
              type={"checkInReceived"}
              defaultId={dropdrow?.checkInReceived}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "checkInReceived")
              }
              data={[
                ...(AppUtils.get(Constants.GetVendorList) || []),
                ...AppUtils.get(Constants.getStores),
              ]}
            />
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginHorizontal: 16,
                marginVertical: 10,
              }}
            >
              <Checkbox
                value={checked}
                onValueChange={(value) => handleCheckboxChange(value)}
                color={checked ? AppColors.blue : "gray"}
                style={{ borderRadius: 5 }}
              />
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "LatoSemibold",
                  marginLeft: 8,
                }}
              >
                Delivered
              </Text>
            </View>
            {checked ? (
              <View>
                <View style={styles.DateListBox}>
                  <CustomDatePicker
                    label="Date"
                    // defaultDateString={result?.emissionDate}
                    onConfirm={(dateTime) => {
                      setSelectDate(moment(dateTime).format("MM/DD/YYYY"));
                    }}
                  />
                </View>
                <DropDownNew
                  label="Received By"
                  type={"receivedBy"}
                  defaultId={16}
                  onSelectionChange={(value) =>
                    handleDropDownChange(value, "checkInReceivedBy")
                  }
                  data={AppUtils.get(Constants.EmployeeBDC)}
                />
              </View>
            ) : null}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                marginVertical: 10,
              }}
            >
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.cancelbtntext}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={checkin}>
                <Text style={styles.btntext}>SAVE</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAwareScrollView>
        )}
        {/* floored */}
        {dropdrow.States === "5" && (
          <KeyboardAwareScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              flexGrow: 1,
            }}
            keyboardShouldPersistTaps="handled"
          >
            <DropDownNew
              label="Held Location"
              type={"storeId"}
              defaultId={AppUtils?.storeId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "storeId")
              }
              data={AppUtils.get(Constants.getStores)}
            />
            <DropDownNew
              label="Floor Vendor*"
              type={"vendor"}
              defaultId={AppUtils?.vendor}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "vendor")
              }
              data={AppUtils.get(Constants.vendor)}
            />
            <View
              style={{
                justifyContent: "center",
                alignItems: "center",
                height: 50,
              }}
            >
              <TouchableOpacity
                style={{ flexDirection: "row" }}
                onPress={() =>
                  navigation.navigate("AddVender", {
                    id: route.params?.id,
                  })
                }
              >
                <AntDesign
                  name="pluscircleo"
                  size={24}
                  color={AppColors.border}
                />
                <Text
                  style={{
                    fontFamily: "LatoRegular",
                    fontSize: 20,
                    paddingLeft: 10,
                    color: AppColors.blue,
                  }}
                >
                  Add vender
                </Text>
              </TouchableOpacity>
            </View>
            <View style={styles.DateListBox}>
              <CustomDatePicker
                label="Start Date"
                // defaultDateString={result?.emissionDate}
                onConfirm={(dateTime) => {
                  setSelectDate(moment(dateTime).format("MM/DD/YYYY"));
                }}
              />
            </View>
            <View
              style={{ height: 54, marginHorizontal: 10, marginVertical: 5 }}
            >
              <CustomOutlinedTextField
                label="Floor Plan Days"
                onChangeText={(value) =>
                  handleChangeText("floorPlanDays", value)
                }
                keyboardType="numeric"
              />
            </View>
            <View
              style={{ height: 54, marginHorizontal: 10, marginVertical: 5 }}
            >
              <CustomOutlinedTextField
                label="Floorplan ID Assigned*"
                onChangeText={(value) =>
                  handleChangeText("floorPlanIdAssigned", value)
                }
              />
            </View>
            <View
              style={{ height: 54, marginHorizontal: 10, marginVertical: 5 }}
            >
              <CustomOutlinedTextField
                label="Fee"
                onChangeText={(value) => handleChangeText("fee", value)}
                keyboardType="numeric"
              />
            </View>
            <View
              style={{ height: 54, marginHorizontal: 10, marginVertical: 5 }}
            >
              <CustomOutlinedTextField
                label="Rate"
                onChangeText={(value) => handleChangeText("rate", value)}
                keyboardType="numeric"
              />
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                marginVertical: 10,
              }}
            >
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.cancelbtntext}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={savefloor}>
                <Text style={styles.btntext}>SAVE</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAwareScrollView>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  btntext: {
    backgroundColor: AppColors.blue,
    color: "white",
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    marginLeft: 5,
  },
  cancelbtntext: {
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    color: AppColors.black,
    backgroundColor: "white",
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 5,
  },
  ListBox: {
    borderWidth: 0.5,
    borderColor: "gray",
    borderRadius: 10,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 15,
    marginVertical: 10,
    marginHorizontal: 15,
  },
  DateListBox: {
    borderWidth: 0.5,
    borderColor: "gray",
    borderRadius: 10,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 15,
    marginVertical: 10,
    marginHorizontal: 10,
  },
});
export default Status;
