import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  FlatList,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../../../Styles/appStyles";
import BackArrow from "../../../Helpers/BackArrow";
import AppColors from "../../../Designables/AppColors";
import AppUtils from "../../../Helpers/AppUtils";
import { Constants, API } from "../../Constant";
import {
  fetchDataGetApi,
  fetchDataPostApi,
  fetchDataWithHeader,
} from "../../Api";
import CustomSegmentedControl from "../../../Designables/CustomSegmentedControl";
import CustomTextArea from "../../../Designables/CustomTextArea";

const TitleDelete = ({ route, navigation }) => {
  const token = AppUtils.get(Constants.token);
  const invId = route.params?.invId || 0;
  const titleId = route.params?.titleId || "";
  const status = route.params?.status || "";
  const [responseData, setResponseData] = useState();
  const [dataVal, setDataVal] = useState();
  const [loading, setLoading] = useState();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [textField, setTextField] = useState({
    description: "",
  });
  const segmentValues = ["Missing", "Damage", "Other"];
  const handleSelect = (index) => {
    console.log(index);
    setSelectedIndex(index);
  };
  const handleNavigation = () => {
    navigation.goBack();
  };
  const saveCancel = async (isCancel = false) => {
    let isMissing = false;
    let isDamaged = false;
    let description = textField.description;

    // Update the flags based on the selected segment
    if (segmentValues[selectedIndex] === "Missing") {
      isMissing = true;
      description = "Title is Missing";
    } else if (segmentValues[selectedIndex] === "Damage") {
      isDamaged = true;
      description = "Title is Damage";
    }
    if (isCancel !== true && isCancel !== false) {
      isCancel = false; // Ensure isCancel is a boolean
    }
    // Update the textField with the selected description
    setTextField((prev) => ({ ...prev, description }));

    // Call the fetchDataCancel with updated flags
    await fetchDataCancel(token, { isMissing, isDamaged, isCancel });
  };

  const fetchDataCancel = async (token, { isMissing, isDamaged, isCancel }) => {
    try {
      const requestBody = {
        description: textField.description,
        invId: invId,
        isCancel: isCancel,
        isDamaged: isDamaged,
        isMissing: isMissing,
        status: status,
        titleId: titleId,
      };

      setLoading(true);
      console.log("Request Body:", requestBody);
      // return;
      const response = await fetchDataWithHeader(
        API.UpdatePreSaleTitleStatus,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          Alert.alert("Success", responseDataVal.message, [
            {
              text: "OK",
              onPress: handleNavigation,
            },
          ]);
        } else {
          console.error("Response data is invalid.");
          alert(response?.data?.message || "Unknown error occurred");
        }
      } else {
        console.error("API response error:", response?.error);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeText = (field, value) => {
    setTextField({ ...textField, [field]: value });
  };
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Reason</Text>
      </View>
      <View>
        <View style={styles.segmentedControlContainer}>
          <CustomSegmentedControl
            values={segmentValues}
            onSelect={handleSelect}
            selectedIndex={selectedIndex}
          />
        </View>
        {segmentValues[selectedIndex] === "Missing" && (
          <View style={[appStyles.fieldBox, { height: 150 }]}>
            <CustomTextArea
              label="Description"
              value={"Title is Missing"}
              onChangeText={(value) => handleChangeText("description", value)}
            />
          </View>
        )}
        {segmentValues[selectedIndex] === "Damage" && (
          <View style={[appStyles.fieldBox, { height: 150 }]}>
            <CustomTextArea
              label="Description"
              value={"Title is Damage"}
              onChangeText={(value) => handleChangeText("description", value)}
            />
          </View>
        )}
        {segmentValues[selectedIndex] === "Other" && (
          <View style={[appStyles.fieldBox, { height: 150 }]}>
            <CustomTextArea
              label="Description"
              // value={}
              onChangeText={(value) => handleChangeText("description", value)}
            />
          </View>
        )}
        <View style={{ justifyContent: "center", alignItems: "center" }}>
          {segmentValues[selectedIndex] === "Missing" && (
            <View style={{ flexDirection: "row" }}>
              <TouchableOpacity onPress={saveCancel}>
                <Text style={styles.btns}>Save as Missing</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => saveCancel(true)}>
                <Text style={[styles.btns, { backgroundColor: "red" }]}>
                  Finalize Cancel
                </Text>
              </TouchableOpacity>
            </View>
          )}
          {segmentValues[selectedIndex] === "Damage" && (
            <View style={{ flexDirection: "row" }}>
              <TouchableOpacity onPress={saveCancel}>
                <Text style={styles.btns}>Save as Damage</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => saveCancel(true)}>
                <Text style={[styles.btns, { backgroundColor: "red" }]}>
                  Finalize Cancel
                </Text>
              </TouchableOpacity>
            </View>
          )}
          {segmentValues[selectedIndex] === "Other" && (
            <TouchableOpacity onPress={() => saveCancel(true)}>
              <Text style={styles.btns}>Save as Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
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
  btns: {
    backgroundColor: AppColors.blue,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginVertical: 10,
    color: "white",
    borderRadius: 10,
    marginHorizontal: 5,
    fontFamily: "LatoBold",
  },
});
export default TitleDelete;
