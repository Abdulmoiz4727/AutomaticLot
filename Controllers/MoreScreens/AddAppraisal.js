import {
  StyleSheet,
  Text,
  View,
  Alert,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Keyboard,
  Image,
  FlatList,
} from "react-native";
import React, { useState, useEffect } from "react";
import BackArrow from "../../Helpers/BackArrow";
import AppColors from "../../Designables/AppColors";
import appStyles from "../../Styles/appStyles";
import {
  fetchDataPostApi,
  fetchDataGetApi,
  fetchDataWithHeader,
} from "../../Controllers/Api";
import { API, Constants } from "../../Controllers/Constant";
import AppUtils from "../../Helpers/AppUtils";
import DropDownNew from "../../Helpers/DropDownNew";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useNavigation } from "@react-navigation/native";
import Indicator from "../../Helpers/Indicator";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useIsFocused } from "@react-navigation/native";
import SwitchButton from "../../Designables/SwitchButton";
import * as ImagePicker from "expo-image-picker";

const AddAppraisal = ({ route }) => {
  const [responseData, setResponseData] = useState(null);
  const token = AppUtils.get(Constants.token);
  const [loading, setLoading] = useState(false);
  const id = route.params?.id || "0";
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [showFields, setShowFields] = useState(false);
  const [isScanned, setIsScanned] = useState(false);
  const [isBookValueEdited, setIsBookValueEdited] = useState(false);
  const [bookValue, setBookValue] = useState([]);
  const [errors, setErrors] = useState({
    yearField: "",
    milesInField: "",
  });

  const [textField, setTextField] = useState({
    vinField: "",
    yearField: "",
    makeField: "",
    modelField: "",
    trimField: "",
    milesInField: "",
    tagField: "",
    AppraisalBookField: "",
    lowAppraisalField: "",
    midAppraisalField: "",
    highAppraisalField: "",
    bookNameField: "",
    lowBookField: "",
    bookValueField: "",
    highBookField: "",
    locationField: "",
    ownerField: "",
    notesField: "",
  });
  const [dropDown, setDropDown] = useState({
    fK_StoreId: AppUtils.get(Constants.defualtStore),
    bodyTypeId: "",
    intColorId: "",
    extColorId: "",
  });
  const [switchbtn, setSwitchBtn] = useState({
    wodecode: "",
  });

  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({ ...prevState, [type]: value.key }));
  };
  const handleSwitchBtnChange = (value, type) => {
    console.log("Switch value:", value); // true / false
    setSwitchBtn((prev) => ({ ...prev, [type]: value }));
  };

  useEffect(() => {
    if (id !== "0") {
      AppraisalFetch(id);
    }

    if (isFocused && route.params?.scannedData) {
      handleScanResult(route.params?.scannedData);
      navigation.setParams({ scannedData: null });
    } else if (id === "0") {
      console.log("The id is", id);
      setDropDown((prevState) => ({ ...prevState, fK_StoreId: "" }));
    }
  }, [id, isFocused, route.params?.scannedData]);

  const AppraisalFetch = async (currentId) => {
    setLoading(true);
    try {
      const params = { id: currentId };

      if (!token) {
        console.log("No token found.");
        return;
      }

      const response = await fetchDataGetApi(API.GetAppraisal, params, token);
      if (response.status === 200) {
        setLoading(false);
        const responseDataVal = response.data;
        setResponseData(responseDataVal);
        setTextField({
          vinField: responseDataVal.vin,
          yearField: responseDataVal.year,
          makeField: responseDataVal.make,
          modelField: responseDataVal.model,
          trimField: responseDataVal.trim,
          milesInField: responseDataVal.milesIn,
          tagField: responseDataVal.tagnumber,
          AppraisalBookField: responseDataVal.appraisalBook,
          lowAppraisalField: responseDataVal.lowAppraisal,
          midAppraisalField: responseDataVal.mediumAppraisal,
          highAppraisalField: responseDataVal.highAppraisal,
          bookNameField: responseDataVal.bookName,
          bookValueField: responseDataVal.lowBook,
          lowBookField: responseDataVal.averageBook,
          highBookField: responseDataVal.highBook,
          locationField: responseDataVal.actualLocation,
          ownerField: responseDataVal.buyer,
          notesField: responseDataVal.buyNotes,
        });
        setDropDown({
          fK_StoreId: responseDataVal.fK_StoreId,
          bodyTypeId: responseDataVal.bodyTypeId,
          intColorId: responseDataVal.intColorId,
          extColorId: responseDataVal.extColorId,
        });
      } else {
        setLoading(false);
        console.log("Response error", response.data.message);
        AppUtils.removeItemFromAsyncStore(AppUtils.get(Constants.token));
      }
    } catch (error) {
      setLoading(false);
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleChangeText = (field, value) => {
    setIsBookValueEdited(true);
    let newErrors = { ...errors };
    let updatedState = { ...textField };

    const numericValue = parseFloat(value) || 0;
    updatedState[field] = value;

    const lowBookField = parseFloat(updatedState.lowBookField || 0);
    const bookValueField = parseFloat(updatedState.bookValueField || 0);
    const highBookField = parseFloat(updatedState.highBookField || 0);

    // Book Value validation
    if (field === "bookValueField") {
      if (numericValue > lowBookField) {
        newErrors.bookvalue = "Book Value cannot be greater than Low.";
      } else {
        delete newErrors.bookvalue; // ✅ remove error when valid
      }
    }

    // Low validation
    if (field === "lowBookField") {
      if (numericValue < bookValueField) {
        newErrors.mid = "Low cannot be lower than Book Value.";
      } else {
        delete newErrors.mid; // ✅ remove error when valid
      }

      // also re-check High vs Low
      if (highBookField && highBookField < numericValue) {
        newErrors.high = "High cannot be lower than Low.";
      } else {
        delete newErrors.high;
      }
    }

    // High validation
    if (field === "highBookField") {
      if (numericValue < lowBookField) {
        newErrors.high = "High cannot be lower than Low.";
      } else {
        delete newErrors.high; // ✅ remove error when valid
      }
    }

    setErrors(newErrors);
    setTextField((prev) => ({ ...prev, [field]: value }));
    validateField(field, value);
  };

  const validateField = (field, value) => {
    let errorMessage = "";
    const numericValue = parseInt(value, 10);

    if (field === "yearField") {
      const currentYear = new Date().getFullYear();
      if (
        isNaN(numericValue) ||
        numericValue < 1900 ||
        numericValue > currentYear
      ) {
        errorMessage = `Year must be between 1900 and ${currentYear}`;
      }
    } else if (field === "milesInField") {
      if (isNaN(numericValue) || numericValue < 0 || numericValue > 999999) {
        errorMessage = "Miles must be between 0 and 999999";
      }
    }

    setErrors((prev) => ({ ...prev, [field]: errorMessage }));
  };
  const saveAppraisal = async () => {
    console.log("storeid------", AppUtils.get(Constants.defualtStore));

    const validationErrors = [];

    // Validation for empty required fields
    if (!textField.vinField) validationErrors.push("VIN is required");
    if (!textField.makeField) validationErrors.push("Make is required");
    if (!textField.yearField) validationErrors.push("Year is required");
    if (!textField.modelField) validationErrors.push("Model is required");
    if (!textField.lowBookField) validationErrors.push("Low value is required");

    // Get the current values for comparison
    const lowBookValue = parseFloat(
      isBookValueEdited
        ? textField.lowBookField || 0
        : bookValue?.bookLowValue || 0
    );

    const bookValueField = parseFloat(
      isBookValueEdited
        ? textField.bookValueField || 0
        : bookValue?.bookValue || 0
    );

    const highBookValue = parseFloat(
      isBookValueEdited
        ? textField.highBookField || 0
        : bookValue?.bookHighValue || 0
    );

    // Check book value validations
    if (lowBookValue < bookValueField) {
      validationErrors.push("Low value cannot be lower than Book Value");
    }

    // Show all errors at once
    if (validationErrors.length > 0) {
      Alert.alert("Validation Errors", validationErrors.join("\n• "), [
        { text: "OK" },
      ]);
      return;
    }

    // If all validations pass, proceed to save
    fetchDataFromApi(token, id);
  };

  const fetchDataFromApi = async (token, id) => {
    try {
      const finalBookValues = isBookValueEdited
        ? {
            bookName: textField.bookNameField || "",
            bookValue: textField.bookValueField || "0",
            lowBook: textField.lowBookField || "0",
            highBook: textField.highBookField || "0",
          }
        : {
            bookName: bookValue.bookName || textField.bookNameField,
            bookValue: bookValue.bookValue || textField.bookValueField,
            lowBook: bookValue.bookLowValue || textField.lowBookField,
            highBook: bookValue.bookHighValue || textField.highBookField,
          };
      const formData = new FormData();
      formData.append(
        "fK_StoreId",
        dropDown.fK_StoreId || AppUtils.get(Constants.defualtStore)
      );
      formData.append("tagnumber", textField.tagField);
      formData.append("vin", textField.vinField);
      formData.append("doNotDecode", switchbtn.wodecode);
      formData.append("year", textField.yearField);
      formData.append("make", textField.makeField);
      formData.append("model", textField.modelField);
      formData.append("trim", textField.trimField);
      formData.append("bodyTypeId", dropDown.bodyTypeId);
      formData.append("MilesIn", textField.milesInField || "");
      formData.append("IntColorId", dropDown.intColorId || "");
      formData.append("ExtColorId", dropDown.extColorId || "");
      formData.append("AppraisalBook", textField.AppraisalBookField || "0");
      formData.append("LowAppraisal", textField.lowAppraisalField || "0");
      formData.append("mediumAppraisal", textField.midAppraisalField || "0");
      formData.append("HighAppraisal", textField.highAppraisalField || "0");
      formData.append("bookName", finalBookValues.bookName);
      formData.append("lowBook", finalBookValues.bookValue);
      formData.append("midBook", finalBookValues.lowBook);
      formData.append("highBook", finalBookValues.highBook);
      formData.append("actualLocation", "undefined");
      formData.append("buyer", textField.ownerField);
      formData.append("buyNotes", textField.notesField);
      formData.append("id", id);
      formData.append("StockNo", "");
      formData.append("Longitude", null);
      formData.append("Latitude", null);

      images.forEach((uri, index) => {
        formData.append("document", {
          uri: uri,
          name: `image_${index}.jpg`,
          type: "image/jpeg",
        });
      });
      console.log("Images Array:", formData);
      // return;
      setLoading(true);
      const response = await fetchDataPostApi(
        API.AddUpdateAppraisal,
        formData,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          if (responseDataVal.isError) {
            Alert.alert("Error", responseDataVal.message);
            return;
          }
          Alert.alert("Success", responseDataVal.message, [
            { text: "OK", onPress: () => navigation.goBack() },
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
  const handleDecodebtn = () => {
    if (!textField.vinField) {
      Alert.alert("Alert", " Vin field cannot be empty.");
      return;
    }
    Keyboard.dismiss();
    decodeVinApi(textField.vinField);
  };
  const handleScanResult = (data, scannedData) => {
    // var vinNumber = data;
    const vinNumber = data.trim().split("||").pop();
    console.log("the vin is", data);
    //   decodeVinApi(vinNumber);
    scanAuditApi(data);
    setTextField({
      yearField: textField.year,
      makeField: textField.make,
      modelField: textField.model,
    });
    setIsScanned(true);
  };
  const scanAuditApi = async (vin) => {
    const token = AppUtils.get(Constants.token);
    try {
      const requestBody = {
        code: vin,
      };
      // setLoading(true);
      console.log("Scan Audit Request:", requestBody);
      const response = await fetchDataGetApi(API.ScanAudit, requestBody, token);
      console.log("response", response.data);
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data.data;
          const inventoryId = responseDataVal[0].invId;

          console.log("responseDataVal", responseDataVal);
          if (responseDataVal === null) {
            const vinNumber = vin.trim().split("||").pop();
            decodeVinApi(vinNumber);
          } else {
            Alert.alert(
              "Success",
              "This VIN already exists in the Available inventory",
              [
                {
                  text: "Load Vin",
                  onPress: () => {
                    navigation.navigate("UpdateVehicleMain", {
                      id: inventoryId,
                    });
                  },
                },
                {
                  text: "Skip",
                  style: "cancel", // optional, makes it bold on iOS
                },
              ]
            );
          }
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          alert(response.data.message);
          console.log("Response error:", response.data.message);
        }
      } else {
        console.log("Response error:", response?.error);
        navigation.navigate("AddInventory", { vinN: vin });
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      // setLoading(false);
    }
  };
  const decodeVinApi = async (vin) => {
    const token = AppUtils.get(Constants.token);
    try {
      const requestBody = { vin };
      console.log("bvschb", requestBody);
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.DecodeVIN,
        requestBody,
        token
      );

      if (response?.success && response.status === 200) {
        const result = response.data.data;
        //  console.log("The decode result is:", result);
        if (response.data?.isError || !result) {
          Alert.alert("Error", response.data?.message || "Invalid VIN");
          return;
        }
        const responseDataVal = result;
        setResponseData(responseDataVal);
        saveVinAudit();
        setTextField({
          vinField: responseDataVal.vin,
          yearField: responseDataVal.year,
          makeField: responseDataVal.make,
          modelField: responseDataVal.model,
          trimField: responseDataVal.trim,
          milesInField: responseDataVal.milesIn,
          tagField: responseDataVal.tagnumber,
          lowAppraisalField: responseDataVal.lowAppraisal,
          highAppraisalField: responseDataVal.highAppraisal,
          bookNameField: responseDataVal.bookName,
          bookValueField: responseDataVal.lowBook,
          lowBookField: responseDataVal.averageBook,
          highBookField: responseDataVal.highBook,
          locationField: responseDataVal.actualLocation,
          ownerField: responseDataVal.buyer,
          notesField: responseDataVal.buyNotes,
        });
        setDropDown({
          fK_StoreId: responseDataVal.fK_StoreId
            ? responseDataVal.fK_StoreId
            : AppUtils.get(Constants.defualtStore),
          bodyTypeId: responseDataVal.bodyTypeId,
          intColorId: responseDataVal.intColorId,
          extColorId: responseDataVal.extColorId,
        });
      } else {
        console.log("Response data is null or undefined.");
        Alert.alert("Error", response?.error || "Unknown error occurred");
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      Alert.alert("Error", "An error occurred while fetching data");
    } finally {
      setLoading(false);
    }
  };
  const [images, setImages] = useState([]);
  const image = responseData?.attachment;
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsMultipleSelection: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImages([...images, ...result.assets.map((asset) => asset.uri)]);
    }
  };

  const handleImagePress = (index) => {
    Alert.alert("Select Option", "Would you like to delete this image?", [
      {
        text: "Delete",
        onPress: () => {
          setImages(images.filter((_, i) => i !== index));
        },
        style: "destructive",
      },
      { text: "Cancel", style: "cancel" },
    ]);
  };
  const handleReset = () => {
    handleChangeText("vinField", "");
    handleChangeText("yearField", "");
    handleChangeText("makeField", "");
    handleChangeText("modelField", "");
    handleChangeText("trimField", "");
    setErrors({
      yearField: "",
      milesInField: "",
    });
  };
  const formatValue = (value) => {
    if (value == null) return "";
    return value % 1 > 0.5 ? Math.floor(value) + 1 : Math.floor(value);
  };
  const saveBookValus = async () => {
    saveVinAudit();
  };

  const saveVinAudit = async () => {
    const token = await AppUtils.get(Constants.token);

    try {
      const requestBody = {
        vin: textField.vinField,
        milesIn: "0",
      };
      console.log("save", requestBody);
      // return;
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.GetVinAuditMarketValue,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const result = response.data.data;
          setBookValue(result);
          setIsBookValueEdited(false);
          console.log("result", result);
          // Alert.alert("Success", result.message || "Saved successfully");
          // AppraisalFetch();
        } else {
          Alert.alert("Error", response.data.message || "Something went wrong");
        }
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
        <Text style={[styles.headingtext, { paddingLeft: 10 }]}>
          Add Appraisal
        </Text>
      </View>
      <KeyboardAwareScrollView
        style={{ marginVertical: 20 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        onPress={() => Keyboard.dismiss()}
      >
        <DropDownNew
          label="Store*"
          name={"Store Name"}
          type={"store"}
          defaultId={
            responseData?.fK_StoreId
              ? responseData?.fK_StoreId
              : AppUtils.get(Constants.defualtStore)
          }
          onSelectionChange={(value) =>
            handleDropDownChange(value, "fK_StoreId")
          }
          data={AppUtils.get(Constants.getStores)}
        />
        <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="Tag Number"
            value={
              textField.tagField === "undefined" || "null"
                ? " "
                : textField.tagField
            }
            onChangeText={(value) => handleChangeText("tagField", value)}
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: 10,
            alignItems: "center",
            marginVertical: 5,
          }}
        >
          <View style={(styles.fieldBox, { width: 280 })}>
            <CustomOutlinedTextField
              label="VIN*"
              value={textField.vinField}
              onChangeText={(value) => handleChangeText("vinField", value)}
            />
          </View>
          <View style={{ marginHorizontal: 20 }}>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("BarCodeScanner", {
                  previousScreen: "AddAppraisal",
                })
              }
            >
              <AntDesign name="scan1" size={24} color="gray" />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.buttondecode}>
          {switchbtn.wodecode ? (
            // When wodecode = true → Disabled Decode
            <Text
              style={[
                styles.btndecode,
                { backgroundColor: "#ECECEC", color: "gray" },
              ]}
            >
              Decode
            </Text>
          ) : (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <TouchableOpacity onPress={handleDecodebtn}>
                <Text style={styles.btndecode}>Decode</Text>
              </TouchableOpacity>
              {textField.vinField?.trim() !== "" && (
                <TouchableOpacity
                  style={[styles.buttondecode]}
                  onPress={handleReset}
                >
                  <Text style={styles.btndecode}>Reset</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        <Text
          style={{
            textAlign: "center",
            marginBottom: 10,
            color: "red",
            fontFamily: "LatoBold",
          }}
        >
          OR
        </Text>
        <View style={styles.switchbox}>
          <SwitchButton
            initialState={switchbtn.wodecode}
            onToggle={(val) => handleSwitchBtnChange(val, "wodecode")}
            switchWidth={46}
            switchHeight={25.5}
          />
          <Text
            style={{
              color: AppColors.purple,
              fontFamily: "LatoRegular",
              fontSize: 18,
              marginLeft: 10,
            }}
          >
            Add without decode
          </Text>
        </View>

        <View
          style={{
            width: "100%",
            borderColor: AppColors.border,
            borderBottomWidth: 1,
            marginVertical: 30,
          }}
        />
        {isScanned === true && (
          <Text
            style={{
              marginHorizontal: 15,
              fontSize: 16,
              fontFamily: "LatoSemibold",
              marginBottom: 8,
            }}
          >
            VIN : {textField.vinField}
          </Text>
        )}
        <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="Year*"
            value={textField.yearField ? textField.yearField.toString() : ""}
            onChangeText={(value) => handleChangeText("yearField", value)}
            keyboardType="numeric"
            editable={!isScanned}
            backgroundColor={isScanned === true ? "#ECECEC" : "white"}
          />
        </View>
        {errors.yearField ? (
          <Text style={{ marginHorizontal: 20, color: "red" }}>
            {errors.yearField}
          </Text>
        ) : null}
        <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="Make*"
            value={textField.makeField}
            onChangeText={(value) => handleChangeText("makeField", value)}
            editable={!isScanned}
            backgroundColor={isScanned === true ? "#ECECEC" : "white"}
          />
        </View>
        <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="Model*"
            value={textField.modelField}
            onChangeText={(value) => handleChangeText("modelField", value)}
            editable={!isScanned}
            backgroundColor={isScanned === true ? "#ECECEC" : "white"}
          />
        </View>
        <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="Trim"
            value={textField.trimField}
            onChangeText={(value) => handleChangeText("trimField", value)}
          />
        </View>
        <DropDownNew
          label="Body Type"
          name={"bodyTypeId"}
          type={"bodyTypeId"}
          defaultId={responseData?.bodyTypeId}
          onSelectionChange={(value) =>
            handleDropDownChange(value, "bodyTypeId")
          }
          data={AppUtils.get(Constants.bodyType)}
        />

        <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="Miles"
            value={textField.milesInField?.toString()}
            onChangeText={(value) => handleChangeText("milesInField", value)}
            keyboardType="numeric"
          />
        </View>
        {errors.milesInField ? (
          <Text style={{ marginHorizontal: 20, color: "red" }}>
            {errors.milesInField}
          </Text>
        ) : null}
        <View
          style={{
            width: "100%",
            borderColor: AppColors.border,
            borderBottomWidth: 1,
            marginVertical: 30,
          }}
        />
        <DropDownNew
          label="Interior Color"
          name={"Interior Color"}
          type={"intColor"}
          defaultId={responseData?.intColorId}
          onSelectionChange={(value) => handleDropDownChange(value, "intColor")}
          data={AppUtils.get(Constants.interiorColors)}
        />
        <DropDownNew
          label="Exterior Color"
          name={"Exterior Color"}
          type={"extColor"}
          defaultId={responseData?.extColorId}
          onSelectionChange={(value) => handleDropDownChange(value, "extColor")}
          data={AppUtils.get(Constants.exteriorColors)}
        />

        <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="Appraisal Book"
            value={textField.AppraisalBookField?.toString()}
            onChangeText={(value) =>
              handleChangeText("AppraisalBookField", value)
            }
          />
        </View>
        <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="Low Appraisal"
            value={textField.lowAppraisalField?.toString()}
            onChangeText={(value) =>
              handleChangeText("lowAppraisalField", value)
            }
          />
        </View>
        <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="Mid Appraisal"
            value={textField.midAppraisalField?.toString()}
            onChangeText={(value) =>
              handleChangeText("midAppraisalField", value)
            }
          />
        </View>
        <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="High Appraisal"
            value={textField.highAppraisalField?.toString()}
            onChangeText={(value) =>
              handleChangeText("highAppraisalField", value)
            }
          />
        </View>
        <View
          style={{
            width: "100%",
            borderColor: AppColors.border,
            borderBottomWidth: 1,
            marginVertical: 30,
          }}
        />
        {textField.vinField && (
          <TouchableOpacity onPress={saveBookValus}>
            <Text style={styles.bookvalue}>VinAudit Book VAlue</Text>
          </TouchableOpacity>
        )}
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Book Name"
            value={
              bookValue?.bookName
                ? bookValue.bookName
                : AppUtils?.getTextFieldValue(textField.bookNameField)
            }
            onChangeText={(value) => handleChangeText("bookName", value)}
          />
          {/* {errors.bookName && (
            <Text style={styles.errorText}>{errors.bookName}</Text>
          )} */}
        </View>
        {bookValue?.bookStartDate && bookValue?.bookEndDate && (
          <Text style={styles.booktext}>
            Valid: {AppUtils.convertDateMonth(bookValue?.bookStartDate)} -{" "}
            {AppUtils.convertDateMonth(bookValue?.bookEndDate)}
          </Text>
        )}
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Book Value"
            value={
              bookValue?.bookValue
                ? formatValue(bookValue?.bookValue)?.toString()
                : formatValue(textField.bookValueField)?.toString()
            }
            onChangeText={(value) => handleChangeText("bookValueField", value)}
            keyboardType="numeric"
          />
          {errors.bookvalue && (
            <Text style={styles.errorText}>{errors.bookvalue}</Text>
          )}
        </View>
        {bookValue?.bookValue && (
          <Text style={styles.booktext}>{bookValue.bookValue}</Text>
        )}
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Low*"
            value={
              bookValue?.bookLowValue
                ? formatValue(bookValue?.bookLowValue)?.toString()
                : formatValue(textField.lowBookField)?.toString()
            }
            onChangeText={(value) => handleChangeText("lowBookField", value)}
            keyboardType="numeric"
          />
          {errors.mid && <Text style={styles.errorText}>{errors.mid}</Text>}
        </View>
        {bookValue?.bookLowValue && (
          <Text style={styles.booktext}>{bookValue?.bookLowValue}</Text>
        )}

        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="High*"
            value={
              bookValue?.bookHighValue
                ? formatValue(bookValue?.bookHighValue)?.toString()
                : formatValue(textField.highBookField)?.toString()
            }
            onChangeText={(value) => handleChangeText("highBookField", value)}
            keyboardType="numeric"
          />
          {errors.high && <Text style={styles.errorText}>{errors.high}</Text>}
        </View>
        {bookValue?.bookHighValue && (
          <Text style={styles.booktext}>{bookValue?.bookHighValue}</Text>
        )}

        <View
          style={{
            width: "100%",
            borderColor: AppColors.border,
            borderBottomWidth: 1,
            marginVertical: 30,
          }}
        />

        {/* <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="Tag State"
            value={textField.tagField}
            onChangeText={(value) => handleChangeText("tagField", value)}
          />
        </View> */}
        {/* <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="Location Co-ORD"
            value={textField.locationField}
            onChangeText={(value) => handleChangeText("locationField", value)}
          />
        </View> */}
        <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="Owner Info"
            value={textField.ownerField}
            onChangeText={(value) => handleChangeText("ownerField", value)}
          />
        </View>
        <View style={styles.fieldBox}>
          <CustomOutlinedTextField
            label="Buyer Notes"
            value={textField.notesField}
            onChangeText={(value) => handleChangeText("notesField", value)}
          />
        </View>
        <View style={{ marginHorizontal: 10, marginVertical: 10 }}>
          <TouchableOpacity
            onPress={pickImage}
            style={{
              alignItems: "center",
              padding: 10,
              borderWidth: 1,
              borderColor: "#ccc",
              borderRadius: 10,
              paddingVertical: 20,
              backgroundColor: "#ECECEC",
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
                fontWeight: "700",
                paddingTop: 20,
                paddingBottom: 10,
              }}
            >
              UPLOAD IMAGE
            </Text>
            <Text style={{ fontSize: 16, fontWeight: "400" }}>
              Drag & drop here or just click to browse files.
            </Text>
          </TouchableOpacity>
          <FlatList
            data={images}
            keyExtractor={(item, index) => index.toString()}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ marginTop: 20 }}
            renderItem={({ item, index }) => (
              <TouchableOpacity
                onPress={() => handleImagePress(index)}
                style={{ margin: 5 }}
              >
                <Image
                  source={{ uri: item }}
                  style={{ width: 100, height: 100, borderRadius: 10 }}
                />
              </TouchableOpacity>
            )}
          />
          {image ? (
            <Image
              source={{ uri: image }}
              style={{
                width: 100,
                height: 100,
                borderRadius: 10,
                marginTop: 20,
              }}
            />
          ) : null}
        </View>
      </KeyboardAwareScrollView>
      <View style={{ alignItems: "center", marginHorizontal: 40 }}>
        <TouchableOpacity onPress={saveAppraisal} style={styles.btn}>
          <Text style={styles.btntext}>SAVE AND CLOSE</Text>
        </TouchableOpacity>
      </View>
      {/* <TouchableOpacity style={styles.button} onPress={saveAppraisal}>
        <Text style={styles.btntext}>SAVE</Text>
      </TouchableOpacity> */}
      {loading && <Indicator />}
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  image: {
    width: 100,
    height: 100,
    marginRight: 10,
    borderRadius: 10,
  },
  header: {
    borderBottomColor: "#BAD2FB",
    flexDirection: "row",
    alignItems: "center",
    height: 50,
    borderBottomWidth: 2,
    paddingHorizontal: 20,
  },
  headingtext: {
    fontSize: 18,
    lineHeight: 27,
    color: "black",
    fontFamily: "LatoBold",
  },
  textinput: {
    fontSize: 18,
    color: AppColors.purple,
    fontFamily: "LatoRegular",
  },
  fieldBox: {
    marginVertical: 10,
    height: 50,
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  button: {
    height: 62,
    backgroundColor: "#4285F4",
    justifyContent: "center",
    alignItems: "center",
  },
  btn: {
    width: "100%",
    height: 50,
    backgroundColor: AppColors.blue,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    marginVertical: 5,
  },
  btntext: {
    color: "white",
    fontSize: 16,
    fontFamily: "LatoSemibold",
    paddingBottom: 3,
  },
  buttondecode: {
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 10,
  },
  btndecode: {
    color: "white",
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
    backgroundColor: AppColors.blue,
    paddingHorizontal: 40,
    paddingVertical: 10,
    borderRadius: 10,
  },
  switchbox: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  browser: {
    width: "100%",
    height: 251,
    backgroundColor: "white",
    borderWidth: 1,
    borderRadius: 16.96,
    borderStyle: "dashed",
    borderColor: "rgba(66, 133, 244, 0.52)",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
  },
  bookvalue: {
    backgroundColor: "orange",
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginHorizontal: 10,
    color: "white",
    marginVertical: 10,
    alignSelf: "center",
    borderRadius: 10,
  },
  booktext: {
    marginHorizontal: 10,
    marginBottom: 5,
    fontSize: 16,
    color: AppColors.white,
    fontStyle: "italic",
    backgroundColor: AppColors.blue,
    fontWeight: "600",
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 5,
    borderRadius: 5,
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 5,
    marginLeft: 10,
  },
});

export default AddAppraisal;
