import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  Keyboard,
  ScrollView,
  Image,
  Modal,
  TextInput,
  ActivityIndicator,
  Linking,
} from "react-native";
import React, { useEffect, useState } from "react";
import AntDesign from "react-native-vector-icons/AntDesign";
import StepIndicator from "react-native-step-indicator";
import VehicleOption from "./VehicleOption";
import KeyScreen from "./KeyScreen";
import CostScreen from "./CostScreen";
import OptionScreen from "./OptionScreen";
import appStyles from "../../Styles/appStyles";
import { SafeAreaView } from "react-native-safe-area-context";
import BackArrow from "../../Helpers/BackArrow";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import ValutionScreen from "./ValutionScreen";
import ConditionReport from "./ConditionReport";
import Titles from "./Titles";
import Photo from "./Photo";
import Files from "./Files";
import Marketing from "./Marketing";
import Statistics from "./Statistics";
import { fetchDataGetApi, fetchDataPostApi, fetchDataWithHeader } from "../Api";
import { API, Constants } from "../Constant";
import AsyncStorage from "@react-native-async-storage/async-storage";
import AppUtils from "../../Helpers/AppUtils";
import PDFGenerator from "../Pdf/GeneratePDF";
import MyDocument from "../Pdf/MyDocument";
import InventoryStickerPdf from "../Pdf/InventoryStickerPdf";
import BuyerGuideDocument from "../Pdf/BuyerGuideDocument";
import { RadioButton } from "react-native-paper";
import BuyerGuideForm from "../Pdf/BuyerGuideForm";
import CameraModal from "../../Helpers/CameraModal";
import CustomImageEditor from "../../Components/CustomImageEditor";
import * as Clipboard from "expo-clipboard";

//Stickers
import WindowSticker from "./Stickers/WindowSticker";
import InventorySticker from "./Stickers/InventorySticker";
import KeySticker from "./Stickers/KeySticker";
import BuyerGuideSticker from "./Stickers/BuyerGuideSticker";

