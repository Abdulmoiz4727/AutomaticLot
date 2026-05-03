import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import AntDesign from "react-native-vector-icons/AntDesign";
import { SafeAreaView } from "react-native-safe-area-context";
import AppColors from "../../Designables/AppColors";
import appStyles from "../../Styles/appStyles";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import { fetchDataGetApi, fetchDataWithHeader } from "../../Controllers/Api";
import { API, Constants } from "../../Controllers/Constant";
import AppUtils from "../../Helpers/AppUtils";
import Step2General from "./OptionScreen/Step2General";
import Step3Exterior from "./OptionScreen/Step3Exterior";
import Step4Audio from "./OptionScreen/Step4Audio";
import Step5Power from "./OptionScreen/Step5Power";
import Step6Accessories from "./OptionScreen/Step6Accessories";
import Indicator from "../../Helpers/Indicator";
import ToggleSwitchButton from "../../Helpers/ToggleSwitchButton";
import GroupScreen from "./OptionScreen/GroupScreen";
import CategoryScreen from "./OptionScreen/CategoryScreen";

const OptionScreen = ({ navigation, route, handleNextStep }) => {
  const Options = [
    { id: "1", value: "Radio Controls" },
    { id: "2", value: "Climate Control Panel" },
    { id: "3", value: "Steering Wheel Audio Cntrl" },
    { id: "4", value: "Heated Steering Wheel" },
    { id: "5", value: "Navigation" },
    { id: "6", value: "ON-STAR" },
    { id: "7", value: "Rain Sensing Wipers" },
    { id: "8", value: "Bluetooth" },
    { id: "9", value: "THIRD ROW" },
    { id: "10", value: "Telescopic Steering Wheel" },
    { id: "11", value: "Video Screen" },
    { id: "12", value: "Audio/Visual" },
    { id: "13", value: "Turn Signal Arms" },
    { id: "14", value: "Rear Camera" },
    { id: "15", value: "Rear Airbags" },
    { id: "16", value: "Side Airbags" },
    { id: "17", value: "Sun Roof" },
    { id: "18", value: "Third Row Seat" },
    { id: "19", value: "Traction Control" },
    { id: "20", value: "Trip Computer" },
    { id: "21", value: "Memory Seats" },
    { id: "22", value: "Leather Seats" },
    { id: "23", value: "Keyless Entry" },
    { id: "24", value: "Heated Seats" },
    { id: "25", value: "Front Side Airbag" },
    { id: "26", value: "Driver Airbag" },
    { id: "27", value: "Child Seat" },
    { id: "28", value: "Child Safety Door Locks" },
    { id: "29", value: "Backup Camera" },
    { id: "30", value: "Aux Audio Jack" },
    { id: "31", value: "Anti-Lock Brakes" },
    { id: "32", value: "Alarm System" },
    { id: "33", value: "Air Conditioning" },
    { id: "35", value: "Climate Control" },
    { id: "36", value: "Parking Sensors" },
  ];
  const Options3 = [
    { id: "37", value: "L RunningBoard" },
    { id: "38", value: "R RunningBoard" },
    { id: "39", value: "Rv Ladder" },
    { id: "40", value: "Dome Lights" },
    { id: "41", value: "Trailer Hitch" },
    { id: "42", value: "Trailer Hitch Conver" },
    { id: "43", value: "Moon Roof" },
    { id: "44", value: "Sim Top" },
    { id: "45", value: "Power Lift Gate" },
    { id: "46", value: "Tilt Wheel" },
    { id: "47", value: "Chrome Wheels" },
    { id: "75", value: "Panoramic Roof" },
    { id: "77", value: "Alloy Wheels" },
  ];
  const Options4 = [
    { id: "48", value: "Am / Fm CD", isMostImportant: false },
    { id: "49", value: "Radio", isMostImportant: false },
    { id: "50", value: "Stereo", isMostImportant: false },
    { id: "51", value: "CD Changer", isMostImportant: false },
    { id: "52", value: "CD Player", isMostImportant: false },
    { id: "54", value: "Audio/Visual" },
    { id: "53", value: "Cassette Player", isMostImportant: false },
    { id: "78", value: "Aux Ports", isMostImportant: false },
    // { id: "51", value: "BT Audio" },
  ];
  const Options5 = [
    { id: "56", value: "Power Antenna" },
    { id: "57", value: "Power Sunroof" },
    { id: "58", value: "Power Windows" },
    { id: "59", value: "Power Locks" },
    { id: "60", value: "Power Mirrors" },
    { id: "61", value: "Power Driver Seat" },
    { id: "62", value: "Power Passenger Seat" },
    { id: "63", value: "Power Reclining Seats" },
    { id: "64", value: "Power Brakes" },
    { id: "65", value: "Power Seats" },
    { id: "66", value: "Power Steering" },
  ];
  const Options6 = [
    { id: "34", value: "4 x 4" },
    { id: "67", value: "Heads-Up-Display" },
    { id: "68", value: "Headlamp Switch" },
    { id: "69", value: "Instrument Panel" },
    { id: "70", value: "Bedliner" },
    { id: "71", value: "Tonneau Cover" },
    { id: "72", value: "Front Tonneau Cover" },
    { id: "73", value: "Center Tonneau Cover" },
    { id: "74", value: "Rear Tonneau Cover" },
    { id: "76", value: "Steering Wheel Audio" },
    { id: "79", value: "Traction" },
  ];
  const [token, setToken] = useState(null);
  const [currentView, setCurrentView] = useState("first");
  const [responseData, setResponseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [optionsList, setOptionsList] = useState([]);
  const [optionId, setOptionId] = useState(0);
  const [switchbtn, setSwitchBtn] = useState("Dealer Info");
  const [selectedOption, setSelectedOption] = useState("Group");
  const [GetInventory, setGetInventory] = useState([]);

  const [selectedOptionsStep2, setSelectedOptionsStep2] = useState(
    Array(Options.length).fill(false)
  );
  const [selectedOptionsStep3, setSelectedOptionsStep3] = useState(
    Array(Options3.length).fill(false)
  );
  const [selectedOptionsStep4, setSelectedOptionsStep4] = useState(
    Array(Options4.length).fill(false)
  );
  const [selectedOptionsStep5, setSelectedOptionsStep5] = useState(
    Array(Options5.length).fill(false)
  );
  const [selectedOptionsStep6, setSelectedOptionsStep6] = useState(
    Array(Options6.length).fill(false)
  );
  const [textField, setTextField] = useState({
    package1: "",
    package2: "",
    package3: "",
    package4: "",
    package5: "",
    customOption1: "",
    customOption2: "",
    customOption3: "",
    customOption4: "",
    customOption5: "",
  });
  const [checkBox, setCheckBox] = useState({});
  const [starSelected, setStarSelected] = useState({});
  const id = route.params?.id || "";
  const vin = GetInventory.vin;
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      fetchDataFromApi(token);
      InventoryFetch();
    };
    fetchTokenAndData();
  }, []);
  const fetchDataFromApi = async (token) => {
    //changes
    const id = route.params?.id || "";
    try {
      const requestBody = {
        inventoryId: id,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryOptions,
        requestBody,
        token
      );
      console.log("id", id);
      // return;
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data.data;

          setResponseData(responseDataVal);
          setTextField({
            package1: responseDataVal.package1 || "",
            package2: responseDataVal.package2 || "",
            package3: responseDataVal.package3 || "",
            package4: responseDataVal.package4 || "",
            package5: responseDataVal.package5 || "",
            customOption1: responseDataVal.customOption1 || "",
            customOption2: responseDataVal.customOption2 || "",
            customOption3: responseDataVal.customOption3 || "",
            customOption4: responseDataVal.customOption4 || "",
            customOption5: responseDataVal.customOption5 || "",
          });
          // console.log("the options screen", responseDataVal);
          setOptionId(response?.data.data.id);
          setOptionsList(response?.data.data.optionList);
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
  const InventoryFetch = async () => {
    const token = await AppUtils.get(Constants.token);
    const id = route.params?.id || "";
    try {
      const params = { id: id };

      if (!token) {
        console.log("No token found.");
        return null;
      }
      setLoading(true);
      const response = await fetchDataGetApi(API.GetInventory, params, token);
      if (response.status === 200) {
        const result = response.data.data;
        setGetInventory(result);
      } else {
        console.log(response.data.message);
        setLoading(false);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      setLoading(false);
    }
  };
  const saveOption = async () => {
    saveDataApi(token, id);
  };

  const saveDataApi = async (token, id) => {
    const result = responseData;
    try {
      const requestBody = {
        id: optionId,
        inventoryId: id,
        options: Object.entries(checkBox)
          .filter(([key, value]) => value)
          .map(([key, value]) => ({
            name: value,
            id: parseInt(key),
            isMostImportant: starSelected[key] || false,
          })),
        package1: textField.package1,
        package2: textField.package2,
        package3: textField.package3,
        package4: textField.package4,
        package5: textField.package5,
        customOption1: textField.customOption1,
        customOption2: textField.customOption2,
        customOption3: textField.customOption3,
        customOption4: textField.customOption4,
        customOption5: textField.customOption5,
      };
      // console.log("the parameters are", requestBody);
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.AddUpdateInventoryOptions,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const result = response.data;
          Alert.alert("Alert", result.message, [
            {
              text: "OK",
              onPress: () => {
                handleNextStep();
              },
            },
          ]);
        } else {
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
    const checkboxArray = convertCheckboxToArray(checkBox);
    return;
  };
  //GENERAL
  const handleCheckboxChangeStep2 = (selectedIndexes) => {
    if (!Array.isArray(selectedIndexes)) {
      console.error("The provided index is not an array.");
      return;
    }

    const newSelectedOptions = [...selectedOptionsStep2];
    selectedIndexes.forEach((isSelected, index) => {
      if (index < 0 || index >= Options.length) {
        console.error(`Index ${index} is out of bounds for Options4 array.`);
        return;
      }
      newSelectedOptions[index] = isSelected;

      const selectedOption = Options[index];

      setCheckBox((prevCheckbox) => ({
        ...prevCheckbox,
        [selectedOption.id]: isSelected ? selectedOption.value : "",
        isImportant: isSelected ? selectedOption.isImportant : false,
      }));
    });

    setSelectedOptionsStep2(newSelectedOptions);
  };
  //EXTERIOR
  const handleCheckboxChangeStep3 = (selectedIndexes) => {
    if (!Array.isArray(selectedIndexes)) {
      console.error("The provided index is not an array.");
      return;
    }

    const newSelectedOptions = [...selectedOptionsStep3];
    selectedIndexes.forEach((isSelected, index) => {
      if (index < 0 || index >= Options3.length) {
        console.error(`Index ${index} is out of bounds for Options4 array.`);
        return;
      }
      newSelectedOptions[index] = isSelected;

      const selectedOption = Options3[index];

      setCheckBox((prevCheckbox) => ({
        ...prevCheckbox,
        [selectedOption.id]: isSelected ? selectedOption.value : "",
        isImportant: isSelected ? selectedOption.isImportant : false,
      }));
    });

    setSelectedOptionsStep3(newSelectedOptions);
  };
  // AUDIO
  const handleCheckboxChangeStep4 = (selectedIndexes) => {
    if (!Array.isArray(selectedIndexes)) {
      console.error("The provided index is not an array.");
      return;
    }

    const newSelectedOptions = [...selectedOptionsStep4];
    selectedIndexes.forEach((isSelected, index) => {
      if (index < 0 || index >= Options4.length) {
        console.error(`Index ${index} is out of bounds for Options4 array.`);
        return;
      }
      newSelectedOptions[index] = isSelected;

      const selectedOption = Options4[index];

      setCheckBox((prevCheckbox) => ({
        ...prevCheckbox,
        [selectedOption.id]: isSelected ? selectedOption.value : "",
        isImportant: isSelected ? selectedOption.isImportant : false,
      }));
    });

    setSelectedOptionsStep4(newSelectedOptions);
  };
  //POWER
  const handleCheckboxChangeStep5 = (selectedIndexes) => {
    if (!Array.isArray(selectedIndexes)) {
      console.error("The provided index is not an array.");
      return;
    }

    const newSelectedOptions = [...selectedOptionsStep5];
    selectedIndexes.forEach((isSelected, index) => {
      if (index < 0 || index >= Options5.length) {
        console.error(`Index ${index} is out of bounds for Options4 array.`);
        return;
      }
      newSelectedOptions[index] = isSelected;

      const selectedOption = Options5[index];

      setCheckBox((prevCheckbox) => ({
        ...prevCheckbox,
        [selectedOption.id]: isSelected ? selectedOption.value : "",
        isImportant: isSelected ? selectedOption.isImportant : false,
      }));
    });

    setSelectedOptionsStep5(newSelectedOptions);
  };
  //ACCESSORIES
  const handleCheckboxChangeStep6 = (selectedIndexes) => {
    if (!Array.isArray(selectedIndexes)) {
      console.error("The provided index is not an array.");
      return;
    }

    const newSelectedOptions = [...selectedOptionsStep6];
    selectedIndexes.forEach((isSelected, index) => {
      if (index < 0 || index >= Options6.length) {
        console.error(`Index ${index} is out of bounds for Options4 array.`);
        return;
      }
      newSelectedOptions[index] = isSelected;

      const selectedOption = Options6[index];

      setCheckBox((prevCheckbox) => ({
        ...prevCheckbox,
        [selectedOption.id]: isSelected ? selectedOption.value : "",
        isImportant: isSelected ? selectedOption.isImportant : false,
      }));
    });

    setSelectedOptionsStep6(newSelectedOptions);
  };
  const convertCheckboxToArray = (checkbox) => {
    return Object.entries(checkbox)
      .filter(([key, value]) => value)
      .map(([key, value]) => ({
        name: value,
        id: parseInt(key),
        isMostImportant:
          starSelected[Options.findIndex((opt) => opt.id === key)] || false,
      }));
  };

  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };

  const handleStarChange = (optionId, isStarred) => {
    setStarSelected((prev) => ({
      ...prev,
      [optionId]: isStarred,
    }));
  };
  const handleSwitchBtnChange = (value) => {
    console.log("Selected:", value);
    setSwitchBtn(value);
  };
  const handleSelect = (option) => {
    setSelectedOption(option);
  };
  const isGroupSelected = selectedOption === "Group";
  const isCategorySelected = selectedOption === "Category";
  return (
    <View style={appStyles.whiteBG}>
      <View style={{ marginHorizontal: 10, marginVertical: 10 }}>
        <ToggleSwitchButton
          option1="Dealer Info"
          option2="OEM Info"
          onSelect={handleSwitchBtnChange}
          selected={switchbtn}
        />
      </View>
      {switchbtn === "Dealer Info" ? (
        <>
          <ScrollView showsVerticalScrollIndicator={false}>
            {/* PACKAGES */}
            <TouchableOpacity
              onPress={() =>
                setCurrentView(currentView == "first" ? "" : "first")
              }
            >
              <View
                style={[
                  styles.showbar,
                  {
                    backgroundColor:
                      currentView == "first"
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
                        currentView == "first"
                          ? "white"
                          : "rgba(16, 9, 66, 0.37)",
                    },
                  ]}
                >
                  Packages
                </Text>
                <AntDesign
                  name={currentView == "first" ? "caretup" : "caretdown"}
                  size={15}
                  color={
                    currentView == "first" ? "white" : "rgba(16, 9, 66, 0.37)"
                  }
                />
              </View>
            </TouchableOpacity>
            <View>
              {currentView == "first" ? (
                <View style={{ paddingVertical: 20 }}>
                  <View style={appStyles.fieldBox}>
                    <CustomOutlinedTextField
                      label="Package-1"
                      value={textField.package1.toString()}
                      onChangeText={(value) =>
                        handleChangeText("package1", value)
                      }
                    />
                  </View>
                  <View style={appStyles.fieldBox}>
                    <CustomOutlinedTextField
                      label="Package-2"
                      value={textField.package2.toString()}
                      onChangeText={(value) =>
                        handleChangeText("package2", value)
                      }
                    />
                  </View>
                  <View style={appStyles.fieldBox}>
                    <CustomOutlinedTextField
                      label="Package-3"
                      value={textField.package3.toString()}
                      onChangeText={(value) =>
                        handleChangeText("package3", value)
                      }
                    />
                  </View>
                  <View style={appStyles.fieldBox}>
                    <CustomOutlinedTextField
                      label="Package-4"
                      value={textField.package4.toString()}
                      onChangeText={(value) =>
                        handleChangeText("package4", value)
                      }
                    />
                  </View>
                  <View style={appStyles.fieldBox}>
                    <CustomOutlinedTextField
                      label="Package-5"
                      value={textField.package5.toString()}
                      onChangeText={(value) =>
                        handleChangeText("package5", value)
                      }
                    />
                  </View>
                </View>
              ) : null}
            </View>
            {/* GENERAL */}
            <TouchableOpacity
              onPress={() =>
                setCurrentView(currentView == "second" ? "" : "second")
              }
            >
              <View
                style={[
                  styles.showbar,
                  {
                    backgroundColor:
                      currentView == "second"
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
                        currentView == "second"
                          ? "white"
                          : "rgba(16, 9, 66, 0.37)",
                    },
                  ]}
                >
                  General
                </Text>
                <AntDesign
                  name={currentView == "second" ? "caretup" : "caretdown"}
                  size={15}
                  color={
                    currentView == "second" ? "white" : "rgba(16, 9, 66, 0.37)"
                  }
                />
              </View>
            </TouchableOpacity>
            <View>
              {currentView == "second" ? (
                <Step2General
                  selectedOptions={selectedOptionsStep2}
                  Options={Options}
                  handleCheckboxChange={handleCheckboxChangeStep2}
                  selectedOptionList={optionsList}
                  onStarChange={handleStarChange}
                  starSelected={starSelected}
                />
              ) : null}
            </View>
            {/* EXTERIOR OPTONS */}
            <TouchableOpacity
              onPress={() =>
                setCurrentView(currentView == "third" ? "" : "third")
              }
            >
              <View
                style={[
                  styles.showbar,
                  {
                    backgroundColor:
                      currentView == "third"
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
                        currentView == "third"
                          ? "white"
                          : "rgba(16, 9, 66, 0.37)",
                    },
                  ]}
                >
                  Exterior Options
                </Text>
                <AntDesign
                  name={currentView == "third" ? "caretup" : "caretdown"}
                  size={15}
                  color={
                    currentView == "third" ? "white" : "rgba(16, 9, 66, 0.37)"
                  }
                />
              </View>
            </TouchableOpacity>
            <View>
              {currentView == "third" ? (
                <Step3Exterior
                  selectedOptions={selectedOptionsStep3}
                  Options={Options3}
                  handleCheckboxChange={handleCheckboxChangeStep3}
                  selectedOptionList={optionsList}
                  onStarChange={handleStarChange}
                  starSelected={starSelected}
                />
              ) : null}
            </View>
            {/* AUDIO OPTIONS */}
            <TouchableOpacity
              onPress={() =>
                setCurrentView(currentView == "fourth" ? "" : "fourth")
              }
            >
              <View
                style={[
                  styles.showbar,
                  {
                    backgroundColor:
                      currentView == "fourth"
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
                        currentView == "fourth"
                          ? "white"
                          : "rgba(16, 9, 66, 0.37)",
                    },
                  ]}
                >
                  Audio Options
                </Text>
                <AntDesign
                  name={currentView == "fourth" ? "caretup" : "caretdown"}
                  size={15}
                  color={
                    currentView == "fourth" ? "white" : "rgba(16, 9, 66, 0.37)"
                  }
                />
              </View>
            </TouchableOpacity>
            <View>
              {currentView == "fourth" ? (
                <Step4Audio
                  selectedOptions={selectedOptionsStep4}
                  Options={Options4}
                  handleCheckboxChange={handleCheckboxChangeStep4}
                  selectedOptionList={optionsList}
                  onStarChange={handleStarChange}
                  starSelected={starSelected}
                />
              ) : null}
            </View>
            {/* POWER OPTIONS */}
            <TouchableOpacity
              onPress={() =>
                setCurrentView(currentView == "fiveth" ? "" : "fiveth")
              }
            >
              <View
                style={[
                  styles.showbar,
                  {
                    backgroundColor:
                      currentView == "fiveth"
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
                        currentView == "fiveth"
                          ? "white"
                          : "rgba(16, 9, 66, 0.37)",
                    },
                  ]}
                >
                  Power Options
                </Text>
                <AntDesign
                  name={currentView == "fiveth" ? "caretup" : "caretdown"}
                  size={15}
                  color={
                    currentView == "fiveth" ? "white" : "rgba(16, 9, 66, 0.37)"
                  }
                />
              </View>
            </TouchableOpacity>
            <View>
              {currentView == "fiveth" ? (
                <View>
                  <Step5Power
                    selectedOptions={selectedOptionsStep5}
                    Options={Options5}
                    handleCheckboxChange={handleCheckboxChangeStep5}
                    selectedOptionList={optionsList}
                    onStarChange={handleStarChange}
                    starSelected={starSelected}
                  />
                </View>
              ) : null}
            </View>
            {/* ACCESSORIES OPTTIONS */}
            <TouchableOpacity
              onPress={() =>
                setCurrentView(currentView == "sixth" ? "" : "sixth")
              }
            >
              <View
                style={[
                  styles.showbar,
                  {
                    backgroundColor:
                      currentView == "sixth"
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
                        currentView == "sixth"
                          ? "white"
                          : "rgba(16, 9, 66, 0.37)",
                    },
                  ]}
                >
                  Accessories Options
                </Text>
                <AntDesign
                  name={currentView == "sixth" ? "caretup" : "caretdown"}
                  size={15}
                  color={
                    currentView == "sixth" ? "white" : "rgba(16, 9, 66, 0.37)"
                  }
                />
              </View>
            </TouchableOpacity>
            <View>
              {currentView == "sixth" ? (
                <View>
                  <Step6Accessories
                    selectedOptions={selectedOptionsStep6}
                    Options={Options6}
                    handleCheckboxChange={handleCheckboxChangeStep6}
                    selectedOptionList={optionsList}
                    onStarChange={handleStarChange}
                    starSelected={starSelected}
                  />
                </View>
              ) : null}
            </View>
            {/* CUSTOM OPTIONS */}
            <TouchableOpacity
              onPress={() =>
                setCurrentView(currentView == "seventh" ? "" : "seventh")
              }
            >
              <View
                style={[
                  styles.showbar,
                  {
                    backgroundColor:
                      currentView == "seventh"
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
                        currentView == "seventh"
                          ? "white"
                          : "rgba(16, 9, 66, 0.37)",
                    },
                  ]}
                >
                  Custom Options
                </Text>
                <AntDesign
                  name={currentView == "seventh" ? "caretup" : "caretdown"}
                  size={15}
                  color={
                    currentView == "seventh" ? "white" : "rgba(16, 9, 66, 0.37)"
                  }
                />
              </View>
            </TouchableOpacity>
            <View>
              {currentView == "seventh" ? (
                <View style={{ paddingVertical: 20 }}>
                  <View style={appStyles.fieldBox}>
                    <CustomOutlinedTextField
                      label="Custom-1"
                      value={textField.customOption1.toString()}
                      onChangeText={(value) =>
                        handleChangeText("customOption1", value)
                      }
                    />
                  </View>
                  <View style={appStyles.fieldBox}>
                    <CustomOutlinedTextField
                      label="Custom-2"
                      value={textField.customOption2.toString()}
                      onChangeText={(value) =>
                        handleChangeText("customOption2", value)
                      }
                    />
                  </View>
                  <View style={appStyles.fieldBox}>
                    <CustomOutlinedTextField
                      label="Custom-3"
                      value={textField.customOption3.toString()}
                      onChangeText={(value) =>
                        handleChangeText("customOption3", value)
                      }
                    />
                  </View>
                  <View style={appStyles.fieldBox}>
                    <CustomOutlinedTextField
                      label="Custom-4"
                      value={textField.customOption4.toString()}
                      onChangeText={(value) =>
                        handleChangeText("customOption4", value)
                      }
                    />
                  </View>
                  <View style={appStyles.fieldBox}>
                    <CustomOutlinedTextField
                      label="Custom-5"
                      value={textField.customOption5.toString()}
                      onChangeText={(value) =>
                        handleChangeText("customOption5", value)
                      }
                    />
                  </View>
                </View>
              ) : null}
            </View>
          </ScrollView>
          <TouchableOpacity style={styles.button} onPress={saveOption}>
            <Text style={styles.btntext}>SAVE AND NEXT</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <View
            style={{
              flexDirection: "row",
              marginVertical: 10,
              alignItems: "center",
              marginHorizontal: 10,
            }}
          >
            <TouchableOpacity onPress={() => handleSelect("Group")}>
              <Text
                style={{
                  color: isGroupSelected ? AppColors.blue : AppColors.purple,
                  fontWeight: isGroupSelected ? "bold" : "normal",
                  textDecorationLine: isGroupSelected ? "underline" : "normal",
                  fontFamily: "LatoBold",
                  fontSize: 15,
                }}
              >
                Group
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleSelect("Category")}>
              <Text
                style={{
                  color: isCategorySelected ? AppColors.blue : AppColors.purple,
                  fontWeight: isCategorySelected ? "bold" : "normal",
                  textDecorationLine: isCategorySelected
                    ? "underline"
                    : "normal",
                  fontSize: 15,
                  fontFamily: "LatoBold",
                  paddingLeft: 10,
                }}
              >
                Category
              </Text>
            </TouchableOpacity>
          </View>

          {isGroupSelected ? (
            <GroupScreen vin={vin} />
          ) : (
            <CategoryScreen vin={vin} />
          )}
        </>
      )}
      {loading && <Indicator />}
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
    marginVertical: 2,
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
  ListBox: {
    borderWidth: 1,
    borderColor: "gray",
    borderRadius: 10,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 20,
    marginBottom: 15,
    marginHorizontal: 20,
  },
  text: {
    fontSize: 18,
    color: AppColors.purple,
    fontFamily: "LatoRegular",
  },
});
export default OptionScreen;
