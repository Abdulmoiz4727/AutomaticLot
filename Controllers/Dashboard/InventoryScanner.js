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
import AppColors from "../../Designables/AppColors";
import { SafeAreaView } from "react-native-safe-area-context";
import { fetchDataGetApi, fetchDataPostApi } from "../Api";
import { API } from "../Constant";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import { useIsFocused } from "@react-navigation/native";
const InventoryScanner = ({ route, navigation }) => {
  const { onScan } = route.params || {};
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [scanning, setScanning] = useState(true);
  const [loading, setLoading] = useState(false);
  const isFocused = useIsFocused();

  useEffect(() => {
    if (permission === null) {
      return;
    }
    if (!permission.granted) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  useEffect(() => {
    if (isFocused) {
      setScanned(false);
      setScanning(true);
    }
  }, [isFocused]);
  const handleBarCodeScanned = ({ data }) => {
    console.log("data", data);
    if (!scanned) {
      setScanned(true);
      setScanning(false);

      const vinNumber = data.split("||").pop(); // Extract VIN from scanned data
      scanAuditApi(data);
      if (route?.params?.onScan) {
        route.params.onScan(vinNumber);

        if (route.params.sourceScreen === "KeyAudit") {
          navigation.navigate("KeyAudit");
        } else {
          navigation.navigate("InventoryAudit");
        }

        return;
      }

      // Alert.alert("Scanner", vinNumber, [
      //   {
      //     text: "Add Inventory",
      //     onPress: () => {
      //       setScanning(true);
      //       navigation.navigate("AddInventory", { scannedData: vinNumber }); // Send only VIN
      //       console.log("Scanned VIN:", vinNumber);
      //     },
      //   },
      //   { text: "Cancel", style: "cancel", onPress: () => setScanning(true) },
      // ]);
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
            navigation.navigate("AddInventory");
          } else {
            Alert.alert(
              "Success",
              "This VIN already exists in the Available inventory",
              [
                {
                  text: "OK",
                  onPress: () => {
                    navigation.navigate("UpdateVehicleMain", {
                      id: inventoryId,
                    });
                  },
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

  return (
    <SafeAreaView style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={scanning ? handleBarCodeScanned : undefined}
      />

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

export default InventoryScanner;
