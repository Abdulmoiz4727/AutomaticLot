import React, { useState, useEffect } from "react";
import {
  Text,
  View,
  Button,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
  TextInput,
} from "react-native";
import { CameraView } from "expo-camera";
import { useCameraPermissions } from "expo-camera";
import Entypo from "@expo/vector-icons/Entypo";
import AppColors from "../../Designables/AppColors";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import AntDesign from "@expo/vector-icons/AntDesign";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import * as ImagePicker from "expo-image-picker";
import TextRecognition from "react-native-text-recognition";

const QRCodeScanner = ({ navigation, route }) => {
  const { onScan } = route.params || {};
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [scanning, setScanning] = useState(true);
  const insets = useSafeAreaInsets();
  const [showManualVinModal, setShowManualVinModal] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [manualVinText, setManualVinText] = useState("");
  const [vinField, setVinField] = useState("");
  const [ocrResult, setOcrResult] = useState("");
  const [isOcrProcessing, setIsOcrProcessing] = useState(false);
  useEffect(() => {
    if (permission === null) {
      return;
    }
    if (!permission.granted) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const handleBarCodeScanned = ({ data }) => {
    if (!scanned) {
      setScanned(true);
      setScanning(false);
      const vinNumber = data.split("||").pop(); // Extract VIN from scanned data
      if (route?.params?.onScan) {
        route.params.onScan(vinNumber);
        console.log("Route params:", {
          sourceScreen: route.params.sourceScreen,
          hasOnScan: !!route.params.onScan,
        });

        if (route.params.sourceScreen === "KeyAudit") {
          navigation.navigate("KeyAudit");
        } else if (route.params.sourceScreen === "TitleAudit") {
          navigation.navigate("TitleAudit");
        } else {
          navigation.navigate("InventoryAudit");
        }

        return;
      }

      Alert.alert("Scanner", vinNumber, [
        {
          text: "Add Inventory",
          onPress: () => {
            setScanning(true);
            navigation.navigate("AddInventory", { scannedData: vinNumber }); // Send only VIN
            console.log("Scanned VIN:", vinNumber);
          },
        },
        { text: "Cancel", style: "cancel", onPress: () => setScanning(true) },
      ]);
    }
  };

  if (permission === null) {
    return (
      <View>
        <Text>Requesting camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>
          We need your permission to show the camera
        </Text>
        <Button onPress={requestPermission} title="Grant permission" />
      </View>
    );
  }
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
        handleVinResult(vin);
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

  const handleVinResult = (vinNumber) => {
    if (route?.params?.onScan) {
      route.params.onScan(vinNumber);
      console.log("Route params:", {
        sourceScreen: route.params.sourceScreen,
        hasOnScan: !!route.params.onScan,
      });

      if (route.params.sourceScreen === "KeyAudit") {
        navigation.navigate("KeyAudit");
      } else if (route.params.sourceScreen === "TitleAudit") {
        navigation.navigate("TitleAudit");
      } else {
        navigation.navigate("InventoryAudit");
      }
      return;
    }

    Alert.alert("Scanner", vinNumber, [
      {
        text: "Add Inventory",
        onPress: () => {
          setScanning(true);
          navigation.navigate("AddInventory", { scannedData: vinNumber });
          console.log("Scanned VIN:", vinNumber);
        },
      },
      { text: "Cancel", style: "cancel", onPress: () => setScanning(true) },
    ]);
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
      setVinField(manualVinText);
      // setTextField((prev) => ({ ...prev, vinField: manualVinText }));
      //  saveDecode(manualVinText);
      handleVinResult(manualVinText);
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
            "Camera and media library permissions are required to take a photo.",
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
        return { cameraPermission, mediaPermission };
      };

      // Initial permission check
      let { cameraPermission, mediaPermission } = await requestPermissions();
      const canAskCamera = cameraPermission.canAskAgain !== false;
      const canAskMedia = mediaPermission.canAskAgain !== false;

      if (
        cameraPermission.status !== "granted" ||
        mediaPermission.status !== "granted"
      ) {
        if (!canAskCamera || !canAskMedia) {
          showPermissionAlert(true);
          return;
        }
        const retry = async () => {
          const perms = await requestPermissions();
          if (
            perms.cameraPermission.status === "granted" &&
            perms.mediaPermission.status === "granted"
          ) {
            await launchCamera();
          } else if (
            perms.cameraPermission.canAskAgain === false ||
            perms.mediaPermission.canAskAgain === false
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
  return (
    <SafeAreaView style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={scanning ? handleBarCodeScanned : undefined}
      />
      <View style={[styles.topButtonsContainer, { top: insets.top + 20 }]}>
        <TouchableOpacity style={styles.ocrButton} onPress={takePhoto}>
          <MaterialCommunityIcons name="ocr" size={24} color="black" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <MaterialCommunityIcons name="close" size={24} color="black" />
        </TouchableOpacity>
      </View>
      {scanned && (
        <Button title="Tap to Scan Again" onPress={() => setScanned(false)} />
      )}
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Image
          source={require("../../assets/scan3.png")}
          style={{
            height: 250,
            width: 250,
            tintColor: AppColors.blue,
          }}
        />
      </View>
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
                        style={[styles.modalButton, styles.cancelButtonModal]}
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
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  camera: {
    flex: 1,
  },
  buttonContainer: {
    flex: 1,
    backgroundColor: "transparent",
    flexDirection: "row",
    justifyContent: "center",
    margin: 20,
  },
  button: {
    flex: 0.1,
    alignSelf: "flex-end",
    alignItems: "center",
  },
  text: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
  topButtonsContainer: {
    position: "absolute",
    right: 20,
    flexDirection: "row",
    gap: 10,
    zIndex: 1,
  },
  ocrButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "black",
  },
  cancelButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
  },
  message: {
    textAlign: "center",
    paddingBottom: 10,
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
  cancelButtonModal: {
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
});

export default QRCodeScanner;
