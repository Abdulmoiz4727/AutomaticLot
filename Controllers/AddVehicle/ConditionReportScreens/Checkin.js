import {
  StyleSheet,
  TextInput,
  View,
  TouchableOpacity,
  Alert,
  Text,
} from "react-native";
import React, { useState, useEffect } from "react";
import appStyles from "../../../Styles/appStyles";
import AppColors from "../../../Designables/AppColors";
import CustomOutlinedTextField from "../../../Designables/CustomOutlinedTextField";
import DropDownNew from "../../../Helpers/DropDownNew";
import SwitchButton from "../../../Designables/SwitchButton";
import { SafeAreaView } from "react-native-safe-area-context";
import AppUtils from "../../../Helpers/AppUtils";
import { Constants, API } from "../../Constant";
import { fetchDataGetApi, fetchDataWithHeader } from "../../Api";
import Indicator from "../../../Helpers/Indicator";
import Checkbox from "expo-checkbox";
import GetCommonApi from "../../../Helpers/GetCommonApi";

const Checkin = ({ navigation, route, handleNextStep }) => {
  const [token, setToken] = useState(null);
  const [responseData, setResponseData] = useState(null);
  const [responseData1, setResponseData1] = useState(null);
  const [loading, setLoading] = useState(false);
  const id = route.params?.id || "";
  const crCoreId = route.params?.crCoreId || "";
  const [isInOpEnabled, setIsInOpEnabled] = useState("");
  const [isVerified, setIsVerified] = useState(false);
  const parkingdata = [{ key: "1", value: "A" }];
  const [errors, setErrors] = useState({
    verifyField: "",
  });
  const [textField, setTextField] = useState({
    verifyField: "",
    notesField: "",
  });
  const [dropDown, setDropDown] = useState({
    parking: "",
    gas: "",
  });
  const [switchbtn, setSwitchBtn] = useState({
    booksPresent: false,
    isMissingBG: false,
    isRetailReady: false,
    driveable: false,
    gloveSectionCleared: false,
    milesDescrepancy: false,
  });
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      fetchDataFromApi(token);
    };
    fetchTokenAndData();
    getParkingArea();
  }, []);
  // console.log("jcka",AppUtils.get(Constants.storeId))
  const getParkingArea = async () => {
    const data = await GetCommonApi(
      API.GetParkingDdl,
      { storeId: AppUtils.get(Constants.defualtStore) },
      "GetParkingDdl"
    );
    if (data) {
      const response = data.data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.GetParkingDdl, transformedModuleData);
    }
  };
  const fetchDataFromApi = async (token) => {
    try {
      const requestBody = {
        inventoryId: id,
        crCoreId: route.params?.crCoreId,
      };
      const requestBody1 = {
        id: id,
      };
      console.log("requestBody", requestBody);
      setLoading(true);
      const [response, response1] = await Promise.all([
        fetchDataGetApi(API.GetInventoryTestDrive, requestBody, token),
        fetchDataGetApi(API.GetInventory, requestBody1, token),
      ]);

      if (response?.success && response1?.success) {
        // console.log("The api response for report", response.data.data);
        if (response.status === 200 && response1.status === 200) {
          const result = response.data.data;
          const result1 = response1.data.data;
          setResponseData(result);
          setResponseData1(result1);
          // console.log("GetInventoryTestDrive", result);

          setTextField({
            verifyField: result?.verifiedMiles || null,
            notesField: result?.notes || null,
          });
          (AppUtils.parkingAreaId = result?.parkingAreaId),
            (AppUtils.gasLvlId = result?.gasLvlId),
            setDropDown({
              parkingAreaId: result?.parkingAreaId || null,
              gasLvlId: result?.gasLvlId || null,
            });
          setSwitchBtn({
            booksPresent: result?.booksPresent || false,
            gloveSectionCleared: result?.gloveSectionCleared || false,
            milesDescrepancy: result?.milesDescrepancy || false,
            isRetailReady: result?.isRetailReady || false,
            isMissingBG: result?.isMissingBG || false,
            driveable: result?.driveable || false,
          });
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          alert(response.data.message);
          setLoading(false);
        }
      } else {
        console.log("Response error:", response?.error);
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
    AppUtils[type] = value.key;
  };
  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };
  const handleMilesText = (field, value) => {
    if (!value) {
      setTextField((prev) => ({ ...prev, [field]: "" }));
      validateField(field, "");
      return;
    }

    if (typeof value === "string" && value.includes(".")) {
      value = Math.ceil(parseFloat(value)).toString(); // Round up and remove decimal part
    }
    setTextField((prev) => ({ ...prev, [field]: value }));
    validateField(field, value);
  };
  const validateField = (field, value) => {
    if (value === null || value === "") {
      setErrors((prev) => ({ ...prev, [field]: "" }));
      return;
    }
    let errorMessage = "";
    const numericValue = parseInt(value, 10);
    if (field === "verifyField") {
      if (isNaN(numericValue) || numericValue < 0 || numericValue > 999999) {
        errorMessage = "Miles must be between 0 and 999999";
      }
    }
    console.log("Validating", { field, value, numericValue, errorMessage });
    setErrors((prev) => ({ ...prev, [field]: errorMessage }));
  };
  const handleInOpToggle = (isEnabled) => {
    setIsInOpEnabled(isEnabled);
    if (isEnabled) {
      setIsDriveableEnabled(false); // Turn off Driveable when In-Op is enabled
    }
    console.log("In-Op Switch is now", isEnabled ? "enabled" : "disabled");
  };
  const gasLvldata = [
    { key: "0", value: "0%" },
    { key: "10", value: "10%" },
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

  const result = responseData || {};
  // console.log("dvd", responseData1);
  const saveCheckin = async () => {
    saveDataApi(token, id);
  };
  const saveDataApi = async (token, id) => {
    let updatedValue = textField.verifyField;
    if (!updatedValue) {
      updatedValue = null;
    } else if (typeof updatedValue === "string" && updatedValue.includes(".")) {
      updatedValue = Math.ceil(parseFloat(updatedValue)).toString();
    }
    if (isVerified === false && result.isVerified === false) {
      alert(
        "Verify Miles: Please verify the mileage entered is correct before proceeding."
      );
      return;
    }
    try {
      const requestBody = {
        inventoryId: id,
        crCoreId: route.params?.crCoreId,
        booksPresent: switchbtn.booksPresent,
        isRetailReady: switchbtn.isRetailReady,
        isMissingBG: switchbtn.isMissingBG,
        driveable: switchbtn.driveable,
        isVerified: isVerified || result.isVerified,
        gloveSectionCleared: switchbtn.gloveSectionCleared,
        verifiedMiles: updatedValue || null,
        milesDescrepancy: switchbtn.milesDescrepancy,
        notes: textField.notesField || "",
        gasLvlId: dropDown.gasLvlId,
        parkingAreaId: dropDown.parkingAreaId,
      };
      setLoading(true);
      console.log("Check in params", requestBody);
      // return;
      const apiEndpoint =
        responseData === null
          ? API.AddInventoryTestDrive
          : API.UpdateInventoryTestDrive;
      const response = await fetchDataWithHeader(
        apiEndpoint,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const result = response.data;
          Alert.alert("Alert", result.message, [
            {
              text: "OK",
              onPress: () => {
                handleNextStep();
              },
            },
          ]);
        } else {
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
  const handleSwitchToggle = (type, value) => {
    console.log("value", value, "type", type);
    setSwitchBtn((prev) => ({
      ...prev,
      [type]: value,
    }));
  };
  return (
    <View style={{ flex: 1, backgroundColor: AppColors.lightBlue }}>
      <View style={{ flex: 1 }}>
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Verify Miles"
            value={AppUtils.getTextFieldValue(textField.verifyField)}
            onChangeText={(value) => handleMilesText("verifyField", value)}
            keyboardType="numeric"
          />
        </View>
        {errors.verifyField ? (
          <Text style={{ marginHorizontal: 20, color: "red" }}>
            {errors.verifyField}
          </Text>
        ) : null}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginHorizontal: 10,
            marginBottom: 5,
            width: "100%",
          }}
        >
          <TouchableOpacity
            activeOpacity={0.7}
            style={{ flexDirection: "row", alignItems: "center", flex: 1 }}
            onPress={() => {
              const textValue = textField.verifyField;

              if (textValue === "" || textValue === null) {
                Alert.alert(
                  "Mileage Verification",
                  "Please enter the mileage before verifying.",
                  [{ text: "OK" }]
                );
                return;
              }

              const enteredMiles = parseInt(textValue, 10);
              const existingMiles = parseInt(responseData1?.milesIn, 10);

              if (enteredMiles === existingMiles) {
                setSwitchBtn((prev) => ({
                  ...prev,
                  milesDescrepancy: false,
                }));
              }
              if (enteredMiles !== existingMiles) {
                setSwitchBtn((prev) => ({
                  ...prev,
                  milesDescrepancy: true,
                }));
              }

              if (
                (!isNaN(enteredMiles) && enteredMiles < existingMiles) ||
                isNaN(enteredMiles)
              ) {
                Alert.alert(
                  "Mileage Verification",
                  `Entered mileage (${enteredMiles}) is less than the existing recorded mileage (${existingMiles}). Please verify.`,
                  [
                    {
                      text: "Continue",
                      onPress: () => {
                        setIsVerified((prev) => !prev);
                      },
                    },
                    {
                      text: "No, use existing",
                      onPress: () => {
                        setTextField((prev) => ({
                          ...prev,
                          verifyField: existingMiles.toString(),
                        }));
                        setSwitchBtn((prev) => ({
                          ...prev,
                          milesDescrepancy: false,
                        }));
                      },
                    },
                  ]
                );
              } else {
                setIsVerified((prev) => !prev);
              }
            }}
          >
            <Checkbox
              value={isVerified ? isVerified : responseData?.isVerified}
              color={isVerified || responseData?.isVerified ? "green" : "gray"}
              style={{ borderRadius: 5 }}
            />
            <Text
              style={{
                marginLeft: 8,
                fontSize: 20,
                color: "#000",
                flexShrink: 1,
              }}
            >
              Verified
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.switchbox}>
          <Text style={styles.text}>Mileage Discrepancy</Text>
          <SwitchButton
            initialState={responseData?.milesDescrepancy}
            onToggle={(type, isEnabled) =>
              handleSwitchToggle("milesDescrepancy", type)
            }
            switchWidth={46}
            switchHeight={25.5}
            backgroundColor="red"
          />
        </View>
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Notes"
            value={AppUtils.getTextFieldValue(textField.notesField)}
            onChangeText={(value) => handleChangeText("notesField", value)}
          />
        </View>
        <DropDownNew
          label="Parking"
          type={"parkingAreaId"}
          defaultId={AppUtils.parkingAreaId}
          onSelectionChange={(value) =>
            handleDropDownChange(value, "parkingAreaId")
          }
          data={AppUtils.get(Constants.GetParkingDdl)}
        />
        <DropDownNew
          label="Gas/EV"
          type={"gasLvlId"}
          defaultId={AppUtils.gasLvlId}
          onSelectionChange={(value) => handleDropDownChange(value, "gasLvlId")}
          data={gasLvldata}
        />
        <View style={styles.switchbox}>
          <Text style={styles.text}>BG Present</Text>
          <SwitchButton
            initialState={responseData?.isMissingBG}
            onToggle={(type, isEnabled) =>
              handleSwitchToggle("isMissingBG", type)
            }
            type="isMissingBG"
            switchWidth={46}
            switchHeight={25.5}
          />
        </View>
        <View style={styles.switchbox}>
          <Text style={styles.text}>Driveable</Text>
          <SwitchButton
            initialState={responseData1?.driveable}
            onToggle={(type, isEnabled) =>
              handleSwitchToggle("driveable", type)
            }
            type="driveable"
            switchWidth={46}
            switchHeight={25.5}
          />
        </View>
        <View style={styles.switchbox}>
          <Text style={styles.text}>Retail Ready</Text>
          <SwitchButton
            initialState={responseData1?.isRetailReady}
            onToggle={(type, isEnabled) =>
              handleSwitchToggle("isRetailReady", type)
            }
            type="isRetailReady"
            switchWidth={46}
            switchHeight={25.5}
          />
        </View>
        <View style={styles.switchbox}>
          <Text style={styles.text}>Books Present</Text>
          <SwitchButton
            initialState={responseData?.booksPresent}
            onToggle={(type, isEnabled) =>
              handleSwitchToggle("booksPresent", type)
            }
            type="booksPresent"
            switchWidth={46}
            switchHeight={25.5}
          />
        </View>
        <View style={styles.switchbox}>
          <Text style={styles.text}>Cleared Glove Box</Text>
          <SwitchButton
            initialState={responseData?.gloveSectionCleared}
            onToggle={(type, isEnabled) =>
              handleSwitchToggle("gloveSectionCleared", type)
            }
            type="gloveSectionCleared"
            switchWidth={46}
            switchHeight={25.5}
          />
        </View>
      </View>
      <TouchableOpacity style={styles.button} onPress={saveCheckin}>
        <Text style={styles.btntext}>SAVE AND NEXT</Text>
      </TouchableOpacity>
      {loading && <Indicator />}
    </View>
  );
};
const styles = StyleSheet.create({
  switchbox: {
    flexDirection: "row",
    height: 56,
    borderColor: "rgba(66, 133, 244, 0.27)",
    borderWidth: 1,
    borderRadius: 10,
    backgroundColor: "white",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    alignItems: "center",
    marginVertical: 5,
    marginHorizontal: 10,
  },
  text: {
    fontSize: 18,
    fontWeight: "400",
    color: "#28043D",
    opacity: 0.5,
    fontFamily: "LatoRegular",
  },
  button: {
    height: 62,
    backgroundColor: "#4285F4",
    justifyContent: "center",
    alignItems: "center",
  },
  btntext: {
    color: "white",
    fontSize: 14,
    lineHeight: 16,
  },
  checkboxLabel: {
    fontSize: 16,
    fontFamily: "LatoSemibold",
    marginLeft: 5,
    color: AppColors.purple,
  },
});

export default Checkin;
