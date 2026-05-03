import React, { useEffect, useState } from "react";
import { Image, Text, View, TextInput, TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import appStyles from "../Styles/appStyles";
import { API, Constants, baseUrl } from "./Constant";
import TextInputWithIcon from "../Designables/TextInputWithIcon";
import { fetchData, fetchDataWithHeader } from "./Api";
import Loader from "../Components/Loader";
import AppUtils from "../Helpers/AppUtils";
import StoresFetch from "../Helpers/StoresFetch";
import Octicons from "@expo/vector-icons/Octicons";
import Checkbox from "expo-checkbox";
import { jwtDecode } from "jwt-decode";

const Login = ({ navigation }) => {
  const [responseData, setResponseData] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [password, setPassword] = useState("i8*detla101&%3m#");
  const [showPassword, setShowPassword] = useState(false);
  const [check, setCheck] = useState(false);
  const [email, setEmail] = useState("j.malik2694");
  const [loading, setLoading] = useState(false);

  const textfieldCreate = (name) => {
    return (
      <Text style={[appStyles.textfieldTop, { marginTop: 50 }]}>{name}</Text>
      // Add your logic or actions here based on the message
    );
  };

  const fetchDataFromApi = async () => {
    try {
      const requestBody = {
        userName: email,
        password: password,
      };

      setLoading(true);

      const response = await fetchData(API.login, requestBody);

      if (response.success) {
        if (response.data?.data) {
          setResponseData(response);
          console.log("The api response code value", response.data.code);

          const token = response.data.data;

          AppUtils.set(Constants.token, token);
          await AsyncStorage.setItem("token", token);

          const decodedToken = jwtDecode(token);
          AppUtils.set(Constants.currentUser, decodedToken);

          fetchPermissions();
          const currentUser = await AppUtils.get(Constants.currentUser);

          const EmployeeVendorId = currentUser.EmployeeVendorId;
          // console.log("currentUservvvvv", currentUser);
          const storePermission = currentUser.StorePermissions ?? [];

          if (
            Array.isArray(storePermission) &&
            storePermission.includes("Inventory")
          ) {
            AppUtils.set(Constants.EmployeeVendorId, EmployeeVendorId);

            await AsyncStorage.setItem(
              Constants.EmployeeVendorId,
              EmployeeVendorId
            );

            await StoresFetch();
            navigation.replace("Routes");
          } else {
            alert("You are not authorized to use this app.");
          }
        } else {
          alert(response.data.message);
        }
      } else {
        console.log("Response error:", response.error);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  const fetchPermissions = async () => {
    const token = AppUtils.get(Constants.token);
    setLoading(true);

    try {
      const response = await fetchDataWithHeader(
        API.GetUserPermissionByUserID,
        {},
        token
      );

      if (response?.success && response.status === 200) {
        const responseDataVal = response.data.data;
        setPermissions(responseDataVal);
        AppUtils.set(Constants.Permissions, responseDataVal);
        await AsyncStorage.setItem(
          Constants.Permissions,
          JSON.stringify(responseDataVal) // 👈 MUST stringify
        );

        // await AsyncStorage.setItem(Constants.Permissions, responseDataVal);
      } else {
        console.log(response?.data?.message || "Failed to fetch permissions");
      }
    } catch (error) {
      console.log("Error fetching permissions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleButtonPress = async () => {
    if (!email || !password) {
      alert("Required all fields");
      return false;
    }
    fetchDataFromApi();
  };
  return (
    <View style={appStyles.whiteBG}>
      <Image source={require("../assets/bg.png")} style={appStyles.bgImage} />
      <View style={appStyles.overlay} />
      <View testID="main" style={[appStyles.mainContainer]}>
        <Text style={appStyles.headingTextBlack}>Sign in to Dealer360</Text>
        <Text style={appStyles.normalText}>
          Please enter your details to sign in
        </Text>

        <TextInputWithIcon
          iconSource={require("../assets/email.png")}
          placeholder="Email address/Phone no"
          value={email}
          onChangeText={setEmail}
        />
        <TextInputWithIcon
          iconSource={require("../assets/lock.png")}
          placeholder="Password"
          value={password}
          secureTextEntry={!check}
          onChangeText={setPassword}
        />
        <View
          style={{
            flexDirection: "row",
            marginVertical: 10,
            alignSelf: "flex-start",
          }}
        >
          <Checkbox
            value={check}
            onValueChange={(value) => setCheck(value)}
            style={{ borderRadius: 5, height: 18, width: 18 }}
          />
          <Text style={{ marginLeft: 5 }}>
            {check ? "Hide Password" : "Show Password"}
          </Text>
        </View>
        <TouchableOpacity
          style={appStyles.blueButton}
          onPress={handleButtonPress}
        >
          <Text style={appStyles.buttonText}>CONTINUE</Text>
          <Loader loading={loading} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Login;

export function objectToFormData(obj) {
  const formData = new FormData();
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      formData.append(key, obj[key]);
    }
  }
  return formData;
}
