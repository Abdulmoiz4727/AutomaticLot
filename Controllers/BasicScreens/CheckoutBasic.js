import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Alert,
  Modal,
  Platform,
} from "react-native";
import React, { useState, useEffect, useRef } from "react";
import BackArrow from "../../Helpers/BackArrow";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../../Styles/appStyles";
import DropDownNew from "../../Helpers/DropDownNew";
import AppUtils from "../../Helpers/AppUtils";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import CustomTextArea from "../../Designables/CustomTextArea";
import AppColors from "../../Designables/AppColors";
import * as ImagePicker from "expo-image-picker";
import CustomSegmentedControl from "../../Designables/CustomSegmentedControl";
import CustomDatePicker from "../../Helpers/CustomDatePicker";
import Checkbox from "expo-checkbox";
import { fetchDataWithHeader, postDataWithImage } from "../Api";
import { API, Constants } from "../Constant";
import GetCommonApi from "../../Helpers/GetCommonApi";
import moment from "moment";
import AntDesign from "@expo/vector-icons/AntDesign";
import Indicator from "../../Helpers/Indicator";
import CustomImageEditor from "../../Components/CustomImageEditor";
import DropDownElement from "../../Helpers/DropDownElement";
import DropdownPicker from "../../Helpers/DropdownPicker";
import SignatureScreen from "react-native-signature-canvas";

