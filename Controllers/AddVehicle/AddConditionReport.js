import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import BackArrow from "../../Helpers/BackArrow";
import appStyles from "../../Styles/appStyles";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import DropDownNew from "../../Helpers/DropDownNew";
import AppColors from "../../Designables/AppColors";
import AppUtils from "../../Helpers/AppUtils";
import { Constants, API } from "../Constant";
import { fetchDataWithHeader } from "../Api";
import GetCommonApi from "../../Helpers/GetCommonApi";

const AddConditionReport = ({ navigation, route }) => {
  const [loading, setLoading] = useState(false);
  const [templateData, setTemplateData] = useState([]);
  const id = route.params?.id || "";
  const crCoreId = route.params?.crCoreId || "";

  const [dropDown, setDropDown] = useState({
    Template: "",
  });

  const [textField, setTextField] = useState({
    reporttitle: "",
  });

  useEffect(() => {
    getCRTemplateData();
  }, []);

  const getCRTemplateData = async () => {
    try {
      setLoading(true);
      const requestBody = {
        storeId: AppUtils.get(Constants.defualtStore),
        groupId: AppUtils.get(Constants.defualtGroupId),
        bodyTypeId: AppUtils.bodyTypeId,
      };

      const data = await GetCommonApi(
        API.GetAllCRTemplateDropDown,
        requestBody,
        Constants.Template
      );

      if (data) {
        const response = data.data;
        const transformedModuleData =
          response.map((item) => ({
            key: item.id,
            value: item.name,
          })) || [];

        setTemplateData(transformedModuleData);
        AppUtils.set(Constants.Template, transformedModuleData);
      }
    } catch (error) {
      console.error("Error fetching template data:", error);
      Alert.alert("Error", "Failed to load templates");
    } finally {
      setLoading(false);
    }
  };

  const handleDropDownChange = (value, type) => {
    if (type === "Template") {
      handleChangeText("reporttitle", value?.value || "");
    }
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
    AppUtils[type] = value.key;
  };

  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };

  const saveConditionReport = async () => {
    if (!dropDown.Template) {
      Alert.alert("Error", "Please select a template");
      return;
    }
    if (!textField.reporttitle) {
      Alert.alert("Error", "Please enter a report title");
      return;
    }
    saveDataFromApi();
  };

  const saveDataFromApi = async () => {
    const token = AppUtils.get(Constants.token);
    try {
      const requestBody = {
        crtypeId: 1,
        inventoryId: id,
        name: textField.reporttitle,
        templateId: dropDown.Template,
      };
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.AddConditionReportCore,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const result = response.data;
          Alert.alert("Success", result.message, [
            {
              text: "OK",
              onPress: () => {
                navigation.navigate("UpdateConditionReports", {
                  id: id,
                  crCoreId: result.data,
                });
              },
            },
          ]);
        } else {
          Alert.alert("Error", response.data.message);
        }
      } else {
        Alert.alert("Error", response?.error || "Something went wrong");
      }
    } catch (error) {
      console.log("Error saving data:", error);
      Alert.alert("Error", "Failed to save condition report");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>New Condition Report</Text>
      </View>

      <View style={{ marginVertical: 20, flex: 1 }}>
        <Text style={styles.heading}>Template</Text>
        <DropDownNew
          label="Template"
          type={"Template"}
          onSelectionChange={(value) => handleDropDownChange(value, "Template")}
          data={templateData}
          noDataText={
            templateData.length === 0
              ? "No templates available"
              : "No data found"
          }
        />
        <Text style={styles.heading}>Report Title</Text>
        <View style={[appStyles.fieldBox, { height: 58 }]}>
          <CustomOutlinedTextField
            label="Report Title"
            value={textField.reporttitle}
            onChangeText={(value) => handleChangeText("reporttitle", value)}
          />
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.submitButton}
          onPress={saveConditionReport}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.submitButtonText}>Submit</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  heading: {
    color: "#28043D",
    fontSize: 17,
    fontFamily: "LatoSemibold",
    paddingBottom: 10,
    marginHorizontal: 10,
  },

  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 10,
    paddingHorizontal: 20,
  },

  cancelButton: {
    borderWidth: 1,
    borderColor: "gray",
    borderRadius: 10,
    paddingVertical: 15,
    paddingHorizontal: 40,
    backgroundColor: "white",
  },

  cancelButtonText: {
    color: AppColors.black,
    fontSize: 16,
    fontFamily: "LatoBold",
  },

  submitButton: {
    backgroundColor: AppColors.blue,
    borderRadius: 10,
    paddingVertical: 15,
    paddingHorizontal: 40,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 120,
  },

  submitButtonText: {
    color: "white",
    fontSize: 16,
    fontFamily: "LatoBold",
  },
});

export default AddConditionReport;
