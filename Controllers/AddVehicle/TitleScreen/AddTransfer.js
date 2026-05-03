import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  SectionList,
  Image,
  FlatList,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import BackArrow from "../../../Helpers/BackArrow";
import appStyles from "../../../Styles/appStyles";
import AppColors from "../../../Designables/AppColors";
import RadioButton from "../../../Designables/RadioButton";
import DropDownNew from "../../../Helpers/DropDownNew";
import AppUtils from "../../../Helpers/AppUtils";
import CustomTextArea from "../../../Designables/CustomTextArea";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { Constants } from "../../Constant";
import {
  fetchDataGetApi,
  fetchDataWithHeader,
  fetchDataPostApi,
  postDataWithImage,
} from "../../Api";
import { API } from "../../Constant";
import { useIsFocused } from "@react-navigation/native";
import Indicator from "../../../Helpers/Indicator";
import CustomSegmentedControl from "../../../Designables/CustomSegmentedControl";
import CustomOutlinedTextField from "../../../Designables/CustomOutlinedTextField";
import moment from "moment";
import CustomDatePicker from "../../../Helpers/CustomDatePicker";
import CustomImageEditor from "../../../Components/CustomImageEditor";

const AddTransfer = ({ navigation, route }) => {
  const [token, setToken] = useState(null);
  const invId = route.params?.invId || 0;
  const titleId = route.params?.titleId || 0;
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [responseHistory, setResponseHistory] = useState([]);
  const [dataVal, setDataVal] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const isFocused = useIsFocused();
  const [method, setMethod] = useState(true);
  const [selectDate, setSelectDate] = useState();
  const [image, setImages] = useState([]);

  const [checkedStates, setCheckedStates] = useState([]);
  const [isImageEditorVisible, setIsImageEditorVisible] = useState(false);
  const [dropdown, setDropDown] = useState({
    transferType: "",
    transferVendorId: "",
    state: "",
    licState: "",
  });
  const [textField, setTextField] = useState({
    description: "",
    firstNameField: "",
    midNameField: "",
    lastNameField: "",
    addressField: "",
    zipcodeField: "",
    cityField: "",
    homePhoneField: "",
    emailField: "",
    licenseField: "",
  });
  const handleChange = (value) => {
    setMethod(value === "Manual");
  };
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };
  const types = [
    { key: "1", value: "Employee" },
    { key: "2", value: "Vender" },
  ];
  const segmentValues = [
    "COMPLETE",
    "DELAYED",
    "NO TRANSFER",
    "DOCUMENT REQUIRED",
  ];
  const handleSelect = (index) => {
    console.log(index);
    setSelectedIndex(index);
    const statusMapping = [3, 2, 4, 6]; // Map indices to status values
    const selectedStatus = statusMapping[index] ? statusMapping[index] : 1;

    // Update `dataVal` or trigger any API call to send the status
    setDataVal((prevData) => ({
      ...prevData,
      status: selectedStatus,
    }));

    console.log("Selected Index:", index);
    console.log("Updated Status:", selectedStatus);
  };
  const getSecondDropdownData = () => {
    if (dropdown.transferType === "1")
      return AppUtils.get(Constants.EmployeeBDC);
    if (dropdown.transferType === "2") return AppUtils.get(Constants.vendor);
    return [];
  };
  const handleChangeText = (field, value) => {
    setTextField((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };
  const transferid = dataVal?.id;
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      fetchDataFromApi(token);
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused]);

  const fetchDataFromApi = async (token) => {
    try {
      const requestBody = {
        titleid: titleId,
      };
      const history = {
        transferid: transferid,
        loading: false,
      };
      setLoading(true);

      const [response, response1] = await Promise.all([
        fetchDataGetApi(API.GetTitleTransfer, requestBody, token),
        fetchDataGetApi(API.GetTitleTransferHistory, history, token),
      ]);
      if (response?.success && response1?.success) {
        if (response.status === 200 && response1.status === 200) {
          const responseDataVal = response.data;
          const responseDataHistory = response1.data.data;
          setResponseData(responseDataVal);
          setDataVal(responseDataVal.data);
          const flattenedData = responseDataHistory.flatMap((item) =>
            item.entries.map((entry) => ({ ...entry, date: item.date }))
          );
          const sections = responseDataHistory.map((item) => ({
            title: item.date || "",
            data: item.entries || [],
          }));
          setResponseHistory(sections);
          return;
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          alert(response.data.message);
          setLoading(false);
        }
      } else {
        console.log("Response error:", response?.error || response1?.error);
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
  const AddTransfer = async () => {
    fetchDataAddTransfer(token);
  };
  const fetchDataAddTransfer = async (token) => {
    const statusMapping = [3, 2, 4, 6];
    const selectedStatus =
      selectedIndex != null &&
      selectedIndex >= 0 &&
      selectedIndex < statusMapping.length
        ? statusMapping[selectedIndex]
        : 1;
    // const selectedDate = new Date(selectDate).toISOString();
    const safeToUTCString = (val) => {
      if (!val) return null; // skip invalid values
      const d = new Date(val);
      return isNaN(d.getTime()) ? null : d.toUTCString();
    };
    try {
      const formData = new FormData();

      // Add all form fields
      formData.append("id", 0);
      formData.append("transferType", dropdown.transferType || 2);
      formData.append("vendorType:", 1);
      formData.append("transferVendorId", dropdown.transferVendorId);
      formData.append("description", textField.description);
      formData.append("firstName", textField.firstNameField);
      formData.append("midName", textField.midNameField);
      formData.append("lastName", textField.lastNameField);
      formData.append("address", textField.addressField);
      formData.append("zip", textField.zipcodeField);
      formData.append("city", textField.cityField);
      formData.append("state", dropdown.state);
      formData.append("phone", textField.homePhoneField);
      formData.append("email", textField.emailField);
      formData.append("licenseState", dropdown.licState);
      formData.append("license", textField.licenseField);
      formData.append(
        "licenseExpiryDate",
        selectDate ? safeToUTCString(selectDate) : ""
      );
      formData.append("attachmentPath");
      formData.append("status", selectedStatus);
      formData.append("titleId", titleId);

      // Add image if exists
      if (image && typeof image === "string") {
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

      console.log("Request Body:", formData);
      // return;
      // logFormData(formData);
      setLoading(true);
      const response = await postDataWithImage(
        API.AddTitleTransfer,
        formData,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          Alert.alert("Alert", responseDataVal.message, [
            {
              text: "OK",
              onPress: () => navigation.goBack(),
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
  const UpdateAddTransfer = async () => {
    fetchDataUpdateTransfer(token);
  };
  const fetchDataUpdateTransfer = async (token, index) => {
    const statusMapping = [3, 2, 4, 6];
    const selectedStatus = statusMapping[selectedIndex];
    try {
      const requestBody = {
        description: textField.description,
        invId: invId,
        isCancel: false,
        status: selectedStatus,
        titleId: titleId,
      };
      setLoading(true);
      console.log("jzxcjh", requestBody);
      // return;
      const response = await fetchDataWithHeader(
        API.UpdateTitleTransferStatus,
        requestBody,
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
  const handleUploadPress = () => {
    setIsImageEditorVisible(true);
  };
  const handleImagePick = (imagePath) => {
    setImages((prevImages) => {
      const newIndex = prevImages.length;
      setCheckedStates((prev) => [...prev, false]);
      return [...prevImages, { uri: imagePath, id: newIndex }];
    });
  };
  const handleImagePress = (index) => {
    Alert.alert("Delete Image", "Do you want to delete this image?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Delete",
        onPress: () => {
          setImages((prevImages) => {
            const newImages = prevImages.filter((_, i) => i !== index);
            return newImages;
          });
          setCheckedStates((prev) => {
            const newStates = prev.filter((_, i) => i !== index);
            return newStates;
          });
        },
        style: "destructive",
      },
    ]);
  };
  const renderListItem = ({ item, index }) => (
    <View style={{ height: 130 }}>
      <View style={styles.listItem}>
        <TouchableOpacity onPress={() => handleImagePress(index)}>
          <Image source={{ uri: item.uri }} style={styles.listImage} />
        </TouchableOpacity>
      </View>
    </View>
  );
  const handleFormattedChange = (text, fieldName) => {
    const cleaned = text.replace(/\D/g, "").slice(0, 10);
    const match = cleaned.match(/^(\d{0,3})(\d{0,3})(\d{0,4})$/);

    if (!match) return;

    const [, part1, part2, part3] = match;
    let formatted = "";
    if (part1) formatted = `(${part1}`;
    if (part1.length === 3) formatted += ")";
    if (part2) formatted += `-${part2}`;
    if (part3) formatted += `-${part3}`;

    setTextField((prev) => ({ ...prev, [fieldName]: formatted }));
  };
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Add Transfer</Text>
      </View>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ marginVertical: 20 }}>
          <TouchableOpacity
            style={styles.addcostbtn}
            onPress={() =>
              navigation.navigate("TaskList", {
                isFromTitle: true,
                id: invId,
              })
            }
          >
            <Text
              style={{
                color: AppColors.white,
                fontSize: 14,
                fontFamily: "LatoSemibold",
              }}
            >
              CREATE TASK
            </Text>
          </TouchableOpacity>
          <View>
            <Text style={styles.text}>Method:</Text>
            <View style={styles.radioMain}>
              <RadioButton
                values={[
                  { id: 1, label: "Manual" },
                  { id: 2, label: "Electronic" },
                ]}
                defaultId={1}
                onChange={handleChange}
                type={"method"}
              />
            </View>
          </View>
          <DropDownNew
            label="Type"
            type={"transferType"}
            defaultId={dataVal?.transferType || 1}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "transferType")
            }
            data={types}
            disabled={method}
          />
          <DropDownNew
            label=""
            type={"transferVendorId"}
            // defaultId={dataVal?.transferVendorId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "transferVendorId")
            }
            data={getSecondDropdownData()}
            disabled={method}
          />
          {dataVal != null ? (
            <View style={{ marginHorizontal: 10 }}>
              <Text
                style={{ marginTop: 10, fontFamily: "LatoBold", fontSize: 16 }}
              >
                Transfer Status
              </Text>
              <View style={styles.segmentedControlContainer}>
                <CustomSegmentedControl
                  values={segmentValues}
                  onSelect={handleSelect}
                  selectedIndex={
                    dataVal?.status === 2
                      ? 1
                      : dataVal?.status === 3
                      ? 0
                      : dataVal?.status === 4
                      ? 2
                      : dataVal?.status === 6
                      ? 3
                      : 0
                  }
                />
              </View>
            </View>
          ) : null}
          {/* <View style={appStyles.fieldBox}>
            <CustomTextArea
              label="Description"
              // value={}
              onChangeText={(value) => handleChangeText("description", value)}
            />
          </View> */}

          <View
            style={{
              marginHorizontal: 16,
              marginVertical: 10,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "LatoBold",
                color: AppColors.purple,
                fontSize: 16,
              }}
            >
              Transfer Notes :{" "}
              <Text style={{ fontFamily: "LatoRegular" }}>
                {dataVal?.description}
              </Text>
            </Text>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("AddNotes", {
                  invId: invId,
                  titleId: titleId,
                })
              }
            >
              <Text style={styles.addbtn}>Add Notes</Text>
            </TouchableOpacity>
          </View>
          {dataVal === null && (
            <>
              <Text
                style={{
                  fontFamily: "LatoBold",
                  color: AppColors.purple,
                  fontSize: 16,
                  marginHorizontal: 16,
                  marginBottom: 10,
                }}
              >
                Transfer To :
              </Text>
              <View style={{ marginHorizontal: 10, marginTop: 10 }}>
                <CustomOutlinedTextField
                  label="First Name"
                  onChangeText={(value) =>
                    handleChangeText("firstnamefield", value)
                  }
                />
              </View>
              <View style={{ marginHorizontal: 10, marginTop: 10 }}>
                <CustomOutlinedTextField
                  label="Mid Name"
                  onChangeText={(value) =>
                    handleChangeText("midnameField", value)
                  }
                />
              </View>
              <View style={{ marginHorizontal: 10, marginTop: 10 }}>
                <CustomOutlinedTextField
                  label="Last Name"
                  onChangeText={(value) =>
                    handleChangeText("lastnameField", value)
                  }
                />
              </View>
              <View style={{ marginHorizontal: 10, marginTop: 10 }}>
                <CustomOutlinedTextField
                  label="Address"
                  onChangeText={(value) =>
                    handleChangeText("addressField", value)
                  }
                />
              </View>
              <View style={{ marginHorizontal: 10, marginTop: 10 }}>
                <CustomOutlinedTextField
                  label="Zip Code"
                  onChangeText={(value) =>
                    handleChangeText("zipcodeField", value)
                  }
                />
              </View>
              <View style={{ marginHorizontal: 10, marginTop: 10 }}>
                <CustomOutlinedTextField
                  label="City"
                  onChangeText={(value) => handleChangeText("cityField", value)}
                />
              </View>
              <DropDownNew
                label="State"
                type={"state"}
                // defaultId={dataVal?.transferType || 1}
                onSelectionChange={(value) =>
                  handleDropDownChange(value, "state")
                }
                data={AppUtils.get(Constants.emissionType)}
              />
              <View style={{ marginHorizontal: 10 }}>
                <CustomOutlinedTextField
                  placeholder="(999)-999-9999"
                  label="Home Phone"
                  value={textField.homePhoneField}
                  onChangeText={(text) =>
                    handleFormattedChange(text, "homePhoneField")
                  }
                  keyboardType="numeric"
                  maxLength={14}
                />
              </View>
              <View style={{ marginHorizontal: 10, marginTop: 10 }}>
                <CustomOutlinedTextField
                  label="Email"
                  onChangeText={(value) =>
                    handleChangeText("emailField", value)
                  }
                />
              </View>
              <DropDownNew
                label="Dr Lic State"
                type={"licState"}
                // defaultId={dataVal?.transferType || 1}
                onSelectionChange={(value) =>
                  handleDropDownChange(value, "licState")
                }
                data={AppUtils.get(Constants.emissionType)}
              />
              <View style={{ marginHorizontal: 10 }}>
                <CustomOutlinedTextField
                  label="Dr License"
                  onChangeText={(value) =>
                    handleChangeText("licenseField", value)
                  }
                />
              </View>
              <View style={styles.DateListBox}>
                <CustomDatePicker
                  label="Expiry Date"
                  defaultDateString={""}
                  showDefault={false}
                  onConfirm={(dateTime) => {
                    setSelectDate(moment(dateTime).toISOString());
                  }}
                />
              </View>
              <CustomImageEditor
                visible={isImageEditorVisible}
                onClose={() => setIsImageEditorVisible(false)}
                onPickImage={handleImagePick}
              />
              <View style={{ marginVertical: 10 }}>
                <TouchableOpacity
                  onPress={handleUploadPress}
                  style={styles.browser}
                >
                  <Image
                    style={{ height: 80, width: 100 }}
                    source={require("../../../assets/image.png")}
                  />
                  <Text style={styles.uploadText}>UPLOAD IMAGE</Text>
                  <Text style={styles.uploadDescription}>
                    Click for Browse files.
                  </Text>
                </TouchableOpacity>
              </View>
              <FlatList
                data={image}
                renderItem={renderListItem}
                keyExtractor={(item) => item.id.toString()}
                numColumns={3}
                contentContainerStyle={styles.listContent}
              />
            </>
          )}
          {dataVal != null ? (
            <View>
              <TouchableOpacity
                style={[styles.addcostbtn, { alignSelf: "center" }]}
                onPress={UpdateAddTransfer}
              >
                <Text
                  style={{
                    color: AppColors.white,
                    fontSize: 14,
                    fontFamily: "LatoSemibold",
                  }}
                >
                  SAVE
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <TouchableOpacity
                style={[styles.addcostbtn, { alignSelf: "center" }]}
                onPress={AddTransfer}
              >
                <Text
                  style={{
                    color: AppColors.white,
                    fontSize: 14,
                    fontFamily: "LatoSemibold",
                  }}
                >
                  SAVE
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  addcostbtn: {
    backgroundColor: AppColors.blue,
    width: 144,
    height: 46,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    alignSelf: "flex-end",
    marginHorizontal: 10,
    marginVertical: 10,
  },
  text: {
    fontSize: 18,
    color: AppColors.purple,
    fontFamily: "LatoRegular",
    marginHorizontal: 10,
  },
  radioMain: {
    paddingVertical: 16,
  },
  addbtn: {
    backgroundColor: AppColors.blue,
    color: "white",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    marginLeft: 10,
    fontFamily: "LatoRegular",
  },
  DateListBox: {
    borderWidth: 0.5,
    borderColor: "gray",
    borderRadius: 10,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 15,
    marginVertical: 10,
    marginHorizontal: 10,
  },
  browser: {
    backgroundColor: "white",
    borderWidth: 1,
    borderRadius: 16.96,
    borderStyle: "dashed",
    borderColor: "rgba(66, 133, 244, 0.52)",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 30,
  },
  uploadIcon: {
    width: 55,
    height: 46.67,
  },
  uploadText: {
    color: "#100942",
    fontSize: 16,
    fontFamily: "LatoRegular",
    lineHeight: 23.92,
    fontWeight: "700",
    paddingTop: 20,
    paddingBottom: 10,
  },
  uploadDescription: {
    fontSize: 16,
    fontFamily: "LatoRegular",
    lineHeight: 19.2,
    fontWeight: "400",
  },
  listItem: {
    height: 100,
    width: 100,
    marginRight: 10,
  },
  listImage: {
    width: "100%",
    height: "100%",
    borderRadius: 5,
  },
});
export default AddTransfer;
