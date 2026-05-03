import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import BackArrow from "../../Helpers/BackArrow";
import appStyles from "../../Styles/appStyles";
import AppColors from "../../Designables/AppColors";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import DropDownNew from "../../Helpers/DropDownNew";
import SwitchButton from "../../Designables/SwitchButton";
import { SafeAreaView } from "react-native-safe-area-context";
import AppUtils from "../../Helpers/AppUtils";
import { Constants, API } from "../Constant";
import { fetchDataGetApi, fetchDataWithHeader } from "../Api";
import Indicator from "../../Helpers/Indicator";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import GetCommonApi from "../../Helpers/GetCommonApi";

const AuditCheckInSurvay = ({ route, navigation }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const id = route.params?.id;
  const fK_AuditId = route.params?.fK_AuditId;
  const parkingdata = [{ key: "1", value: "A" }];
  const [textField, setTextField] = useState({
    miles: "",
    notesField: "",
  });
  const [dropDown, setDropDown] = useState({
    parkingAreaId: "",
    gas: "",
  });
  const [switchbtn, setSwitchBtn] = useState({
    BGPresent: "",
    RetailReady: false,
    Detailing: "",
    mechConcern: "",
    bodyConcern: "",
    interConcern: "",
    tyreWheelsConcern: "",
    glassConcern: "",
    InOp: false,
  });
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
  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };

  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
    AppUtils[type] = value.key;
  };
  const handleSwitchBtnChange = (value, type) => {
    console.log(`The type is ${type} and value is ${value}`);
    console.log(
      `The store type is ${switchbtn.RetailReady} and value is ${switchbtn.InOp}`
    );
    setSwitchBtn((prev) => {
      const newState = { ...prev };

      if (type === "InOp") {
        newState.InOp = value;
        if (value) {
          newState.RetailReady = false; // turn off RetailReady if InOp is true
        }
      } else if (type === "RetailReady") {
        newState.RetailReady = value;
        if (value) {
          newState.InOp = false; // turn off InOp if RetailReady is true
        }
      } else {
        newState[type] = value; // for all other switches
      }

      return newState;
    });
  };

  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      fetchDataFromApi(token);
    };
    fetchTokenAndData();
    getParkingArea();
  }, []);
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
  // useEffect(() => {
  //   if (dataVal) {
  //     console.log("please-----------",dataVal)
  //     setSwitchBtn({
  //       RetailReady: dataVal.isRetailReady ?? false,
  //       InOp: dataVal.inOp ?? false,
  //     });
  //   }
  // }, [dataVal]);
  const fetchDataFromApi = async (token) => {
    try {
      const requestBody = {
        inventoryId: id,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetAuditSurvey,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setResponseData(responseDataVal);
          setDataVal(responseDataVal.data);
          setSwitchBtn({
            RetailReady: responseDataVal.data.isRetailReady ?? false,
            InOp: responseDataVal.data.inOp ?? false,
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
  const handleNavigation = () => {
    navigation.goBack();
    // navigation.navigate('InventoryAudit', { skipEffect: true });
  };
  const saveSurvay = async () => {
    saveDataSurvayApi();
  };
  const saveDataSurvayApi = async () => {
    console.log(
      `The params value are ${switchbtn.RetailReady} and ${switchbtn.InOp}`
    );
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        fK_AuditId: fK_AuditId,
        gasLvl: dropDown.gas || dataVal.gasLvl || 0,
        inOp: switchbtn.InOp !== undefined ? switchbtn.InOp : dataVal.inOp,
        isRetailReady:
          switchbtn.RetailReady !== undefined
            ? switchbtn.RetailReady
            : dataVal.isRetailReady,
        invId: id,
        isBodyBad: switchbtn.bodyConcern ?? dataVal.isBodyBad ?? false,
        isGlassBad: switchbtn.glassConcern ?? dataVal.isGlassBad ?? false,
        isInteriorBad: switchbtn.interConcern ?? dataVal.isInteriorBad ?? false,
        isMechBad: switchbtn.mechConcern ?? dataVal.isMechBad ?? false,
        isMissingBG: switchbtn.BGPresent ?? dataVal.isMissingBG ?? false,
        isTireWheelBad:
          switchbtn.tyreWheelsConcern ?? dataVal.isTireWheelBad ?? false,
        miles: textField.miles || dataVal.miles || 0,
        needsDetail: switchbtn.Detailing ?? dataVal.needsDetail ?? false,
        notes: textField.notesField ?? dataVal.notes ?? "",
        parkingAreaId: dropDown.parkingAreaId || dataVal.parkingAreaId || null,
        lastMiles: dataVal.miles ?? 0,
        milesExempt: false,
        ymm_vin: `${dataVal.year ?? ""} ${dataVal.make ?? ""} ${
          dataVal.model ?? ""
        } (${dataVal.vin ?? ""})`,
      };
      setLoading(true);
      console.log("vdhv", requestBody);

      const response = await fetchDataWithHeader(
        API.AddAuditSurvey,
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
        <Text style={appStyles.headingtext}>Audit Quick Survey</Text>
      </View>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ marginTop: 20 }}>
          <View
            style={
              (appStyles.fieldBox,
              { height: 56, marginHorizontal: 10, marginBottom: 5 })
            }
          >
            <CustomOutlinedTextField
              label="Miles Audit"
              value={dataVal?.miles ? dataVal.miles.toString() : ""}
              keyboardType="numeric"
              onChangeText={(value) => {
                const enteredMiles = parseFloat(value);
                const recordedMiles = parseFloat(dataVal?.miles);

                if (!isNaN(enteredMiles) && enteredMiles < recordedMiles) {
                  Alert.alert(
                    "Mileage Discrepancy",
                    "Last recorded miles are more than the miles entered. This can create a Mileage Discrepancy. Continue?",
                    [
                      {
                        text: "Cancel",
                        onPress: () => {
                          setTextField((prev) => ({
                            ...prev,
                            miles: dataVal?.miles?.toString() || "",
                          }));
                        },
                      },
                      {
                        text: "OK",
                        onPress: () => {
                          handleChangeText("miles", value);
                        },
                      },
                    ]
                  );
                } else {
                  handleChangeText("miles", value);
                }
              }}
            />
          </View>
          <DropDownNew
            label="Parking Area"
            type={"parkingAreaId"}
            defaultId={dataVal.parkingAreaId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "parkingAreaId")
            }
            data={AppUtils.get(Constants.GetParkingDdl)}
          />
          <DropDownNew
            label="Gas Level"
            type={"gas"}
            defaultId={dataVal?.gasLvl}
            onSelectionChange={(value) => handleDropDownChange(value, "gas")}
            data={gasLvldata}
          />
        </View>
        <View
          style={{
            borderWidth: 1,
            borderColor: AppColors.border,
            marginVertical: 15,
          }}
        />
        <View style={styles.switchbox}>
          <Text style={styles.text}>BG Present</Text>
          <SwitchButton
            initialState={dataVal.isMissingBG}
            onToggle={handleSwitchBtnChange}
            type={"BGPresent"}
            switchWidth={46}
            switchHeight={25.5}
          />
        </View>
        <View style={styles.switchbox}>
          <Text style={styles.text}>Retail Ready</Text>
          <SwitchButton
            initialState={switchbtn.RetailReady}
            onToggle={(val) => handleSwitchBtnChange(val, "RetailReady")}
            type={"RetailReady"}
            switchWidth={46}
            switchHeight={25.5}
          />
        </View>

        <View style={styles.switchbox}>
          <Text style={styles.text}>Needs Detailing</Text>
          <SwitchButton
            initialState={dataVal.needsDetail}
            onToggle={handleSwitchBtnChange}
            type={"Detailing"}
            switchWidth={46}
            switchHeight={25.5}
          />
        </View>
        <View style={styles.switchbox}>
          <Text style={styles.text}>Mech Concern</Text>
          <SwitchButton
            initialState={dataVal.isMechBad}
            onToggle={handleSwitchBtnChange}
            type={"mechConcern"}
            switchWidth={46}
            switchHeight={25.5}
          />
        </View>
        <View style={styles.switchbox}>
          <Text style={styles.text}>Body Concern</Text>
          <SwitchButton
            initialState={dataVal.isBodyBad}
            onToggle={handleSwitchBtnChange}
            type={"bodyConcern"}
            switchWidth={46}
            switchHeight={25.5}
          />
        </View>
        <View style={styles.switchbox}>
          <Text style={styles.text}>Inter Concern</Text>
          <SwitchButton
            initialState={dataVal.isInteriorBad}
            onToggle={handleSwitchBtnChange}
            type={"interConcern"}
            switchWidth={46}
            switchHeight={25.5}
          />
        </View>
        <View style={styles.switchbox}>
          <Text style={styles.text}>Tyre/Wheels Concern</Text>
          <SwitchButton
            initialState={dataVal.isTireWheelBad}
            onToggle={handleSwitchBtnChange}
            type={"tyreWheelsConcern"}
            switchWidth={46}
            switchHeight={25.5}
          />
        </View>
        <View style={styles.switchbox}>
          <Text style={styles.text}>Glass Concern</Text>
          <SwitchButton
            initialState={dataVal.isGlassBad}
            onToggle={handleSwitchBtnChange}
            type={"glassConcern"}
            switchWidth={46}
            switchHeight={25.5}
          />
        </View>
        <View style={styles.switchbox}>
          <Text style={[styles.text, { color: "red" }]}>In-Op</Text>
          <SwitchButton
            initialState={switchbtn.InOp}
            onToggle={(val) => handleSwitchBtnChange(val, "InOp")}
            type={"InOp"}
            switchWidth={46}
            switchHeight={25.5}
            backgroundColor="red"
          />
        </View>
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Notes"
            value={dataVal.notes ? dataVal?.notes : ""}
            onChangeText={(value) => handleChangeText("notesField", value)}
          />
        </View>
      </KeyboardAwareScrollView>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={{ borderWidth: 1, borderRadius: 10, marginRight: 5 }}
        >
          <Text
            style={{ fontSize: 16, fontFamily: "LatoRegular", padding: 10 }}
          >
            CLOSE
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={saveSurvay}
          style={{
            backgroundColor: "#4285F4",
            borderRadius: 10,
            marginLeft: 5,
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontFamily: "LatoRegular",
              padding: 10,
              color: "white",
            }}
          >
            SUBMIT
          </Text>
        </TouchableOpacity>
      </View>
      {loading && <Indicator />}
    </SafeAreaView>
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
    backgroundColor: "#4285F4",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },
  btntext: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    color: "white",
    fontSize: 16,
    lineHeight: 16,
  },
});
export default AuditCheckInSurvay;
