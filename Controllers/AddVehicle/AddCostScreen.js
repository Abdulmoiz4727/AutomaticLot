import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  SafeAreaView,
  Alert,
  Image,
  Modal,
  Platform,
  Linking,
} from "react-native";
import BackArrow from "../../Helpers/BackArrow";
import AppColors from "../../Designables/AppColors";
import DropDownNew from "../../Helpers/DropDownNew";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import appStyles from "../../Styles/appStyles";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import {
  fetchDataGetApi,
  fetchDataPostApi,
  fetchDataWithHeader,
  postDataWithImage,
} from "../Api";
import { API } from "../Constant";
import CustomSegmentedControl from "../../Designables/CustomSegmentedControl";
import * as ImagePicker from "expo-image-picker";
import Indicator from "../../Helpers/Indicator";
import AntDesign from "@expo/vector-icons/AntDesign";
import { useIsFocused } from "@react-navigation/native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Checkbox from "expo-checkbox";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import * as DocumentPicker from "expo-document-picker";
import DocumentScanner from "react-native-document-scanner-plugin";
import AttachmentModal from "../../Helpers/AttachmentModal";
import GetCommonApi from "../../Helpers/GetCommonApi";
//import RNFetchBlob from 'react-native-blob-util';

const VehicleType1 = [
  { key: "1", value: "Auction" },
  { key: "2", value: "Consignment" },
  { key: "3", value: "Trades" },
  { key: "4", value: "Private" },
  { key: "5", value: "Unknown" },
  { key: "6", value: "Found on Website" },
];

const VehicleType2 = [
  { key: "2", value: "Transport" },
  { key: "3", value: "RO/Parts" },
  { key: "4", value: "General" },
  { key: "5", value: "Non RO/Parts" },
  { key: "6", value: "Repair Bill" },
  { key: "7", value: "Order Title" },
  { key: "8", value: "Mailing Expense" },
];
const PayType = [
  { key: "1", value: "Store" },
  { key: "2", value: "Employee" },
  { key: "3", value: "Vendor" },
];

