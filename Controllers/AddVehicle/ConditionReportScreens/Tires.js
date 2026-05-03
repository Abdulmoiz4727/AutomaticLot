import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  Alert,
  Linking
} from "react-native";
import React, { useState, useEffect } from "react";
import CustomSegmentedControl from "../../../Designables/CustomSegmentedControl";
import appStyles from "../../../Styles/appStyles";
import CustomOutlinedTextField from "../../../Designables/CustomOutlinedTextField";
import CustomTextArea from "../../../Designables/CustomTextArea";
import AppColors from "../../../Designables/AppColors";
import DropDownNew from "../../../Helpers/DropDownNew";
import AppUtils from "../../../Helpers/AppUtils";
import { Constants } from "../../Constant";
import * as ImagePicker from "expo-image-picker";
import AntDesign from "@expo/vector-icons/AntDesign";
import {
  fetchDataGetApi,
  fetchDataWithHeader,
  fetchDataPostApi,
} from "../../Api";
import { API } from "../../Constant";
import { useIsFocused } from "@react-navigation/native";
import useImmediateState from "../../../Helpers/useImmediateState";

const Tires = ({ route, handleNextStep }) => {
  const [token, setToken] = useState();
  const [responseData, setResponseData] = useState();
  const [initidalDataTop, setInitidalDataTop] = useState({});
  const [selectedData1, setSelectedData1] = useState({});
  const [selectedData2, setSelectedData2] = useState({});
  const [selectedData3, setSelectedData3] = useState({});
  const [selectedData4, setSelectedData4] = useState({});
  const [selectedData5, setSelectedData5] = useState({});
  const [selectedData6, setSelectedData6] = useState({});
  const [selectedData7, setSelectedData7] = useState({});
  const [selectedData8, setSelectedData8] = useState({});
  const [selectedData9, setSelectedData9] = useState({});
  const [responseDrop, setResponseDrop] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataVal, setDataVal] = useState();
  const id = route.params?.id || "";
  const crCoreId = route.params?.crCoreId || "";
  const isFocused = useIsFocused();
  const [selectedIndex1, setSelectedIndex1] = useImmediateState(0);
  const [selectedIndex2, setSelectedIndex2] = useImmediateState(0);
  const [image1, setImage1] = useState(null);
  const [image2, setImage2] = useState(null);
  const [image3, setImage3] = useState(null);
 
  // const [selectedIndex3, setSelectedIndex3] = useState(0);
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
            "Response data is null or undefined. Skipping AsyncStorage storage."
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
  const handleDropDownChange = (value, type) => {
    console.log("The value and type",value,type)
    if (type === 'spareTypeId' || type === 'materialType'){
      if (type === 'materialType'){
        setSelectedData9((prevData) => ({
          ...prevData, // Spread the existing data
          ['materialTypeId']: value.key, // Update the specific type with the new value
        }));
      }
      else{
      setSelectedData9((prevData) => ({
        ...prevData, // Spread the existing data
        [type]: value.key, // Update the specific type with the new value
      }));
    }
    }
    switch (selectedIndex1) {
      case 0:
        setSelectedData1((prevData) => ({
          ...prevData, // Spread the existing data
          [type]: value.key, // Update the specific type with the new value
        }));
        break;
      case 1:
        setSelectedData2((prevData) => ({
          ...prevData, // Spread the existing data
          [type]: value.key, // Update the specific type with the new value
        }));
        break;
      case 2:
        setSelectedData3((prevData) => ({
          ...prevData, // Spread the existing data
          [type]: value.key, // Update the specific type with the new value
        }));
        break;
      case 3:
        setSelectedData4((prevData) => ({
          ...prevData, // Spread the existing data
          [type]: value.key, // Update the specific type with the new value
        }));
        break;
      default:
        break;
    }
  
    // Also update AppUtils as in the original function
    AppUtils[type] = value.key;
  
    // Optional: Set the dropdown state if necessary
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };
  
  const handleChangeTextTop = (field, value) => {
    console.log("the segment 1 index is", selectedIndex1,field, value)
    // console.log({selectedData1})
    switch (selectedIndex1) {
      case 0:
        setSelectedData1((prevData) => ({
          ...prevData, // Spread the existing data
          [field]: value, // Update the specific field with the new value
        }));
        break;
      case 1:
        setSelectedData2((prevData) => ({
          ...prevData, // Spread the existing data
          [field]: value, // Update the specific field with the new value
        }));
      case 2:
        setSelectedData3((prevData) => ({
          ...prevData, // Spread the existing data
          [field]: value, // Update the specific field with the new value
        }));
      case 3:
        setSelectedData4((prevData) => ({
          ...prevData, // Spread the existing data
          [field]: value, // Update the specific field with the new value
        }));
        break;
      default:
        break;
    }
  //  setTextField((prev) => ({ ...prev, [field]: value }));
  };

  const handleChangeTextMid = (field, value) =>{
    console.log("the segment 2 index is", selectedIndex2,field)
    switch (selectedIndex2) {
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
  }
  const handleChangeTextBottom = (field, value) =>{
        setSelectedData9((prevData) => ({
          ...prevData, // Spread the existing data
          [field]: value, // Update the specific field with the new value
        }));
  }
  const handleConditionPress = (conditionId) => {
    console.log("condition id is",conditionId)

    switch (selectedIndex1) {
      case 0:
        setSelectedData1((prevData) => ({
          ...prevData, // Spread the existing data
          ['conditionId']: conditionId, // Update the specific field with the new value
        }));
        break;
      case 1:
        setSelectedData2((prevData) => ({
          ...prevData, // Spread the existing data
          ['conditionId']: conditionId, // Update the specific field with the new value
        }));
      case 2:
        setSelectedData3((prevData) => ({
          ...prevData, // Spread the existing data
          ['conditionId']: conditionId, // Update the specific field with the new value
        }));
      case 3:
        setSelectedData4((prevData) => ({
          ...prevData, // Spread the existing data
          ['conditionId']: conditionId, // Update the specific field with the new value
        }));
        break;
      default:
        break;
    }
  };
  const handleConditionPressMid = (conditionId) => {
  

    switch (selectedIndex2) {
      case 0:
        setSelectedData5((prevData) => ({
          ...prevData, // Spread the existing data
          ['conditionId']: conditionId, // Update the specific field with the new value
        }));
        break;
      case 1:
        setSelectedData6((prevData) => ({
          ...prevData, // Spread the existing data
          ['conditionId']: conditionId, // Update the specific field with the new value
        }));
      case 2:
        setSelectedData7((prevData) => ({
          ...prevData, // Spread the existing data
          ['conditionId']: conditionId, // Update the specific field with the new value
        }));
      case 3:
        setSelectedData8((prevData) => ({
          ...prevData, // Spread the existing data
          ['conditionId']: conditionId, // Update the specific field with the new value
        }));
        break;
      default:
        break;
    }
  };
  const handleConditionPressBottom = (conditionId) => {
    setSelectedData9((prevData) => ({
      ...prevData, 
      ['conditionId']: conditionId,
    }));
  };
  const handleImageTop = (imagePath) => {
    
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
          uploadimageParamsTop(imagePath)
      }
  };
  const uploadimageParamsTop = (imagePath) => {
  
    const updateData = (setter, imagePath) => {
      setter((prevData) => {
        const key = imagePath.startsWith("file://") ? "document" : "imagePath";
        return {
          ...prevData,
          [key]: imagePath,
        };
      });
    };
    switch (selectedIndex1) {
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
      default:
        break;
    }
  };
  const handleImageMid = (imagePath) => {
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
          uploadimageParamsMid(imagePath)
      }
  };
  const uploadimageParamsMid = (imagePath) => {
    const updateData = (setter, imagePath) => {
      setter((prevData) => {
        const key = imagePath.startsWith("file://") ? "document" : "imagePath";
        return {
          ...prevData,
          [key]: imagePath,
        };
      });
    };
    switch (selectedIndex2) {
      case 0:
        updateData(setSelectedData5, imagePath);
        break;
      case 1:
        updateData(setSelectedData6, imagePath);
        break;
      case 2:
        updateData(setSelectedData7, imagePath);
        break;
      case 3:
        updateData(setSelectedData8, imagePath);
        break;
      default:
        break;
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
          uploadimageParamsBottom(imagePath)
      }
  };
  const uploadimageParamsBottom = (imagePath) => {
    const updateData = (setter, imagePath) => {
      setter((prevData) => {
        const key = imagePath.startsWith("file://") ? "document" : "imagePath";
        console.log('Updating state with key:', key, 'and value:', imagePath);
        const updatedData = {
          ...prevData,
          [key]: imagePath,
        };
        console.log('Updated data:', updatedData);
        return updatedData;
      });
    };
    updateData(setSelectedData9, imagePath);
  };
  const segmentValues1 = [
    "Left Front",
    "Left Rear",
    "Right Front",
    "Right Rear",
  ];
  const handleSelect1 = (index) => {
    var newIndex ;
    newIndex = index
    setSelectedIndex1(newIndex, (updatedIndex) => {
     // console.log("The current index", updatedIndex); // This will show the updated value immediately
  });
    const selectedName = segmentValues1[index];
    const selectedPosition1 = responseData.find(
      (item) => item.name === selectedName
    );
//console.log("The selet position",selectedPosition1)
    switch (index) {
      case 0:
        setSelectedData1(prev => prev.name ? prev : selectedPosition1 || {});
        break;
      case 1:
        setSelectedData2(prev => prev.name ? prev : selectedPosition1 || {});
        break;
      case 2:
        setSelectedData3(prev => prev.name ? prev : selectedPosition1 || {});
        break;
      case 3:
        setSelectedData4(prev => prev.name ? prev : selectedPosition1 || {});
        break;
      default:
        break;
    }
  };


  const segmentValues2 = ["LF Wheel", "LR Wheel", "RF Wheel", "RR Wheel"];
  const handleSelect2 = (index) => {
    setSelectedIndex2(index);
    const selectedName = segmentValues2[index];
    const selectedPosition1 = responseData.find(
      (item) => item.name === selectedName
    );
    switch (index) {
      case 0:
        setSelectedData5(prev => prev.name ? prev : selectedPosition1 || {});
        break;
      case 1:
        setSelectedData6(prev => prev.name ? prev : selectedPosition1 || {});
        break;
      case 2:
        setSelectedData7(prev => prev.name ? prev : selectedPosition1 || {});
        break;
      case 3:
        setSelectedData8(prev => prev.name ? prev : selectedPosition1 || {});
        break;
      default:
        break;
    }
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
    try {
      const formData = new FormData();
      const tireDTO = [
        {
          CRCoreId: crCoreId,
          actualSize: selectedData1.actualSize,
          brandId: selectedData1.brandId,
          conditionId: selectedData1.conditionId,
          depthId: selectedData1.depthId,
          imagePath: selectedData1.imagePath,
          inventoryId: id,
          materialTypeId: selectedData1.materialTypeId,
          name: "Left Front",
          notes: selectedData1.notes,
          oeSize: selectedData1.oeSize,
          psiAfter: selectedData1.psiAfter,
          psiBefore: selectedData1.psiBefore,
          spareTypeId: selectedData1.spareTypeId,
          tireTypeId: selectedData1.tireTypeId,
        },
        {
          CRCoreId: crCoreId,
          actualSize: selectedData2.actualSize,
          brandId: selectedData2.brandId,
          conditionId: selectedData2.conditionId,
          depthId: selectedData2.depthId,
          imagePath: selectedData2.imagePath,
          inventoryId: id,
          materialTypeId: selectedData2.materialTypeId,
          name: "Left Rear",
          notes: selectedData2.notes,
          oeSize: selectedData2.oeSize,
          psiAfter: selectedData2.psiAfter,
          psiBefore: selectedData2.psiBefore,
          spareTypeId: selectedData2.spareTypeId,
          tireTypeId: selectedData2.tireTypeId,
        }
        ,
        {
          CRCoreId: crCoreId,
          actualSize: selectedData3.actualSize,
          brandId: selectedData3.brandId,
          conditionId: selectedData3.conditionId,
          depthId: selectedData3.depthId,
          imagePath: selectedData3.imagePath,
          inventoryId: id,
          materialTypeId: selectedData3.materialTypeId,
          name: "Right Front",
          notes: selectedData3.notes,
          oeSize: selectedData3.oeSize,
          psiAfter: selectedData3.psiAfter,
          psiBefore: selectedData3.psiBefore,
          spareTypeId: selectedData3.spareTypeId,
          tireTypeId: selectedData3.tireTypeId,
        },
        {
          CRCoreId: crCoreId,
          actualSize: selectedData4.actualSize,
          brandId: selectedData4.brandId,
          conditionId: selectedData4.conditionId,
          depthId: selectedData4.depthId,
          imagePath: selectedData4.imagePath,
          inventoryId: id,
          materialTypeId: selectedData4.materialTypeId,
          name: "Right Rear",
          notes: selectedData4.notes,
          oeSize: selectedData4.oeSize,
          psiAfter: selectedData4.psiAfter,
          psiBefore: selectedData4.psiBefore,
          spareTypeId: selectedData4.spareTypeId,
          tireTypeId: selectedData4.tireTypeId,
        },
        {
          CRCoreId: crCoreId,
          actualSize: selectedData5.actualSize,
          brandId: selectedData5.brandId,
          conditionId: selectedData5.conditionId,
          depthId: selectedData5.depthId,
          imagePath: selectedData5.imagePath,
          inventoryId: id,
          materialTypeId: selectedData5.materialTypeId,
          name: "LF wheel",
          notes: selectedData5.notes,
          oeSize: selectedData5.oeSize,
          psiAfter: selectedData5.psiAfter,
          psiBefore: selectedData5.psiBefore,
          spareTypeId: selectedData5.spareTypeId,
          tireTypeId: selectedData5.tireTypeId,
        },
        {
          CRCoreId: crCoreId,
          actualSize: selectedData6.actualSize,
          brandId: selectedData6.brandId,
          conditionId: selectedData6.conditionId,
          depthId: selectedData6.depthId,
          imagePath: selectedData6.imagePath,
          inventoryId: id,
          materialTypeId: selectedData6.materialTypeId,
          name: "LR Wheel",
          notes: selectedData6.notes,
          oeSize: selectedData6.oeSize,
          psiAfter: selectedData6.psiAfter,
          psiBefore: selectedData6.psiBefore,
          spareTypeId: selectedData6.spareTypeId,
          tireTypeId: selectedData6.tireTypeId,
        },
        {
          CRCoreId: crCoreId,
          actualSize: selectedData7.actualSize,
          brandId: selectedData7.brandId,
          conditionId: selectedData7.conditionId,
          depthId: selectedData7.depthId,
          imagePath: selectedData7.imagePath,
          inventoryId: id,
          materialTypeId: selectedData7.materialTypeId,
          name: "RF Wheel",
          notes: selectedData7.notes,
          oeSize: selectedData7.oeSize,
          psiAfter: selectedData7.psiAfter,
          psiBefore: selectedData7.psiBefore,
          spareTypeId: selectedData7.spareTypeId,
          tireTypeId: selectedData7.tireTypeId,
        },
        {
          CRCoreId: crCoreId,
          actualSize: selectedData8.actualSize,
          brandId: selectedData8.brandId,
          conditionId: selectedData8.conditionId,
          depthId: selectedData8.depthId,
          imagePath: selectedData8.imagePath,
          inventoryId: id,
          materialTypeId: selectedData8.materialTypeId,
          name: "RR Wheel",
          notes: selectedData8.notes,
          oeSize: selectedData8.oeSize,
          psiAfter: selectedData8.psiAfter,
          psiBefore: selectedData8.psiBefore,
          spareTypeId: selectedData8.spareTypeId,
          tireTypeId: selectedData8.tireTypeId,
        },
        {
          CRCoreId: crCoreId,
          actualSize: selectedData9.actualSize,
          brandId: selectedData9.brandId,
          conditionId: selectedData9.conditionId,
          depthId: selectedData9.depthId,
          imagePath: selectedData9.imagePath,
          inventoryId: id,
          materialTypeId: selectedData9.materialTypeId,
          name: "Spare Tire",
          notes: selectedData9.notes,
          oeSize: selectedData9.oeSize,
          psiAfter: selectedData9.psiAfter,
          psiBefore: selectedData9.psiBefore,
          spareTypeId: selectedData9.spareTypeId,
          tireTypeId: selectedData9.tireTypeId,
          document: selectedData9.document,
        },
      ];

      // if (imagePath) {
      //   if (imagePath.startsWith("file://")) {
      //     // Handle local file paths
      //     const localUri = imagePath;
      //     const filename = localUri.split("/").pop();
      //     const match = /\.(\w+)$/.exec(filename);
      //     const type = match ? `image/${match[1]}` : "image/jpeg";
      //     const imageFile = {
      //       uri: localUri,
      //       name: filename,
      //       type: type,
      //     };
      //     formData.append(`[${index}].document`, imageFile);
      //   } else if (imagePath.startsWith("http")) {
      //     // Handle remote URLs (if needed, otherwise skip)
      //     console.log("Appending imagePath:", imagePath);
      //     formData.append(`[${index}].imagePath]`, imagePath);
      //   }
      // }
    //console.log(tireDTO[8])

      tireDTO.forEach((tire, index) => {
        Object.keys(tire).forEach((key) => {
          formData.append(`tireDTO[${index}].${key}`, tire[key]);
        });
      });
      console.log("tireDTO:", formData);
      
      setLoading(true);
      const response = await fetchDataPostApi(
        API.UpdateInventoryTireWheel,
        formData,
        token,
        {
          "Content-Type": "multipart/form-data",
        }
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
    // console.log({ selectedData2 });
  };
  const getSelectedData = () => {
   // console.log("herre select idenx",selectedIndex1)
    switch (selectedIndex1) {
      case 0:
        return selectedData1;
      case 1:
        return selectedData2;
      case 2:
        return selectedData3;
      case 3:
        return selectedData4;
      default:
        return {}; // Fallback in case of an unexpected index
    }
  };
  const getSelectedDataMid = () => {
    console.log("the select idenx",selectedIndex2)
    switch (selectedIndex2) {
      case 0:
        return selectedData5;
      case 1:
        return selectedData6;
      case 2:
        return selectedData7;
      case 3:
        return selectedData8;
      default:
        return {}; // Fallback in case of an unexpected index
    }
  };
  const selectedData = getSelectedData();
  const selectedDataMid = getSelectedDataMid();

  return (
    <View style={styles.container}>
      <View style={{ paddingVertical: 20 }}>
        <Text style={styles.heading}>Tires</Text>
        <View style={styles.segmentedControlContainer}>
          <CustomSegmentedControl
            values={segmentValues1}
            onSelect={handleSelect1}
            selectedIndex={selectedIndex1}
          />
        </View>
        <View>
          <DropDownNew
            label="Tire Depth"
            type={"depthId"}
            defaultId={selectedData.depthId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "depthId")
            }
            data={depth}
          />
          <DropDownNew
            label="Brand"
            type={"brandId"}
            defaultId={selectedData.brandId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "brandId")
            }
            data={newData}
          />
        </View>
        <View style={{}}>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="PSI(before)"
              value={AppUtils.getTextFieldValue(selectedData.psiBefore)}
              onChangeText={(value) => handleChangeTextTop("psiBefore", value)}
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="PSI(After)"
              value={AppUtils.getTextFieldValue(selectedData.psiAfter)}
              onChangeText={(value) => handleChangeTextTop("psiAfter", value)}
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Actual Size"
              value={AppUtils.getTextFieldValue(selectedData.actualSize)}
              onChangeText={(value) => handleChangeTextTop("actualSize", value)}
            />
          </View>
          <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
              label="O-E Size"
              value={AppUtils.getTextFieldValue(selectedData.oeSize)}
              onChangeText={(value) => handleChangeTextTop("oeSize", value)}
            />
          </View>
          <View style={appStyles.notesBox}>
            <CustomOutlinedTextField
              label="Buyer Notes"
              value={selectedData.notes}
              onChangeText={(value) => handleChangeTextTop("notes", value)}
            />
          </View>
          
          <Imagepicker
            imagePath={selectedData.imagePath}
            onImageSelect={handleImageTop}
            imageType="image1"
          />
        
        </View>
        <View style={styles.conditionView}>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                  selectedData.conditionId === 1 ? "#34C387" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(1)}
            >
              <AntDesign
                name="check"
                size={24}
                color={selectedData.conditionId === 1 ? "white" : "#34C387"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                  selectedData.conditionId === 2 ? "#DAA520" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(2)}
            >
              <AntDesign
                name="warning"
                size={24}
                color={selectedData.conditionId === 2 ? "white" : "#DAA520"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                  selectedData.conditionId === 3 ? "#8F1923" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPress(3)}
            >
              <AntDesign
                name="close"
                size={24}
                color={selectedData.conditionId === 3 ? "white" : "#8F1923"}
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
      {/* Wheel */}
      <Text style={styles.heading}>Wheel</Text>
      <View style={styles.segmentedControlContainer}>
        <CustomSegmentedControl
          values={segmentValues2}
          onSelect={handleSelect2}
          selectedIndex={selectedIndex2}
        />
      </View>
      <View>
        <DropDownNew
          label="Type"
          type={"type"}
          defaultId={selectedDataMid.materialTypeId}
          onSelectionChange={(value) => handleDropDownChange(value, "materialTypeId")}
          data={type}
        />
        <View style={appStyles.fieldBox}>
          <CustomOutlinedTextField
            label="Size"
            // value={AppUtils.getTextFieldValue(selectedData2.sizeField)}
            value={String(selectedDataMid.actualSize || "")}
          //  onChangeText={(value) => ("sizeField", value)}
            onChangeText={(value) => handleChangeTextMid("actualSize", value)}
          />
        </View>
        <Imagepicker
          imagePath={selectedDataMid.imagePath}
          onImageSelect={handleImageMid}
          imageType="image2"
        />
        {/* <Imagepicker imagePath={image2} onImageSelect={setImage3} /> */}
        {/* <Imagepicker imagePath={selectedData2.imagePath} /> */}
        <View style={styles.conditionView}>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                  selectedDataMid.conditionId === 1 ? "#34C387" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPressMid(1)}
            >
              <AntDesign
                name="check"
                size={24}
                color={selectedDataMid.conditionId === 1 ? "white" : "#34C387"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                  selectedDataMid.conditionId === 2 ? "#DAA520" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPressMid(2)}
            >
              <AntDesign
                name="warning"
                size={24}
                color={selectedDataMid.conditionId === 2 ? "white" : "#DAA520"}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.selector,
                {
                  backgroundColor:
                  selectedDataMid.conditionId === 3 ? "#8F1923" : "#D3D3D3",
                },
              ]}
              onPress={() => handleConditionPressMid(3)}
            >
              <AntDesign
                name="close"
                size={24}
                color={selectedDataMid.conditionId === 3 ? "white" : "#8F1923"}
              />
            </TouchableOpacity>
          </View>
      </View>
      <View>
        <Text style={styles.heading}>Spare Tire</Text>
        <View>
          <DropDownNew
            label="Spare Type"
            type={"SpareTypeId"}
            defaultId={selectedData9.spareTypeId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "spareTypeId")
            }
            data={sparetype}
          />
          <DropDownNew
            label="Material"
            type={"MaterialType"}
            defaultId={selectedData9.materialTypeId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "materialType")
            }
            data={type}
          />
            <View style={appStyles.fieldBox}>
             <CustomOutlinedTextField
              label="Actual Size"
              value={AppUtils.getTextFieldValue(selectedData9.actualSize)}
              onChangeText={(value) => handleChangeTextBottom("actualSize", value)}
            />
            </View>
          <Imagepicker
            imagePath={selectedData9.imagePath}
            onImageSelect={handleImageBottom}
            imageType="image3"
          />
          {/* <Imagepicker imagePath={image3} onImageSelect={setImage3} /> */}
          {/* <Imagepicker imagePath={selectedData3.imagePath} /> */}
        </View>
        <View style={styles.conditionView}>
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
      <TouchableOpacity style={styles.button} onPress={saveTires}>
        <Text style={styles.btntext}>SAVE AND NEXT</Text>
      </TouchableOpacity>
    </View>
  );
};
const Imagepicker = ({ imagePath, onImageSelect, imageType }) => {
  const pickImage = async () => {
    // Request permission to access media library
    let permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (permissionResult.granted === false) {
      Alert.alert(
        'Permission Denied',
        'Permission to access the media library was denied. Please enable it in settings.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openSettings() },
        ])
      return;
    }

    // Open image picker and let user select an image
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      const selectedImage = result.assets[0].uri;
      onImageSelect(selectedImage);
    }
  };
  console.log("The image path is", imagePath)
  return (
    <View style={styles.imageContainer}>
      <TouchableOpacity onPress={pickImage} style={styles.browser}>
        {imagePath && imagePath !== 'null' ? (
          <Image source={{ uri: imagePath }} style={styles.image} />
        ) : (
          <>
            <Image
              style={styles.placeholderImage}
              source={require("../../../assets/image.png")} // Placeholder image
            />
            <Text style={styles.uploadText}>UPLOAD IMAGE</Text>
            <Text style={styles.uploadInstruction}>
              Drag & drop here or just click to browse files.
            </Text>
          </>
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
    marginHorizontal:10,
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
  imageContainer: {
    marginTop: 10,
    alignItems: "center",
    marginBottom: 20,
    marginHorizontal:20,
 
  },
  browser: {
    width: '100%',
   
    height: 251,
    backgroundColor: "white",
    borderWidth: 1,
    borderRadius: 16.96,
    borderStyle: "dashed",
    borderColor: "rgba(66, 133, 244, 0.52)",
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
  
    height: "100%",
    borderRadius: 16.96,
    width: "100%"
  },
  placeholderImage: {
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
  uploadInstruction: {
    fontSize: 16,
    fontFamily: "LatoRegular",
    lineHeight: 19.2,
    fontWeight: "400",
  },
  
  selector: {
    width: 120,
    height: 49,
    backgroundColor: "#34C387",
    borderRadius: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  heading: {
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "LatoBold",
    lineHeight: 19.2,
    color: "#28043D",
    paddingHorizontal: 20,
    paddingBottom: 30,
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
    marginTop: 20,
  },
  btntext: {
    color: "white",
    fontSize: 14,
    lineHeight: 16,
  },
  conditionView:{
    flexDirection: "row",
    paddingBottom: 10,
    marginHorizontal: 20,
   // width: 130,
    justifyContent: "space-around",
  },
});
export default Tires;
