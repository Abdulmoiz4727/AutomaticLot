import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
} from "react-native";
import React, { useEffect, useState } from "react";
import DropDownNew from "../../../Helpers/DropDownNew";
import AppColors from "../../../Designables/AppColors";
import RadioButton from "../../../Designables/RadioButton";
import BackArrow from "../../../Helpers/BackArrow";
import CustomTextArea from "../../../Designables/CustomTextArea";
import AppUtils from "../../../Helpers/AppUtils";
import appStyles from "../../../Styles/appStyles";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { TextField } from "rn-material-ui-textfield";
import { fetchDataGetApi, postDataWithImage } from "../../Api";
import SwitchButton from "../../../Designables/SwitchButton";
import CustomOutlinedTextField from "../../../Designables/CustomOutlinedTextField";
import { Constants, API } from "../../Constant";
import * as ImagePicker from "expo-image-picker";

import Indicator from "../../../Helpers/Indicator";
const AddKey = ({ route, navigation, isFromKeyAudit: propIsFromKeyAudit }) => {
  const { isFromKeyAudit: paramIsFromKeyAudit } = route?.params || {};
  const isFromKeyAudit = propIsFromKeyAudit ?? paramIsFromKeyAudit ?? false;
  const [loading, setLoading] = useState(false);
  const id = route.params?.id || "";
  const crCoreId = route.params?.crCoreId || "";
  const token = AppUtils.get(Constants.token);
  const [image, setImage] = useState(null);
  const [responseData, setResponseData] = useState();
  const [isChange, setIsChange] = useState(false);
  const [dropDown, setDropDown] = useState({
    keyTypeId: "1",
    keyCount: "1",
    keyRing: "1",
    Machine: "",
  });
  const [textField, setTextField] = useState({
    slotField: "",
    tagField: "",
    notesField: "",
  });
  const [switchbtn, setSwitchBtn] = useState({
    isDamaged: "",
    isMissing: "",
  });
  const keyType = [
    { key: "1", value: "Combo/Smart" },
    { key: "2", value: "Infrared" },
    { key: "3", value: "Keyless Go" },
    { key: "4", value: "Master" },
    { key: "5", value: "Remote/Fob" },
    { key: "6", value: "Trunk" },
    { key: "7", value: "Valet" },
  ];
  const keyCount = [
    { key: "1", value: "1" },
    { key: "2", value: "2" },
    { key: "3", value: "3" },
    { key: "4", value: "4" },
    { key: "5", value: "5" },
  ];
  const mechineCount = [{ key: "1", value: "1" }];
  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({ ...prevState, [type]: value.key }));
  };
  useEffect(() => {
    if (isFromKeyAudit) {
      fetchDataKeyAudit(token);
    }
  }, [isFromKeyAudit, token]);
  const fetchDataKeyAudit = async (token) => {
    try {
      const requestBody = {
        inventoryId: id,
      };
      console.log("requestBody---------", requestBody);
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryKeyByInvId,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data.data;
          setResponseData(responseDataVal);
          if (responseDataVal?.Attachment) {
            setImage(responseDataVal.Attachment);
          }
          console.log("b,sfmnsb", responseDataVal);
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
    if (isChange) {
      fetchDataKeyAudit(token);
    }
    navigation.goBack();
  };
  const saveKey = async () => {
    if (!dropDown.keyCount || !dropDown.keyTypeId || !dropDown.keyRing) {
      alert("Please fill in all the required fields.");
      return;
    }

    fetchDataFromApi(token);
  };
  console.log("responseData?.Status", responseData?.Status);
  const fetchDataFromApi = async (token) => {
    try {
      const formData = new FormData();
      const safeValue = (value) =>
        value !== undefined && value !== null ? value : "";
      formData.append(
        "keyTypeId",
        dropDown.keyTypeId || responseData?.FK_KeyTypeId
      );
      formData.append("inventoryId", id);
      formData.append("keyCount", dropDown.keyCount || responseData?.KeyCount);
      formData.append("keyRing", dropDown.keyRing || responseData?.KeyRing);
      formData.append("machineId", dropDown.Machine || responseData?.Machine);
      formData.append(
        "slotId",
        safeValue(textField.slotField || responseData?.SlotId)
      );
      formData.append(
        "tagId",
        safeValue(textField.tagField || responseData?.TagId)
      );
      formData.append(
        "notes",
        safeValue(textField.notesField || responseData?.Notes)
      );
      formData.append("keyMachineStock", responseData?.KeyMachineStock);
      // formData.append("statusTypeId", responseData?.Status);
      if (image) {
        const uriParts = image.split(".");
        const fileType = uriParts[uriParts.length - 1];
        if (image.startsWith("http")) {
          formData.append("document", image);
        } else {
          formData.append("document", {
            uri: image,
            name: `photo.${fileType}`,
            type: `image/${fileType}`,
          });
        }
      } else {
        formData.append("document", "");
      }
      formData.append("attachment", "");
      console.log("cvdjhc", formData);
      setLoading(true);
      // return;
      const response = await postDataWithImage(
        API.AddInventoryKeys,
        formData,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          if (route.params?.isComeFrom === "keyAudit") {
            navigation.goBack();
          } else {
            Alert.alert("Alert", responseDataVal.message, [
              {
                text: "OK",
                onPress: handleNavigation,
              },
            ]);
          }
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
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    console.log(result);

    if (!result.canceled) {
      setImage(result.assets[0].uri);
      setIsChange(true);
    }
  };
  const handleImagePress = () => {
    Alert.alert(
      "Select Option",
      "Would you like to delete the image or upload a new one?",
      [
        {
          text: "Delete",
          onPress: () => setImage(null),
          style: "destructive",
        },
        { text: "Upload New", onPress: pickImage },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Add Key</Text>
      </View>
      <ScrollView>
        <KeyboardAwareScrollView
          style={{ marginVertical: 20 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          onPress={() => Keyboard.dismiss()}
        >
          <Text style={styles.headingtext}>Add Inventory Cost</Text>
          <DropDownNew
            label="Key Type *"
            type={"keyTypeId"}
            defaultId={responseData?.FK_KeyTypeId || keyType[0]?.key || null}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "keyTypeId")
            }
            data={keyType}
          />
          <DropDownNew
            label="Key Count *"
            type={"keyCount"}
            defaultId={responseData?.KeyCount || keyCount[0]?.key || null}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "keyCount")
            }
            data={keyCount}
          />
          <DropDownNew
            label="Key Ring *"
            type={"keyRing"}
            defaultId={responseData?.KeyRing || keyCount[0]?.key || null}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "keyRing")
            }
            data={keyCount}
          />
          <DropDownNew
            label="Mechine"
            type={"Machine"}
            defaultId={responseData?.Machine || keyCount[0]?.key}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "Machine")
            }
            data={mechineCount}
          />
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Slot ID"
              value={
                responseData?.SlotId === undefined
                  ? ""
                  : responseData?.SlotId ||
                    AppUtils.getTextFieldValue(textField.slotField)
              }
              onChangeText={(value) => handleChangeText("slotField", value)}
              keyboardType="numeric"
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Tag ID"
              value={
                responseData?.TagId === undefined
                  ? ""
                  : responseData?.TagId ||
                    AppUtils.getTextFieldValue(textField.tagField)
              }
              onChangeText={(value) => handleChangeText("tagField", value)}
              keyboardType="numeric"
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Notes"
              value={
                responseData?.Notes === null
                  ? ""
                  : responseData?.Notes ||
                    AppUtils.getTextFieldValue(textField.notesField)
              }
              onChangeText={(value) => handleChangeText("notesField", value)}
            />
          </View>
          {/* <View
            style={{
              paddingVertical: 30,
              flexDirection: "row",
              justifyContent: "space-between",
              marginHorizontal: 16,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Text style={styles.text}>Key Damaged:</Text>
              <View>
                <SwitchButton
                  initialState={switchbtn.isDamaged}
                  onToggle={(isEnabled) => {
                    setSwitchBtn((prevState) => ({
                      ...prevState,
                      isDamaged: isEnabled,
                    }));
                    console.log("Switch isDamaged:", isEnabled);
                  }}
                  switchWidth={46}
                  switchHeight={25.5}
                />
              </View>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Text style={styles.text}>Key Missing:</Text>
              <View>
                <SwitchButton
                  initialState={switchbtn.isMissing}
                  onToggle={(isEnabled) => {
                    setSwitchBtn((prevState) => ({
                      ...prevState,
                      isMissing: isEnabled,
                    }));
                    console.log("Switch isMissing:", isEnabled);
                  }}
                  switchWidth={46}
                  switchHeight={25.5}
                />
              </View>
            </View>
          </View> */}
          <View>
            {image ? (
              <View style={{ marginHorizontal: 10 }}>
                <TouchableOpacity
                  onPress={handleImagePress}
                  style={styles.browser}
                >
                  <Image source={{ uri: image }} style={styles.image} />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ marginHorizontal: 10 }}>
                <TouchableOpacity onPress={pickImage} style={styles.browser}>
                  <Image
                    style={{ width: 55, height: 46.67 }}
                    source={require("../../../assets/image.png")}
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
                    UPLOAD IMAGE
                  </Text>
                  <Text
                    style={{
                      fontSize: 16,
                      fontFamily: "LatoRegular",
                      lineHeight: 19.2,
                      fontWeight: "400",
                    }}
                  >
                    Drag & drop here or just click for Browse files.
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
          {/* <View style={[appStyles.notesBox, { marginBottom: 100 }]}>
            <CustomTextArea
              label="Notes"
              value={AppUtils.getTextFieldValue(textField.notesField)}
              onChangeText={(value) => handleChangeText("notesField", value)}
            />
          </View> */}
        </KeyboardAwareScrollView>
      </ScrollView>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-around",
          marginVertical: 5,
          marginHorizontal: 10,
        }}
      >
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.btntext, { backgroundColor: "red" }]}>
            CLOSE
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={saveKey}>
          <Text style={styles.btntext}>SAVE AND CLOSE</Text>
        </TouchableOpacity>
      </View>
      {loading && <Indicator />}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  headingtext: {
    fontSize: 18,
    lineHeight: 27,
    color: AppColors.purple,
    fontWeight: "700",
    fontFamily: "LatoSemibold",
    marginHorizontal: 15,
  },
  text: {
    fontSize: 18,
    fontWeight: "400",
    color: "#28043D",
    opacity: 0.5,
    fontFamily: "LatoRegular",
    paddingRight: 28,
  },
  browser: {
    width: "100%",
    paddingVertical: 20,
    backgroundColor: "white",
    borderWidth: 1,
    borderRadius: 16.96,
    borderStyle: "dashed",
    borderColor: "rgba(66, 133, 244, 0.52)",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 10,
  },
  btntext: {
    backgroundColor: AppColors.blue,
    color: "white",
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  image: {
    width: "100%",
    height: 300,
    borderRadius: 17,
  },
});
export default AddKey;
