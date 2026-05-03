import React, { useState, useEffect } from "react";
import {
  ActivityIndicator,
  View,
  StyleSheet,
  ImageBackground,
  Text,
  Image,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFonts } from "../useFonts";
import AppUtils from "../Helpers/AppUtils";
import { fetchDataGetApi } from "./Api";
import { API, Constants } from "./Constant";
import StoresFetch from "../Helpers/StoresFetch";
import { SafeAreaView } from "react-native-safe-area-context";

const loadFonts = async () => {
  try {
    await useFonts();
    return Promise.resolve();
  } catch (error) {
    console.log("Error loading fonts:", error);
    return Promise.reject(error);
  }
};

const SplashScreen = ({ navigation }) => {
  const [animating, setAnimating] = useState(true);

  useEffect(() => {
    const timer = setTimeout(async () => {
      setAnimating(false);
      try {
        await loadFonts();
        const token = await AsyncStorage.getItem("token");
        const permissions = await AsyncStorage.getItem(Constants.Permissions);
        if (permissions !== null) {
          const parsedData = JSON.parse(permissions); // 👈 convert back
          AppUtils.set(Constants.Permissions, parsedData);
        }
        // const permissions = await AsyncStorage.getItem(Constants.Permissions);
        AppUtils.set("token", token);

        if (token !== null) {
          await StoresFetch();
          navigation.replace("Routes");
        } else {
          navigation.replace("Auth");
        }
      } catch (error) {
        console.log("Error:", error);
        // Handle font loading error or AsyncStorage error
      }
    }, 5000);

    return () => clearTimeout(timer); // Cleanup the timer on component unmount
  }, []);
  return (
    <View>
      <ImageBackground
        source={require("../assets/background.png")}
        style={styles.background}
        resizeMode="cover"
      >
        <View>
          <Image
            source={require("../assets/header.png")}
            style={{
              width: "45%",
              height: 41,
              marginHorizontal: 20,
              marginBottom: 10,
            }}
          />
          <Text
            style={{
              marginHorizontal: 20,
              fontSize: 50,
              fontWeight: "200",
            }}
          >
            Dealer Ecosystem
          </Text>
          <Text
            style={{
              marginHorizontal: 20,
              marginBottom: 100,
              marginVertical: 10,
              opacity: 0.5,
              fontSize: 14,
            }}
          >
            A comprehensive Eco system of Apps for dealers.
          </Text>
        </View>
      </ImageBackground>
    </View>
  );
};

const fetchDataFromApi = async ({ navigation, value }) => {
  try {
    const params = {
      pageNumber: 1,
      pageSize: 20,
      groupid: 1,
      search: "",
    };

    // setLoading(true);

    const token = AppUtils.get(Constants.token);
    const response = await fetchDataGetApi(API.GetStoreList, params, token);
    if (response.status === 200) {
      const responseDataVal = response.data;
      console.log("Store value from api", response.status);
      AppUtils.set(Constants.getStores);
      navigation.replace(value === null ? "Auth" : "Routes");
    } else {
      console.log(response.data.message);
      setLoading(false);
    }
  } catch (error) {
    console.log("Error fetching data:", error);
  }
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  background: {
    justifyContent: "flex-end",
    width: "100%",
    height: "100%",
  },
  activityIndicator: {
    alignItems: "center",
    height: 80,
  },
});
