import React, { useState, useEffect } from "react";
import {
  Text,
  View,
  Button,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
} from "react-native";
import { CameraView } from "expo-camera";
import { useCameraPermissions } from "expo-camera";
import Entypo from "@expo/vector-icons/Entypo";
import Ionicons from "@expo/vector-icons/Ionicons";
import AppColors from "../../Designables/AppColors";
import { SafeAreaView } from "react-native-safe-area-context";

const BarCodeScanner = ({ navigation, route }) => {
  const { previousScreen } = route.params || {};
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [scanning, setScanning] = useState(true); // New state to control scanning

  useEffect(() => {
    if (permission === null) {
      // Permissions are still loading
      return;
    }
    if (!permission.granted) {
      // Request permission if not granted
      requestPermission();
    }
  }, [permission, requestPermission]);

  const handleBarCodeScanned = ({ data }) => {
    if (!scanned) {
      // Check if a scan is already in progress
      setScanned(true);
      setScanning(false); // Stop scanning
      if (previousScreen) {
        console.log("Scanned Data vin is:", data);
        navigation.navigate(previousScreen, { scannedData: data });
        return;
      }

      Alert.alert("Scanner", data, [
        {
          text: "Add Inventory",
          onPress: () => {
            setScanning(true);
            navigation.navigate("AddInventory", { scannedData: data });
          },
        },
        { text: "Cancel", style: "cancel", onPress: () => setScanning(true) },
      ]); // Reset scanning state after user closes the alert
    }
  };

  const toggleCameraFacing = () => {
    // Handle camera facing toggling if implemented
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

  return (
    <SafeAreaView style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={scanning ? handleBarCodeScanned : undefined} // Conditional scanning
      />
      {scanned && (
        <Button title="Tap to Scan Again" onPress={() => setScanned(false)} />
      )}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={{
          alignItems: "flex-end",
          marginHorizontal: 20,
          marginVertical: 10,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: AppColors.blue,
            padding: 10,
            borderRadius: 10,
          }}
        >
          <Entypo name="cross" size={24} color="white" />
          <Text
            style={{ color: "white", fontSize: 16, fontFamily: "LatoBold" }}
          >
            Close
          </Text>
        </View>
      </TouchableOpacity>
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
        {/* <Ionicons name="scan-outline" size={350} color="white" /> */}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  message: {
    textAlign: "center",
    paddingBottom: 10,
  },
  button: {
    margin: 20,
    backgroundColor: "transparent",
  },
  text: {
    fontSize: 24,
    fontWeight: "bold",
    color: "white",
  },
});

export default BarCodeScanner;