const AddCostScreen = ({
  navigation,
  route,
  isFromTitleCost: propIsFromTitle,
}) => {
  const { isFromTitleCost: paramIsFromTitle } = route?.params || {};
  const isFromTitleCost = propIsFromTitle ?? paramIsFromTitle ?? false;
  const [responseData, setResponseData] = useState(null);
  const token = AppUtils.get(Constants.token);
  const [loading, setLoading] = useState(false);
  const id = route.params.id;
  const costid = route.params.costid;
  const isFocused = useIsFocused();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [dropDownData, setDropDownData] = useState(VehicleType1);
  const [payeeData, setPayeeData] = useState([]);
  const [payeeType, setPayeeType] = useState("vender");
  const [dropDownType, setDropDownType] = useState("2");
  const [isShowAll, setIsShowAll] = useState(false);
  const [selectDocument, setSelectDocument] = useState(false);
  const [dropDown, setDropDown] = useState({
    vehiclesourcetype: "",
    Expensetype: "" || isFromTitleCost === true ? 7 : 4,
    payType: 3 || "",
    payee: "",
  });
  const [textField, setTextField] = useState({
    invoiceAmountField: "",
    memoField: "",
    invoiceNumberField: "",
    poRefNumberField: "",
  });
  const [image, setImage] = useState(null);
  const [scannedImage, setScannedImage] = useState(null);
  const [attachmentPath, setAttachmentPath] = useState(null);
  const [showScanner, setShowScanner] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [isPdf, setIsPdf] = useState(false);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] =
    useState(false);
  const handleChangeText = (field, value) => {
    setTextField({ ...textField, [field]: value });
  };
  // const handleAmounteText = (field, value) => {
  //   let formattedValue = value.replace(/[^0-9.]/g, "");

  //   // Ensure only one decimal point is present
  //   const parts = formattedValue.split(".");
  //   if (parts.length > 2) {
  //     formattedValue = parts[0] + "." + parts.slice(1).join("");
  //   }

  //   // Convert to float and round to 2 decimal places if necessary
  //   if (formattedValue.includes(".")) {
  //     const num = parseFloat(formattedValue);
  //     formattedValue = isNaN(num) ? "" : num.toFixed(2); // Round to 2 decimal places
  //   }

  //   setTextField((prev) => ({ ...prev, [field]: formattedValue }));
  // };
  const handleAmounteText = (field, value) => {
    // Allow only digits and one dot
    let cleanedValue = value.replace(/[^0-9.]/g, "");

    // Prevent multiple dots
    const parts = cleanedValue.split(".");
    if (parts.length > 2) {
      cleanedValue = parts[0] + "." + parts.slice(1).join("");
    }

    // Match numbers with more than 2 decimals
    const decimalMatch = cleanedValue.match(/^(\d+)\.(\d{3,})$/);
    if (decimalMatch) {
      const rounded = parseFloat(cleanedValue).toFixed(2);
      cleanedValue = rounded;
    }

    setTextField((prev) => ({ ...prev, [field]: cleanedValue }));
  };

  const fetchEmployees = async (storeId) => {
    const token = AppUtils.get(Constants.token);
    const data = await GetCommonApi(
      API.GetEmployeeByBDCPermission,
      { removeOptionAll: true, storeId: storeId },
      token
    );
    if (data) {
      const response = data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      return transformedModuleData;
    }
    return [];
  };

  const handleDropDownChange = async (value, type) => {
    setDropDown((prevState) => ({ ...prevState, [type]: value.key }));
    if (type === "payType") {
      if (value.key === "1") {
        setPayeeData(AppUtils.get(Constants.getStores));
        setPayeeType("stores");
      } else if (value.key === "2") {
        const currentStoreId =
          AppUtils.get(Constants.storeId) ||
          AppUtils.get(Constants.defualtStore);
        const employees = await fetchEmployees(currentStoreId);
        setPayeeData(employees);
        setPayeeType("EmployeeBDC");
      } else if (value.key === "3") {
        setPayeeData(AppUtils.get(Constants.GetVendor12));
        setPayeeType("vender");
      } else {
        setPayeeData([]);
      }
    }
  };
  //console.log("The payee data is", costid);
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      updateExpense(token);
      await getvendorData();
      await getvendor12();
      const lastVendor = AppUtils.get("lastVendorResponse");
      if (lastVendor) {
        // User came back from AddVender after saving new vendor
        setIsShowAll(true);
        const fullVendorList = AppUtils.get(Constants.GetVendorList);
        setPayeeData(fullVendorList);
        // Clear the lastVendorResponse to avoid triggering again
        // AppUtils.set("lastVendorResponse", null);
      } else {
        setIsShowAll(false);
        const updatedVendorList = AppUtils.get(Constants.GetVendor12);
        setPayeeData(updatedVendorList);
      }
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused]);
  const getvendorData = async () => {
    console.log("callbackworking");
    const token = AppUtils.get(Constants.token);
    const data = await fetchDataWithHeader(API.GetVendorList, [], token);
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
  const getvendor12 = async () => {
    // console.log("callbackworking");
    const token = AppUtils.get(Constants.token);
    const data = await fetchDataWithHeader(API.GetVendorList, [12], token);
    if (data) {
      const response = data.data.data;

      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.GetVendor12, transformedModuleData);
    }
  };
  const updateExpense = async (token) => {
    try {
      if (!costid) {
        return; // or handle the case gracefully with an alert or log
      }
      const requestBody = {
        id: costid,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryCost,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const result = response.data.data;
          console.log("The payee id", result.payeeType);
          setResponseData(result);
          console.log("The result is", result);
          // Set the attachment path if it exists
          if (result.attachment) {
            // setAttachmentPath(result.attachment);

            // setImage(result.attachment);
            const attachmentUrl = result.attachment;
            const fileName = attachmentUrl.split("/").pop() || "document.pdf";

            // Check if it's a PDF
            if (fileName.toLowerCase().endsWith(".pdf")) {
              setIsPdf(true);
            } else {
              setIsPdf(false);
            }
            setImage(attachmentUrl);
            setAttachmentPath(fileName);
          }

          if (result.payeeType === 1) {
            setPayeeData(AppUtils.get(Constants.getStores));
            setPayeeType("stores");
          } else if (result.payeeType === 2) {
            const currentStoreId =
              AppUtils.get(Constants.storeId) ||
              AppUtils.get(Constants.defualtStore);
            const employees = await fetchEmployees(currentStoreId);
            setPayeeData(employees);
            setPayeeType("EmployeeBDC");
          } else if (result.payeeType === 3) {
            const selectedVendorList = isShowAll
              ? AppUtils.get(Constants.GetVendorList)
              : AppUtils.get(Constants.GetVendor12);

            setPayeeData(selectedVendorList);
            setPayeeType("vender");
          } else {
            setPayeeData([]);
          }
          setTextField({
            invoiceAmountField: result.invoiceAmount,
            memoField: result.memo,
            invoiceNumberField: result.invoiceNo,
            poRefNumberField: result.refNo,
          });
          setDropDown({
            vehiclesourcetype: result.vehicleSourceTypeId,
            Expensetype: result.expenseTypeId,
            payType: result.payeeType,
            payee: result.payeeID,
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
  };
  const logFormData = (formData) => {
    if (!formData || !formData._parts) {
      console.log("FormData is empty or not standard");
      return;
    }
    formData._parts.forEach(([key, value]) => {
      if (typeof value === "object" && value && value.uri) {
        console.log(`${key}: [File] ${value.name} (${value.type})`);
      } else {
        console.log(`${key}: ${value}`);
      }
    });
  };
  const saveCost = async () => {
    fetchDataFromApi(token);
  };
  const fetchDataFromApi = async (token) => {
    const lastVendor = AppUtils.get("lastVendorResponse"); // ✅ add this line
    if (
      (!dropDown.payee && !lastVendor) ||
      !dropDown.Expensetype ||
      !dropDown.payType ||
      !textField.invoiceAmountField
    ) {
      alert("Please fill in all the required fields.");
      return;
    }
    try {
      const formData = new FormData();

      // Add all form fields
      formData.append("costType2", dropDownType);
      formData.append("costTypeId", dropDownType);
      formData.append("id", costid || 0);
      formData.append("payeeType", dropDown.payType || 3);
      formData.append("allPayee", "");
      formData.append("payeeId", dropDown.payee || lastVendor);
      formData.append("expenseTypeId", dropDown.Expensetype);
      formData.append("invoiceAmount", textField.invoiceAmountField);
      formData.append("invoiceNo", textField.invoiceNumberField);
      formData.append("refNo", textField.poRefNumberField);
      formData.append("memo", textField.memoField);
      formData.append("inventoryId", id);
      formData.append("attachment", attachmentPath || "");

      // Add image if exists
      if (image) {
        let filename = "document.jpg";
        let type = "image/jpeg";

        // For base64 images from scanner
        if (image.startsWith("data:image")) {
          formData.append("document", {
            uri: image,
            type: "image/jpeg",
            name: filename,
          });
        } else {
          // For regular file URIs
          filename = image.split("/").pop();
          const match = /\.(\w+)$/.exec(filename);
          type = match ? `image/${match[1]}` : "image/jpeg";

          formData.append("document", {
            uri: Platform.OS === "ios" ? image.replace("file://", "") : image,
            type: type,
            name: filename,
          });
        }
      }

      // console.log("Request Body:", formData);
      // return;
      // logFormData(formData);
      setLoading(true);
      const response = await postDataWithImage(
        API.AddInventoryCost,
        formData,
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
  const segmentValues = ["Original Cost", "Added Cost"];
  const handleSelect = (index) => {
    console.log(index);
    setSelectedIndex(index);
    switch (index) {
      case 0:
        setDropDownType("1");
        break;
      case 1:
        setDropDownType("2");
        break;
      default:
        console.log("This is default");
    }
  };
  const documentPicker = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "image/*",
        copyToCacheDirectory: true,
      });

      if (result.type === "success") {
        setImage(result.uri);
        setAttachmentPath(result.uri);
      }
    } catch (err) {
      console.log("Error picking document:", err);
    }
  };
  const handleScanDocument = (imageUri, fileName) => {
    if (fileName.toLowerCase().endsWith(".pdf")) {
      setIsPdf(true);
    } else {
      setIsPdf(false);
    }

    setImage(imageUri);
    setAttachmentPath(fileName);
  };

  const handlePickImage = (compressedUri, fileName) => {
    if (fileName.toLowerCase().endsWith(".pdf")) {
      setIsPdf(true);
    } else {
      setIsPdf(false);
    }
    setImage(compressedUri);
    setAttachmentPath(fileName);
  };

  const handleViewPdf = async () => {
    try {
      if (image) {
        await Linking.openURL(image);
      }
    } catch (error) {
      console.error("Error opening PDF:", error);
      Alert.alert("Error", "Could not open the PDF file");
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled) {
        setImage(result.assets[0].uri);
        setAttachmentPath(result.assets[0].uri);
      }
    } catch (error) {
      console.log("Error picking image:", error);
    }
  };
  // const handleScanDocument = async () => {
  //   try {
  //     const { scannedImages } = await DocumentScanner.scanDocument({
  //       responseType: "base64",
  //       maxNumDocuments: 1,
  //       croppedImageQuality: 100,
  //     });

  //     if (scannedImages && scannedImages.length > 0) {
  //       const imageUri = `data:image/jpeg;base64,${scannedImages[0]}`;
  //       setImage(imageUri);
  //       setAttachmentPath("scanned_document.jpg");
  //     } else {
  //       Alert.alert("Scan cancelled or no image detected.");
  //     }
  //   } catch (error) {
  //     console.error("Scanning error:", error);
  //     Alert.alert(
  //       "Error",
  //       "Failed to scan document. Please make sure the document scanner is properly installed and try again."
  //     );
  //   }
  // };
  const handleDocumentScanned = (data) => {
    setShowScanner(false);
    if (data && data.uri) {
      setImage(data.uri);
      setAttachmentPath("scanned_document.jpg");
    }
  };
  const handleScannerCancel = () => {
    setShowScanner(false);
  };
  const handleImagePress = () => {
    Alert.alert(
      "Select Option",
      "Would you like to delete the document or upload a new one?",
      [
        {
          text: "Delete",
          onPress: () => {
            setImage(null);
            setIsPdf(false);
            setAttachmentPath(null);
          },
          style: "destructive",
        },
        {
          text: "Upload New",
          onPress: () => setIsAttachmentModalVisible(true),
        },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };
  const handleCheckboxChange = (value) => {
    setIsShowAll(value);

    // If payee type is 'vender', update the vendor list accordingly
    if (payeeType === "vender") {
      const updatedVendorList = value
        ? AppUtils.get(Constants.GetVendorList)
        : AppUtils.get(Constants.Get2);

      setPayeeData(updatedVendorList);
    }
  };
  const handleUploadPress = () => {
    setModalVisible(true);
  };
  const closeModal = () => {
    setModalVisible(false);
  };
  const lastVendor = AppUtils.get("lastVendorResponse");
  console.log("Cached Vendor:", lastVendor);
  const selected = isFromTitleCost
    ? 1 // Force "Added Cost" selected
    : responseData?.costTypeId
    ? responseData.costTypeId - 1
    : 1;
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={closeModal}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Choose Option</Text>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  closeModal();
                  setTimeout(() => {
                    handleScanDocument();
                  }, 300);
                }}
              >
                <Text style={styles.modalButtonText}>Scan Document</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalButton}
                onPress={() => {
                  closeModal();
                  setTimeout(() => {
                    pickImage();
                  }, 200);
                }}
              >
                <Text style={styles.modalButtonText}>Gallery</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={closeModal}
              >
                <Text style={[styles.modalButtonText, styles.cancelButtonText]}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
        <Text style={appStyles.headingtext}>Cost</Text>
      </View>
      <View style={styles.segmentedControlContainer}>
        <CustomSegmentedControl
          values={segmentValues}
          onSelect={handleSelect}
          selectedIndex={selected}
          disabledIndexes={isFromTitleCost ? [0] : []}
        />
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
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text style={styles.heading}>Add Inventory Cost</Text>
            {/* <View style={{ marginRight: 10 }}>
              <TouchableOpacity
                style={styles.scannerButton}
                onPress={handleScanDocument}
              >
                <MaterialIcons name="document-scanner" size={32} color="gray" />
              </TouchableOpacity>
            </View> */}
          </View>
          <DropDownNew
            label="Payee Type"
            type={"payType"}
            defaultId={responseData?.payeeType || 3}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "payType")
            }
            data={PayType}
          />
          <View
            style={{
              flexDirection: "row",
              marginHorizontal: 10,
              justifyContent: "flex-end",
              marginVertical: 5,
            }}
          >
            <Checkbox
              value={isShowAll}
              onValueChange={(value) => handleCheckboxChange(value)}
              color={isShowAll ? AppColors.blue : "gray"}
              style={{
                borderRadius: 4,
                height: 19,
                width: 19,
                borderWidth: 2,
              }}
            />
            <Text
              style={{
                fontSize: 16,
                fontFamily: "LatoBold",
                color: AppColors.purple,
                paddingLeft: 5,
              }}
            >
              All
            </Text>
          </View>
          <DropDownNew
            key={`payee-${payeeType}`}
            label="Payee *"
            type={payeeType}
            defaultId={responseData?.payeeID || lastVendor}
            onSelectionChange={(value) => handleDropDownChange(value, "payee")}
            data={payeeData}
          />
          {payeeType === "vender" && (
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
          {/* {dropDownType === "2" && ( */}
          <DropDownNew
            label="Expense Type*"
            type={"Expensetype"}
            defaultId={
              isFromTitleCost === true ? 7 : responseData?.expenseTypeId || 4
            }
            onSelectionChange={(value) =>
              handleDropDownChange(value, "Expensetype")
            }
            data={VehicleType2}
          />
          {/* )} */}
          {dropDownType === "1" && (
            <DropDownNew
              label="Vehicle Source Type"
              type={"vehiclesourcetype"}
              defaultId={
                !isShowAll ? "1" : responseData?.vehicleSourceTypeId || "5"
              }
              onSelectionChange={(value) =>
                handleDropDownChange(value, "vehiclesourcetype")
              }
              data={VehicleType1}
            />
          )}

          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Amount*"
              value={AppUtils.getTextFieldValue(textField.invoiceAmountField)}
              onChangeText={(value) =>
                handleAmounteText("invoiceAmountField", value)
              }
              keyboardType="numeric"
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Memo"
              value={AppUtils.getTextFieldValue(textField.memoField)}
              onChangeText={(value) => handleChangeText("memoField", value)}
            />
          </View>
        </View>
        <View
          style={{
            width: "100%",
            borderColor: "#BAD2FB",
            borderBottomWidth: 1,
            marginVertical: 30,
          }}
        />
        <View style={{ marginBottom: 20 }}>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Invoice Number"
              value={AppUtils.getTextFieldValue(textField.invoiceNumberField)}
              onChangeText={(value) =>
                handleChangeText("invoiceNumberField", value)
              }
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="PO Ref Number"
              value={AppUtils.getTextFieldValue(textField.poRefNumberField)}
              onChangeText={(value) =>
                handleChangeText("poRefNumberField", value)
              }
            />
          </View>
        </View>
        <AttachmentModal
          visible={isAttachmentModalVisible}
          onClose={() => setIsAttachmentModalVisible(false)}
          onScanDocument={handleScanDocument}
          onPickImage={handlePickImage}
        />
        <View style={{ marginHorizontal: 10, marginBottom: 20 }}>
          {image ? (
            <TouchableOpacity onPress={handleImagePress} style={styles.browser}>
              {/* <Image
                source={{ uri: image }}
                style={styles.image}
                resizeMode="cover"
              /> */}
              {isPdf ? (
                <View style={styles.pdfPreview}>
                  <Image
                    source={require("../../assets/pdfIcon.png")}
                    style={styles.pdfIcon}
                  />
                  <Text style={styles.pdfFileName}>
                    {attachmentPath || "document.pdf"}
                  </Text>
                  <Text style={styles.pdfInfo}>PDF Document</Text>
                  {image &&
                    isPdf &&
                    (image.startsWith("http://") ||
                      image.startsWith("https://")) && (
                      <TouchableOpacity
                        style={styles.viewPdfButton}
                        onPress={handleViewPdf}
                      >
                        <Text style={styles.viewPdfButtonText}>View PDF</Text>
                      </TouchableOpacity>
                    )}
                </View>
              ) : (
                <Image source={{ uri: image }} style={styles.image} />
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => setIsAttachmentModalVisible(true)}
              style={styles.browser}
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
                UPLOAD DOCUMENT
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "LatoRegular",
                  lineHeight: 19.2,
                  fontWeight: "400",
                }}
              >
                Click to select a document or image.
              </Text>
            </TouchableOpacity>
          )}
        </View>
        {showScanner && (
          <View style={styles.scannerContainer}>
            <DocumentScanner
              style={styles.scanner}
              onPictureTaken={handleDocumentScanned}
              onCancel={handleScannerCancel}
              overlayColor="rgba(255, 130, 0, 0.7)"
              enableTorch={false}
              quality={0.5}
              detectionCountBeforeCapture={5}
              detectionRefreshRateInMS={50}
            />
          </View>
        )}
      </KeyboardAwareScrollView>
      <TouchableOpacity style={styles.button} onPress={saveCost}>
        <Text style={styles.btntext}>SAVE AND NEXT</Text>
      </TouchableOpacity>
      {loading && <Indicator />}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  segmentedControlContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 10,
  },
  data: {
    height: 60,
    width: 186,
    backgroundColor: "#34C387",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    borderRadius: 5,
  },
  datatext: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "LatoRegular",
    lineHeight: 19.2,
  },
  heading: {
    color: AppColors.purple,
    fontSize: 20,
    fontFamily: "LatoBold",
    paddingBottom: 10,
    paddingHorizontal: 15,
  },
  Box: {
    borderWidth: 1,
    borderColor: "gray",
    borderRadius: 10,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 15,
    marginVertical: 15,
  },
  text: {
    fontSize: 18,
    fontFamily: "LatoRegular",
    lineHeight: 19.2,
    opacity: 0.5,
  },
  btn: {
    height: 60,
    width: 147,
    backgroundColor: "#4285F4",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    borderRadius: 10,
    alignSelf: "center",
    marginTop: 30,
  },
  btntext: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "LatoSemibold",
    lineHeight: 19.2,
  },
  button: {
    height: 62,
    backgroundColor: "#4285F4",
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
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 17,
    resizeMode: "cover",
  },
  fileName: {
    marginTop: 10,
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
  scannerButton: {
    width: 50,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
  },
  scannerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
    backgroundColor: "black",
  },
  scanner: {
    flex: 1,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 30,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 20,
    color: "#100942",
  },
  modalButton: {
    backgroundColor: "#4285F4",
    padding: 15,
    borderRadius: 10,
    marginVertical: 5,
    alignItems: "center",
  },
  modalButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    backgroundColor: "#f5f5f5",
    marginTop: 10,
  },
  cancelButtonText: {
    color: "#333",
  },
  pdfPreview: {
    width: "100%",
    height: "100%",
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  pdfIcon: {
    width: 64,
    height: 64,
    marginBottom: 16,
  },
  pdfFileName: {
    fontSize: 16,
    fontFamily: "LatoSemibold",
    color: "#100942",
    marginBottom: 8,
    textAlign: "center",
  },
  pdfInfo: {
    fontSize: 14,
    fontFamily: "LatoRegular",
    color: "#666",
    textAlign: "center",
    marginBottom: 16,
  },
  viewPdfButton: {
    backgroundColor: AppColors.blue,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  viewPdfButtonText: {
    color: "white",
    fontSize: 14,
    fontFamily: "LatoSemibold",
  },
});

export default AddCostScreen;
