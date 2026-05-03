import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import AntDesign from "react-native-vector-icons/AntDesign";
import AppColors from "../../Designables/AppColors";
import BackArrow from "../../Helpers/BackArrow";
import Checkbox from "expo-checkbox";
import appStyles from "../../Styles/appStyles";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import DropDownNew from "../../Helpers/DropDownNew";
import AppUtils from "../../Helpers/AppUtils";
import { API, Constants } from "../Constant";
import SwitchButtonWithText from "../../Designables/SwitchButtonWithText";
import GetCommonApi from "../../Helpers/GetCommonApi";
import { fetchDataGetApi, fetchDataPostApi, fetchDataWithHeader } from "../Api";
import MultiSelect from "react-native-multiple-select";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import TextFieldDropdown from "../../Helpers/TextFieldDropdown";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";

const AddVender = ({ navigation }) => {
  const [currentView, setCurrentView] = useState("First");
  const [loading, setLoading] = useState();
  const token = AppUtils.get(Constants.token);
  const [responseData, setResponseData] = useState("");
  const [vendorName, setVendorName] = useState([]);
  const [textField, setTextField] = useState({
    venderName: "",
    venderId: 0,
    workPhone: "" || vendorName?.workPhone,
    Homephone: "",
    Email: "",
    ein: "",
  });
  const [onReset, setOnReset] = useState(false);
  const [dropDownMulti, setDropDownMulti] = useState({
    assignedVendorCategories: {},
  });
  const [dropdown, setDropDown] = useState({
    VendorCategory: "",
    Method: "",
  });
  const [physicalAddress, setPhysicalAddress] = useState({
    street: "",
    zip: "",
    city: "",
    state: "",
    country: "",
  });
  const [mailingAddress, setMailingAddress] = useState({
    street: "",
    zip: "",
    city: "",
    state: "",
    country: "",
  });
  const [sameas, setSameas] = useState(false);
  const [isLogin, setIsLogin] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isGlobal, setIsGlobal] = useState(false);
  const [isPhysical, setIsPhysical] = useState(true);
  const [isFTPVendor, setIsFTPVendor] = useState(false);
  const [isMailing, setIsMailing] = useState(false);
  const [switchbtn, setSwitchBtn] = useState(true);

  const fetchVendorName = async (vendorId) => {
    try {
      const requestBody = {
        vendorId: vendorId,
      };
      console.log("Request Body:", requestBody);
      setLoading(true);
      const response = await fetchDataGetApi(API.GetVendor, requestBody, token);
      if (response?.success && response.status === 200) {
        const responseDataVal = response.data;
        setVendorName(responseDataVal.data || []);
        console.log("Vendor Name:", vendorName);
      } else {
        Alert.alert("Error", response?.data?.message || "An error occurred");
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      Alert.alert("Error", "Failed to fetch server images");
    } finally {
      setLoading(false);
    }
  };
  const saveVender = () => {
    const workPhone = textField.workPhone || vendorName?.workPhone;

    const assignedCategories =
      dropDownMulti.assignedVendorCategories &&
      Array.isArray(dropDownMulti.assignedVendorCategories) &&
      dropDownMulti.assignedVendorCategories.length > 0
        ? dropDownMulti.assignedVendorCategories
        : vendorName?.assignedVendorCategories;

    if (
      !Array.isArray(assignedCategories) ||
      assignedCategories.length === 0 ||
      !textField.venderName ||
      !workPhone
    ) {
      Alert.alert("Alert", "Please fill all the required fields");
      return;
    }

    fetchDataFromApi(token);
  };
  const fetchDataFromApi = async (token) => {
    try {
      const id = textField.venderId || 0;
      const requestBody = {
        isGlobal: !!(isGlobal || vendorName?.isGlobal),
        isHidden: !!(isHidden || vendorName?.isHidden),
        id: id,
        isFTPVendor: !!(isFTPVendor || vendorName?.isFTPVendor),
        vendorType: switchbtn || vendorName?.vendorType,
        createLogin: !!(isLogin || vendorName?.createLogin),
        isConfigured: false, // fixed from "" to boolean
        name: textField.venderName || vendorName?.name || "",
        workPhone: textField.workPhone || vendorName?.workPhone || "",
        homePhone: textField.Homephone || vendorName?.homePhone || "",
        email: textField.Email || vendorName?.email || "",
        preferredContactMethod:
          typeof dropdown.Method === "number"
            ? dropdown.Method
            : vendorName?.preferredContactMethod || 0,
        SSN: textField.ein || vendorName?.SSN || "",
        Document: "", // assumed not required
        isPhysical: !!(isPhysical || vendorName?.isPhysical),
        isMailing: !!(isMailing || vendorName?.isMailing),
        address1: physicalAddress.street || vendorName?.address1 || "",
        zip1: physicalAddress.zip || vendorName?.zip1 || "",
        city1: physicalAddress.city || vendorName?.city1 || "",
        state1: physicalAddress.state || vendorName?.state1 || 0,
        sameAsPhysical: !!sameas,
        address2: mailingAddress.street || vendorName?.address2 || "",
        zip2: mailingAddress.zip || vendorName?.zip2 || "",
        city2: mailingAddress.city || vendorName?.city2 || "",
        state2: mailingAddress.state || vendorName?.state2 || 0,
        assignedVendorCategories: Array.isArray(
          dropDownMulti.assignedVendorCategories ||
            vendorName?.assignedVendorCategories
        )
          ? dropDownMulti.assignedVendorCategories.map(Number)
          : vendorName?.assignedVendorCategories || [],
        country1: physicalAddress.country || vendorName?.country1 || 1,
        country2: mailingAddress.country || vendorName?.country2 || 1,
        assignedGroupStores: [4],
      };
      setLoading(true);
      const apiUrl = id === 0 ? API.AddVendor : API.UpdateVendor;

      console.log("Request body:", requestBody);
      const response = await fetchDataPostApi(apiUrl, requestBody, token);
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setResponseData(responseDataVal);
          AppUtils.set("lastVendorResponse", responseDataVal?.data);
          console.log("Response data:", responseDataVal);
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
          Alert.alert("Error", response.data.message);
        }
      } else {
        console.log("Response error:", response?.error);
        Alert.alert("Error", response?.error || "An error occurred");
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Failed to process request"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ backgroundColor: "white", flex: 1 }}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Vender</Text>
      </View>
      <View style={{ flex: 1 }}>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
          }}
          keyboardShouldPersistTaps="handled"
        >
          {/* <ScrollView> */}
          <TouchableOpacity
            onPress={() =>
              setCurrentView(currentView == "First" ? "" : "First")
            }
          >
            <View
              style={[
                styles.showbar,
                {
                  backgroundColor:
                    currentView == "First" ? "#4285F4" : "rgba(16, 9, 66, 0.2)",
                },
              ]}
            >
              <Text
                style={[
                  styles.showbartext,
                  {
                    color:
                      currentView == "First"
                        ? "white"
                        : "rgba(16, 9, 66, 0.37)",
                  },
                ]}
              >
                Personal Details
              </Text>
              <AntDesign
                name={currentView == "First" ? "caretup" : "caretdown"}
                size={15}
                color={
                  currentView == "First" ? "white" : "rgba(16, 9, 66, 0.37)"
                }
              />
            </View>
          </TouchableOpacity>
          {currentView == "First" && (
            <PersonalDetails
              textField={textField}
              setTextField={setTextField}
              dropdown={dropdown}
              setDropDown={setDropDown}
              dropDownMulti={dropDownMulti}
              setDropDownMulti={setDropDownMulti}
              onReset={onReset}
              setOnReset={setOnReset}
              switchbtn={switchbtn}
              setSwitchBtn={setSwitchBtn}
              isLogin={isLogin}
              setIsLogin={setIsLogin}
              isHidden={isHidden}
              setIsHidden={setIsHidden}
              isGlobal={isGlobal}
              setIsGlobal={setIsGlobal}
              fetchVendorName={fetchVendorName}
              vendorName={vendorName}
              isFTPVendor={isFTPVendor}
              setIsFTPVendor={setIsFTPVendor}
            />
          )}
          <TouchableOpacity
            onPress={() =>
              setCurrentView(currentView == "Second" ? "" : "Second")
            }
          >
            <View
              style={[
                styles.showbar,
                {
                  backgroundColor:
                    currentView == "Second"
                      ? "#4285F4"
                      : "rgba(16, 9, 66, 0.2)",
                },
              ]}
            >
              <Text
                style={[
                  styles.showbartext,
                  {
                    color:
                      currentView == "Second"
                        ? "white"
                        : "rgba(16, 9, 66, 0.37)",
                  },
                ]}
              >
                Address Information
              </Text>
              <AntDesign
                name={currentView == "Second" ? "caretup" : "caretdown"}
                size={15}
                color={
                  currentView == "Second" ? "white" : "rgba(16, 9, 66, 0.37)"
                }
              />
            </View>
          </TouchableOpacity>
          {currentView == "Second" && (
            <AddressInformation
              setTextField={setTextField}
              setDropDown={setDropDown}
              setSwitchBtn={setSwitchBtn}
              sameas={sameas}
              isPhysical={isPhysical}
              isMailing={isMailing}
              setSameas={setSameas}
              setIsPhysical={setIsPhysical}
              setIsMailing={setIsMailing}
              physicalAddress={physicalAddress}
              setPhysicalAddress={setPhysicalAddress}
              mailingAddress={mailingAddress}
              setMailingAddress={setMailingAddress}
              vendorName={vendorName}
            />
          )}
          {/* </ScrollView> */}
        </KeyboardAwareScrollView>
        {/* </View> */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "center",
            marginVertical: 10,
            gap: 10,
            alignItems: "center",
          }}
        >
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text
              style={[
                styles.btntext,
                {
                  color: AppColors.black,
                  backgroundColor: "white",
                  borderWidth: 1,
                },
              ]}
            >
              Cancel
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={saveVender}>
            <Text style={styles.btntext}>Save And Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};
