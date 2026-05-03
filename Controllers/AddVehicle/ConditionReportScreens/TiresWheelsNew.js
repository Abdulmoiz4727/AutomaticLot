import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Alert,
  Linking,
} from "react-native";
import React, { useState, useEffect } from "react";
import appStyles from "../../../Styles/appStyles";
import CustomOutlinedTextField from "../../../Designables/CustomOutlinedTextField";
import AppColors from "../../../Designables/AppColors";
import DropDownNew from "../../../Helpers/DropDownNew";
import AppUtils from "../../../Helpers/AppUtils";
import { Constants } from "../../Constant";
import * as ImagePicker from "expo-image-picker";
import AntDesign from "@expo/vector-icons/AntDesign";
import {
  fetchDataGetApi,
  fetchDataPostApi,
  fetchDataWithHeader,
  postDataWithImage,
} from "../../Api";
import { API } from "../../Constant";
import { useIsFocused } from "@react-navigation/native";
import useImmediateState from "../../../Helpers/useImmediateState";
import Indicator from "../../../Helpers/Indicator";
import Checkbox from "expo-checkbox";
import CameraModal from "../../../Helpers/CameraModal";
import CustomImageEditor from "../../../Components/CustomImageEditor";

const TiresWheelsNew = ({ route, handleNextStep }) => {
  const [token, setToken] = useState();
  const [responseData, setResponseData] = useState();
  const [initidalDataTop, setInitidalDataTop] = useState({});
  const [selectedData1, setSelectedData1] = useImmediateState({});
  const [selectedData2, setSelectedData2] = useImmediateState({});
  const [selectedData3, setSelectedData3] = useImmediateState({});
  const [selectedData4, setSelectedData4] = useImmediateState({});
  const [selectedData5, setSelectedData5] = useImmediateState({});
  const [selectedData6, setSelectedData6] = useImmediateState({});
  const [selectedData7, setSelectedData7] = useImmediateState({});
  const [selectedData8, setSelectedData8] = useImmediateState({});
  const [selectedData9, setSelectedData9] = useImmediateState({});
  const [responseDrop, setResponseDrop] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataVal, setDataVal] = useState();
  const id = route.params?.id || "";
  const crCoreId = route.params?.crCoreId || "";
  const isFocused = useIsFocused();
  const [selectedIndex1, setSelectedIndex1] = useImmediateState(0);
  const [selectedIndex2, setSelectedIndex2] = useImmediateState(0);
  // const [selectedIndex3, setSelectedIndex3] = useState(0);
  const [isPublicAll, setIsPublicAll] = useState(false);
  const [isPublic, setIsPublic] = useState({
    leftFront: false,
    leftRear: false,
    rightFront: false,
    rightRear: false,
    lfWheel: false,
    lrWheel: false,
    rfWheel: false,
    rrWheel: false,
    spTire: false,
  });
  const [psiErrors, setPsiErrors] = useState({
    leftFront: { before: "", after: "" },
    leftRear: { before: "", after: "" },
    rightFront: { before: "", after: "" },
    rightRear: { before: "", after: "" },
  });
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
  useEffect(() => {
    // console.log("selectedData1 updated:", selectedData1);
  }, [selectedData1]);
  const fetchDataFromApi = async (token) => {
    try {
      const requestBody = {
        inventoryId: id,
        crCoreId: crCoreId,
      };
      const requestBody1 = {
        inventoryId: id,
        crCoreId: crCoreId,
      };
      setLoading(true);
      const [response, response1] = await Promise.all([
        fetchDataGetApi(API.GetInventoryTireWheel, requestBody, token),
        fetchDataGetApi(API.GetTireWheelComponents, requestBody1, token),
      ]);

      if (response?.success && response1?.success) {
        if (response.status === 200 && response1.status === 200) {
          const responseDataVal = response.data.data;
          // console.log({ responseDataVal });
          setResponseData(responseDataVal);
          setDataVal(responseDataVal);
          setInitidalDataTop(responseDataVal[0] || {});
          setSelectedData1(responseDataVal[0] || {});
          setSelectedData2(responseDataVal[1] || {});
          setSelectedData3(responseDataVal[2] || {});
          setSelectedData4(responseDataVal[3] || {});
          setSelectedData5(responseDataVal[4] || {});
          setSelectedData6(responseDataVal[5] || {});
          setSelectedData7(responseDataVal[6] || {});
          setSelectedData8(responseDataVal[7] || {});
          setSelectedData9(responseDataVal[8] || {});
          setResponseDrop(response1.data.data || []);
          setDropDown({
            depthId: responseDataVal.depthId,
            brandId: responseDataVal.brandId,
            materialTypeId: responseDataVal.materialTypeId,
            spareTypeId: responseDataVal.spareTypeId,
          });
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage.",
          );
          alert(response.data.message);
        }
      } else {
        console.log("Response error:", response?.error || response1?.error);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  const newData = responseDrop.map((component) => ({
    key: `${component.Id}`,
    value: component.Name?.trim() || "Unknown Component",
  }));
  const [dropDown, setDropDown] = useState({
    depthId: "",
    brandId: "",
    materialTypeId: "",
    spareTypeId: "",
  });
  const [textField, setTextField] = useState({
    psiBefore: "",
    psiAfter: "",
    actualSize: "",
    oeSize: "",
    notes: "",
  });
  const handleCheckboxChange = (value, type) => {
    if (!type) {
      // This is the "Is Public All" checkbox
      setIsPublicAll(value);
      setIsPublic({
        leftFront: value,
        leftRear: value,
        rightFront: value,
        rightRear: value,
        lfWheel: value,
        lrWheel: value,
        rfWheel: value,
        rrWheel: value,
        spTire: value,
      });
    } else {
      // Individual checkbox changes
      setIsPublic((prevState) => ({
        ...prevState,
        [type]: value,
      }));
    }
  };
  const handleDropDownChange = (value, type, selectedIndex) => {
    console.log("The value and type", value, type);

    // ✅ Auto-select tire condition when depth changes
    if (type === "depthId") {
      const selectedDepth = value?.value;

      let conditionId = null;
      if (
        selectedDepth === "New" ||
        selectedDepth === "4/32'' to 7/32''" ||
        selectedDepth === "More then 7/32''"
      ) {
        conditionId = 1; // ✅ Good
      } else if (selectedDepth === "Less then 4/32''") {
        conditionId = 3; // ❌ Bad
      } else if (
        selectedDepth === "Bold" ||
        selectedDepth === "Flat" ||
        selectedDepth === "Missing"
      ) {
        conditionId = 2; // ⚠️ Warning
      }

      // ✅ Helper function
      const updateTireData = (setFunc) => {
        setFunc((prevData) => ({
          ...prevData,
          [type]: value.key,
          ...(conditionId && { conditionId }),
        }));
      };

      // ✅ If user selects depth in first dropdown, apply same depth to all tires
      if (selectedIndex === 0) {
        updateTireData(setSelectedData1);
        updateTireData(setSelectedData2);
        updateTireData(setSelectedData3);
        updateTireData(setSelectedData4);
      } else {
        // Otherwise only update the selected tire
        switch (selectedIndex) {
          case 0:
            updateTireData(setSelectedData1);
            break;
          case 1:
            updateTireData(setSelectedData2);
            break;
          case 2:
            updateTireData(setSelectedData3);
            break;
          case 3:
            updateTireData(setSelectedData4);
            break;
          case 4:
            updateTireData(setSelectedData5);
            break;
          case 5:
            updateTireData(setSelectedData6);
            break;
          case 6:
            updateTireData(setSelectedData7);
            break;
          case 7:
            updateTireData(setSelectedData8);
            break;
          default:
            break;
        }
      }

      // ✅ Update AppUtils and dropdown state
      AppUtils[type] = value.key;
      setDropDown((prevState) => ({
        ...prevState,
        [type]: value.key,
      }));

      return; // ✅ Exit early since we handled depth separately
    }

    // 🔹 Rest of your existing logic
    if (type === "spareTypeId" || type === "materialType") {
      if (type === "materialType") {
        setSelectedData9((prevData) => ({
          ...prevData,
          ["materialTypeId"]: value.key,
        }));
      } else {
        setSelectedData9((prevData) => ({
          ...prevData,
          [type]: value.key,
        }));
      }
    } else if (selectedIndex === 0) {
      // When any value is selected for left front tire, update all four tires
      setSelectedData1((prevData) => ({ ...prevData, [type]: value.key }));
      setSelectedData2((prevData) => ({ ...prevData, [type]: value.key }));
      setSelectedData3((prevData) => ({ ...prevData, [type]: value.key }));
      setSelectedData4((prevData) => ({ ...prevData, [type]: value.key }));
    } else if (type === "materialTypeId" && selectedIndex === 4) {
      setSelectedData5((prevData) => ({ ...prevData, [type]: value.key }));
      setSelectedData6((prevData) => ({ ...prevData, [type]: value.key }));
      setSelectedData7((prevData) => ({ ...prevData, [type]: value.key }));
      setSelectedData8((prevData) => ({ ...prevData, [type]: value.key }));
    } else {
      switch (selectedIndex) {
        case 0:
          setSelectedData1((prevData) => ({ ...prevData, [type]: value.key }));
          break;
        case 1:
          setSelectedData2((prevData) => ({ ...prevData, [type]: value.key }));
          break;
        case 2:
          setSelectedData3((prevData) => ({ ...prevData, [type]: value.key }));
          break;
        case 3:
          setSelectedData4((prevData) => ({ ...prevData, [type]: value.key }));
          break;
        case 4:
          setSelectedData5((prevData) => ({ ...prevData, [type]: value.key }));
          break;
        case 5:
          setSelectedData6((prevData) => ({ ...prevData, [type]: value.key }));
          break;
        case 6:
          setSelectedData7((prevData) => ({ ...prevData, [type]: value.key }));
          break;
        case 7:
          setSelectedData8((prevData) => ({ ...prevData, [type]: value.key }));
          break;
        default:
          break;
      }
    }

    // ✅ Update AppUtils and dropdown for other cases
    AppUtils[type] = value.key;
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };

  const formatActualSize = (value) => {
    if (!value) return "";
    const str = value.toString().replace(/\D/g, ""); // Remove non-numeric characters
    if (str.length < 6) return str; // Avoid formatting if not enough characters
    return `${str.slice(0, 3)}/${str.slice(3, 5)}/${str.slice(5, 7)}`;
  };
  const handleChangeTextTop = (field, value, selectedIndex) => {
    // Add validation for PSI fields
    if ((field === "psiBefore" || field === "psiAfter") && value !== "") {
      // Remove decimal point if present
      const cleanValue = value.replace(".", "");
      const psiValue = parseInt(cleanValue);
      const position = ["leftFront", "leftRear", "rightFront", "rightRear"][
        selectedIndex
      ];
      const type = field === "psiBefore" ? "before" : "after";

      if (isNaN(psiValue) || psiValue < 0 || psiValue > 999) {
        setPsiErrors((prev) => ({
          ...prev,
          [position]: {
            ...prev[position],
            [type]: "Please enter a value between 0 and 999",
          },
        }));
        return;
      } else {
        setPsiErrors((prev) => ({
          ...prev,
          [position]: {
            ...prev[position],
            [type]: "",
          },
        }));
      }

      // Update the value with the cleaned version
      value = cleanValue;
    }

    if (selectedIndex === 0) {
      // When any value is changed for left front tire, update all four tires
      setSelectedData1((prevData) => ({
        ...prevData,
        [field]: value,
      }));
      setSelectedData2((prevData) => ({
        ...prevData,
        [field]: value,
      }));
      setSelectedData3((prevData) => ({
        ...prevData,
        [field]: value,
      }));
      setSelectedData4((prevData) => ({
        ...prevData,
        [field]: value,
      }));
      setSelectedData9((prevData) => ({
        ...prevData,
        [field]: value,
      }));

      // If actualSize is being updated, also update the corresponding wheel size and O-E size
      if (field === "actualSize" && value.length >= 6) {
        const wheelSize = value.slice(5, 7); // Extract the third number (last 2 digits)
        setSelectedData5((prevData) => ({
          ...prevData,
          actualSize: wheelSize,
        }));
        setSelectedData6((prevData) => ({
          ...prevData,
          actualSize: wheelSize,
        }));
        setSelectedData7((prevData) => ({
          ...prevData,
          actualSize: wheelSize,
        }));
        setSelectedData8((prevData) => ({
          ...prevData,
          actualSize: wheelSize,
        }));

        // Automatically set O-E size to match actual size for left front tire
        setSelectedData1((prevData) => ({
          ...prevData,
          oeSize: value,
        }));
        setSelectedData2((prevData) => ({
          ...prevData,
          oeSize: value,
        }));
        setSelectedData3((prevData) => ({
          ...prevData,
          oeSize: value,
        }));
        setSelectedData4((prevData) => ({
          ...prevData,
          oeSize: value,
        }));
      }
    } else {
      // Handle other cases as before
      switch (selectedIndex) {
        case 0:
          setSelectedData1((prevData) => ({
            ...prevData,
            [field]: value,
          }));
          // If actualSize is being updated, also update the corresponding wheel size
          if (field === "actualSize" && value.length >= 6) {
            const wheelSize = value.slice(5, 7); // Extract the third number (last 2 digits)
            setSelectedData5((prevData) => ({
              ...prevData,
              actualSize: wheelSize,
            }));
          }
          break;
        case 1:
          setSelectedData2((prevData) => ({
            ...prevData,
            [field]: value,
          }));
          // If actualSize is being updated, also update the corresponding wheel size
          if (field === "actualSize" && value.length >= 6) {
            const wheelSize = value.slice(5, 7); // Extract the third number (last 2 digits)
            setSelectedData6((prevData) => ({
              ...prevData,
              actualSize: wheelSize,
            }));
          }
          break;
        case 2:
          setSelectedData3((prevData) => ({
            ...prevData,
            [field]: value,
          }));
          // If actualSize is being updated, also update the corresponding wheel size
          if (field === "actualSize" && value.length >= 6) {
            const wheelSize = value.slice(5, 7); // Extract the third number (last 2 digits)
            setSelectedData7((prevData) => ({
              ...prevData,
              actualSize: wheelSize,
            }));
          }
          break;
        case 3:
          setSelectedData4((prevData) => ({
            ...prevData,
            [field]: value,
          }));
          // If actualSize is being updated, also update the corresponding wheel size
          if (field === "actualSize" && value.length >= 6) {
            const wheelSize = value.slice(5, 7); // Extract the third number (last 2 digits)
            setSelectedData8((prevData) => ({
              ...prevData,
              actualSize: wheelSize,
            }));
          }
          break;
        default:
          break;
      }
    }
  };

  const handleChangeTextMid = (field, value, selectIndex) => {
    console.log("the segment 2 index is", selectedIndex2, field);
    switch (selectIndex) {
      case 0:
        setSelectedData5((prevData) => ({
          ...prevData, // Spread the existing data
          [field]: value, // Update the specific field with the new value
        }));
        break;
      case 1:
        setSelectedData6((prevData) => ({
          ...prevData, // Spread the existing data
          [field]: value, // Update the specific field with the new value
        }));
      case 2:
        setSelectedData7((prevData) => ({
          ...prevData, // Spread the existing data
          [field]: value, // Update the specific field with the new value
        }));
      case 3:
        setSelectedData8((prevData) => ({
          ...prevData, // Spread the existing data
          [field]: value, // Update the specific field with the new value
        }));
        break;
      default:
        break;
    }
    //   setTextField((prev) => ({ ...prev, [field]: value }));
  };
  const handleChangeTextBottom = (field, value, selectedIndex) => {
    setSelectedData9((prevData) => ({
      ...prevData, // Spread the existing data
      [field]: value, // Update the specific field with the new value
    }));
  };
  const handleConditionPress = (conditionId, selectedIndex) => {
    console.log("condition id is", conditionId);

    if (selectedIndex === 0) {
      // When left front tire condition is changed, update all tire conditions
      setSelectedData1((prevData) => ({
        ...prevData,
        ["conditionId"]: conditionId,
      }));
      setSelectedData2((prevData) => ({
        ...prevData,
        ["conditionId"]: conditionId,
      }));
      setSelectedData3((prevData) => ({
        ...prevData,
        ["conditionId"]: conditionId,
      }));
      setSelectedData4((prevData) => ({
        ...prevData,
        ["conditionId"]: conditionId,
      }));
    } else if (selectedIndex === 4) {
      // When LF wheel condition is changed, update all wheel conditions
      setSelectedData5((prevData) => ({
        ...prevData,
        ["conditionId"]: conditionId,
      }));
      setSelectedData6((prevData) => ({
        ...prevData,
        ["conditionId"]: conditionId,
      }));
      setSelectedData7((prevData) => ({
        ...prevData,
        ["conditionId"]: conditionId,
      }));
      setSelectedData8((prevData) => ({
        ...prevData,
        ["conditionId"]: conditionId,
      }));
    } else {
      // Handle other cases individually
      switch (selectedIndex) {
        case 1:
          setSelectedData2((prevData) => ({
            ...prevData,
            ["conditionId"]: conditionId,
          }));
          break;
        case 2:
          setSelectedData3((prevData) => ({
            ...prevData,
            ["conditionId"]: conditionId,
          }));
          break;
        case 3:
          setSelectedData4((prevData) => ({
            ...prevData,
            ["conditionId"]: conditionId,
          }));
          break;
        case 5:
          setSelectedData6((prevData) => ({
            ...prevData,
            ["conditionId"]: conditionId,
          }));
          break;
        case 6:
          setSelectedData7((prevData) => ({
            ...prevData,
            ["conditionId"]: conditionId,
          }));
          break;
        case 7:
          setSelectedData8((prevData) => ({
            ...prevData,
            ["conditionId"]: conditionId,
          }));
          break;
        default:
          break;
      }
    }
  };

  const handleConditionPressBottom = (conditionId, selectedIndex) => {
    setSelectedData9((prevData) => ({
      ...prevData,
      ["conditionId"]: conditionId,
    }));
  };
  const handleImageTop = (imagePath, selectedIndex) => {
    if (imagePath) {
      const localUri = imagePath; // Directly use the selected image path
      const filename = localUri.split("/").pop();
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : "image/jpeg";
      const imageFile = {
        uri: localUri,
        name: filename,
        type: type,
      };
      // Add name parameter based on selectedIndex
      const name =
        selectedIndex === 0
          ? "Left Front"
          : selectedIndex === 1
            ? "Left Rear"
            : selectedIndex === 2
              ? "Right Front"
              : selectedIndex === 3
                ? "Right Rear"
                : selectedIndex === 4
                  ? "LF Wheel"
                  : selectedIndex === 5
                    ? "LR Wheel"
                    : selectedIndex === 6
                      ? "RF Wheel"
                      : selectedIndex === 7
                        ? "RR Wheel"
                        : "Spare Tire";

      uploadimageParamsTop(imageFile, selectedIndex, name);
    }
  };

  const uploadimageParamsTop = (imageFile, selectedIndex, name) => {
    const imagePath = imageFile.uri;
    if (!imagePath || typeof imagePath !== "string") {
      console.error("Invalid image URI:", imagePath);
      return;
    }

    // Function to update the selected data state
    const updateData = (setter, imagePath) => {
      setter((prevData) => {
        const key = imagePath.startsWith("file://") ? "document" : "imagePath";
        return {
          ...prevData,
          [key]: imagePath,
        };
      });
    };

    // Call handleimagePath with the name and image path
    handleimagePath(id, name, imagePath);

    switch (selectedIndex) {
      case 0:
        updateData(setSelectedData1, imagePath);
        break;
      case 1:
        updateData(setSelectedData2, imagePath);
        break;
      case 2:
        updateData(setSelectedData3, imagePath);
        break;
      case 3:
        updateData(setSelectedData4, imagePath);
        break;
      case 4:
        updateData(setSelectedData5, imagePath);
        break;
      case 5:
        updateData(setSelectedData6, imagePath);
        break;
      case 6:
        updateData(setSelectedData7, imagePath);
        break;
      case 7:
        updateData(setSelectedData8, imagePath);
        break;
      default:
        break;
    }
  };

  const handleimagePath = async (id, name, document) => {
    const token = await AppUtils.get(Constants.token);

    // Create FormData object
    const formData = new FormData();

    // Add other fields to formData
    formData.append("name", name);
    formData.append("coreId", crCoreId);
    formData.append("inventoryId", id);

    // Handle the document/file
    if (document) {
      let filename = "scanned_document.jpg";
      let type = "image/jpeg";

      // For base64 images from scanner
      if (document.startsWith("data:image")) {
        formData.append("document", {
          uri: document,
          type: "image/jpeg",
          name: filename,
        });
      } else {
        // For regular file URIs
        filename = document.split("/").pop();
        const match = /\.(\w+)$/.exec(filename);
        type = match ? `image/${match[1]}` : "image/jpeg";

        formData.append("document", {
          uri: document,
          type: type,
          name: filename,
        });
      }
    }

    try {
      setLoading(true);
      const response = await fetchDataPostApi(
        API.AddInventoryTireWheelFile,
        formData,
        token,
      );
      if (response?.success) {
        if (response.status === 200) {
          console.log("Image uploaded successfully");
        } else {
          console.log("Upload failed:", response.data.message);
        }
      } else {
        console.log("Response error:", response?.error);
      }
    } catch (error) {
      console.log("Error uploading image:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleImageBottom = (imagePath) => {
    // console.log("The imagePath",imagePath)
    if (imagePath) {
      // if (imagePath.startsWith("file://")) {
      // Handle local file paths
      const localUri = imagePath;
      const filename = localUri.split("/").pop();
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : "image/jpeg";
      const imageFile = {
        uri: localUri,
        name: filename,
        type: type,
      };
      uploadimageParamsBottom(imageFile);
    }
  };
  const uploadimageParamsBottom = (imageFile) => {
    const imagePath = imageFile.uri;
    if (!imagePath || typeof imagePath !== "string") {
      console.error("Invalid imageUri:", imageUri);
      return;
    }
    const updateData = (setter, imagePath) => {
      setter((prevData) => {
        const key = imagePath.startsWith("file://") ? "document" : "imagePath";
        console.log("Updating state with key:", key, "and value:", imagePath);
        const updatedData = {
          ...prevData,
          [key]: imagePath,
        };
        console.log("Updated data:", updatedData);
        return updatedData;
      });
    };
    updateData(setSelectedData9, imagePath);
  };
  const depth = [
    { key: "90", value: "New" },
    { key: "91", value: "Less then 4/32''" },
    { key: "92", value: "4/32'' to 7/32''" },
    { key: "93", value: "More then 7/32''" },
    { key: "94", value: "Bold" },
    { key: "95", value: "Flat" },
    { key: "96", value: "Missing" },
  ];
  const type = [
    { key: "97", value: "Alloy" },
    { key: "98", value: "Aluminium" },
    { key: "99", value: "Chrome" },
    { key: "100", value: "Magnesium" },
    { key: "101", value: "Steel" },
  ];
  const sparetype = [
    { key: "102", value: "Donut" },
    { key: "103", value: "Full" },
    { key: "104", value: "RunFlat Kit" },
    { key: "105", value: "Missing" },
    { key: "106", value: "Not Present" },
  ];
  const result = responseData || {};
  const saveTires = async () => {
    saveDataFromApi(token);
  };
  const saveDataFromApi = async (token) => {
    const tireDataArray = [
      { data: selectedData1, name: "Left Front" },
      { data: selectedData2, name: "Left Rear" },
      { data: selectedData3, name: "Right Front" },
      { data: selectedData4, name: "Right Rear" },
    ];

    for (let item of tireDataArray) {
      const { data, name } = item;

      if (!data?.conditionId) {
        Alert.alert("Validation Error", `Please select condition for ${name}`);
        return;
      }
      if (!data?.depthId) {
        Alert.alert("Validation Error", `Please select tire depth for ${name}`);
        return;
      }
      if (!data?.brandId) {
        Alert.alert("Validation Error", `Please select brand for ${name}`);
        return;
      }
      if (!data?.actualSize) {
        Alert.alert("Validation Error", `Please enter actual size for ${name}`);
        return;
      }
      if (!data?.oeSize) {
        Alert.alert("Validation Error", `Please enter OE size for ${name}`);
        return;
      }
    }
    const wheelDataArray = [
      { data: selectedData5, name: "LF Wheel" },
      { data: selectedData6, name: "LR Wheel" },
      { data: selectedData7, name: "RF Wheel" },
      { data: selectedData8, name: "RR Wheel" },
    ];
    for (let item of wheelDataArray) {
      const { data, name } = item;

      if (!data?.conditionId) {
        Alert.alert("Validation Error", `Please select condition for ${name}`);
        return;
      }
      if (!data?.materialTypeId) {
        Alert.alert(
          "Validation Error",
          `Please select material type for ${name}`,
        );
        return;
      }
      if (!data?.actualSize) {
        Alert.alert(
          "Validation Error",
          `Please select Actual Size for ${name}`,
        );
        return;
      }
    }
    try {
      const tireDTO = [
        {
          inventoryId: id,
          crCoreId,
          name: "Left Front",
          depthId: selectedData1.depthId || 0,
          brandId: selectedData1.brandId || 0,
          materialTypeId: selectedData1.materialTypeId || 0,
          spareTypeId: selectedData1.spareTypeId || 0,
          tireTypeId: selectedData1.tireTypeId || 0,
          psiBefore: selectedData1.psiBefore || 0,
          psiAfter: selectedData1.psiAfter || 0,
          actualSize: selectedData1.actualSize || 0,
          oeSize: selectedData1.oeSize || 0,
          notes: selectedData1.notes || "",
          conditionId: selectedData1.conditionId || 0,
          isPublic: isPublic.leftFront,
        },
        {
          inventoryId: id,
          crCoreId,
          name: "Left Rear",
          depthId: selectedData2.depthId || 0,
          brandId: selectedData2.brandId || 0,
          materialTypeId: selectedData2.materialTypeId || 0,
          spareTypeId: selectedData2.spareTypeId || 0,
          tireTypeId: selectedData2.tireTypeId || 0,
          psiBefore: selectedData2.psiBefore || 0,
          psiAfter: selectedData2.psiAfter || 0,
          actualSize: selectedData2.actualSize || 0,
          oeSize: selectedData2.oeSize || 0,
          notes: selectedData2.notes || "",
          conditionId: selectedData2.conditionId || 0,
          isPublic: isPublic.leftRear,
        },
        {
          inventoryId: id,
          crCoreId,
          name: "Right Front",
          depthId: selectedData3.depthId || 0,
          brandId: selectedData3.brandId || 0,
          materialTypeId: selectedData3.materialTypeId || 0,
          spareTypeId: selectedData3.spareTypeId || 0,
          tireTypeId: selectedData3.tireTypeId || 0,
          psiBefore: selectedData3.psiBefore || 0,
          psiAfter: selectedData3.psiAfter || 0,
          actualSize: selectedData3.actualSize || 0,
          oeSize: selectedData3.oeSize || 0,
          notes: selectedData3.notes || "",
          conditionId: selectedData3.conditionId || 0,
          isPublic: isPublic.rightFront,
        },
        {
          inventoryId: id,
          crCoreId,
          name: "Right Rear",
          depthId: selectedData4.depthId || 0,
          brandId: selectedData4.brandId || 0,
          materialTypeId: selectedData4.materialTypeId || 0,
          spareTypeId: selectedData4.spareTypeId || 0,
          tireTypeId: selectedData4.tireTypeId || 0,
          psiBefore: selectedData4.psiBefore || 0,
          psiAfter: selectedData4.psiAfter || 0,
          actualSize: selectedData4.actualSize || 0,
          oeSize: selectedData4.oeSize || 0,
          notes: selectedData4.notes || "",
          conditionId: selectedData4.conditionId || 0,
          isPublic: isPublic.rightRear,
        },
        {
          inventoryId: id,
          crCoreId,
          name: "LF Wheel",
          depthId: selectedData5.depthId || 0,
          brandId: selectedData5.brandId || 0,
          materialTypeId: selectedData5.materialTypeId || 0,
          spareTypeId: selectedData5.spareTypeId || 0,
          tireTypeId: selectedData5.tireTypeId || 0,
          psiBefore: selectedData5.psiBefore || 0,
          psiAfter: selectedData5.psiAfter || 0,
          actualSize: selectedData5.actualSize || 0,
          oeSize: selectedData5.oeSize || 0,
          notes: "",
          conditionId: selectedData5.conditionId || 0,
          isPublic: isPublic.lfWheel,
        },
        {
          inventoryId: id,
          crCoreId,
          name: "LR Wheel",
          depthId: selectedData6.depthId || 0,
          brandId: selectedData6.brandId || 0,
          materialTypeId: selectedData6.materialTypeId || 0,
          spareTypeId: selectedData6.spareTypeId || 0,
          tireTypeId: selectedData6.tireTypeId || 0,
          psiBefore: selectedData6.psiBefore || 0,
          psiAfter: selectedData6.psiAfter || 0,
          actualSize: selectedData6.actualSize || 0,
          oeSize: selectedData6.oeSize || 0,
          notes: "",
          conditionId: selectedData6.conditionId || 0,
          isPublic: isPublic.lrWheel,
        },
        {
          inventoryId: id,
          crCoreId,
          name: "RF Wheel",
          depthId: selectedData7.depthId || 0,
          brandId: selectedData7.brandId || 0,
          materialTypeId: selectedData7.materialTypeId || 0,
          spareTypeId: selectedData7.spareTypeId || 0,
          tireTypeId: selectedData7.tireTypeId || 0,
          psiBefore: selectedData7.psiBefore || 0,
          psiAfter: selectedData7.psiAfter || 0,
          actualSize: selectedData7.actualSize || 0,
          oeSize: selectedData7.oeSize || 0,
          notes: "",
          conditionId: selectedData7.conditionId || 0,
          isPublic: isPublic.rfWheel,
        },
        {
          inventoryId: id,
          crCoreId,
          name: "RR Wheel",
          depthId: selectedData8.depthId || 0,
          brandId: selectedData8.brandId || 0,
          materialTypeId: selectedData8.materialTypeId || 0,
          spareTypeId: selectedData8.spareTypeId || 0,
          tireTypeId: selectedData8.tireTypeId || 0,
          psiBefore: selectedData8.psiBefore || 0,
          psiAfter: selectedData8.psiAfter || 0,
          actualSize: selectedData8.actualSize || 0,
          oeSize: selectedData8.oeSize || 0,
          notes: "",
          conditionId: selectedData8.conditionId || 0,
          isPublic: isPublic.rrWheel,
        },
        {
          inventoryId: id,
          crCoreId,
          name: "Spare Tire",
          depthId: selectedData9.depthId || 0,
          brandId: selectedData9.brandId || 0,
          materialTypeId: selectedData9.materialTypeId || 0,
          spareTypeId: selectedData9.spareTypeId || 0,
          tireTypeId: selectedData9.tireTypeId || 0,
          psiBefore: selectedData9.psiBefore || 0,
          psiAfter: selectedData9.psiAfter || 0,
          actualSize: selectedData9.actualSize || 0,
          oeSize: selectedData9.oeSize || 0,
          notes: "",
          conditionId: selectedData9.conditionId || 0,
          isPublic: isPublic.spTire,
        },
      ];

      console.log("FormData prepared:", tireDTO);
      setLoading(true);
      let apiUrl = API.UpdateInventoryTireWheel; // Default API
      if (responseData.length === 0) {
        apiUrl = API.AddInventoryTireWheel; // Change to Add API if no data
      }

      // const response = await postDataWithImage(apiUrl, tireDTO, token);
      const response = await fetchDataWithHeader(apiUrl, tireDTO, token);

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
  };
  return (
    <View style={styles.container}>
      <View style={{ paddingVertical: 20 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginHorizontal: 20,
          }}
        >
          <Text style={[styles.heading, { marginLeft: 0 }]}>Left Front</Text>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Checkbox
              value={isPublicAll}
              onValueChange={(value) => handleCheckboxChange(value)}
              color={isPublicAll ? AppColors.blue : "gray"}
              style={{
                borderRadius: 4,
                height: 19,
                width: 19,
                borderWidth: 2,
              }}
            />
            <Text
              style={{
                fontSize: 16,
                fontFamily: "LatoBold",
                color: AppColors.purple,
                paddingLeft: 5,
              }}
            >
              Is Public
            </Text>
          </View>
        </View>
        <View
          style={{
            flexWrap: "wrap",
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <View style={{ width: "50%" }}>
            <DropDownNew
              label="Tire Depth"
              type={"depthId"}
              defaultId={selectedData1.depthId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "depthId", 0)
              }
              data={depth}
            />
          </View>
          <View style={{ width: "50%" }}>
            <DropDownNew
              label="Brand"
              type={"brandId"}
              defaultId={selectedData1.brandId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "brandId", 0)
              }
              data={newData}
            />
          </View>
        </View>
        <View
          style={{
            marginHorizontal: 10,
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
          }}
        >
          <View style={{ width: "48%", marginBottom: 10 }}>
            <CustomOutlinedTextField
              label="PSI(before)"
              value={AppUtils.getTextFieldValue(selectedData1.psiBefore)}
              onChangeText={(value) =>
                handleChangeTextTop("psiBefore", value, 0)
              }
              keyboardType="numeric"
            />
            {psiErrors.leftFront.before ? (
              <Text style={styles.errorText}>{psiErrors.leftFront.before}</Text>
            ) : null}
          </View>
          <View style={{ width: "48%", marginBottom: 10 }}>
            <CustomOutlinedTextField
              label="PSI(After)"
              value={AppUtils.getTextFieldValue(selectedData1.psiAfter)}
              onChangeText={(value) =>
                handleChangeTextTop("psiAfter", value, 0)
              }
              keyboardType="numeric"
            />
            {psiErrors.leftFront.after ? (
              <Text style={styles.errorText}>{psiErrors.leftFront.after}</Text>
            ) : null}
          </View>
          <View style={{ width: "48%" }}>
            <CustomOutlinedTextField
              label="Actual Size"
              value={formatActualSize(
                AppUtils.getTextFieldValue(selectedData1.actualSize),
              )}
              onChangeText={(value) =>
                handleChangeTextTop("actualSize", value.replace(/\D/g, ""), 0)
              }
              keyboardType="numeric"
            />
          </View>
          <View style={{ width: "48%" }}>
            <CustomOutlinedTextField
              label="O-E Size"
              value={formatActualSize(
                AppUtils.getTextFieldValue(selectedData1.oeSize),
              )}
              onChangeText={(value) =>
                handleChangeTextTop("oeSize", value.replace(/\D/g, ""), 0)
              }
              keyboardType="numeric"
            />
          </View>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginHorizontal: 10,
          }}
        >
          <Checkbox
            value={isPublic.leftFront}
            onValueChange={(value) => handleCheckboxChange(value, "leftFront")}
            color={isPublic.leftFront ? AppColors.blue : "gray"}
            style={{
              borderRadius: 4,
              height: 19,
              width: 19,
              borderWidth: 2,
            }}
          />
          <View style={[appStyles.notesBox, { width: "95%" }]}>
            <CustomOutlinedTextField
              label="Buyer Notes"
              value={selectedData1.notes}
              onChangeText={(value) => handleChangeTextTop("notes", value, 0)}
            />
          </View>
        </View>
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: 10,
            marginTop: 20,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Imagepicker
            imagePath={selectedData1.imagePath}
            onImageSelect={(imagePath) => handleImageTop(imagePath, 0)}
          />
          <View style={{ flexDirection: "row" }}>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData1.conditionId === 1 ? "#34C387" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(1, 0)}
            >
              <AntDesign
                name="check"
                size={24}
                color={selectedData1.conditionId === 1 ? "white" : "#34C387"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData1.conditionId === 2 ? "#DAA520" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(2, 0)}
            >
              <AntDesign
                name="warning"
                size={24}
                color={selectedData1.conditionId === 2 ? "white" : "#DAA520"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData1.conditionId === 3 ? "#8F1923" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(3, 0)}
            >
              <AntDesign
                name="close"
                size={24}
                color={selectedData1.conditionId === 3 ? "white" : "#8F1923"}
              />
            </TouchableOpacity>
          </View>
        </View>
        {/* LEFT REAR */}
        <View
          style={{
            width: "100%",
            borderColor: "#BAD2FB",
            borderBottomWidth: 1,
            marginVertical: 30,
          }}
        />
        <Text style={styles.heading}>Left Rear</Text>
        <View
          style={{
            flexWrap: "wrap",
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <View style={{ width: "50%" }}>
            <DropDownNew
              label="Tire Depth"
              type={"depthId"}
              defaultId={selectedData2.depthId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "depthId", 1)
              }
              data={depth}
            />
          </View>
          <View style={{ width: "50%" }}>
            <DropDownNew
              label="Brand"
              type={"brandId"}
              defaultId={selectedData2.brandId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "brandId", 1)
              }
              data={newData}
            />
          </View>
        </View>
        <View
          style={{
            marginHorizontal: 10,
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
          }}
        >
          <View style={{ width: "48%", marginBottom: 10 }}>
            <CustomOutlinedTextField
              label="PSI(before)"
              value={AppUtils.getTextFieldValue(selectedData2.psiBefore)}
              onChangeText={(value) =>
                handleChangeTextTop("psiBefore", value, 1)
              }
              keyboardType="numeric"
            />
          </View>
          <View style={{ width: "48%", marginBottom: 10 }}>
            <CustomOutlinedTextField
              label="PSI(After)"
              value={AppUtils.getTextFieldValue(selectedData2.psiAfter)}
              onChangeText={(value) =>
                handleChangeTextTop("psiAfter", value, 1)
              }
              keyboardType="numeric"
            />
          </View>
          <View style={{ width: "48%" }}>
            <CustomOutlinedTextField
              label="Actual Size"
              value={formatActualSize(
                AppUtils.getTextFieldValue(selectedData2.actualSize),
              )}
              onChangeText={(value) =>
                handleChangeTextTop("actualSize", value.replace(/\D/g, ""), 1)
              }
              keyboardType="numeric"
            />
          </View>
          <View style={{ width: "48%" }}>
            <CustomOutlinedTextField
              label="O-E Size"
              value={formatActualSize(
                AppUtils.getTextFieldValue(selectedData2.oeSize),
              )}
              onChangeText={(value) =>
                handleChangeTextTop("oeSize", value.replace(/\D/g, ""), 1)
              }
              keyboardType="numeric"
            />
          </View>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginHorizontal: 10,
          }}
        >
          <Checkbox
            value={isPublic.leftRear}
            onValueChange={(value) => handleCheckboxChange(value, "leftRear")}
            color={isPublic.leftRear ? AppColors.blue : "gray"}
            style={{
              borderRadius: 4,
              height: 19,
              width: 19,
              borderWidth: 2,
            }}
          />
          <View style={[appStyles.notesBox, { width: "95%" }]}>
            <CustomOutlinedTextField
              label="Buyer Notes"
              value={selectedData2.notes}
              onChangeText={(value) => handleChangeTextTop("notes", value, 1)}
            />
          </View>
        </View>
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: 10,
            marginTop: 20,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Imagepicker
            imagePath={selectedData2.imagePath}
            onImageSelect={(imagePath) => handleImageTop(imagePath, 1)}
          />
          <View style={{ flexDirection: "row" }}>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData2.conditionId === 1 ? "#34C387" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(1, 1)}
            >
              <AntDesign
                name="check"
                size={24}
                color={selectedData2.conditionId === 1 ? "white" : "#34C387"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData2.conditionId === 2 ? "#DAA520" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(2, 1)}
            >
              <AntDesign
                name="warning"
                size={24}
                color={selectedData2.conditionId === 2 ? "white" : "#DAA520"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData2.conditionId === 3 ? "#8F1923" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(3, 1)}
            >
              <AntDesign
                name="close"
                size={24}
                color={selectedData2.conditionId === 3 ? "white" : "#8F1923"}
              />
            </TouchableOpacity>
          </View>
        </View>
        {/* RIGHT FRONT */}
        <View
          style={{
            width: "100%",
            borderColor: "#BAD2FB",
            borderBottomWidth: 1,
            marginVertical: 30,
          }}
        />
        <Text style={styles.heading}>Right Front</Text>
        <View
          style={{
            flexWrap: "wrap",
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <View style={{ width: "50%" }}>
            <DropDownNew
              label="Tire Depth"
              type={"depthId"}
              defaultId={selectedData3.depthId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "depthId", 2)
              }
              data={depth}
            />
          </View>
          <View style={{ width: "50%" }}>
            <DropDownNew
              label="Brand"
              type={"brandId"}
              defaultId={selectedData3.brandId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "brandId", 2)
              }
              data={newData}
            />
          </View>
        </View>
        <View
          style={{
            marginHorizontal: 10,
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
          }}
        >
          <View style={{ width: "48%", marginBottom: 10 }}>
            <CustomOutlinedTextField
              label="PSI(before)"
              value={AppUtils.getTextFieldValue(selectedData3.psiBefore)}
              onChangeText={(value) =>
                handleChangeTextTop("psiBefore", value, 2)
              }
              keyboardType="numeric"
            />
          </View>
          <View style={{ width: "48%", marginBottom: 10 }}>
            <CustomOutlinedTextField
              label="PSI(After)"
              value={AppUtils.getTextFieldValue(selectedData3.psiAfter)}
              onChangeText={(value) =>
                handleChangeTextTop("psiAfter", value, 2)
              }
              keyboardType="numeric"
            />
          </View>
          <View style={{ width: "48%" }}>
            <CustomOutlinedTextField
              label="Actual Size"
              value={formatActualSize(
                AppUtils.getTextFieldValue(selectedData3.actualSize),
              )}
              onChangeText={(value) =>
                handleChangeTextTop("actualSize", value.replace(/\D/g, ""), 2)
              }
              keyboardType="numeric"
            />
          </View>
          <View style={{ width: "48%" }}>
            <CustomOutlinedTextField
              label="O-E Size"
              value={formatActualSize(
                AppUtils.getTextFieldValue(selectedData3.oeSize),
              )}
              onChangeText={(value) =>
                handleChangeTextTop("oeSize", value.replace(/\D/g, ""), 2)
              }
              keyboardType="numeric"
            />
          </View>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginHorizontal: 10,
          }}
        >
          <Checkbox
            value={isPublic.rightFront}
            onValueChange={(value) => handleCheckboxChange(value, "rightFront")}
            color={isPublic.rightFront ? AppColors.blue : "gray"}
            style={{
              borderRadius: 4,
              height: 19,
              width: 19,
              borderWidth: 2,
            }}
          />
          <View style={[appStyles.notesBox, { width: "95%" }]}>
            <CustomOutlinedTextField
              label="Buyer Notes"
              value={selectedData3.notes}
              onChangeText={(value) => handleChangeTextTop("notes", value, 2)}
            />
          </View>
        </View>
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: 20,
            marginTop: 20,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Imagepicker
            imagePath={selectedData3.imagePath}
            onImageSelect={(imagePath) => handleImageTop(imagePath, 2)}
          />
          <View style={{ flexDirection: "row" }}>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData3.conditionId === 1 ? "#34C387" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(1, 2)}
            >
              <AntDesign
                name="check"
                size={24}
                color={selectedData3.conditionId === 1 ? "white" : "#34C387"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData3.conditionId === 2 ? "#DAA520" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(2, 2)}
            >
              <AntDesign
                name="warning"
                size={24}
                color={selectedData3.conditionId === 2 ? "white" : "#DAA520"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData3.conditionId === 3 ? "#8F1923" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(3, 2)}
            >
              <AntDesign
                name="close"
                size={24}
                color={selectedData3.conditionId === 3 ? "white" : "#8F1923"}
              />
            </TouchableOpacity>
          </View>
        </View>
        <View
          style={{
            width: "100%",
            borderColor: "#BAD2FB",
            borderBottomWidth: 1,
            marginVertical: 30,
          }}
        />
        <Text style={styles.heading}>Right Rear</Text>
        <View
          style={{
            flexWrap: "wrap",
            flexDirection: "row",
            justifyContent: "space-between",
          }}
        >
          <View style={{ width: "50%" }}>
            <DropDownNew
              label="Tire Depth"
              type={"depthId"}
              defaultId={selectedData4.depthId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "depthId", 3)
              }
              data={depth}
            />
          </View>
          <View style={{ width: "50%" }}>
            <DropDownNew
              label="Brand"
              type={"brandId"}
              defaultId={selectedData4.brandId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "brandId", 3)
              }
              data={newData}
            />
          </View>
        </View>
        <View
          style={{
            marginHorizontal: 10,
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
          }}
        >
          <View style={{ width: "48%", marginBottom: 10 }}>
            <CustomOutlinedTextField
              label="PSI(before)"
              value={AppUtils.getTextFieldValue(selectedData4.psiBefore)}
              onChangeText={(value) =>
                handleChangeTextTop("psiBefore", value, 3)
              }
              keyboardType="numeric"
            />
          </View>
          <View style={{ width: "48%" }}>
            <CustomOutlinedTextField
              label="PSI(After)"
              value={AppUtils.getTextFieldValue(selectedData4.psiAfter)}
              onChangeText={(value) =>
                handleChangeTextTop("psiAfter", value, 3)
              }
              keyboardType="numeric"
            />
          </View>
          <View style={{ width: "48%", marginBottom: 10 }}>
            <CustomOutlinedTextField
              label="Actual Size"
              value={formatActualSize(
                AppUtils.getTextFieldValue(selectedData4.actualSize),
              )}
              onChangeText={(value) =>
                handleChangeTextTop("actualSize", value.replace(/\D/g, ""), 3)
              }
              keyboardType="numeric"
            />
          </View>
          <View style={{ width: "48%" }}>
            <CustomOutlinedTextField
              label="O-E Size"
              value={formatActualSize(
                AppUtils.getTextFieldValue(selectedData4.oeSize),
              )}
              onChangeText={(value) =>
                handleChangeTextTop("oeSize", value.replace(/\D/g, ""), 3)
              }
              keyboardType="numeric"
            />
          </View>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginHorizontal: 10,
          }}
        >
          <Checkbox
            value={isPublic.rightRear}
            onValueChange={(value) => handleCheckboxChange(value, "rightRear")}
            color={isPublic.rightRear ? AppColors.blue : "gray"}
            style={{
              borderRadius: 4,
              height: 19,
              width: 19,
              borderWidth: 2,
            }}
          />
          <View style={[appStyles.notesBox, { width: "95%" }]}>
            <CustomOutlinedTextField
              label="Buyer Notes"
              value={selectedData4.notes}
              onChangeText={(value) => handleChangeTextTop("notes", value, 3)}
            />
          </View>
        </View>
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: 20,
            marginTop: 20,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Imagepicker
            imagePath={selectedData4.imagePath}
            onImageSelect={(imagePath) => handleImageTop(imagePath, 3)}
          />
          <View style={{ flexDirection: "row" }}>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData4.conditionId === 1 ? "#34C387" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(1, 3)}
            >
              <AntDesign
                name="check"
                size={24}
                color={selectedData4.conditionId === 1 ? "white" : "#34C387"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData4.conditionId === 2 ? "#DAA520" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(2, 3)}
            >
              <AntDesign
                name="warning"
                size={24}
                color={selectedData4.conditionId === 2 ? "white" : "#DAA520"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData4.conditionId === 3 ? "#8F1923" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(3, 3)}
            >
              <AntDesign
                name="close"
                size={24}
                color={selectedData4.conditionId === 3 ? "white" : "#8F1923"}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <View
        style={{
          width: "100%",
          borderColor: "#BAD2FB",
          borderBottomWidth: 1,
          marginVertical: 30,
        }}
      />
      {/* Wheel */}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginHorizontal: 20,
          justifyContent: "space-between",
        }}
      >
        <Text style={[styles.heading, { marginLeft: 0 }]}>LF Wheel</Text>
        <Checkbox
          value={isPublic.lfWheel}
          onValueChange={(value) => handleCheckboxChange(value, "lfWheel")}
          color={isPublic.lfWheel ? AppColors.blue : "gray"}
          style={{
            borderRadius: 4,
            height: 19,
            width: 19,
            borderWidth: 2,
          }}
        />
      </View>
      <View>
        <DropDownNew
          label="Type"
          type={"type"}
          defaultId={selectedData5.materialTypeId}
          onSelectionChange={(value) =>
            handleDropDownChange(value, "materialTypeId", 4)
          }
          data={type}
        />
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Size"
            value={String(selectedData5.actualSize || "")}
            onChangeText={(value) =>
              handleChangeTextMid("actualSize", value, 4)
            }
            keyboardType="numeric"
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: 20,
            marginTop: 20,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Imagepicker
            imagePath={selectedData5.imagePath}
            onImageSelect={(imagePath) => handleImageTop(imagePath, 4)}
          />
          <View style={{ flexDirection: "row" }}>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData5.conditionId === 1 ? "#34C387" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(1, 4)}
            >
              <AntDesign
                name="check"
                size={24}
                color={selectedData5.conditionId === 1 ? "white" : "#34C387"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData5.conditionId === 2 ? "#DAA520" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(2, 4)}
            >
              <AntDesign
                name="warning"
                size={24}
                color={selectedData5.conditionId === 2 ? "white" : "#DAA520"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData5.conditionId === 3 ? "#8F1923" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(3, 4)}
            >
              <AntDesign
                name="close"
                size={24}
                color={selectedData5.conditionId === 3 ? "white" : "#8F1923"}
              />
            </TouchableOpacity>
          </View>
        </View>
        <View
          style={{
            width: "100%",
            borderColor: "#BAD2FB",
            borderBottomWidth: 1,
            marginVertical: 30,
          }}
        />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginHorizontal: 20,
            justifyContent: "space-between",
          }}
        >
          <Text style={[styles.heading, { marginLeft: 0 }]}>LR Wheel</Text>
          <Checkbox
            value={isPublic.lrWheel}
            onValueChange={(value) => handleCheckboxChange(value, "lrWheel")}
            color={isPublic.lrWheel ? AppColors.blue : "gray"}
            style={{
              borderRadius: 4,
              height: 19,
              width: 19,
              borderWidth: 2,
            }}
          />
        </View>
        <View>
          <DropDownNew
            label="Type"
            type={"type"}
            defaultId={selectedData6.materialTypeId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "materialTypeId", 5)
            }
            data={type}
          />
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Size"
              // value={AppUtils.getTextFieldValue(selectedData2.sizeField)}
              value={String(selectedData6.actualSize || "")}
              //  onChangeText={(value) => ("sizeField", value)}
              onChangeText={(value) =>
                handleChangeTextMid("actualSize", value, 5)
              }
              keyboardType="numeric"
            />
          </View>
          <View
            style={{
              flexDirection: "row",
              marginHorizontal: 20,
              marginTop: 20,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Imagepicker
              imagePath={selectedData6.imagePath}
              onImageSelect={(imagePath) => handleImageTop(imagePath, 5)}
            />
            <View style={{ flexDirection: "row" }}>
              <TouchableOpacity
                style={[
                  styles.selector,
                  {
                    backgroundColor:
                      selectedData6.conditionId === 1 ? "#34C387" : "#D3D3D3",
                  },
                ]}
                onPress={() => handleConditionPress(1, 5)}
              >
                <AntDesign
                  name="check"
                  size={24}
                  color={selectedData6.conditionId === 1 ? "white" : "#34C387"}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.selector,
                  {
                    backgroundColor:
                      selectedData6.conditionId === 2 ? "#DAA520" : "#D3D3D3",
                  },
                ]}
                onPress={() => handleConditionPress(2, 5)}
              >
                <AntDesign
                  name="warning"
                  size={24}
                  color={selectedData6.conditionId === 2 ? "white" : "#DAA520"}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.selector,
                  {
                    backgroundColor:
                      selectedData6.conditionId === 3 ? "#8F1923" : "#D3D3D3",
                  },
                ]}
                onPress={() => handleConditionPress(3, 5)}
              >
                <AntDesign
                  name="close"
                  size={24}
                  color={selectedData6.conditionId === 3 ? "white" : "#8F1923"}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
        <View
          style={{
            width: "100%",
            borderColor: "#BAD2FB",
            borderBottomWidth: 1,
            marginVertical: 30,
          }}
        />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginHorizontal: 20,
            justifyContent: "space-between",
          }}
        >
          <Text style={[styles.heading, { marginLeft: 0 }]}>RF Wheel</Text>
          <Checkbox
            value={isPublic.rfWheel}
            onValueChange={(value) => handleCheckboxChange(value, "rfWheel")}
            color={isPublic.rfWheel ? AppColors.blue : "gray"}
            style={{
              borderRadius: 4,
              height: 19,
              width: 19,
              borderWidth: 2,
            }}
          />
        </View>
        <View>
          <DropDownNew
            label="Type"
            type={"type"}
            defaultId={selectedData7.materialTypeId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "materialTypeId", 6)
            }
            data={type}
          />
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Size"
              // value={AppUtils.getTextFieldValue(selectedData2.sizeField)}
              value={String(selectedData7.actualSize || "")}
              //  onChangeText={(value) => ("sizeField", value)}
              onChangeText={(value) =>
                handleChangeTextMid("actualSize", value, 6)
              }
              keyboardType="numeric"
            />
          </View>
          <View
            style={{
              flexDirection: "row",
              marginHorizontal: 20,
              marginTop: 20,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Imagepicker
              imagePath={selectedData7.imagePath}
              onImageSelect={(imagePath) => handleImageTop(imagePath, 6)}
            />
            <View style={{ flexDirection: "row" }}>
              <TouchableOpacity
                style={[
                  styles.selector,
                  {
                    backgroundColor:
                      selectedData7.conditionId === 1 ? "#34C387" : "#D3D3D3",
                  },
                ]}
                onPress={() => handleConditionPress(1, 6)}
              >
                <AntDesign
                  name="check"
                  size={24}
                  color={selectedData7.conditionId === 1 ? "white" : "#34C387"}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.selector,
                  {
                    backgroundColor:
                      selectedData7.conditionId === 2 ? "#DAA520" : "#D3D3D3",
                  },
                ]}
                onPress={() => handleConditionPress(2, 6)}
              >
                <AntDesign
                  name="warning"
                  size={24}
                  color={selectedData7.conditionId === 2 ? "white" : "#DAA520"}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.selector,
                  {
                    backgroundColor:
                      selectedData7.conditionId === 3 ? "#8F1923" : "#D3D3D3",
                  },
                ]}
                onPress={() => handleConditionPress(3, 6)}
              >
                <AntDesign
                  name="close"
                  size={24}
                  color={selectedData7.conditionId === 3 ? "white" : "#8F1923"}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
        <View
          style={{
            width: "100%",
            borderColor: "#BAD2FB",
            borderBottomWidth: 1,
            marginVertical: 30,
          }}
        />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginHorizontal: 20,
            justifyContent: "space-between",
          }}
        >
          <Text style={[styles.heading, { marginLeft: 0 }]}>RR Wheel</Text>
          <Checkbox
            value={isPublic.rrWheel}
            onValueChange={(value) => handleCheckboxChange(value, "rrWheel")}
            color={isPublic.rrWheel ? AppColors.blue : "gray"}
            style={{
              borderRadius: 4,
              height: 19,
              width: 19,
              borderWidth: 2,
            }}
          />
        </View>
        <View>
          <DropDownNew
            label="Type"
            type={"type"}
            defaultId={selectedData8.materialTypeId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "materialTypeId", 7)
            }
            data={type}
          />
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Size"
              // value={AppUtils.getTextFieldValue(selectedData2.sizeField)}
              value={String(selectedData8.actualSize || "")}
              //  onChangeText={(value) => ("sizeField", value)}
              onChangeText={(value) =>
                handleChangeTextMid("actualSize", value, 7)
              }
              keyboardType="numeric"
            />
          </View>
          <View
            style={{
              flexDirection: "row",
              marginHorizontal: 20,
              marginTop: 20,
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Imagepicker
              imagePath={selectedData8.imagePath}
              onImageSelect={(imagePath) => handleImageTop(imagePath, 7)}
            />
            <View style={{ flexDirection: "row" }}>
              <TouchableOpacity
                style={[
                  styles.selector,
                  {
                    backgroundColor:
                      selectedData8.conditionId === 1 ? "#34C387" : "#D3D3D3",
                  },
                ]}
                onPress={() => handleConditionPress(1, 7)}
              >
                <AntDesign
                  name="check"
                  size={24}
                  color={selectedData8.conditionId === 1 ? "white" : "#34C387"}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.selector,
                  {
                    backgroundColor:
                      selectedData8.conditionId === 2 ? "#DAA520" : "#D3D3D3",
                  },
                ]}
                onPress={() => handleConditionPress(2, 7)}
              >
                <AntDesign
                  name="warning"
                  size={24}
                  color={selectedData8.conditionId === 2 ? "white" : "#DAA520"}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.selector,
                  {
                    backgroundColor:
                      selectedData8.conditionId === 3 ? "#8F1923" : "#D3D3D3",
                  },
                ]}
                onPress={() => handleConditionPress(3, 7)}
              >
                <AntDesign
                  name="close"
                  size={24}
                  color={selectedData8.conditionId === 3 ? "white" : "#8F1923"}
                />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
      <View>
        <View
          style={{
            width: "100%",
            borderColor: "#BAD2FB",
            borderBottomWidth: 1,
            marginVertical: 30,
          }}
        />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginHorizontal: 20,
            justifyContent: "space-between",
          }}
        >
          <Text style={[styles.heading, { marginLeft: 0 }]}>Spare Tire</Text>
          <Checkbox
            value={isPublic.spTire}
            onValueChange={(value) => handleCheckboxChange(value, "spTire")}
            color={isPublic.spTire ? AppColors.blue : "gray"}
            style={{
              borderRadius: 4,
              height: 19,
              width: 19,
              borderWidth: 2,
            }}
          />
        </View>
        <DropDownNew
          label="Spare Type"
          type={"SpareTypeId"}
          defaultId={selectedData9.spareTypeId}
          onSelectionChange={(value) =>
            handleDropDownChange(value, "spareTypeId", 8)
          }
          data={sparetype}
        />
        {selectedData9.spareTypeId !== "104" && (
          <>
            <DropDownNew
              label="Material"
              type={"MaterialType"}
              defaultId={selectedData9.materialTypeId}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "materialType", 8)
              }
              data={type}
            />
            <View style={appStyles.fieldBox}>
              <CustomOutlinedTextField
                label="Actual Size"
                value={formatActualSize(
                  AppUtils.getTextFieldValue(selectedData9.actualSize),
                )}
                onChangeText={(value) =>
                  handleChangeTextTop("actualSize", value.replace(/\D/g, ""), 8)
                }
                keyboardType="numeric"
              />
            </View>
          </>
        )}
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: 20,
            marginTop: 20,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Imagepicker
            imagePath={selectedData9.imagePath}
            onImageSelect={handleImageBottom}
          />
          <View style={{ flexDirection: "row" }}>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData9.conditionId === 1 ? "#34C387" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPressBottom(1)}
            >
              <AntDesign
                name="check"
                size={24}
                color={selectedData9.conditionId === 1 ? "white" : "#34C387"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData9.conditionId === 2 ? "#DAA520" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPressBottom(2)}
            >
              <AntDesign
                name="warning"
                size={24}
                color={selectedData9.conditionId === 2 ? "white" : "#DAA520"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                    selectedData9.conditionId === 3 ? "#8F1923" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPressBottom(3)}
            >
              <AntDesign
                name="close"
                size={24}
                color={selectedData9.conditionId === 3 ? "white" : "#8F1923"}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <TouchableOpacity style={styles.button} onPress={saveTires}>
        <Text style={styles.btntext}>SAVE AND NEXT</Text>
      </TouchableOpacity>
      {loading && <Indicator />}
    </View>
  );
};
const Imagepicker = ({ imagePath, onImageSelect }) => {
  const [selectedImage, setSelectedImage] = useImmediateState(imagePath);
  const [isCameraModalVisible, setIsCameraModalVisible] = useState(false);

  useEffect(() => {
    if (imagePath) {
      setSelectedImage(imagePath);
    } else {
      setSelectedImage("");
    }
  }, [imagePath]);

  const handleScanDocument = (imageUri, fileName) => {
    setSelectedImage(imageUri);
    onImageSelect(imageUri);
  };

  const handlePickImage = (compressedUri, fileName) => {
    setSelectedImage(compressedUri);
    onImageSelect(compressedUri);
  };

  return (
    <View style={styles.imageContainer}>
      <CustomImageEditor
        visible={isCameraModalVisible}
        onClose={() => setIsCameraModalVisible(false)}
        onPickImage={handlePickImage}
      />
      <TouchableOpacity
        onPress={() => setIsCameraModalVisible(true)}
        style={styles.browser}
      >
        {selectedImage ? (
          <Image source={{ uri: selectedImage }} style={styles.image} />
        ) : (
          <Image
            style={styles.placeholderImage}
            source={require("../../../assets/image.png")}
          />
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: AppColors.lightBlue,
    flex: 1,
  },
  segmentedControlContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 10,
    marginHorizontal: 10,
    marginTop: -20,
  },
  ListBox: {
    borderWidth: 1,
    borderColor: "#C8C8C8",
    borderRadius: 10,
    height: 56,
    width: 181,
    justifyContent: "center",
    alignSelf: "center",
    paddingHorizontal: 10,
    marginVertical: 5,
  },
  text: {
    fontSize: 18,
    fontWeight: "400",
    fontFamily: "LatoRegular",
    lineHeight: 21,
  },
  noteBox: {
    borderWidth: 1,
    borderColor: "gray",
    borderRadius: 10,
    height: 150,
    width: 388,
    alignSelf: "center",
    paddingHorizontal: 20,
    marginVertical: 10,
    marginBottom: 20,
  },
  image: {
    height: 55,
    borderRadius: 16.96,
    width: 55,
  },
  placeholderImage: {
    width: 55,
    height: 45,
  },
  uploadText: {
    color: "#100942",
    fontSize: 16,
    fontFamily: "LatoRegular",
    lineHeight: 23.92,
    fontWeight: "700",
    paddingVertical: 10,
  },
  uploadInstruction: {
    fontSize: 16,
    fontFamily: "LatoRegular",
    lineHeight: 19.2,
    fontWeight: "400",
  },

  selector: {
    width: 85,
    height: 49,
    backgroundColor: "#34C387",
    borderRadius: 3,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 4,
  },
  heading: {
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "LatoBold",
    lineHeight: 19.2,
    color: "#28043D",
    marginLeft: 20,
  },
  subheading: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 20,
  },
  subheadingtext: {
    fontSize: 16,
    fontWeight: "600",
    fontFamily: "LatoRegular",
    lineHeight: 21,
  },
  button: {
    height: 62,
    backgroundColor: "#4285F4",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  btntext: {
    color: "white",
    fontSize: 14,
    lineHeight: 16,
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 4,
    marginLeft: 4,
  },
});
export default TiresWheelsNew;