const CheckoutBasic = ({
  route,
  dataVal,
  milesData,
  responseData,
  loanerdata,
  selectedOption,
  navigation,
  textField,
  setTextField,
  InventoryId,
}) => {
  const [token, setToken] = useState(null); // Store token in state
  const [loading, setLoading] = useState(false);
  const Id = loanerdata?.Id;
  // console.log("abdhgas", loanerdata);
  const { type } = route.params;
  const [image, setImage] = useState();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [signChecked, setSignChecked] = useState(false);
  const [isMissingModalVisible, setMissingModalVisible] = useState(false);
  const [isSignatureModalVisible, setSignatureModalVisible] = useState(false);
  const [dropDownData, setDropDownData] = useState(
    AppUtils.get(Constants.EmployeeBDC)
  );
  const [dropDownType, setDropDownType] = useState("1");
  const [checkoutDate, setCheckoutDate] = useState(AppUtils.getTodayDate());
  const [insuranceExpireDate, setInsuranceExpireDate] = useState(
    AppUtils.getTodayDate()
  );
  const [driverLicenseExpireDate, setDriverLicenseExpireDate] = useState(
    AppUtils.getTodayDate()
  );
  const currentUser = AppUtils.get(Constants.currentUser);
  const [errorMessage, setErrorMessage] = useState("");
  const [attachmentPath, setAttachmentPath] = useState(null);
  const [cameraModalVisible, setCameraModalVisible] = useState(false);
  const ref = useRef();
  const [signature, setSignature] = useState(null);
  const miles = milesData?.data;
  const [leads, setLeads] = useState([]);
  // console.log("sahgc", milesData);

  const [dropDown, setDropDown] = useState({
    CheckoutById: "",
    CheckoutGasLevelId: "",
    storeId: "",
    DriverLicenseState: "",
    employeeType: loanerdata?.LoanToEmpId || "",
    leadType: "",
    vendorType: "",
    storeType: "",
  });
  console.log("loaner data full", loanerdata);
  // const [textField, setTextField] = useState({
  //   CheckoutMiles: "",
  //   AllowedMilesDriven: 100,
  //   InsuranceCompanyName: "",
  //   InsurancePolicyNumber: "",
  //   DriverLicenseNumber: "",
  //   CheckoutConditionNotes: "",
  // });
  const gaslvl = [
    { key: "0", value: "0%" },
    { key: "5", value: "5%" },
    { key: "10", value: "10%" },
    { key: "15", value: "15%" },
    { key: "20", value: "20%" },
    { key: "30", value: "30%" },
    { key: "40", value: "40%" },
    { key: "50", value: "50%" },
    { key: "60", value: "60%" },
    { key: "70", value: "70%" },
    { key: "80", value: "80%" },
    { key: "90", value: "90%" },
    { key: "100", value: "100%" },
  ];

  const handleChangeText = (field, value) => {
    if (field === "CheckoutMiles") {
      const numericValue = value.replace(/[^0-9]/g, "");
      setTextField((prev) => ({
        ...prev,
        [field]: numericValue,
      }));
    } else {
      setTextField((prev) => ({ ...prev, [field]: value }));
    }
  };
  const handleDropDownChange = (value, type) => {
    console.log("value", value.key);
    setDropDown((prevState) => ({ ...prevState, [type]: value.key }));
  };
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };
  const handleImagePress = () => {
    Alert.alert(
      "Select Option",
      "Would you like to delete the image or upload a new one?",
      [
        {
          text: "Delete",
          onPress: () => {
            setImage(null);
            setAttachmentPath(null);
          },
          style: "destructive",
        },
        {
          text: "Upload New",
          onPress: () => setCameraModalVisible(true),
        },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };
  const handleImageSelected = (imageUri) => {
    setImage(imageUri);
    // Set attachment path if needed, assuming filename can be derived from URI
    const fileName = imageUri.split("/").pop() || "uploaded_image.jpg";
    setAttachmentPath(fileName);
  };
  const segmentValues = ["Employee", "Lead/Cust", "Vender", "Store"];
  const handleSelect = (index) => {
    setSelectedIndex(index);
    switch (index) {
      case 0:
        setDropDownType("1");
        break;
      case 1:
        setDropDownType("2");
        break;
      case 2:
        setDropDownType("3");
        break;
      case 3:
        setDropDownType("4");
        break;
      default:
        console.log("This is default");
    }
  };
  const handleCheckboxChange = (value) => {
    setSignChecked(value);
  };
  const [allLeads, setAllLeads] = useState([]);
  const [filteredLeads, setFilteredLeads] = useState([]);
  const [searchText, setSearchText] = useState("");
  useEffect(() => {
    getParentModuleData();
  }, []);

  const getParentModuleData = async () => {
    const token = AppUtils.get(Constants.token);
    const data = await GetCommonApi(API.GetLeadsDdl, {}, token);
    if (data) {
      const response = data.data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];

      setAllLeads(transformedModuleData);
      AppUtils.set(Constants.GetLeadsDdl, transformedModuleData);
    }
  };
  const fetchLeadInfo = async (searchVal) => {
    const token = await AppUtils.get(Constants.token);
    try {
      const params = {
        pageNumber: 1,
        pageSize: 10,
        stringType: "string",
        rawSearch: searchVal,
      };

      const response = await fetchDataWithHeader(
        API.GetGlobalListSearchForLeadInfo,
        params,
        token
      );
      if (response.status === 200) {
        if (Array.isArray(response?.data?.items)) {
          // bas return karo
          let final = response.data.items.map((item) => ({
            key: item.LeadId.toString(), // 👈 yahan LeadId
            value: `${item.FirstName} ${item.LastName}`, // 👈 yahan display name
          }));
          return final;
        } else {
          console.log("⚠️ No items found in response:", response?.data);
          return [];
        }
      } else {
        console.log("Response error", response.data.message);
        AppUtils.removeItemFromAsyncStore(AppUtils.get(Constants.token));
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    }
  };
  // useEffect(() => {
  //   if (searchText.length >= 3) {
  //     const filtered = allLeads.filter((item) =>
  //       item.value.toLowerCase().includes(searchText.toLowerCase())
  //     );
  //     setFilteredLeads(filtered);
  //   } else {
  //     setFilteredLeads([]);
  //   }
  // }, [searchText, allLeads]);

  const isCheckout = selectedOption === "checkout";
  const isCheckin = selectedOption === "checkin";
  const sigRef = useRef(null);
  const handleSignatureOK = (sig) => {
    console.log("Captured signature:", sig);
    setSignature(sig); // now state has base64
    saveCheckout(sig); // you can also directly call save here if you want
  };

  const handleCheckoutWithSign = () => {
    if (!signChecked) {
      Alert.alert(
        "Checkbox Required",
        "Please confirm that you agree to the loaner terms before checkout."
      );
      return;
    }

    console.log("callapi");

    if (!signature) {
      // force trigger signature extraction
      sigRef.current.readSignature();
    } else {
      saveCheckout(signature);
    }
  };
  const saveCheckout = async (sig) => {
    if (
      dropDown.employeeType &&
      dropDown.leadType &&
      dropDown.vendorType &&
      dropDown.storeId
    ) {
      Alert.alert("Warning", "Please select Loan to DropDown");
    } else {
      saveDataCheckout(sig);
    }
  };

  const saveDataCheckout = async (sig) => {
    const safeToUTCString = (val) => {
      if (!val) return null; // skip invalid values
      const d = new Date(val);
      return isNaN(d.getTime()) ? null : d.toUTCString();
    };

    const safeToISOString = (val) => {
      if (!val) return null;
      const d = new Date(val);
      return isNaN(d.getTime()) ? null : d.toISOString();
    };
    const token = await AppUtils.get(Constants.token);
    try {
      const formData = new FormData();

      // Add all form fields
      formData.append("LoanerType", dropDownType);
      formData.append(
        "CheckoutById",
        dropDown.CheckoutById || currentUser.EmployeeVendorId
      );
      formData.append(
        "CheckoutMiles",
        textField.CheckoutMiles || loanerdata?.CheckoutMiles || ""
      );
      formData.append(
        "CheckoutDate",
        checkoutDate ? safeToUTCString(checkoutDate) : loanerdata?.CheckoutDate
      );
      formData.append(
        "CheckoutGasLevelId",
        dropDown.CheckoutGasLevelId || loanerdata?.CheckoutGasLevelId || ""
      );
      formData.append(
        "AllowedMilesDriven",
        textField.AllowedMilesDriven ||
          loanerdata?.AllowedMilesDriven?.toString()
      );
      formData.append("storeId", AppUtils.get(Constants.defualtStore));
      formData.append("isLoanerCheckin", isCheckin ? true : false);
      formData.append("IsLoanerCheckedOut", isCheckout ? true : false);
      formData.append("Id", Id ?? 0);
      formData.append("InventoryId", InventoryId);
      formData.append(
        "InsuranceCompanyName",
        textField.InsuranceCompanyName || loanerdata?.InsuranceCompanyName || ""
      );
      formData.append(
        "InsurancePolicyNumber",
        textField.InsurancePolicyNumber ||
          loanerdata?.InsurancePolicyNumber ||
          ""
      );
      formData.append(
        "InsuranceExpireDate",
        insuranceExpireDate
          ? safeToUTCString(insuranceExpireDate)
          : loanerdata?.InsuranceExpireDate
      );
      formData.append(
        "DriverLicenseNumber",
        textField.DriverLicenseNumber || loanerdata?.DriverLicenseNumber || ""
      );
      formData.append(
        "DriverLicenseState",
        dropDown.DriverLicenseState || loanerdata?.DriverLicenseState
      );
      formData.append(
        "DriverLicenseExpireDate",
        driverLicenseExpireDate
          ? safeToISOString(driverLicenseExpireDate)
          : loanerdata?.DriverLicenseExpireDate
      );
      formData.append(
        "CheckoutConditionNotes",
        textField.CheckoutConditionNotes ||
          loanerdata?.CheckoutConditionNotes ||
          ""
      );
      formData.append("Document", image);
      formData.append("agree", signChecked);
      {
        dropDownType == 1 &&
          formData.append(
            "LoanToEmpId",
            dropDown.employeeType || loanerdata?.LoanToEmpId
          );
      }
      {
        dropDownType == 2 &&
          formData.append(
            "LoanToLeadNameId",
            dropDown.leadType || loanerdata?.LoanToLeadNameId
          );
      }
      {
        dropDownType == 3 &&
          formData.append(
            "LoanToVendorNameId",
            dropDown.vendorType || loanerdata?.LoanToVendorNameId
          );
      }
      {
        dropDownType == 4 &&
          formData.append(
            "LoanToStoreNameId",
            dropDown.storeId || loanerdata?.LoanToStoreNameId
          );
      }

      // formData.append("CheckinGasLevelId", loanerdata?.CheckinGasLevelId);
      formData.append("SignDate", new Date().toUTCString());
      if (typeof sig === "string" && sig.startsWith("data:image")) {
        formData.append("sign", sig);
        const base64Data = sig.replace(/^data:image\/png;base64,/, "");
        formData.append("signature", {
          uri: `data:image/png;base64,${base64Data}`,
          type: "image/png",
          name: "signature.png",
        });
      } else {
        // no signature → send empty
        formData.append("sign", "");
      }
      formData.append("Document", "");

      // Add image if exists
      if (image) {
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
        API.InventoryLoanOut,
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
          setSignatureModalVisible(false);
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
  const checkintype = type === "checkin";
  const checkouttype = type === "checkout";
  const [isEditingCheckout, setIsEditingCheckout] = useState(false);

  useEffect(() => {
    if (checkouttype) {
      setIsEditingCheckout(true);
    }
  }, [checkouttype]);

  const handleEditCheckout = () => {
    setIsEditingCheckout(true);
  };
  const saveMissing = async () => {
    saveDataMissing();
  };
  const saveDataMissing = async () => {
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        invId: InventoryId,
        storeId: AppUtils.get(Constants.defualtStore),
      };
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.InventoryMissing,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setMissingModalVisible(false);
          navigation.goBack();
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
  // console.log("cjkz", loanerdata.CheckoutMiles);

  const handleOK = (sig) => {
    // sig is a base64 string like 'data:image/png;base64,...'
    console.log("Signature Captured:", sig);
    setSignature(sig); // store the actual image, not event
  };

  const handleClear = () => {
    if (sigRef.current) {
      sigRef.current.clearSignature();
    }
  };
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <ScrollView>
        <View style={styles.segmentedControlContainer}>
          <CustomSegmentedControl
            values={segmentValues}
            onSelect={handleSelect}
            selectedIndex={selectedIndex}
          />
        </View>
        <CustomImageEditor
          visible={cameraModalVisible}
          onClose={() => setCameraModalVisible(false)}
          onPickImage={handleImageSelected} // Assuming CameraModal uses onPickImage prop
        />
        {dropDownType === "1" && (
          <DropDownNew
            label="Loan To*"
            type={"employeeType"}
            defaultId={loanerdata?.LoanToEmpId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "employeeType")
            }
            data={AppUtils.get(Constants.EmployeeBDC)}
            disabled={!isEditingCheckout}
          />
        )}
        {dropDownType === "2" && (
          <DropdownPicker
            label="Loan To *"
            fetchApi={fetchLeadInfo}
            defaultId={loanerdata?.LoanToLeadNameId}
            fallbackData={allLeads}
            onSelectionChange={(item) => handleDropDownChange(item, "leadType")}
            disabled={!isEditingCheckout}
          />
          // <DropDownElement
          //   label="Loan To*"
          //   type={"leadType"}
          //   defaultId={loanerdata?.LoanToLeadNameId}
          //   onSelectionChange={(value) =>
          //     handleDropDownChange(value, "leadType")
          //   }
          //   data={AppUtils.get(Constants.GetLeadsDdl)}
          //   disabled={!isEditingCheckout}
          // />
        )}
        {dropDownType === "3" && (
          <DropDownNew
            label="Loan To*"
            type={"vendorType"}
            defaultId={loanerdata?.LoanToVendorNameId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "vendorType")
            }
            data={AppUtils.get(Constants.vendor)}
            disabled={!isEditingCheckout}
          />
        )}
        {dropDownType === "4" && (
          <DropDownNew
            label="Loan To*"
            type={"storeType"}
            defaultId={loanerdata?.LoanToStoreNameId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "storeType")
            }
            data={AppUtils.get(Constants.getStores)}
            disabled={!isEditingCheckout}
          />
        )}
        <DropDownNew
          label="Checkout By"
          type={"CheckoutById"}
          defaultId={loanerdata?.CheckoutById || currentUser.EmployeeVendorId}
          onSelectionChange={(value) =>
            handleDropDownChange(value, "CheckoutById")
          }
          data={AppUtils.get(Constants.EmployeeBDC)}
          disabled={!isEditingCheckout}
        />
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="checkout Miles*"
            value={
              textField.CheckoutMiles ||
              loanerdata?.CheckoutMiles?.toString() ||
              miles?.toString()
            }
            onChangeText={(value) => handleChangeText("CheckoutMiles", value)}
            backgroundColor={isEditingCheckout ? "white" : "#ECECEC"}
            editable={isEditingCheckout}
            keyboardType="number-pad"
          />
        </View>
        {errorMessage ? (
          <Text style={{ color: "red", marginHorizontal: 10 }}>
            {errorMessage}
          </Text>
        ) : null}
        <View
          style={[
            styles.ListBox,
            { backgroundColor: isEditingCheckout ? "white" : "#ECECEC" },
          ]}
        >
          <CustomDatePicker
            label="Checkout Date*"
            defaultDateString={loanerdata?.CheckoutDate} // Default date for start date
            onConfirm={(dateTime) => {
              setCheckoutDate(moment(dateTime).toISOString()); // safe for API
            }}
            disabled={!isEditingCheckout}
          />
        </View>
        <DropDownNew
          label="Fuel/EV Level"
          type={"CheckoutGasLevelId"}
          defaultId={loanerdata?.CheckoutGasLevelId}
          onSelectionChange={(value) =>
            handleDropDownChange(value, "CheckoutGasLevelId")
          }
          data={gaslvl}
          disabled={!isEditingCheckout}
        />
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Allowed Miles driven"
            value={loanerdata?.AllowedMilesDriven?.toString() || "150"}
            onChangeText={(value) => handleChangeText("checkinMiles", value)}
            backgroundColor={isEditingCheckout ? "white" : "#ECECEC"}
            editable={isEditingCheckout}
            keyboardType="numeric"
          />
        </View>
        <HorizentallLine />
        <Text style={[appStyles.headingtext, { marginHorizontal: 6 }]}>
          Other Details
        </Text>
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Insurance Company"
            value={loanerdata?.InsuranceCompanyName}
            onChangeText={(value) =>
              handleChangeText("InsuranceCompanyName", value)
            }
            backgroundColor={isEditingCheckout ? "white" : "#ECECEC"}
            editable={isEditingCheckout}
          />
        </View>
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Policy Number"
            value={loanerdata?.InsurancePolicyNumber}
            onChangeText={(value) =>
              handleChangeText("InsurancePolicyNumber", value)
            }
            backgroundColor={isEditingCheckout ? "white" : "#ECECEC"}
            editable={isEditingCheckout}
          />
        </View>
        <View
          style={[
            styles.ListBox,
            { backgroundColor: isEditingCheckout ? "white" : "#ECECEC" },
          ]}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
            }}
          >
            <CustomDatePicker
              label="Insurance Exp Date"
              defaultDateString={loanerdata?.InsuranceExpireDate}
              onConfirm={(dateTime) => {
                setInsuranceExpireDate(moment(dateTime).toISOString());
              }}
              disabled={!isEditingCheckout}
            />
          </View>
        </View>
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Driver Lic#"
            value={loanerdata?.DriverLicenseNumber}
            onChangeText={(value) =>
              handleChangeText("DriverLicenseNumber", value)
            }
            backgroundColor={isEditingCheckout ? "white" : "#ECECEC"}
            editable={isEditingCheckout}
          />
        </View>
        <DropDownNew
          label="Diving Lic State"
          type={"DriverLicenseState"}
          defaultId={loanerdata?.DriverLicenseState}
          onSelectionChange={(value) =>
            handleDropDownChange(value, "DriverLicenseState")
          }
          data={AppUtils.get(Constants.emissionType)}
          disabled={!isEditingCheckout}
        />
        <View
          style={[
            styles.ListBox,
            { backgroundColor: isEditingCheckout ? "white" : "#ECECEC" },
          ]}
        >
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <CustomDatePicker
              label="Driver Lic Exp"
              defaultDateString={loanerdata?.DriverLicenseExpireDate} // Default date for start date
              onConfirm={(dateTime) => {
                setDriverLicenseExpireDate(moment(dateTime).toISOString());
              }}
              disabled={!isEditingCheckout}
            />
          </View>
        </View>
        <View style={appStyles.fieldBox}>
          <CustomTextArea
            label="Checkout Condition Notes"
            value={loanerdata?.CheckoutConditionNotes}
            onChangeText={(value) =>
              handleChangeText("CheckoutConditionNotes", value)
            }
            backgroundColor={isEditingCheckout ? "white" : "#ECECEC"}
            editable={isEditingCheckout}
          />
        </View>
        <View>
          {image ? (
            <TouchableOpacity onPress={handleImagePress} style={styles.browser}>
              <Image
                source={{ uri: image }}
                style={{ height: 200, width: "100%", borderRadius: 16.16 }}
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => setCameraModalVisible(true)}
              style={[
                styles.browser,
                { backgroundColor: isEditingCheckout ? "white" : "#ECECEC" },
              ]}
            >
              <View
                style={{
                  padding: 20,
                  justifyContent: "center",
                  alignItems: "center",
                  alignSelf: "center",
                }}
              >
                <Image
                  style={{ width: 55, height: 46.67 }}
                  source={require("../../assets/image.png")}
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
              </View>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
      <View
        style={{
          flexDirection: "row",
          marginHorizontal: 16,
          justifyContent: "center",
          alignItems: "center",
          marginVertical: 10,
          gap: 10,
        }}
      >
        <TouchableOpacity
          onPress={() => {
            setMissingModalVisible(true);
          }}
        >
          <Text style={[styles.btn, { backgroundColor: "red" }]}>MISSING</Text>
        </TouchableOpacity>
        {isEditingCheckout || checkouttype ? (
          signChecked ? (
            <Text
              style={{
                paddingHorizontal: 10,
                backgroundColor: "#ECECEC",
                paddingVertical: 7,
                fontFamily: "LatoSemibold",
                borderRadius: 8,
              }}
            >
              CHECK OUT
            </Text>
          ) : (
            <TouchableOpacity onPress={saveCheckout}>
              <Text style={styles.btn}>CHECK OUT</Text>
            </TouchableOpacity>
          )
        ) : (
          checkintype && (
            <TouchableOpacity onPress={handleEditCheckout}>
              <Text style={styles.btn}>EDIT CHECK OUT</Text>
            </TouchableOpacity>
          )
        )}
        {isEditingCheckout || checkouttype ? (
          <TouchableOpacity
            onPress={() => {
              if (
                dropDown.employeeType ||
                dropDown.leadType ||
                dropDown.vendorType ||
                dropDown.storeType
              ) {
                setSignatureModalVisible(true);
              } else {
                Alert.alert("Warning", "Please select Loan to DropDown");
              }
            }}
          >
            <Text style={styles.btnsign}>CHECK OUT WITH SIGN</Text>
          </TouchableOpacity>
        ) : (
          <Text
            style={[
              styles.btnsign,
              { backgroundColor: "#ECECEC", color: "black" },
            ]}
          >
            CHECK OUT WITH SIGN
          </Text>
        )}
      </View>
      {/* Missing Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isMissingModalVisible}
        onRequestClose={() => setMissingModalVisible(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
          }}
        >
          <View
            style={{
              backgroundColor: AppColors.lightBlue,
              padding: 20,
              borderRadius: 20,
              width: "90%",
              elevation: 1,
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 2,
              },
              shadowOpacity: 0.1,
              shadowRadius: 3.84,
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <AntDesign name="exclamationcircle" size={22} color="orange" />
              <Text
                style={{
                  fontFamily: "LatoRegular",
                  color: AppColors.purple,
                  marginLeft: 10,
                }}
              >
                Do you want to mark is Missing?
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "flex-end",
                alignItems: "center",
                marginVertical: 10,
              }}
            >
              <TouchableOpacity onPress={() => setMissingModalVisible(false)}>
                <Text
                  style={{
                    borderWidth: 1,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    fontFamily: "LatoRegular",
                    borderRadius: 5,
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveMissing}>
                <Text
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    fontFamily: "LatoSemibold",
                    borderRadius: 5,
                    marginLeft: 10,
                    backgroundColor: AppColors.blue,
                    color: "white",
                  }}
                >
                  Yes, Missing
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <Modal
        animationType="slide"
        transparent={true}
        visible={isSignatureModalVisible}
        onRequestClose={() => setSignatureModalVisible(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
          }}
        >
          <View
            style={{
              backgroundColor: AppColors.lightBlue,
              padding: 20,
              borderRadius: 20,
              width: "90%",
              elevation: 1,
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 2,
              },
              shadowOpacity: 0.1,
              shadowRadius: 3.84,
            }}
          >
            <Text style={styles.label}>Sign here :</Text>
            <View style={styles.signatureWrapper}>
              <View style={styles.signatureBox}>
                <SignatureScreen
                  ref={sigRef}
                  onOK={handleSignatureOK}
                  onEmpty={() => console.log("Empty")}
                  descriptionText="hello"
                  clearText="Clear"
                  confirmText="Save"
                  webStyle={`.m-signature-pad--footer {display: none;}`} // hides default buttons
                />
              </View>

              {/* Clear Button in Top-Right */}
              <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
                <Text>🗑</Text>
              </TouchableOpacity>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginHorizontal: 5,
              }}
            >
              <Checkbox
                value={signChecked}
                onValueChange={(value) => handleCheckboxChange(value)}
                color={signChecked ? AppColors.blue : "gray"}
                style={{ borderRadius: 5 }}
              />
              <Text
                style={{
                  color: "black",
                  paddingHorizontal: 5,
                }}
              >
                By signing this loaner contract, loanee agrees to take a full
                responsibility for the safety and condition of the vehicle in
                this contract. Loanee further agrees that he/she will not under
                any circumstances cede possession of this vehicle to a person
                not stated in this contract. Loanee agrees to bring the vehicle
                back in the same condition and in the event, the condition is
                adversely affected while under loanee's possession, loanee gives
                a personal guarantee and also ensures that his/her insurance
                company (if any) are fully responsibility for reimbursing any
                losses to the loaner in this contract. Loanee further
                understands that any loss of property or life to a third party
                involving loanee or his agents while using this vehicle is
                entirely loanee's responsibility and loaner is held harmless in
                such events and is shielded from any litigation or other adverse
                actions there may be. Loanee must inspect the vehicle prior to
                loaning it and must inform the loaner of any flaws or issues
                that loaner has acquird a knowledge of immediately at the
                contact information of the loaner with a written acknowledgement
                of such communication by loaner.
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                marginHorizontal: 16,
                justifyContent: "center",
                alignItems: "center",
                marginVertical: 10,
                gap: 10,
              }}
            >
              <TouchableOpacity onPress={() => setSignatureModalVisible(false)}>
                <Text style={[styles.btn, { backgroundColor: "red" }]}>
                  CLOSE
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleCheckoutWithSign}>
                <Text style={styles.btn}>CHECK OUT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {loading && <Indicator />}
    </SafeAreaView>
  );
};
const style = `
  .m-signature-pad--footer
  .button {
    background-color: #2563eb; 
    color: #fff;
    border-radius: 4px;
  }
`;
const HorizentallLine = () => {
  return (
    <View
      style={{
        borderBottomWidth: 2,
        borderBottomColor: AppColors.border,
        flex: 1,
        marginVertical: 10,
      }}
    />
  );
};
const styles = StyleSheet.create({
  segmentedControlContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 10,
    backgroundColor: "white",
  },
  ListBox: {
    borderWidth: 0.5,
    borderColor: "gray",
    borderRadius: 10,
    height: 58,
    justifyContent: "center",
    paddingHorizontal: 15,
    marginVertical: 10,
    marginHorizontal: 10,
  },
  browser: {
    width: "95%",
    borderWidth: 1,
    borderRadius: 16.96,
    borderStyle: "dashed",
    borderColor: "rgba(66, 133, 244, 0.52)",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
  },
  btn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    backgroundColor: AppColors.blue,
    color: "white",
    fontFamily: "LatoSemibold",
    borderRadius: 8,
  },
  btnsign: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontFamily: "LatoSemibold",
    borderRadius: 8,
    alignSelf: "center",
    backgroundColor: AppColors.blue,
    color: "white",
  },
  label: {
    fontSize: 14,
    marginBottom: 5,
  },
  signatureBox: {
    borderWidth: 1,
    borderColor: "#ccc",
    height: 180,
    marginBottom: 15,
  },
  signatureWrapper: {
    position: "relative",
    marginBottom: 15,
  },
  clearBtn: {
    position: "absolute",
    top: 5,
    right: 5,
    backgroundColor: "#ef4444",
    padding: 6,
    borderRadius: 6,
  },
});
export default CheckoutBasic;
