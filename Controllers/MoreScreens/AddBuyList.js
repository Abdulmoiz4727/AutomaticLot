import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from "react-native";
import React, { useState, useEffect } from "react";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import appStyles from "../../Styles/appStyles";
import AppUtils from "../../Helpers/AppUtils";
import { SafeAreaView } from "react-native-safe-area-context";
import BackArrow from "../../Helpers/BackArrow";
import DropDownNew from "../../Helpers/DropDownNew";
import { Constants, API } from "../Constant";
import CustomTextArea from "../../Designables/CustomTextArea";
import AppColors from "../../Designables/AppColors";
import CustomYearPicker from "../../Helpers/CustomYearPicker";
import GetCommonApi from "../../Helpers/GetCommonApi";
import Indicator from "../../Helpers/Indicator";
import { fetchDataWithHeader } from "../Api";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
const AddBuyList = ({ navigation, route }) => {
  const id = route.params?.id || "0";
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 2100 - 1900 + 1 }, (_, i) => ({
    label: `${1900 + i}`,
    value: `${1900 + i}`,
  }));
  const yearOptionsCurrentYear = Array.from(
    { length: currentYear - 1900 + 1 }, // Adjust the range to stop at the current year
    (_, i) => ({ label: `${1900 + i}`, value: `${1900 + i}` })
  );
  // const yearOptions = Array.from({ length: rangeEnd - rangeStart + 1 }, (_, i) => ({
  //   label: `${rangeStart + i}`,
  //   value: `${rangeStart + i}`,
  // }));
  const Reason = [
    { key: 1, value: "High Demand" },
    { key: 2, value: "High Gross" },
    { key: 3, value: "Unique" },
    { key: 4, value: "Others" },
  ];
  const Season = [
    { key: 1, value: "All" },
    { key: 2, value: "Q1" },
    { key: 3, value: "Q2" },
    { key: 4, value: "Q3" },
    { key: 5, value: "Q4" },
  ];

  const [dropdownData, setDropDownData] = useState({
    storeId: AppUtils.get(Constants.getStores),
    reason: [],
    season: [],
    make: [],
    model: [],
    bodyType: [],
    Transmission: [],
    exteriorColor: [],
    interiorColor: [],
  });
  const [buyData, setBuyData] = useState({
    id: id ?? 0,
    fK_StoreId: AppUtils.get(Constants.defualtStore) ?? null,
    reasonCodeId: null,
    seasonId: null,
    make: null,
    model: null,
    yearFrom: currentYear ?? null,
    yearTo: null,
    fK_BodyTypeId: null,
    fK_TransmissionId: null,
    fK_ExteriorColorId: null,
    fK_InteriorColorId: null,
    expUnits: null,
    vin: null,
    priceFrom: null,
    priceTo: null,
    trim: null,
    milesFrom: null,
    milesTo: null,
    notes: null,
  });
  const [loading, setLoading] = useState(false);
  console.log("id is", id);
  useEffect(() => {
    // getProjectTagList();
    if (id > 0) {
      getListDetails();
    }
  }, [id]);
  useEffect(() => {
    if (buyData.yearFrom && buyData.yearTo) {
      getMakeByYearRange();
    }
  }, [buyData.yearFrom, buyData.yearTo]);
  useEffect(() => {
    if (buyData.make) {
      GetModelByYearMake(buyData.make);
    }
  }, [buyData.make]);

  const getListDetails = async () => {
    setLoading(true);

    const data = await GetCommonApi(API.GetBuyInventory, { id: id ?? 0 }, null);
    if (data) {
      setLoading(false);
      const response = data.data;
      console.log("resonse:", response);
      setBuyData((prevState) => ({
        ...prevState,
        id: response.id ?? 0,
        fK_StoreId: response.fK_StoreId ?? null,
        reasonCodeId: response.reasonCodeId ?? null,
        seasonId: response.seasonId ?? null,
        make: response.make ?? null,
        model: response.model ?? null,
        yearFrom: response.yearFrom ?? currentYear,
        yearTo: response.yearTo ?? null,
        fK_BodyTypeId: response.fK_BodyTypeId ?? null,
        fK_ExteriorColorId: response.fK_ExteriorColorId ?? null,
        fK_InteriorColorId: response.fK_InteriorColorId ?? null,
        expUnits: response.expUnits ?? null,
        vin: response.vin ?? null,
        priceFrom: response.priceFrom ?? null,
        priceTo: response.priceTo ?? null,
        trim: response.trim ?? null,
        milesFrom: response.milesFrom ?? null,
        milesTo: response.milesto ?? null,
        // milesto: response.milesto ?? null,
        notes: response.notes ?? null,
        fK_TransmissionId: response.fK_TransmissionId ?? null,
      }));
    } else {
      setLoading(false);
    }
  };
  const saveBuyList = async () => {
    if (
      !buyData.fK_StoreId ||
      !buyData.make ||
      !buyData.model ||
      !buyData.yearFrom ||
      !buyData.yearTo
    ) {
      alert("Please fill in all the required fields.");
      return; // Stop execution if any field is missing
    }
    const id = route.params?.id || "0";
    const token = AppUtils.get(Constants.token);
    try {
      const requestBody = buyData;
      console.log("Sending payload:", buyData);

      setLoading(true);

      const response = await fetchDataWithHeader(
        API.AddUpdateBuyInventory,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          navigation.goBack();
        } else {
          setLoading(false);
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
  const getMakeByYearRange = async () => {
    if (buyData.yearTo === null || buyData.yearTo === "null") return;
    const requestBody = {
      yearFrom: buyData.yearFrom ? buyData.yearFrom : currentYear,
      yearTo: buyData.yearTo ? buyData.yearTo : null,
    };

    const data = await GetCommonApi(API.GetMakeByYearRange, requestBody, null);
    if (data) {
      const response = data.data;
      //   console.log({ response });
      const transformedModuleData =
        response.map((item) => ({
          key: item.name,
          value: item.name,
        })) || [];
      setDropDownData((prevData) => ({
        ...prevData,
        make: transformedModuleData,
      }));
      GetModelByYearMake(buyData.make);
      // console.log("Buy data", buyData);
    }
  };
  const GetModelByYearMake = async (make) => {
    const requestBody = {
      yearFrom: buyData.yearFrom ? buyData.yearFrom : currentYear,
      yearTo: buyData.yearTo ? buyData.yearTo : null,
      make: make ?? null,
    };
    const data = await GetCommonApi(API.GetModelByYearMake, requestBody, null);

    if (data) {
      const response = data.data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.name,
          value: item.name,
        })) || [];
      setDropDownData((prevData) => ({
        ...prevData,
        model: transformedModuleData,
      }));
    }
  };
  const handleChangeText = (field, value) => {
    console.log(`${field} selected:`, JSON.stringify(value, null, 2));
    setBuyData((prevState) => {
      const updatedData = { ...prevState, [field]: value };
      console.log("Updated buyData:", updatedData); // Log the updated state
      return updatedData;
    });
    //  if (field !== "trim" && field !== "notes") {
    // if (/^\d*$/.test(value)) {
    // setBuyData((prevState) => ({
    //   ...prevState,
    //   [field]: updated,
    // }));
    //   }
    // } else {
    //   setBuyData((prevState) => ({
    //     ...prevState,
    //     [field]: updated,
    //   }));
    // }
  };
  const handleDropDownChange = (value, type) => {
    console.log(`${type} selected:`, JSON.stringify(value, null, 2));
    if (type === "make" || type === "model") {
      const updatedValue = value.value;
      setBuyData((prevState) => ({
        ...prevState,
        [type]: updatedValue,
      }));
      if (type === "make") {
        GetModelByYearMake(updatedValue);
      }
    } else {
      setBuyData((prevState) => ({
        ...prevState,
        [type]: value.key,
      }));
    }
  };
  const handleDataChange = (value, field) => {
    console.log(`${field} selected:`, JSON.stringify(value, null, 2));
    if (field === "yearFrom" || field === "yearTo") {
      setBuyData((prevState) => ({
        ...prevState,
        [field]: value,
      }));
      if (field === "yearTo") {
        getMakeByYearRange();
      }
    } else {
      setBuyData((prevState) => ({
        ...prevState,
        [field]: value.key,
      }));
    }
  };
  const filteredYearOptions = yearOptions.filter(
    (year) =>
      !buyData.yearFrom || parseInt(year.value) > parseInt(buyData.yearFrom)
  );
  // {console.log("buy data",buyData.yearTo)}
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Buy list</Text>
      </View>
      <KeyboardAwareScrollView>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDownNew
              label="Store Name * "
              type={"fK_StoreId"}
              defaultId={buyData.fK_StoreId ?? AppUtils?.storeId}
              onSelectionChange={(value) =>
                handleDataChange(value, "fK_StoreId")
              }
              data={AppUtils.get(Constants.getStores)}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDownNew
              label="Reason"
              type={"reasonCodeId"}
              defaultId={buyData.reasonCodeId ?? null}
              onSelectionChange={(value) =>
                handleDataChange(value, "reasonCodeId")
              }
              data={Reason}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDownNew
              label="Season"
              type={"seasonId"}
              defaultId={buyData.seasonId ?? null}
              onSelectionChange={(value) => handleDataChange(value, "seasonId")}
              data={Season}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <View style={styles.textFieldContainer}>
              <CustomOutlinedTextField
                label="Exp Unit"
                value={AppUtils.getTextFieldValue(buyData.expUnits)}
                onChangeText={(value) => handleChangeText("expUnits", value)}
                keyboardType="numeric"
              />
            </View>
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <View style={styles.textFieldContainer}>
              <CustomYearPicker
                label="Year From * "
                defaultYearString={buyData.yearFrom ?? null} // Default year for "Year From"
                onConfirm={(selectedYear) => {
                  handleDataChange(selectedYear, "yearFrom");
                }}
                yearOptions={yearOptionsCurrentYear}
              />
            </View>
          </View>
          <View style={styles.dropDownContainer}>
            <View style={styles.textFieldContainer}>
              <CustomYearPicker
                label="Year To * "
                defaultYearString={buyData.yearTo ?? null} // Default year for "Year From"
                onConfirm={(selectedYear) => {
                  handleDataChange(selectedYear, "yearTo");
                }}
                style={{
                  backgroundColor: !buyData.yearFrom ? "red" : "#fff", // Set background color when disabled
                }}
                yearOptions={filteredYearOptions}
                disabled={!buyData.yearFrom}
              />
            </View>
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDownNew
              label="Make* "
              type={"make"}
              defaultId={buyData.make}
              onSelectionChange={(value) => handleDropDownChange(value, "make")}
              data={dropdownData.make}
              disabled={!buyData.yearTo}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDownNew
              label="Model * "
              type={"model"}
              defaultId={buyData.model ?? null}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "model")
              }
              data={dropdownData.model}
              disabled={!buyData.make && !buyData.yearTo}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <View style={styles.textFieldContainer}>
              <CustomOutlinedTextField
                label="Vin"
                value={AppUtils.getTextFieldValue(buyData.vin)}
                onChangeText={(value) => handleChangeText("vin", value)}
                keyboardType="numeric"
              />
            </View>
          </View>
          <View style={styles.dropDownContainer}>
            <View style={styles.textFieldContainer}>
              <CustomOutlinedTextField
                label="Trim"
                value={AppUtils.getTextFieldValue(buyData.trim)}
                onChangeText={(value) => handleChangeText("trim", value)}
              />
            </View>
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <View style={styles.textFieldContainer}>
              <CustomOutlinedTextField
                label="Price Form"
                value={AppUtils.getTextFieldValue(buyData.priceFrom)}
                onChangeText={(value) => handleChangeText("priceFrom", value)}
                keyboardType="numeric"
              />
            </View>
          </View>
          <View style={styles.dropDownContainer}>
            <View style={styles.textFieldContainer}>
              <CustomOutlinedTextField
                label="Price To"
                value={AppUtils.getTextFieldValue(buyData.priceTo)}
                onChangeText={(value) => handleChangeText("priceTo", value)}
                keyboardType="numeric"
              />
            </View>
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDownNew
              label="Body Type"
              type={"fK_BodyTypeId"}
              defaultId={buyData.fK_BodyTypeId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "fK_BodyTypeId")
              }
              data={AppUtils.get(Constants.bodyType)}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDownNew
              label="Transmission"
              type={"fK_TransmissionId"}
              defaultId={buyData.fK_TransmissionId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "fK_TransmissionId")
              }
              data={AppUtils.get(Constants.Transmissions)}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <View style={styles.textFieldContainer}>
              <CustomOutlinedTextField
                label="Miles From"
                value={AppUtils.getTextFieldValue(buyData.milesFrom)}
                onChangeText={(value) => handleChangeText("milesFrom", value)}
                keyboardType="numeric"
              />
            </View>
          </View>
          <View style={styles.dropDownContainer}>
            <View style={styles.textFieldContainer}>
              <CustomOutlinedTextField
                label="Miles To"
                value={AppUtils.getTextFieldValue(buyData.milesTo)}
                onChangeText={(value) => handleChangeText("milesTo", value)}
                keyboardType="numeric"
              />
            </View>
          </View>
        </View>
        <View style={[styles.dropDownInner, { zIndex: 1 }]}>
          <View style={styles.dropDownContainer}>
            <DropDownNew
              label="Exterior Color"
              type={"fK_ExteriorColorId"}
              defaultId={buyData.fK_ExteriorColorId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "fK_ExteriorColorId")
              }
              data={AppUtils.get(Constants.exteriorColors)}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDownNew
              label="Interior Color"
              type={"fK_InteriorColorId"}
              defaultId={buyData.fK_InteriorColorId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "fK_InteriorColorId")
              }
              data={AppUtils.get(Constants.interiorColors)}
            />
          </View>
        </View>
        <View style={[appStyles.fieldBox, { marginBottom: 120 }]}>
          <CustomTextArea
            label="Notes here...."
            value={buyData.notes ?? ""}
            onChangeText={(value) => handleChangeText("notes", value)}
          />
        </View>
      </KeyboardAwareScrollView>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-evenly",
          marginVertical: 10,
          marginHorizontal: 20,
        }}
      >
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.button}
        >
          <Text style={[styles.btntext, { backgroundColor: "red" }]}>
            CANCEL
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={saveBuyList}>
          <Text style={styles.btntext}>SAVE</Text>
        </TouchableOpacity>
      </View>
      {loading && <Indicator />}
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  btntext: {
    color: "white",
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
    paddingVertical: 20,
    paddingHorizontal: 30,
    backgroundColor: AppColors.blue,
    borderRadius: 15,
  },
  dropDownInner: {
    marginVertical: 4,
    justifyContent: "space-between",
    //  marginHorizontal: 8,
    flexDirection: "row",
    marginVertical: 0,
    marginHorizontal: 0,
  },
  dropDownContainer: {
    flex: 1,
    marginHorizontal: 0,
  },
  textFieldContainer: {
    marginVertical: 8,
    marginHorizontal: 10,
    justifyContent: "space-between",
    //  marginHorizontal: 8,
    flexDirection: "row",
  },
});
export default AddBuyList;
