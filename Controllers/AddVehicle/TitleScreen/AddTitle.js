import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Button,
  FlatList,
  TextInput,
  ScrollView,
  Alert,
  Image,
  Platform,
  Linking,
} from "react-native";
import BackArrow from "../../../Helpers/BackArrow";
import AppColors from "../../../Designables/AppColors";
import DropDownNew from "../../../Helpers/DropDownNew";
import CustomOutlinedTextField from "../../../Designables/CustomOutlinedTextField";
import appStyles from "../../../Styles/appStyles";
import AppUtils from "../../../Helpers/AppUtils";
import { Constants } from "../../Constant";
import {
  fetchDataGetApi,
  fetchDataPostApi,
  fetchDataWithHeader,
} from "../../Api";
import { API } from "../../Constant";
import { SafeAreaView } from "react-native-safe-area-context";
import RadioButton from "../../../Designables/RadioButton";
// import { AntDesign } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import Checkbox from "expo-checkbox";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Indicator from "../../../Helpers/Indicator";
import AttachmentModal from "../../../Helpers/AttachmentModal";
const AddTitle = ({ route, navigation }) => {
  const [inputs, setInputs] = useState([]);
  const [images, setImages] = useState([]);
  const [token, setToken] = useState(null); // Store token in state
  const [attachmentPaths, setAttachmentPaths] = useState([]);
  const [isAttachmentModalVisible, setIsAttachmentModalVisible] =
    useState(false);
  const [isPdfs, setIsPdfs] = useState([]);
  const id = route.params?.id || "";
  const titleId = route.params?.titleId || 0;
  const vin = route.params?.vin || "";
  const preSaleid = route.params?.preSaleid || 0;
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(true);
  const [responseData, setResponseData] = useState([]);
  const [dropDown, setDropDown] = useState({
    Status: "",
    States: "",
  });
  const [textField, setTextField] = useState({
    titleField: "",
    ownerField: "",
    addressField: "",
    lienHolderField: "",
  });
  const [lienReleased, setLienReleased] = useState(true);
  const Status = [
    { key: "Clean", value: "Clean" },
    { key: "MSO", value: "MSO" },
    { key: "Branded", value: "Branded" },
    { key: "Salvage", value: "Salvage" },
  ];
  const [cameraModalVisible, setCameraModalVisible] = useState(false);
  const handleChangeText = (field, value) => {
    setTextField({ ...textField, [field]: value });
  };

  const handleDropDownChange = (value, type) => {
    // console.log(`the field is ${value} & type is ${type} `);
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };
  const handleChange = (value) => {
    // Update state based on "Yes" or "No" selection
    setLienReleased(value === "Yes");
  };
  const addInput = () => {
    setInputs([...inputs, ""]);
  };

  const removeInput = (index) => {
    setInputs(inputs.filter((_, i) => i !== index));
  };

  //   const handleInputChange = (text, index) => {
  //     const newInputs = inputs.map((input, i) => (i === index ? text : input));
  //     setInputs(newInputs);
  //   };
  const pickImage = async () => {
    // No permissions request is necessary for launching the image library
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    console.log(result);

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };
  const handleImagePress = (index) => {
    Alert.alert(
      "Delete Document",
      "Are you sure you want to delete this document?",
      [
        {
          text: "Delete",
          onPress: () => {
            setImages(images.filter((_, i) => i !== index));
            setAttachmentPaths(attachmentPaths.filter((_, i) => i !== index));
            setIsPdfs(isPdfs.filter((_, i) => i !== index));
          },
          style: "destructive",
        },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };
  useEffect(() => {
    const fetchTokenAndData = async () => {
      try {
        const token = await AppUtils.get(Constants.token);
        setToken(token);
        if (token) {
          await fetchDataTitle(token);
        } else {
          console.log("No token available");
          Alert.alert("Error", "Authentication token not found");
        }
      } catch (error) {
        console.log("Error fetching token:", error);
        Alert.alert("Error", "Failed to get authentication token");
      }
    };
    fetchTokenAndData();
  }, []);
  const fetchDataTitle = async (token) => {
    try {
      const requestBody = {
        id: preSaleid,
      };
      console.log("requestBody", requestBody);
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetPreSaleTitle,
        requestBody,
        token
      );

      if (!response) {
        throw new Error("No response from server");
      }

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data.data;
          setResponseData(responseDataVal);
          // Set the images/PDFs if attachments exist
          if (
            responseDataVal?.attachments &&
            responseDataVal.attachments.length > 0
          ) {
            const attachmentUrls = responseDataVal.attachments;
            const fileNames = attachmentUrls.map(
              (url) => url.split("/").pop() || "document.pdf"
            );
            const isPdfsArray = fileNames.map((name) =>
              name.toLowerCase().endsWith(".pdf")
            );
            setImages(attachmentUrls);
            setAttachmentPaths(fileNames);
            setIsPdfs(isPdfsArray);
          }
          console.log("responseDataVal", responseDataVal);
        } else {
          console.log("Response status not 200:", response.status);
          Alert.alert(
            "Error",
            response.data?.message || "Failed to fetch data"
          );
        }
      } else {
        console.log("Response error:", response?.error);
        Alert.alert("Error", response?.error || "Server error occurred");
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      Alert.alert("Error", error.message || "Failed to fetch data from server");
    } finally {
      setLoading(false);
    }
  };
  console.log("responseData", responseData);
  const saveCost = async () => {
    if (!dropDown.States && !responseData?.state) {
      Alert.alert("Alert", "please Fill All Field");
    }
    fetchDataFromApi();
  };
  const handleScanDocument = (imageUri, fileName) => {
    // Check if it's a PDF
    const isPdf = fileName.toLowerCase().endsWith(".pdf");
    setImages([...images, imageUri]);
    setAttachmentPaths([...attachmentPaths, fileName]);
    setIsPdfs([...isPdfs, isPdf]);
  };

  const handlePickImage = (compressedUri, fileName) => {
    // Check if it's a PDF
    const isPdf = fileName.toLowerCase().endsWith(".pdf");
    setImages([...images, compressedUri]);
    setAttachmentPaths([...attachmentPaths, fileName]);
    setIsPdfs([...isPdfs, isPdf]);
  };

  const fetchDataFromApi = async () => {
    const token = await AppUtils.get(Constants.token);

    try {
      const formData = new FormData();

      // Add all form fields exactly as web parameters
      formData.append("Id", titleId);
      formData.append("FK_InventoryId", id || responseData?.fK_InventoryId);
      formData.append("isCost", checked);
      formData.append("status", dropDown.Status || responseData?.status);
      formData.append("state", dropDown.States || responseData?.state);
      formData.append(
        "number",
        textField.titleField || responseData?.number || ""
      );
      formData.append(
        "lastOwner",
        textField.ownerField || responseData?.lastOwner || ""
      );
      formData.append(
        "ownerAddress",
        textField.addressField || responseData?.ownerAddress || ""
      );
      formData.append("lienPresent", lienReleased);
      formData.append(
        "LienHolder",
        textField.lienHolderField || responseData?.lienHolder || ""
      );
      formData.append("attachment", attachmentPaths.join(",") || "");

      // Add documents - download old ones if necessary
      const documentsToUpload = [];
      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        let uri = img;
        const type = isPdfs[i] ? "application/pdf" : "image/jpeg";
        const name =
          attachmentPaths[i] || (isPdfs[i] ? "document.pdf" : "image.jpg");
        if (img.startsWith("http")) {
          try {
            const downloadResult = await FileSystem.downloadAsync(
              img,
              FileSystem.documentDirectory + name
            );
            uri = downloadResult.uri;
          } catch (error) {
            console.log("Error downloading old document:", error);
            // Skip this document if download fails
            continue;
          }
        }
        documentsToUpload.push({
          uri,
          type,
          name,
        });
      }
      documentsToUpload.forEach((doc) => {
        formData.append("Documents", doc);
      });

      console.log("FormData:", formData);
      // return;
      setLoading(true);
      const response = await fetchDataPostApi(
        API.AddUpdatePreSaleTitle,
        formData,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          if (vin) {
            navigation.navigate("TitleAudit", { refreshVin: vin });
          } else {
            navigation.goBack();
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

  const handleViewPdf = async (url) => {
    try {
      if (url) {
        await Linking.openURL(url);
      }
    } catch (error) {
      console.error("Error opening PDF:", error);
      Alert.alert("Error", "Could not open the PDF file");
    }
  };

  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Add Title</Text>
      </View>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
      >
        <AttachmentModal
          visible={isAttachmentModalVisible}
          onClose={() => setIsAttachmentModalVisible(false)}
          onScanDocument={handleScanDocument}
          onPickImage={handlePickImage}
        />
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: 16,
            justifyContent: "space-between",
            alignItems: "center",
            marginVertical: 10,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Checkbox
              value={checked}
              onValueChange={(value) => setChecked(value)}
              color={checked ? AppColors.blue : "gray"}
              style={{ borderRadius: 5, marginRight: 5 }}
            />
            <Text
              style={{
                fontSize: 16,
                fontFamily: "LatoSemibold",
                marginLeft: 5,
              }}
            >
              No Cost
            </Text>
          </View>
          {!checked ? (
            <TouchableOpacity
              style={styles.addcostbtn}
              onPress={() =>
                navigation.navigate("AddCostScreen", {
                  id: route.params?.id,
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
                ADD COST
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.addcostbtn1}>
              <Text
                style={{
                  color: AppColors.white,
                  fontSize: 14,
                  fontFamily: "LatoSemibold",
                }}
              >
                ADD COST
              </Text>
            </View>
          )}
        </View>
        <View>
          <DropDownNew
            label="Status*"
            type={"Status"}
            defaultId={responseData?.status || "Clean"}
            onSelectionChange={(value) => handleDropDownChange(value, "Status")}
            data={Status}
          />
          <DropDownNew
            label="State*"
            type={"States"}
            defaultId={responseData?.state}
            onSelectionChange={(value) => handleDropDownChange(value, "States")}
            data={AppUtils.get(Constants.emissionType)}
          />
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Title No"
              value={responseData?.number || ""}
              onChangeText={(value) => handleChangeText("titleField", value)}
              keyboardType="numeric"
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Last Owner"
              value={responseData?.lastOwner}
              onChangeText={(value) => handleChangeText("ownerField", value)}
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Owner Address"
              value={responseData?.ownerAddress}
              onChangeText={(value) => handleChangeText("addressField", value)}
            />
          </View>
        </View>
        <View
          style={{
            marginVertical: 10,
          }}
        >
          <Text style={styles.text}>Lien Released</Text>
          <View style={styles.radioMain}>
            <RadioButton
              values={[
                { id: 1, label: "Yes" },
                { id: 2, label: "No" },
              ]}
              defaultId={responseData?.lienPresent ? 2 : 1}
              onChange={handleChange}
              type={"lienReleased"}
            />
          </View>
        </View>
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Lien Holder"
            value={responseData?.lienHolder}
            onChangeText={(value) => handleChangeText("lienHolderField", value)}
            editable={!lienReleased}
            backgroundColor={!lienReleased ? "white" : "#ECECEC"}
          />
        </View>
        {/* <View style={styles.container}>
          <FlatList
            data={inputs}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({ item, index }) => (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                <View style={styles.fieldBox}>
                  <CustomOutlinedTextField
                    label="Add Holder"
                    onChangeText={(value) =>
                      handleChangeText("ownerField", value)
                    }
                  />
                </View>
                <TouchableOpacity onPress={() => removeInput(index)}>
                  <AntDesign name="closecircleo" size={24} color="black" />
                </TouchableOpacity>
              </View>
            )}
          />
          <TouchableOpacity style={styles.addcostbtn} onPress={addInput}>
            <Text
              style={{
                color: AppColors.white,
                fontSize: 14,
                fontFamily: "LatoSemibold",
              }}
            >
              Add Lien Holder
            </Text>
          </TouchableOpacity>
        </View> */}
        {images.length === 0 ? (
          <TouchableOpacity
            onPress={() => setIsAttachmentModalVisible(true)}
            style={styles.browser}
          >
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
              UPLOAD DOCUMENT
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
        ) : (
          <View>
            <FlatList
              data={images.map((img, index) => ({ img, index }))}
              keyExtractor={(item) => item.index.toString()}
              numColumns={3}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => handleImagePress(item.index)}
                  style={styles.browser}
                >
                  {isPdfs[item.index] ? (
                    <View style={styles.pdfPreview}>
                      <Image
                        source={require("../../../assets/pdfIcon.png")}
                        style={styles.pdfIcon}
                      />
                      <Text style={styles.pdfFileName}>
                        {attachmentPaths[item.index] || "document.pdf"}
                      </Text>
                      <Text style={styles.pdfInfo}>PDF Document</Text>
                      {item.img &&
                        isPdfs[item.index] &&
                        (item.img.startsWith("http://") ||
                          item.img.startsWith("https://")) && (
                          <TouchableOpacity
                            style={styles.viewPdfButton}
                            onPress={() => handleViewPdf(item.img)}
                          >
                            <Text style={styles.viewPdfButtonText}>
                              View PDF
                            </Text>
                          </TouchableOpacity>
                        )}
                    </View>
                  ) : (
                    <Image source={{ uri: item.img }} style={styles.image} />
                  )}
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              onPress={() => setIsAttachmentModalVisible(true)}
              style={styles.addDocumentBtn}
            >
              <Text
                style={{ color: AppColors.blue, fontFamily: "LatoSemibold" }}
              >
                Add Another Document
              </Text>
            </TouchableOpacity>
          </View>
        )}
        {loading && <Indicator />}
      </KeyboardAwareScrollView>
      <TouchableOpacity style={styles.button} onPress={saveCost}>
        <Text style={styles.btntext}>SAVE AND CLOSE</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  text: {
    fontSize: 18,
    color: AppColors.purple,
    fontFamily: "LatoRegular",
    marginHorizontal: 20,
  },
  radioMain: {
    paddingVertical: 16,
  },
  addcostbtn: {
    backgroundColor: AppColors.blue,
    width: 144,
    height: 46,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    alignSelf: "center",
  },
  addcostbtn1: {
    backgroundColor: "gray",
    width: 144,
    height: 46,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },
  fieldBox: {
    marginVertical: 10,
    height: 50,
    width: "90%",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  browser: {
    flex: 1,
    height: 200,
    backgroundColor: "white",
    borderWidth: 1,
    borderRadius: 16.96,
    borderStyle: "dashed",
    borderColor: "rgba(66, 133, 244, 0.52)",
    justifyContent: "center",
    alignItems: "center",
    margin: 5,
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 17,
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
  pdfPreview: {
    width: "100%",
    height: "100%",
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  pdfIcon: {
    width: 64,
    height: 64,
    marginBottom: 16,
  },
  pdfFileName: {
    fontSize: 16,
    fontFamily: "LatoSemibold",
    color: "#100942",
    marginBottom: 8,
    textAlign: "center",
  },
  pdfInfo: {
    fontSize: 14,
    fontFamily: "LatoRegular",
    color: "#666",
    textAlign: "center",
    marginBottom: 16,
  },
  viewPdfButton: {
    backgroundColor: AppColors.blue,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  viewPdfButtonText: {
    color: "white",
    fontSize: 14,
    fontFamily: "LatoSemibold",
  },
  addDocumentBtn: {
    alignSelf: "center",
    padding: 10,
    marginVertical: 10,
  },
});

export default AddTitle;
