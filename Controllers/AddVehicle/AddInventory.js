import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  LogBox,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import React, { useState, useEffect } from "react";
import BackArrow from "../../Helpers/BackArrow";
import appStyles from "../../Styles/appStyles";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import DropDownNew from "../../Helpers/DropDownNew";
import AppColors from "../../Designables/AppColors";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { fetchDataWithHeader } from "../../Controllers/Api";
import { API } from "../Constant";
import { useNavigation } from "@react-navigation/native";
import moment from "moment";
import CustomDatePicker from "../../Helpers/CustomDatePicker";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import SwitchButton from "../../Designables/SwitchButton";
import AntDesign from "@expo/vector-icons/AntDesign";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import * as ImagePicker from "expo-image-picker";
import TextRecognition from "react-native-text-recognition";
import Geolocation from "react-native-geolocation-service";

LogBox.ignoreLogs([
  "Sending `onAnimatedValueUpdate` with no listeners registered.",
]);

const AddInventory = ({ route }) => {
  const [responseData, setResponseData] = useState(null);
  const token = AppUtils.get(Constants.token);
  const [loading, setLoading] = useState(false);
  const id = route.params?.id || "0";
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [selectDate, setSelectDate] = useState(AppUtils.getTodayDate());
  const navigation = useNavigation();
  const [showFields, setShowFields] = useState(false);
  const [bulkFields, setBulkFields] = useState(false);
  const [switchbtn, setSwitchBtn] = useState({
    wodecode: "",
  });
  const [textField, setTextField] = useState({
    vinField:
      route.params && route.params.scannedData
        ? route.params.scannedData
        : route.params.vinN
        ? route.params.vinN
        : "",
    yearField: "",
    makeField: "",
    modelField: "",
    trimField: "",
    milesInField: "",
    tagField: "",
    dateField: "",
  });
  const [dropDown, setDropDown] = useState({
    storeId: "" || AppUtils.get(Constants.defualtStore),
    bodyTypeId: "",
    intColorId: "",
    extColorId: "",
    bodyTypeId_2: "",
  });
  const [showManualVinModal, setShowManualVinModal] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [manualVinText, setManualVinText] = useState("");
  const [ocrResult, setOcrResult] = useState("");
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);

  useEffect(() => {
    if (id !== "0") {
      InventoryFetch(id);
    } else {
      setDropDown((prevState) => ({ ...prevState, fK_StoreId: "" }));
    }
    if (route.params?.location) {
      setCurrentLocation(route.params.location);
    }
  }, [id]);

  const InventoryFetch = async (currentId) => {
    try {
      const params = { id: currentId };

      if (!token) {
        console.log("No token found.");
        return;
      }

      const response = await fetchDataWithHeader(
        API.AddInventory,
        params,
        token
      );
      if (response.status === 200) {
        navigation.goBack();
      } else {
        console.log("Response error", response.data.message);
        AppUtils.removeItemFromAsyncStore(AppUtils.get(Constants.token));
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    }
  };
  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({ ...prevState, [type]: value.key }));
  };
  const handleSwitchBtnChange = (value, type) => {
    setSwitchBtn((prev) => ({ ...prev, [type]: value }));
  };
  const saveInventory = async () => {
    if (
      !dropDown.storeId ||
      !textField.yearField ||
      !textField.makeField ||
      !textField.modelField
    ) {
      Alert.alert("Alert", "(*) Field cannot be empty.");
      return;
    }
    if (!textField.vinField) {
      Alert.alert("Alert", "Entera VIN number.");
      return;
    }
    fetchDataFromApi(token, null, currentLocation);
  };

  const fetchDataFromApi = async (token, result, location = null) => {
    try {
      const requestBody = {
        id: result?.id || "0",
        vin: result?.vin || textField.vinField,
        year: result?.year || textField.yearField,
        make: result?.make || textField.makeField,
        trim: result?.trim || textField.trimField,
        model: result?.model || textField.modelField,
        milesIn:
          result?.milesIn ??
          (textField.milesInField === "" ? null : textField.milesInField),
        bodyTypeId: parseInt(result?.bodyTypeId || dropDown.bodyTypeId || "0"),
        bodyTypeId_2: parseInt(
          result?.bodyTypeId_2 || dropDown.bodyTypeId_2 || "0"
        ),

        storeId: result ? parseInt(dropDown.storeId) : undefined,
        extColorId:
          result?.extColorId ??
          (dropDown.extColorId === "" ? null : dropDown.extColorId),
        intColorId:
          result?.intColorId ??
          (dropDown.intColorId === "" ? null : dropDown.intColorId),
        tagNumber: result?.tagField || textField.tagField,
        purchaseDate: new Date(
          selectDate === ""
            ? AppUtils.convertServerDate(selectDate)
            : AppUtils.getTodayDate()
        ).toISOString(),
        store: result?.store,
        msrp: result?.msrp,
        deliveryCharges: result?.deliveryCharges,
        checkInDate: result?.checkInDate,
        stockNo: result?.stockNo,
        actualLocation: result?.actualLocation || location,
        isInventoryExist: result?.isInventoryExist,
        isNotDecoded: result?.isNotDecoded,
        buyCategory: result?.buyCategory,
        isRetailReady: result?.isRetailReady,
        doors: result?.doors,
        cylinders: result?.cylinders,
        interiorTypeId: result?.interiorTypeId,
        transmissionId: result?.transmissionId,
        fuelTypeId: result?.fuelTypeId,
        driveTrainId: result?.driveTrainId,
        isLuxury: result?.isLuxury,
        isMissingBG: result?.isMissingBG,
        milesExempt: result?.milesExempt,
        milesOut: result?.milesOut,
        milesInUnit: result?.milesInUnit,
        scannedBy: result?.scannedBy,
        scannedOn: result?.scannedOn,
        driveable: result?.driveable,
        emissionDate: result?.emissionDate,
        serviceDate: result?.serviceDate,
        warrantyActive: result?.warrantyActive,
        isFloorDemo: result?.isFloorDemo,
        isOtherDemo: result?.isOtherDemo,
        isServiceDemo: result?.isServiceDemo,
        isRental: result?.isRental,
        isLeasable: result?.isLeasable,
        isCPO: result?.isCPO,
        emissionDone: result?.emissionDone,
        emissionType: result?.emissionType,
        keyAvailable: result?.keyAvailable,
        odoScale: result?.odoScale,
        oemColor: result?.oemColor,
        roofColorId: result?.roofColorId,
        roofDetailId: result?.roofDetailId,
        sunRoof: result?.sunRoof,
        uniCode: result?.uniCode,
        vehicleFamilyId: result?.vehicleFamilyId,
        isInsecpted: result?.isInsecpted,
        currentEmpId: result?.currentEmpId,
        seriesNum: result?.seriesNum,
        responsibleEmpId: result?.responsibleEmpId,
        buyerIsVendor: result?.buyerIsVendor,
        buyerId: result?.buyerId,
        buyNotes: result?.buyNotes,
        warrantyProvider: result?.warrantyProvider,
        warrantyInfoSource: result?.warrantyInfoSource,
        highPrice: result?.highPrice,
        midPrice: result?.midPrice,
        lowPrice: result?.lowPrice,
        createdBy: result?.createdBy,
        engine: result?.engine,
        customTrim: result?.customTrim,
        crAnnoucement: result?.crAnnoucement,
      };

      setLoading(true);

      const response = await fetchDataWithHeader(
        API.AddInventory,
        requestBody,
        token
      );

      if (response?.success && response.status === 200) {
        const responseDataVal = response;
        setResponseData(responseDataVal.data);
        console.log("data-------", responseDataVal.data);
        const inventoryData = responseDataVal.data.data;
        const isError = responseDataVal.data.isError;

        if (isError === false) {
          Alert.alert(
            "Finalize Inventory",
            `Are you sure you want to finalize the inventory?\n\n ${result?.year} ${result?.make} ${result?.model} ${result?.trim}`,
            [
              {
                text: "Cancel",
                onPress: () => {
                  console.log("User cancelled finalization.");
                  setLoading(false);
                },
                style: "cancel",
              },
              {
                text: "Yes, Finalize",
                onPress: async () => {
                  Alert.alert("Success", response.data.message, [
                    {
                      text: "OK",
                      onPress: () => {
                        if (inventoryData !== null && inventoryData !== 1) {
                          navigation.navigate("UpdateVehicleMain", {
                            id: inventoryData,
                          });
                        }
                      },
                    },
                  ]);
                },
              },
            ]
          );
        } else {
          Alert.alert("Success", response.data.message, [
            {
              text: "OK",
              onPress: () => {
                navigation.navigate("UpdateVehicleMain", {
                  id: inventoryData,
                });
              },
            },
          ]);
        }
      } else {
        console.log("API Error:", response?.data?.message);
        alert(response?.data?.message || "Something went wrong.");
      }
    } catch (error) {
      console.error("Error in fetchDataFromApi:", error);
      alert("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const saveDecode = async (vinNo, location = null) => {
    let vin = vinNo;
    if (vinNo && typeof vinNo !== "string") {
      vin = undefined; // ignore event objects
    }
    vin = vin || textField.vinField || route.params?.vinN;
    if (!vin) {
      Alert.alert("Alert", "Enter a VIN number.");
      return;
    }
    if (!dropDown.storeId) {
      Alert.alert("Alert", "Select a store.");
      return;
    }

    saveDataInDecode(token, vin, location);
  };

  const saveDataInDecode = async (token, vin, location = null) => {
    try {
      const requestBody = {
        // doNotDecode: showFields,
        purchaseDate: new Date(selectDate).toISOString(),
        storeId: dropDown.storeId || AppUtils.get(Constants.defualtStore),
        vin: vin || textField.vinField || route.params?.vinN,
        actualLocation: location,
      };
      // console.log("Decode params are", requestBody);
      // return;
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.DecodeVIN,
        requestBody,
        token
      );

      if (response?.success && response.status === 200) {
        const result = response.data.data;
        // console.log("deecode result:", result);
        if (result !== null) {
          fetchDataFromApi(token, result, location);
        } else if (result === null) {
          Alert.alert("Invalid VIN", "VIN not valid.");
        }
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

  const runOCR = async (imageUri) => {
    console.log("ocr is running", imageUri);
    if (!TextRecognition || typeof TextRecognition.recognize !== "function") {
      console.warn("TextRecognition module is not available.");
      Alert.alert("Error", "Text recognition is not available on this device.");
      return;
    }
    try {
      setIsOcrProcessing(true);
      setShowManualVinModal(true);
      setCapturedImage(imageUri);

      const result = await TextRecognition.recognize(imageUri);
      console.log("OCR result array:", result);
      const vin = extractVIN(result);
      setOcrResult(result.join("\n"));

      if (vin && vin.length === 17) {
        setTextField((prev) => ({ ...prev, vinField: vin }));
        Geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            const location = `${latitude}, ${longitude}`;
            setCurrentLocation(location);
            saveDecode(vin, location);
          },
          (error) => {
            console.log("Location error:", error);
            saveDecode(vin);
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
        setShowManualVinModal(false);
      } else {
        setManualVinText(vin || "");
      }
    } catch (error) {
      console.log("Error running OCR:", error);
      Alert.alert("Error", "Failed to recognize text from image.");
      setShowManualVinModal(false);
    } finally {
      setIsOcrProcessing(false);
    }
  };
  const extractVIN = (textArray) => {
    const VIN_REGEX = /\b[A-HJ-NPR-Z0-9]{17}\b/;

    // Filter out lines like "POLICY" that are irrelevant
    const filtered = textArray.filter(
      (line) => !line.toUpperCase().includes("POLICY")
    );

    for (let i = 0; i < filtered.length; i++) {
      const line = filtered[i].toUpperCase();

      if (line.includes("VIN")) {
        let possibleVIN = filtered[i].replace(/vin[:#\-\s]*/i, "").trim();

        // Direct match for 17-char VIN
        let match = possibleVIN.match(VIN_REGEX);
        if (match) return match[0];

        // Clean and retry
        const cleaned = possibleVIN.replace(/[^A-HJ-NPR-Z0-9]/gi, "");
        match = cleaned.match(VIN_REGEX);
        if (match) return match[0];

        // Check next line for possible VIN
        if (i + 1 < filtered.length) {
          const nextLineCleaned = filtered[i + 1].replace(
            /[^A-HJ-NPR-Z0-9]/gi,
            ""
          );
          match = nextLineCleaned.match(VIN_REGEX);
          if (match) return match[0];

          // Try partial match (15–16 characters)
          const partialMatch = nextLineCleaned.match(/[A-HJ-NPR-Z0-9]{15,16}/);
          if (partialMatch) {
            //  console.warn("⚠️ Partial VIN found near VIN label (length < 17):", partialMatch[0]);
            return partialMatch[0];
          }
        }

        // Also try partial match in same line
        const partialMatch = cleaned.match(/[A-HJ-NPR-Z0-9]{15,16}/);
        if (partialMatch) {
          // console.warn("⚠️ Partial VIN found in VIN line (length < 17):", partialMatch[0]);
          return partialMatch[0];
        }
      }
    }

    // Try full-text scan
    for (let line of filtered) {
      const cleaned = line.replace(/[^A-HJ-NPR-Z0-9]/gi, "");
      const match = cleaned.match(VIN_REGEX);
      if (match) return match[0];
    }

    // Last fallback: try for partial match across all text
    const combined = filtered.join("");
    const cleanedCombined = combined.replace(/[^A-HJ-NPR-Z0-9]/gi, "");
    const partialMatch = cleanedCombined.match(/[A-HJ-NPR-Z0-9]{15,16}/);
    if (partialMatch) {
      console.warn("⚠️ Final fallback partial VIN found:", partialMatch[0]);
      return partialMatch[0];
    }

    // If everything fails
    return null;
  };

  const handleManualVinSubmit = () => {
    if (manualVinText) {
      setTextField((prev) => ({ ...prev, vinField: manualVinText }));
      saveDecode(manualVinText, currentLocation);
      setShowManualVinModal(false);
    } else {
      Alert.alert(
        "Invalid VIN",
        "Please enter a valid 17-character VIN number."
      );
    }
  };

  const takePhoto = async () => {
    try {
      // Helper to launch camera and handle result
      const launchCamera = async () => {
        const result = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [1, 1],
          quality: 1,
        });
        if (!result.canceled && result.assets && result.assets.length > 0) {
          const imageUri = result.assets[0].uri;
          console.log("Captured image URI:", imageUri);
          runOCR(imageUri);
        }
      };

      // Helper to handle permission alerts
      const showPermissionAlert = (permanentlyDenied = false, retryFn) => {
        if (permanentlyDenied) {
          Alert.alert(
            "Permission required",
            "Camera and media library permissions are permanently denied. Please enable them from your device settings.",
            [{ text: "OK", style: "default" }]
          );
        } else {
          Alert.alert(
            "Permission required",
            "Camera, media library, and location permissions are required to take a photo and capture location.",
            [
              { text: "Allow", onPress: retryFn },
              { text: "Cancel", style: "cancel" },
            ]
          );
        }
      };

      // Request permissions
      const requestPermissions = async () => {
        const cameraPermission =
          await ImagePicker.requestCameraPermissionsAsync();
        const mediaPermission =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        const locationPermission = await Geolocation.requestAuthorization(
          "whenInUse"
        );
        return { cameraPermission, mediaPermission, locationPermission };
      };

      // Initial permission check
      let { cameraPermission, mediaPermission, locationPermission } =
        await requestPermissions();
      const canAskCamera = cameraPermission.canAskAgain !== false;
      const canAskMedia = mediaPermission.canAskAgain !== false;
      const canAskLocation = locationPermission !== "denied";

      if (
        cameraPermission.status !== "granted" ||
        mediaPermission.status !== "granted" ||
        locationPermission !== "granted"
      ) {
        if (!canAskCamera || !canAskMedia || !canAskLocation) {
          showPermissionAlert(true);
          return;
        }
        const retry = async () => {
          const perms = await requestPermissions();
          if (
            perms.cameraPermission.status === "granted" &&
            perms.mediaPermission.status === "granted" &&
            perms.locationPermission === "granted"
          ) {
            await launchCamera();
          } else if (
            perms.cameraPermission.canAskAgain === false ||
            perms.mediaPermission.canAskAgain === false ||
            perms.locationPermission === "denied"
          ) {
            showPermissionAlert(true);
          } else {
            showPermissionAlert(false, retry);
          }
        };
        showPermissionAlert(false, retry);
        return;
      }

      await launchCamera();
    } catch (error) {
      console.log("Error taking photo:", error);
    }
  };
  const handleReset = () => {
    handleChangeText("vinField", "");
    handleChangeText("yearField", "");
    handleChangeText("makeField", "");
    handleChangeText("modelField", "");
    handleChangeText("trimField", "");
  };
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={[appStyles.headingtext, { paddingLeft: 10 }]}>
          Add Inventory
        </Text>
      </View>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View>
          <View
            style={{
              flexDirection: "row",
              marginHorizontal: 10,
              alignItems: "center",
              marginVertical: 5,
            }}
          >
            <View style={(styles.fieldBox, { width: "73%" })}>
              <CustomOutlinedTextField
                label="VIN*"
                value={textField.vinField || route.params?.vinN}
                onChangeText={(value) => handleChangeText("vinField", value)}
              />
            </View>
            <View style={{ marginHorizontal: 20 }}>
              <TouchableOpacity
                onPress={() => navigation.navigate("InventoryScanner")}
              >
                <AntDesign name="scan1" size={24} color="gray" />
              </TouchableOpacity>
            </View>
            <View>
              <TouchableOpacity onPress={takePhoto}>
                <MaterialCommunityIcons name="ocr" size={24} color="black" />
              </TouchableOpacity>
            </View>
          </View>
          <DropDownNew
            label="Select Store*"
            name={"Store Name"}
            type={"storeId"}
            defaultId={AppUtils.get(Constants.defualtStore)}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "storeId")
            }
            data={AppUtils.get(Constants.getStores)}
          />
          <View style={styles.ListBox}>
            <CustomDatePicker
              label="Purchase Date"
              onConfirm={(dateTime) => {
                setSelectDate(moment(dateTime).format("MM/DD/YYYY"));
              }}
            />
          </View>
          {switchbtn.wodecode === true ? (
            <View>
              <Text
                style={[
                  styles.btntext,
                  { backgroundColor: "#ECECEC", color: "gray" },
                ]}
              >
                Decode
              </Text>
            </View>
          ) : (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
              }}
            >
              <TouchableOpacity
                onPress={() => saveDecode(textField.vinField, currentLocation)}
              >
                <Text style={styles.btntext}>Decode</Text>
              </TouchableOpacity>
              {textField.vinField?.trim() !== "" && (
                <TouchableOpacity
                  style={[styles.buttondecode]}
                  onPress={handleReset}
                >
                  <Text style={styles.btnreset}>Reset</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
          {/* <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginVertical: 8,
              alignItems: "center",
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: "white",
                borderWidth: 1,
                borderColor: "red",
                marginHorizontal: 10,
                borderRadius: 10,
              }}
              onPress={() => setShowFields(!showFields)}
            >
              <Text
                style={[
                  styles.btndecode,
                  {
                    paddingVertical: 15,
                    marginHorizontal: 24,
                    color: "red",
                  },
                ]}
              >
                Add w/o Decode
              </Text>
            </TouchableOpacity> */}

          {/* <TouchableOpacity
            style={[
              styles.button,
              { backgroundColor: "white", borderWidth: 1, borderColor: "red" },
            ]}
            onPress={() => setBulkFields(!bulkFields)}
          >
            <Text
              style={[
                styles.btntext,
                {
                  paddingVertical: 15,
                  marginHorizontal: 24,
                  color: "red",
                },
              ]}
            >
              Bulk Upload
            </Text>
          </TouchableOpacity> */}
        </View>
        <View style={styles.switchbox}>
          <SwitchButton
            // initialState={dataVal.needsDetail}
            onToggle={handleSwitchBtnChange}
            type={"wodecode"}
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
        {switchbtn.wodecode === true && (
          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={appStyles.fieldBox}>
              <CustomOutlinedTextField
                label="Year*"
                value={textField.yearField}
                onChangeText={(value) => handleChangeText("yearField", value)}
              />
            </View>
            <View style={appStyles.fieldBox}>
              <CustomOutlinedTextField
                label="Make*"
                value={textField.makeField}
                onChangeText={(value) => handleChangeText("makeField", value)}
              />
            </View>
            <View style={appStyles.fieldBox}>
              <CustomOutlinedTextField
                label="Model*"
                value={textField.modelField}
                onChangeText={(value) => handleChangeText("modelField", value)}
              />
            </View>
            <View style={appStyles.fieldBox}>
              <CustomOutlinedTextField
                label="Trim"
                value={textField.trimField}
                onChangeText={(value) => handleChangeText("trimField", value)}
              />
            </View>
            <DropDownNew
              label="Body Type"
              type={"bodytype"}
              defaultId={AppUtils.bodyTypeId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "bodyTypeId")
              }
              data={AppUtils.get(Constants.bodyType)}
            />
            <View style={appStyles.fieldBox}>
              <CustomOutlinedTextField
                label="Miles"
                value={textField.milesInField}
                onChangeText={(value) =>
                  handleChangeText("milesInField", value)
                }
              />
            </View>
            <DropDownNew
              label="Exterior Color"
              type={"extColorId"}
              defaultId={AppUtils.extColorId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "extColorId")
              }
              data={AppUtils.get(Constants.exteriorColors)}
            />
            <DropDownNew
              label="Interior Color"
              type={"intColorId"}
              defaultId={AppUtils.intColorId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "intColorId")
              }
              data={AppUtils.get(Constants.interiorColors)}
            />
            <View style={appStyles.fieldBox}>
              <CustomOutlinedTextField
                label="Tag #"
                value={textField.tagField}
                onChangeText={(value) => handleChangeText("tagField", value)}
              />
            </View>
            <TouchableOpacity
              style={[styles.button, { marginBottom: 10 }]}
              onPress={saveInventory}
            >
              <Text style={styles.btntext}>SAVE</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
        {bulkFields && (
          <ScrollView>
            <Text>hello</Text>
          </ScrollView>
        )}
      </KeyboardAwareScrollView>

      <Modal
        visible={showManualVinModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowManualVinModal(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalContainer}
          keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <ScrollView
                contentContainerStyle={styles.modalScrollContent}
                keyboardShouldPersistTaps="handled"
              >
                <Text style={styles.modalTitle}>Manual VIN Entry</Text>

                {capturedImage && (
                  <Image
                    source={{ uri: capturedImage }}
                    style={styles.capturedImage}
                    resizeMode="cover"
                  />
                )}

                {isOcrProcessing ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={styles.loadingText}>Processing Image...</Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.ocrText}>OCR Result:</Text>
                    <ScrollView style={styles.ocrResultContainer}>
                      <Text style={styles.ocrResultText}>{ocrResult}</Text>
                    </ScrollView>

                    <TextInput
                      style={styles.vinInput}
                      value={manualVinText}
                      onChangeText={setManualVinText}
                      placeholder="Enter 17-character VIN"
                      maxLength={17}
                      autoCapitalize="characters"
                      returnKeyType="done"
                    />

                    <View style={styles.modalButtons}>
                      <TouchableOpacity
                        style={[styles.modalButton, styles.cancelButton]}
                        onPress={() => setShowManualVinModal(false)}
                      >
                        <Text style={styles.buttonText}>Cancel</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.modalButton, styles.applyButton]}
                        onPress={handleManualVinSubmit}
                      >
                        <Text style={styles.buttonText}>Apply</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </ScrollView>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  button: {
    // justifyContent: "center",
    // alignItems: "center",
    // textAlign: "center",
  },
  btntext: {
    color: "white",
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
    backgroundColor: AppColors.blue,
    paddingHorizontal: 50,
    paddingVertical: 20,
    borderRadius: 10,
    marginHorizontal: 10,
    alignSelf: "center",
  },
  btndecode: {
    color: "white",
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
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
  switchbox: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 10,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 10,
    paddingTop: 20,
    paddingBottom: 20,
    paddingHorizontal: 0,
    marginHorizontal: 10,
    maxHeight: "80%",
    width: "95%",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  modalScrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 0,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
    textAlign: "center",
  },
  capturedImage: {
    width: "95%",
    height: 200,
    marginBottom: 15,
    borderRadius: 8,
    alignSelf: "center",
    resizeMode: "cover",
  },
  ocrText: {
    fontSize: 16,
    fontWeight: "bold",
    marginHorizontal: 10,
    marginBottom: 5,
  },
  ocrResultContainer: {
    maxHeight: 100,
    marginBottom: 15,
    borderWidth: 1,
    marginHorizontal: 10,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 5,
  },
  ocrResultText: {
    fontSize: 14,
  },
  vinInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 10,
    marginHorizontal: 10,
    marginBottom: 15,
    fontSize: 16,
    width: "100%",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 10,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 5,
    marginHorizontal: 5,
  },
  cancelButton: {
    backgroundColor: "#ccc",
  },
  applyButton: {
    backgroundColor: "#007AFF",
  },
  buttonText: {
    color: "white",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
  },
  loadingContainer: {
    marginHorizontal: 10,

    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "bold",
  },
  buttondecode: {
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 10,
  },
  btnreset: {
    color: "orange",
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
    // backgroundColor: AppColors.blue,
    paddingHorizontal: 30,
    paddingVertical: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "orange",
    borderStyle: "dotted",
  },
});

export default AddInventory;