// Helper function for formatting price
const formatPrice = (price) => {
  if (!price) return "Call for Price";
  const numPrice =
    typeof price === "string" ? parseFloat(price.replace(/[$,]/g, "")) : price;
  return `$${numPrice.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

// Helper function for sanitizing text
const sanitize = (text) => {
  if (!text) return "N/A";
  // Simple sanitization: replace HTML special chars. Adjust as needed.
  return text
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

const UpdateVehicleMain = ({ navigation, route }) => {
  const { initialStep = 0 } = route.params || {};
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [responseData, setResponseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showPrintOptions, setShowPrintOptions] = useState(false);
  const [token, setToken] = useState(null);
  const [stickerData, setStickerData] = useState([]);
  const [showWarrantyForm, setShowWarrantyForm] = useState(false);
  const [warranty, setWarranty] = useState({
    warranty: 1,
    warrantyType: 0,
    nonDealerWarranty: 0,
    contract: 0,
    laborCoverage: "",
    partsCoverage: "",
    systemsCovered: "",
    duration: "",
  });
  const [uploading, setUploading] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const labels = [
    "Basic",
    // "Key",
    "Cost",
    "Option",
    "Valution",
    "Condition Report",
    "Titles",
    "Files",
    "Marketing",
    // "Marketing",
    // "Statistics",
  ];

  useEffect(() => {
    console.log("Initial route params:", route.params);
    AppUtils.set("lastVendorResponse", "");
    if (route.params?.id) {
      console.log("Inventory ID from params:", route.params.id);
      getInventoryDetail();
    } else {
      console.log("No inventory ID in route params");
      Alert.alert("Error", "No inventory ID provided");
    }
  }, []);

  const getInventoryDetail = async () => {
    try {
      const id = route.params?.id;
      console.log("Fetching inventory details for ID:", id);

      if (!id || id === "") {
        console.log("Invalid inventory ID:", id);
        Alert.alert("Error", "Invalid inventory ID");
        return null;
      }

      const params = { id };
      const token = await AppUtils.get(Constants.token);
      console.log("Token retrieved:", token ? "Yes" : "No");

      if (!token) {
        console.log("No token found.");
        Alert.alert("Error", "Authentication token not found");
        return null;
      }

      setLoading(true);
      console.log("Making API call to GetInventory with params:", params);
      const response = await fetchDataGetApi(API.GetInventory, params, token);
      //  console.log("GetInventory API response:", response);

      if (response?.status === 200 && response?.data?.data) {
        console.log("Successfully retrieved inventory data");
        setResponseData(response.data.data);
      } else {
        const errorMessage =
          response?.data?.message || "Failed to fetch inventory details";
        console.log("API Error:", errorMessage, "Full response:", response);
        Alert.alert("Error", errorMessage);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      console.log("Error details:", error.message);
      console.log("Error stack:", error.stack);
      Alert.alert("Error", "Failed to fetch inventory details");
    } finally {
      setLoading(false);
    }
  };

  const getMultipleInventory = async () => {
    try {
      const id = route.params?.id;
      console.log("Fetching multiple inventory for ID:", id);

      if (!id || id === "") {
        console.log("Invalid inventory ID:", id);
        Alert.alert("Error", "Invalid inventory ID");
        return null;
      }

      const token = await AppUtils.get(Constants.token);
      console.log("Token retrieved:", token ? "Yes" : "No");

      if (!token) {
        console.log("No token found");
        Alert.alert("Error", "Authentication token not found");
        return null;
      }

      setLoading(true);
      const requestBody = [id];
      console.log(
        "Making API call to GetMultipleInventories with body:",
        requestBody
      );

      const response = await fetchDataWithHeader(
        API.GetMultipleInventories,
        requestBody,
        token
      );
      console.log("GetMultipleInventories API response:", response);

      if (response?.success && response?.status === 200 && response?.data) {
        console.log("Successfully retrieved multiple inventory data");
        setStickerData(response.data);
        return response.data;
      } else {
        const errorMessage =
          response?.error || "Failed to fetch inventory data";
        console.log("API Error:", errorMessage, "Full response:", response);
        Alert.alert("Error", errorMessage);
        return null;
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      console.log("Error details:", error.message);
      console.log("Error stack:", error.stack);
      Alert.alert("Error", "Failed to fetch inventory data");
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = async (option) => {
    try {
      setShowPrintOptions(false);

      // For BG AS-IS, show the form first
      if (option === "BG AS-IS") {
        setShowWarrantyForm(true);
        return; // Exit here, the form submission will handle PDF generation
      }

      const response = await getMultipleInventory();
      if (!response || !response.data || !response.data[0]) {
        throw new Error("Failed to fetch vehicle data.");
      }
      const vehicleData = response.data[0];

      let htmlContent;
      if (option === "Window Sticker") {
        htmlContent = WindowSticker(vehicleData);
      } else if (option === "Inventory Sticker") {
        htmlContent = InventorySticker(vehicleData);
      } else if (option === "Key Sticker") {
        htmlContent = KeySticker(vehicleData);
      }

      if (!htmlContent) {
        throw new Error("Failed to generate document content.");
      }

      // Navigate to PDFViewer with HTML content
      navigation.navigate("PDFViewer", {
        htmlContent: htmlContent,
        title: option,
      });
    } catch (error) {
      console.error("Error generating document content:", error);
      Alert.alert("Error", `Failed to generate ${option}. Please try again.`, [
        { text: "OK" },
      ]);
    }
  };

  /* const handleWarrantySaveOld = async (newWarranty) => {
    console.log("New warranty data received:", newWarranty);

    try {
      // Get token first
      const token = await AppUtils.get(Constants.token);
      if (!token) {
        throw new Error("No authentication token found");
      }

      // Format the questions based on the warranty type
      let saleReportQuestions = [];

      // If it's a limited warranty (warrantyType === 2), include all details
      if (
        Number(newWarranty.warranty) === 2 &&
        Number(newWarranty.warrantyType) === 2
      ) {
        saleReportQuestions = [
          {
            questionId: 1,
            templateId: 1,
            question: "Systems Covered",
            answer: newWarranty.systemsCovered || "",
          },
          {
            questionId: 2,
            templateId: 1,
            question: "Duration",
            answer: newWarranty.duration || "",
          },
          {
            questionId: 3,
            templateId: 1,
            question: "Labor Coverage",
            answer: newWarranty.laborCoverage || "",
          },
          {
            questionId: 4,
            templateId: 1,
            question: "Parts Coverage",
            answer: newWarranty.partsCoverage || "",
          },
        ];
      }

      // Create the sale report data
      const saleReportData = {
        warranty: Number(newWarranty.warranty),
        warrantyType: Number(newWarranty.warrantyType),
        saleReportQuestions: saleReportQuestions,
        nonDealerWarranty: Number(newWarranty.nonDealerWarranty),
        contract: Number(newWarranty.contract),
        invIds: [route.params?.id],
      };

      // Call addSaleReport API
      console.log("saleReportData", saleReportData);

      const response = await fetchDataWithHeader(
        API.AddSaleReportQuestion,
        saleReportData,
        token
      );

      if (!response?.success) {
        throw new Error(response?.error || "Failed to save sale report");
      }

      // Update local warranty state
      setWarranty(newWarranty);

      // Close the form
      setShowWarrantyForm(false);

      // Generate and show the Buyer's Guide PDF
      const data = await getMultipleInventory();
      if (data?.data?.[0]) {
        const htmlContent = BuyerGuideSticker(data.data[0], newWarranty);
        if (htmlContent) {
          navigation.navigate("PDFViewer", {
            htmlContent: htmlContent,
            title: "BG AS-IS",
          });
        }
      }
    } catch (error) {
      console.error("Error in handleWarrantySave:", error);
      Alert.alert(
        "Error",
        "Failed to save warranty information: " +
          (error.message || "Unknown error")
      );
    }
  };*/

  const handleWarrantySave = async (newWarranty) => {
    try {
      const token = await AppUtils.get(Constants.token);
      if (!token) throw new Error("No authentication token found");

      // Format questions
      let saleReportQuestions = [];
      if (
        Number(newWarranty.warranty) === 2 &&
        Number(newWarranty.warrantyType) === 2
      ) {
        saleReportQuestions = [
          {
            questionId: 1,
            templateId: 1,
            question: "Systems Covered",
            answer: newWarranty.systemsCovered || "",
          },
          {
            questionId: 2,
            templateId: 1,
            question: "Duration",
            answer: newWarranty.duration || "",
          },
          {
            questionId: 3,
            templateId: 1,
            question: "Labor Coverage",
            answer: newWarranty.laborCoverage || "",
          },
          {
            questionId: 4,
            templateId: 1,
            question: "Parts Coverage",
            answer: newWarranty.partsCoverage || "",
          },
        ];
      }

      // Web-style payload
      const saleReportData = {
        saleReports: [
          {
            warranty: Number(newWarranty.warranty),
            warrantyType: Number(newWarranty.warrantyType),
            make: responseData.make || "", // <-- add from vehicle data
            model: responseData.model || "",
            year: responseData.year || "",
            vin: responseData.vin || "",
            saleReportQuestions,
            nonDealerWarranty: Number(newWarranty.nonDealerWarranty),
            inventoryId: String(route.params?.id),
            contract: Number(newWarranty.contract),
          },
        ],
      };
      console.log("warrenty params", saleReportData);

      const response = await fetchDataWithHeader(
        API.AddSaleReportQuestionItem,
        saleReportData,
        token
      );

      if (!response?.success) {
        throw new Error(response?.error || "Failed to save sale report");
      }
      console.log("warrenty response", response?.data);
      setWarranty(newWarranty);
      setShowWarrantyForm(false);

      const data = await getMultipleInventory();
      if (data?.data?.[0]) {
        const htmlContent = BuyerGuideSticker(data.data[0], newWarranty);
        if (htmlContent) {
          navigation.navigate("PDFViewer", {
            htmlContent,
            title: "BG AS-IS",
          });
        }
      }
    } catch (error) {
      console.error("Error in handleWarrantySave:", error);
      Alert.alert(
        "Error",
        "Failed to save warranty information: " +
          (error.message || "Unknown error")
      );
    }
  };

  const handlePrintOption = (option) => {
    if (option === "BG AS-IS") {
      setShowPrintOptions(false);
      setShowWarrantyForm(true);
    } else {
      handlePrint(option);
    }
  };

  const PrintOptionsSheet = () => {
    return (
      <Modal
        animationType="slide"
        transparent={true}
        visible={showPrintOptions}
        onRequestClose={() => setShowPrintOptions(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowPrintOptions(false)}
        >
          <View style={styles.bottomSheet}>
            <View style={styles.bottomSheetContent}>
              <TouchableOpacity
                style={styles.printOption}
                onPress={() => handlePrintOption("Key Sticker")}
                activeOpacity={0.7}
              >
                <Text style={styles.printOptionText}>Key Sticker</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.printOption}
                onPress={() => handlePrintOption("Window Sticker")}
                activeOpacity={0.7}
              >
                <Text style={styles.printOptionText}>Window Sticker</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.printOption}
                onPress={() => handlePrintOption("Inventory Sticker")}
                activeOpacity={0.7}
              >
                <Text style={styles.printOptionText}>Inventory Sticker</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.printOption}
                onPress={() => handlePrintOption("BG AS-IS")}
                activeOpacity={0.7}
              >
                <Text style={styles.printOptionText}>
                  BG AS-IS - PrePrinted Back
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.printOption, styles.closeButton]}
                onPress={() => setShowPrintOptions(false)}
                activeOpacity={0.7}
              >
                <Text style={[styles.printOptionText, styles.closeButtonText]}>
                  Close
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    );
  };

  const handleImagePress = () => {
    setShowCameraModal(true);
  };

  const handleImageSelected = async (imageUri) => {
    if (imageUri) {
      await uploadImage(imageUri);
    }
    setShowCameraModal(false);
  };

  const uploadImage = async (uri) => {
    try {
      setUploading(true);
      const token = await AppUtils.get(Constants.token);
      if (!token) {
        throw new Error("No authentication token found");
      }

      const formData = new FormData();
      formData.append("inventoryId", route.params?.id);

      // Add the new image with sequence 0
      const filename = uri.split("/").pop();
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : "image/jpeg";

      // Add new image at sequence 0
      formData.append("images[0].document", {
        uri: uri,
        name: filename,
        type: type,
      });
      formData.append("images[0].sequence", "0");
      formData.append("images[0].isPublic", "true");

      // Get existing images to update their sequences
      const response = await fetchDataGetApi(
        API.GetInventoryImagesByInventoryId,
        { inventoryId: route.params?.id },
        token
      );

      if (response?.success && response.status === 200) {
        const existingImages = response.data.data || [];

        // Update sequences of existing images
        existingImages.forEach((image, index) => {
          formData.append(`listImages[${index}].id`, image.Id);
          formData.append(
            `listImages[${index}].sequence`,
            (index + 1).toString()
          );
          formData.append(
            `listImages[${index}].isPublic`,
            image.IsPublic.toString()
          );
        });
      }

      console.log("formData ---------", formData);
      const uploadResponse = await fetchDataPostApi(
        API.AddInventoryImages,
        formData,
        token
      );

      if (uploadResponse?.success) {
        console.log("response ---------", uploadResponse);
        // Refresh inventory data to show new image
        await getInventoryDetail();
      } else {
        throw new Error(uploadResponse?.error || "Failed to upload image");
      }
    } catch (error) {
      console.error("Error uploading image:", error);
      Alert.alert("Error", "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const VehicleInfoSection = () => {
    if (!responseData) return null;

    const formatDate = (dateString) => {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
      });
    };
    const copyToBoard = () => {
      Clipboard.setStringAsync(responseData.vin);
      Alert.alert(
        "Copied to Clipboard",
        `VIN: ${responseData.vin} has been copied to clipboard.`
      );
    };
    return (
      <View style={styles.vehicleInfoContainer}>
        <TouchableOpacity
          style={styles.printButton}
          onPress={() => setShowPrintOptions(true)}
        >
          <AntDesign name="printer" size={20} color="#4285F4" />
        </TouchableOpacity>
        <View style={styles.imageContainer}>
          <TouchableOpacity
            onPress={handleImagePress}
            disabled={uploading}
            style={styles.imageContainer}
          >
            <Image
              source={
                responseData.inventoryImage?.trim()
                  ? { uri: responseData.inventoryImage }
                  : require("../../assets/bg.png")
              }
              style={styles.vehicleImage}
              resizeMode="cover"
            />
            {uploading && (
              <View style={styles.uploadingOverlay}>
                <ActivityIndicator size="large" color="#4285F4" />
              </View>
            )}
          </TouchableOpacity>
        </View>
        <View style={styles.vehicleDetails}>
          <TouchableOpacity
            onPress={() => {
              if (responseData?.vehicleLink) {
                Linking.openURL(responseData.vehicleLink);
              }
            }}
          >
            <Text style={styles.vehicleTitle}>
              {`${responseData.year} ${responseData.make} ${responseData.model}`}
            </Text>
          </TouchableOpacity>
          <View style={styles.vinContainer}>
            <Text style={styles.vinText}>VIN: {responseData.vin}</Text>
            <TouchableOpacity onPress={copyToBoard}>
              <Image
                source={require("../../assets/document.png")}
                style={{ width: 15, height: 15, marginLeft: 8 }}
              />
            </TouchableOpacity>
          </View>
          <Text style={styles.dateText}>
            Added On: {formatDate(responseData.purchaseDate)}
          </Text>
        </View>
        <PrintOptionsSheet />
        <CustomImageEditor
          visible={showCameraModal}
          onClose={() => setShowCameraModal(false)}
          onPickImage={handleImageSelected}
        />
      </View>
    );
  };

  const stepComponents = [
    VehicleOption,
    CostScreen,
    OptionScreen,
    ValutionScreen,
    ConditionReport,
    Titles,
    Files,
    Photo,
  ];

  const renderStepContent = () => {
    const StepComponent = stepComponents[currentStep];
    if (!StepComponent) return null;

    return (
      <StepComponent
        navigation={navigation}
        route={route}
        handleNextStep={handleNextStep}
      />
    );
  };

  const handleNextStep = () => {
    if (currentStep < labels.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };
  const totalLabelWidth = labels.length * 80;
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={styles.headerContainer}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image
            source={require("../../assets/VectorBack.png")}
            style={{ width: 23, height: 17, marginLeft: 0 }}
          />
        </TouchableOpacity>
        <Text style={appStyles.headingtext}>Inventory Details</Text>
      </View>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          // contentContainerStyle={{ width: totalLabelWidth }}
        >
          <View style={{ width: totalLabelWidth }}>
            <StepIndicator
              labels={labels}
              currentPosition={currentStep}
              stepCount={labels.length}
              customStyles={customStyles}
              onPress={setCurrentStep}
            />
          </View>
        </ScrollView>
      </View>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        onPress={() => Keyboard.dismiss()}
      >
        {VehicleInfoSection()}
        {renderStepContent()}
      </KeyboardAwareScrollView>
      <BuyerGuideForm
        visible={showWarrantyForm}
        onClose={() => setShowWarrantyForm(false)}
        onSave={handleWarrantySave}
        initialWarranty={warranty}
        invId={route.params?.id}
      />
    </SafeAreaView>
  );
};

const customStyles = {
  stepIndicatorSize: 25,
  currentStepIndicatorSize: 25,
  separatorStrokeWidth: 2,
  currentStepStrokeWidth: 2,
  stepStrokeCurrentColor: "#4285F4",
  stepStrokeWidth: 4,
  stepStrokeFinishedColor: "#75DB1B",
  stepStrokeUnFinishedColor: "#B3B3B3",
  separatorFinishedColor: "#75DB1B",
  separatorUnFinishedColor: "#B3B3B3",
  stepIndicatorFinishedColor: "#75DB1B",
  stepIndicatorUnFinishedColor: "#B3B3B3",
  stepIndicatorCurrentColor: "white",
  stepIndicatorLabelFontSize: 12,
  currentStepIndicatorLabelFontSize: 12,
  stepIndicatorLabelCurrentColor: "white",
  stepIndicatorLabelFinishedColor: "#75DB1B",
  stepIndicatorLabelUnFinishedColor: "#B3B3B3",
  labelColor: "#B3B3B3",
  labelSize: 13,
  currentStepLabelColor: "#4285F4",
  labelWidth: 90,
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 10,
    paddingVertical: 10,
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
  vehicleInfoContainer: {
    backgroundColor: "#F5F5F5",
    padding: 15,
    marginHorizontal: 10,
    marginVertical: 10,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    position: "relative",
  },
  printButton: {
    position: "absolute",
    bottom: 10,
    right: 10,
    backgroundColor: "#fff",
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
    zIndex: 1,
  },
  imageContainer: {
    width: 100,
    height: 80,
    marginRight: 15,
    borderRadius: 6,
    overflow: "hidden",
  },
  vehicleImage: {
    width: "100%",
    height: "100%",
  },
  vehicleDetails: {
    flex: 1,
    justifyContent: "center",
  },
  vehicleTitle: {
    color: "#4285F4",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  vinText: {
    color: "#333",
    fontSize: 14,
    // marginBottom: 4,
  },
  dateText: {
    color: "#666",
    fontSize: 14,
    marginBottom: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  bottomSheet: {
    backgroundColor: "white",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    minHeight: 300,
  },
  bottomSheetContent: {
    gap: 10,
  },
  printOption: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: "#F5F5F5",
  },
  printOptionText: {
    fontSize: 16,
    color: "#333",
    textAlign: "center",
  },
  closeButton: {
    marginTop: 10,
    backgroundColor: "#4285F4",
  },
  closeButtonText: {
    color: "white",
    fontWeight: "600",
  },
  backButton: {
    padding: 10,
  },
  warrantyFormContainer: {
    flexGrow: 1,
    padding: 20,
  },
  warrantyFormContent: {
    backgroundColor: "white",
    borderRadius: 8,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  warrantySection: {
    marginBottom: 20,
    backgroundColor: "#F5F5F5",
    padding: 15,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 15,
  },
  radioRow: {
    backgroundColor: "white",
    borderRadius: 8,
  },
  inputSection: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    color: "#333",
    marginBottom: 8,
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: "white",
  },
  generateButton: {
    backgroundColor: "#4285F4",
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
  },
  generateButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
  },
  uploadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255, 255, 255, 0.7)",
    justifyContent: "center",
    alignItems: "center",
  },
  vinContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
});

export default UpdateVehicleMain;
