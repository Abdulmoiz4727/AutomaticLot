import { StyleSheet, Text, View, Alert, TouchableOpacity } from "react-native";
import React, { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import BackArrow from "../../Helpers/BackArrow";
import appStyles from "../../Styles/appStyles";
import SwitchButton from "../../Designables/SwitchButton";
import DropDownNew from "../../Helpers/DropDownNew";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import AppUtils from "../../Helpers/AppUtils";
import CustomDatePicker from "../../Helpers/CustomDatePicker";
import moment from "moment";
import AppColors from "../../Designables/AppColors";
import CustomTextArea from "../../Designables/CustomTextArea";
import { useIsFocused } from "@react-navigation/native";
import { API, Constants } from "../Constant";
import { fetchDataGetApi, fetchDataWithHeader } from "../Api";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const Step4AddWarrenty = ({ route, navigation }) => {
  const id = route.params?.id || 0;
  const invId = route.params?.invId || 0;
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState();
  const [expireDate, setExpireDate] = useState(null);
  const isFocused = useIsFocused();
  const [switchbtn, setSwitchBtn] = useState({
    Active: false,
  });
  const [textField, setTextField] = useState({
    providerNameField: "",
    milesLimitField: "",
    detailsField: "",
  });
  const [dropDown, setDropDown] = useState({
    warrentyType: responseData?.warrantyType || "",
    providerType: "",
  });
  const handleSwitchBtnChange = (value, type) => {
    // console.log("type", value);
    setSwitchBtn((prev) => ({ ...prev, [type]: value }));
  };
  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };
  const warrantyType = [
    { key: "1", value: "Full" },
    { key: "2", value: "Limited" },
    { key: "3", value: "Power Train" },
    { key: "4", value: "Maintenance Plan" },
  ];
  const providerType = [
    { key: "1", value: "Manufacterur" },
    { key: "2", value: "3rd Party" },
    { key: "3", value: "Other" },
  ];
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      handleServiceStatus();
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused]);
  const handleServiceStatus = async () => {
    const token = AppUtils.get(Constants.token);
    const params = {
      id: id,
    };
    console.log("params", params);
    try {
      setLoading(true);
      const response = await fetchDataGetApi(API.GetWarranty, params, token);
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data.data;
          setResponseData(responseDataVal);
          //   console.log("Response data:", response);
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          Alert.alert("Error", response.data.message);
        }
      } else {
        console.log("Response error:", response?.error);
        Alert.alert("Error", response?.error || "An error occurred");
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Failed to process request"
      );
    } finally {
      setLoading(false);
    }
  };
  const saveWarranty = async () => {
    // If both dropdown and response are empty, show alert
    if (!dropDown.warrentyType && !responseData?.warrantyType) {
      Alert.alert("Alert", "Please select a Warranty Type (*)");
      return;
    }

    // Otherwise, continue to save
    saveDataMissing();
  };
  const saveDataMissing = async () => {
    const token = AppUtils.get(Constants.token);
    try {
      const requestBody = {
        expOn: expireDate ?? responseData?.expOn ?? null,
        fK_InvId: invId,
        id: id,
        isActive: switchbtn.Active ?? responseData?.isActive ?? false,
        milesLimit:
          textField.milesLimitField || responseData?.milesLimit || null,
        planDetails:
          textField.detailsField || responseData?.planDetails || null,
        providerName:
          textField.providerNameField || responseData?.providerName || "",
        providerType: dropDown.providerType || responseData?.providerType || "",
        warrantyType: dropDown.warrentyType || responseData?.warrantyType || "",
      };
      console.log("bashg", requestBody);
      //   return;
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.AddWarranty,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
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
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Add Warrenty</Text>
      </View>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View testID="Active" style={styles.switchbtn}>
          <Text style={styles.textStyleNormal}>Active:</Text>
          <View style={styles.switchView}>
            <SwitchButton
              initialState={responseData?.isActive}
              onToggle={handleSwitchBtnChange}
              type={"Active"}
              switchWidth={46}
              switchHeight={25.5}
            />
          </View>
        </View>
        <DropDownNew
          label="Warranty Type*"
          tape={"warrentyType"}
          defaultId={responseData?.warrantyType}
          onSelectionChange={(value) =>
            handleDropDownChange(value, "warrentyType")
          }
          data={warrantyType}
        />
        <DropDownNew
          label="Warranty Provider"
          tape={"providerType"}
          defaultId={responseData?.providerType}
          onSelectionChange={(value) =>
            handleDropDownChange(value, "providerType")
          }
          data={providerType}
        />
        <View style={[appStyles.fieldBox, { height: 57 }]}>
          <CustomOutlinedTextField
            label="Provider Name"
            value={
              AppUtils.getTextFieldValue(textField.engineField) ||
              responseData?.providerName
            }
            onChangeText={(value) =>
              handleChangeText("providerNameField", value)
            }
          />
        </View>
        <View style={styles.ListBox}>
          <CustomDatePicker
            label="Expire On"
            defaultDateString={responseData?.expOn}
            onConfirm={(dateTime) => {
              setExpireDate(moment(dateTime).toISOString()); // safe for API
            }}
            showDefault={false}
          />
        </View>
        <View style={[appStyles.fieldBox, { height: 57 }]}>
          <CustomOutlinedTextField
            label="Miles Limit"
            value={
              AppUtils.getTextFieldValue(textField.engineField) ||
              responseData?.milesLimit
            }
            onChangeText={(value) => handleChangeText("milesLimitField", value)}
            keyboardType="numeric"
          />
        </View>
        <View style={appStyles.notesBox}>
          <CustomTextArea
            label="Details"
            value={
              AppUtils.getTextFieldValue(textField.notesField) ||
              responseData?.planDetails
            }
            onChangeText={(value) => handleChangeText("detailsField", value)}
          />
        </View>
      </KeyboardAwareScrollView>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          gap: 20,
        }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.btntext, { backgroundColor: "red" }]}>
            CLOSE
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={saveWarranty}>
          <Text style={styles.btntext}>SAVE</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  switchbtn: {
    marginHorizontal: 10,
    marginVertical: 10,
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
  },
  textStyleNormal: {
    fontFamily: "LatoBold",
    fontSize: 16,
    color: AppColors.purple,
    opacity: 0.5,
  },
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
  btntext: {
    backgroundColor: AppColors.blue,
    color: "white",
    marginVertical: 10,
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 10,
    fontFamily: "LatoBold",
  },
});
export default Step4AddWarrenty;