const PersonalDetails = ({
  dropDownMulti,
  setDropDownMulti,
  onReset,
  setOnReset,
  setDropDown,
  setTextField,
  setSwitchBtn,
  isLogin,
  setIsLogin,
  isHidden,
  setIsHidden,
  isGlobal,
  setIsGlobal,
  fetchVendorName,
  vendorName,
  textField,
  isFTPVendor,
  setIsFTPVendor,
}) => {
  const method = [
    { key: "1", value: "None" },
    { key: "2", value: "Text" },
    { key: "3", value: "Email" },
  ];
  const [isLoading, setIsLoading] = useState(true);
  const [vendorCategories, setVendorCategories] = useState([]);
  const token = AppUtils.get(Constants.token);
  const [emailError, setEmailError] = useState("");
  const data = AppUtils.get(Constants.currentUser);
  const userType = data.UserType;
  useEffect(() => {
    if (
      vendorName &&
      vendorName.isGlobal !== undefined &&
      vendorName.isHidden !== undefined
    ) {
      setIsGlobal(vendorName.isGlobal);
      setIsHidden(vendorName.isHidden);
    }
    if (vendorName && vendorName.vendorType !== undefined) {
      setSwitchBtn(vendorName.vendorType);
    }
  }, [vendorName]);

  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({ ...prevState, [type]: value.key }));
  };
  const handleSwitchBtnChange = (value) => {
    setSwitchBtn(value);
  };

  useEffect(() => {
    getVendorCategoryData();
    getVendorName();
  }, []);
  const getVendorCategoryData = async () => {
    try {
      setIsLoading(true);
      const data = await GetCommonApi(
        API.GetVendorCategoies,
        {},
        "GetVendorCategoies"
      );
      if (data) {
        const response = data.data;
        const transformedModuleData =
          response.map((item) => ({
            key: item.id,
            value: item.name,
          })) || [];
        setVendorCategories(transformedModuleData);
        AppUtils.set(Constants.GetVendorCategoies, transformedModuleData);
      }
    } catch (error) {
      console.error("Error fetching vendor categories:", error);
    } finally {
      setIsLoading(false);
    }
  };
  const getVendorName = async () => {
    const data = await GetCommonApi(API.GetVendorList, {}, "GetVendorList");
    if (data) {
      const response = data.data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.GetVendorList, transformedModuleData);
    }
  };
  const handleDropDownChangeMulti = (field, selectedItems) => {
    const selectedKeys = selectedItems.map((item) => item.key);
    const selectedValues = selectedItems.map((item) => item.value);
    console.log("Selected items for only keys", field, selectedKeys);
    setDropDownMulti((prevState) => ({
      ...prevState,
      [field]: selectedKeys,
    }));
  };
  const getSelectedItemsAsArray = (field) => {
    const data = dropDownMulti[field];
    return Object.values(data);
  };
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
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };
  const handleChangeTextEmail = (field, value) => {
    if (field === "Email") {
      if (!validateEmail(value)) {
        setEmailError("Please enter a valid email!");
      } else {
        setEmailError("");
      }
    }
    setTextField((prev) => ({ ...prev, email: value }));
  };
  return (
    <KeyboardAwareScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        flexGrow: 1,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ paddingVertical: 10, backgroundColor: "white" }}>
        {userType === "1" && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginHorizontal: 10,
              marginVertical: 10,
              justifyContent: "space-between",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Checkbox
                value={isGlobal}
                onValueChange={(value) => setIsGlobal(value)}
                color={isGlobal ? "#448AFF" : "gray"}
                style={{ borderRadius: 5 }}
              />
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "LatoSemibold",
                  marginLeft: 8,
                  color: isFTPVendor ? "gray" : AppColors.purple,
                }}
              >
                Is Global
              </Text>
            </View>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <Checkbox
                value={isHidden}
                onValueChange={(value) => setIsHidden(value)}
                color={isHidden ? "#448AFF" : "gray"}
                style={{ borderRadius: 5 }}
              />
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "LatoSemibold",
                  marginLeft: 8,
                  color: AppColors.purple,
                }}
              >
                Is Hidden
              </Text>
            </View>
          </View>
        )}
        <View>
          <Text style={styles.textStyleNormal}>Vendor Type:</Text>
          <View style={styles.switchView}>
            <SwitchButtonWithText
              initialState={vendorName?.vendorType || true}
              ON="Bussiness"
              OFF="Individual"
              onToggle={handleSwitchBtnChange}
              ButtonWidth="22%"
              left="73%"
              switchWidth={105}
              switchHeight={25.5}
              backgroundColor="#4285F4"
            />
          </View>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginHorizontal: 20,
            marginVertical: 10,
          }}
        >
          <Checkbox
            value={isLogin}
            onValueChange={(value) => setIsLogin(value)}
            color={isLogin ? "#448AFF" : "gray"}
            style={{ borderRadius: 5 }}
          />
          <Text
            style={{
              fontSize: 16,
              fontFamily: "LatoSemibold",
              marginLeft: 8,
            }}
          >
            Create Vendor Login
          </Text>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            {!isLoading && (
              <MultiSelectDropDown
                data={vendorCategories}
                name={"Vendor Category*"}
                onSelect={(item) =>
                  handleDropDownChangeMulti("assignedVendorCategories", item)
                }
                // selectedValue={getSelectedItemsAsArray(
                //   "assignedVendorCategories"
                // )}
                selectedValue={vendorName?.assignedVendorCategories}
                onReset={onReset}
                setOnReset={setOnReset}
              />
            )}
          </View>
        </View>
        <TextFieldDropdown
          label="Vender Name*"
          placeholder="Vendor Name or select matching vendor ....."
          data={AppUtils.get(Constants.GetVendorList) || []}
          onChangeText={({ id, value }) => {
            setTextField((prev) => ({
              ...prev,
              venderId: id,
              venderName: value,
            }));
            if (id !== 0) {
              fetchVendorName(id);
            }
          }}
        />

        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Office phone*"
            value={textField.workPhone || vendorName?.workPhone}
            onChangeText={(text) => handleFormattedChange(text, "workPhone")}
            keyboardType="numeric"
            maxLength={14}
          />
        </View>
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Home Phone"
            value={textField.Homephone || vendorName?.homePhone}
            onChangeText={(text) => handleFormattedChange(text, "Homephone")}
            // onChangeText={(value) => handleChangeText("Homephone", value)}
            keyboardType="numeric"
            maxLength={14}
          />
        </View>
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Email"
            value={vendorName?.email}
            onChangeText={(value) => handleChangeTextEmail("Email", value)}
            keyboardType="email-address"
          />
          {emailError && (
            <Text style={{ color: "red", fontSize: 16 }}>{emailError}</Text>
          )}
        </View>
        <DropDownNew
          label="Preferred Contact Method"
          type={"Method"}
          defaultId={vendorName.preferredContactMethod || 3}
          onSelectionChange={(value) => handleDropDownChange(value, "Method")}
          data={method}
        />
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="EIN #"
            value={vendorName?.SSN}
            onChangeText={(value) => handleChangeText("ein", value)}
          />
        </View>
      </View>
    </KeyboardAwareScrollView>
  );
};
const AddressInformation = ({
  sameas,
  setSameas,
  isMailing,
  isPhysical,
  setIsPhysical,
  setIsMailing,
  physicalAddress,
  mailingAddress,
  setPhysicalAddress,
  setMailingAddress,
  vendorName,
}) => {
  const handleChangeText = (field, value, type) => {
    const setAddress =
      type === "physical" ? setPhysicalAddress : setMailingAddress;
    setAddress((prev) => ({ ...prev, [field]: value }));
  };

  // Copy physical address to mailing when checkbox is toggled
  const handleSameAsPhysicalToggle = (value) => {
    setSameas(value);
    if (value) {
      setMailingAddress({ ...physicalAddress });
    }
  };
  const handleDropDownChange = (value, type, addressType) => {
    const setAddress =
      addressType === "physical" ? setPhysicalAddress : setMailingAddress;
    setAddress((prevState) => ({ ...prevState, [type]: value.key }));
    if (sameas && addressType === "physical") {
      setMailingAddress((prevState) => ({ ...prevState, [type]: value.key }));
    }
  };
  useEffect(() => {
    getCountryData();
  }, []);
  const getCountryData = async () => {
    const data = await GetCommonApi(API.GetCountries, {}, "GetFuelTypes");
    if (data) {
      const response = data.data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.GetCountries, transformedModuleData);
    }
  };
  return (
    <KeyboardAwareScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{
        flexGrow: 1,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={{ padding: 20 }}>
        <View
          style={{
            flexDirection: "row",
            width: 270,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Checkbox
              value={isPhysical}
              onValueChange={(value) => setIsPhysical(value)}
              color={isPhysical ? "#448AFF" : "gray"}
              style={{ borderRadius: 5 }}
            />
            <Text style={styles.checkboxLabel}>Physical</Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Checkbox
              value={isMailing}
              onValueChange={(value) => setIsMailing(value)}
              color={isMailing ? "#448AFF" : "gray"}
              style={{ borderRadius: 5 }}
            />
            <Text style={styles.checkboxLabel}>Mailing</Text>
          </View>
        </View>
      </View>
      {isPhysical ? (
        <View>
          <Text
            style={{
              fontSize: 20,
              fontFamily: "LatoBold",
              marginHorizontal: 20,
              marginVertical: 10,
            }}
          >
            Physical
          </Text>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Street Address"
              value={
                vendorName.address1
                  ? vendorName.address1
                  : physicalAddress.street
              }
              onChangeText={(value) =>
                handleChangeText("street", value, "physical")
              }
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Zip Code"
              value={vendorName.zip1 ? vendorName.zip1 : physicalAddress.zip}
              onChangeText={(value) =>
                handleChangeText("zip", value, "physical")
              }
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="City"
              value={vendorName.city1 ? vendorName.city1 : physicalAddress.city}
              onChangeText={(value) =>
                handleChangeText("city", value, "physical")
              }
            />
          </View>
          <DropDownNew
            label="State"
            type={"State"}
            defaultId={
              vendorName.state1 ? vendorName.state1 : physicalAddress.state
            }
            onSelectionChange={(value) =>
              handleDropDownChange(value, "State", "physical")
            }
            data={AppUtils.get(Constants.emissionType)}
          />
          {/* <DropDownNew
            label="Country"
            type={"countries"}
            defaultId={
              vendorName.country1
                ? vendorName.country1
                : physicalAddress.country
            }
            onSelectionChange={(value) =>
              handleDropDownChange(value, "countries", "physical")
            }
            data={AppUtils.get(Constants.GetCountries)}
          /> */}
        </View>
      ) : null}
      {isMailing ? (
        <View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginHorizontal: 20,
            }}
          >
            <Text
              style={{
                fontSize: 20,
                fontFamily: "LatoBold",
                marginVertical: 10,
              }}
            >
              Mailing
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Checkbox
                value={sameas}
                onValueChange={(value) => handleSameAsPhysicalToggle(value)}
                color={sameas ? "#448AFF" : "gray"}
                style={{ borderRadius: 5 }}
              />
              <Text style={styles.checkboxLabel}>Same as physical</Text>
            </View>
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Street Address"
              value={
                vendorName.address2
                  ? vendorName.address2
                  : mailingAddress.street
              }
              editable={!sameas}
              onChangeText={(value) =>
                handleChangeText("street", value, "mailing")
              }
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Zip Code"
              value={vendorName.zip2 ? vendorName.zip2 : mailingAddress.zip}
              editable={!sameas}
              onChangeText={(value) =>
                handleChangeText("zip", value, "mailing")
              }
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="City"
              value={vendorName.city2 ? vendorName.city2 : mailingAddress.city}
              editable={!sameas}
              onChangeText={(value) =>
                handleChangeText("city", value, "mailing")
              }
            />
          </View>
          <DropDownNew
            label="State"
            type={"State"}
            defaultId={
              vendorName.state2 ? vendorName.state2 : mailingAddress.state
            }
            onSelectionChange={(value) =>
              handleDropDownChange(value.key, "State", "mailing")
            }
            data={AppUtils.get(Constants.emissionType)}
          />
          {/* <DropDownNew
            label="Country"
            type={"countries"}
            defaultId={
              vendorName.country2 ? vendorName.country2 : mailingAddress.country
            }
            onSelectionChange={(value) =>
              handleDropDownChange(value, "countries", "mailing")
            }
            data={AppUtils.get(Constants.GetCountries)}
          /> */}
        </View>
      ) : null}
    </KeyboardAwareScrollView>
  );
};
const MultiSelectDropDown = ({ data, name, onSelect, selectedValue }) => {
  const [selectedItems, setSelectedItems] = useState(selectedValue || []);

  useEffect(() => {
    if (selectedValue) {
      setSelectedItems(selectedValue);
    }
  }, [selectedValue]);

  const onSelectedItemsChange = (selected) => {
    setSelectedItems(selected);
    if (onSelect && data) {
      const selectedObjects = data.filter((item) =>
        selected.includes(item.key)
      );
      onSelect(selectedObjects);
    }
  };

  return (
    <View>
      <MultiSelect
        items={
          data ? data.map((item) => ({ id: item.key, name: item.value })) : []
        }
        uniqueKey="id"
        onSelectedItemsChange={onSelectedItemsChange}
        selectedItems={selectedItems}
        selectText={`${name}`}
        searchInputPlaceholderText="Search items..."
        tagRemoveIconColor="#ccc"
        tagBorderColor="#ccc"
        tagTextColor="#000"
        hideDropdown={false}
        selectedItemIconColor="#000"
        selectedItemTextColor="#000"
        itemTextColor="#000"
        displayKey="name"
        altFontFamily="LatoRegular"
        itemFontFamily="LatoRegular"
        itemFontSize={16}
        searchInputStyle={styles.searchInput}
        submitButtonText="Done"
        styleDropdownMenu={styles.dropdownMenu}
        styleDropdownMenuSubsection={styles.dropdownMenuSubsection}
        styleIndicator={{
          width: 30,
          height: 30,
          alignItems: "center",
          justifyContent: "center",
          marginRight: -14,
        }}
        renderDropdownIcon={() => (
          <MaterialCommunityIcons
            name="close"
            size={18}
            color="black"
            opacity={0.5}
          />
        )}
        styleListContainer={styles.listContainer}
        styleItemsContainer={styles.itemsContainer}
        styleSelectorContainer={styles.selectorContainer}
        dropdownTextStyle={styles.dropdownText}
        dropdownListTextStyle={styles.dropdownListText}
        submitButtonColor={AppColors.blue}
      />
    </View>
  );
};
const styles = StyleSheet.create({
  showbartext: {
    fontSize: 18,
    fontFamily: "LatoBold",
    color: AppColors.white,
  },
  showbar: {
    flexDirection: "row",
    height: 52,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginVertical: 5,
  },
  textStyleNormal: {
    fontFamily: "LatoBold",
    fontSize: 16,
    color: "gray",
    marginHorizontal: 10,
    marginTop: 10,
  },
  switchView: {
    marginVertical: 10,
    marginHorizontal: 10,
  },
  checkboxLabel: {
    fontSize: 16,
    fontFamily: "LatoSemibold",
    marginLeft: 5,
  },
  button: {
    justifyContent: "center",
    alignItems: "center",
  },
  btntext: {
    color: "white",
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 15,
    backgroundColor: AppColors.blue,
  },
  dropDownInner: {
    marginVertical: 5,
    marginHorizontal: 10,
    justifyContent: "space-between",
    flexDirection: "row",
  },
  dropDownContainer: {
    flex: 1,
  },
  dropdownMenu: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "white",
    height: 56,
  },
  dropdownMenuSubsection: {
    backgroundColor: "white",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  listContainer: {
    backgroundColor: "white",
  },
  itemsContainer: {
    maxHeight: 200,
    backgroundColor: "#EDF3FE",
  },
  selectorContainer: {
    borderWidth: 0.5,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 8,
    backgroundColor: "transparent",
  },
});
export default AddVender;
