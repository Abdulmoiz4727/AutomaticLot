import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Image,
  ScrollView,
  FlatList,
  Modal,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import AntDesign from "@expo/vector-icons/AntDesign";
import appStyles from "../../../Styles/appStyles";
import Checkbox from "expo-checkbox";
import AppColors from "../../../Designables/AppColors";
import AppUtils from "../../../Helpers/AppUtils";
import {
  fetchDataGetApi,
  fetchDataWithHeader,
  postDataWithImage,
} from "../../Api";
import { API, Constants } from "../../Constant";
import { useIsFocused } from "@react-navigation/native";
import { MultipleSelectList } from "react-native-dropdown-select-list";
import * as ImagePicker from "expo-image-picker";
import Indicator from "../../../Helpers/Indicator";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import CameraModal from "../../../Helpers/CameraModal";
import CustomImageEditor from "../../../Components/CustomImageEditor";
const Exterior = ({ route, handleNextStep }) => {
  const [noIssuesChecked, setNoIssuesChecked] = useState(false);
  const [inPublicAll, setInPublicAll] = useState(false);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const [responseDrop, setResponseDrop] = useState([]);
  const [listData, setListData] = useState();
  const id = route.params?.id || "";
  const crCoreId = route.params?.crCoreId || "";
  const componentCatId = route.params?.componentCatId || "";
  const isFocused = useIsFocused();
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState([]);
  const [selectedComponents, setSelectedComponents] = useState([]);
  const [dropDown, setDropDown] = useState({
    componentCatId: "",
  });
  const toggleAllCheckboxes = (value) => {
    setInPublicAll(value);
    setDataVal((prevDataVal) => {
      return prevDataVal.map((item) => ({
        ...item,
        isPublic: value,
      }));
    });
  };
  const toggleNoIssues = (value) => {
    setNoIssuesChecked(value);
    if (value) {
      // If 'No Issues' is checked, set condition 1 (no issues) for all components
      const updatedData = dataVal.map((item) => ({
        ...item,
        conditionId: 1, // Set condition to 1 (no issues)
      }));
      setDataVal(updatedData);
    }
  };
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
      const requestBody = { id: 1 };
      const requestBody1 = {
        inventoryId: id,
        crCoreId: crCoreId,
        componentCatId: 1,
      };
      const requestBody2 = {
        catgroupId: 1,
        crCoreId: crCoreId,
      };
      console.log("requestBody2", requestBody2);
      setLoading(true);

      const response = await fetchDataGetApi(
        API.GetAllNewCRComponentByCategoryId,
        requestBody,
        token
      );

      const response1 = await fetchDataGetApi(
        API.GetConditionReportByInventoryId,
        requestBody1,
        token
      );

      let responseListData = [];
      if (
        response1?.success &&
        response1?.status === 200 &&
        (!response1.data.data || response1.data.data.length === 0)
      ) {
        const response2 = await fetchDataGetApi(
          API.GetCRComponentRecommendation,
          requestBody2,
          token
        );

        if (response2?.success && response2?.status === 200) {
          responseListData = response2.data.data || [];
        }
      }

      if (response?.success && response1?.success) {
        if (response.status === 200 && response1.status === 200) {
          const responseDataVal = response1.data.data || [];

          // Ensure all required fields are present in responseListData
          const enrichedListData = responseListData.map((item) => ({
            ...item,
            id: item.id || 0,
            crCoreId: crCoreId,
            componentCatId: 1,
            inventoryId: id,
            conditionId: item.conditionId || 0,
            isPublic: item.isPublic || false,
            notes: item.notes || "",
            image: item.image || null,
          }));

          // Ensure all required fields are present in responseDataVal
          const enrichedDataVal = responseDataVal.map((item) => ({
            ...item,
            id: item.id || 0,
            crCoreId: crCoreId,
            componentCatId: 1,
            inventoryId: id,
            conditionId: item.conditionId || 0,
            isPublic: item.isPublic || false,
            notes: item.notes || "",
            image: item.image || null,
          }));

          const combined = [...enrichedListData, ...enrichedDataVal];
          setResponseData(responseDataVal);
          setDataVal(combined);
          setListData(responseListData);
          setResponseDrop(response.data.data || []);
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

  const newData = responseDrop
    .filter((component) => {
      const isAlreadyAdded = [...dataVal, ...selectedComponents].some(
        (existingComponent) =>
          existingComponent.componentId === component.componentId &&
          existingComponent.inventoryId === id
      );
      return !isAlreadyAdded;
    })
    .map((component) => ({
      key: `${component.catGroupId}_${component.componentId}`,
      value: component.name?.trim() || "Unknown Component",
    }));

  // const handleDropDownChange = (value) => {
  //   console.log("Selected values:", value); // Debugging
  //   setSelected((prevSelected) => [...prevSelected, value]);
  // };
  const handleAddComponents = () => {
    const newComponents = responseDrop.filter((component) =>
      selected.includes(`${component.catGroupId}_${component.componentId}`)
    );

    // Enrich newComponents with additional keys and default values
    const enrichedComponents = newComponents.map((component) => ({
      componentId: component.componentId,
      componentCatId: 1,
      categoryName: component.name || null,
      conditionId: 0, // Default to no condition selected
      crCoreId: crCoreId,
      id: 0,
      image: null,
      inventoryId: id,
      notes: null,
      isPublic: false, // Default to not public
    }));

    // Check for duplicates
    const existingComponents = [...dataVal, ...selectedComponents];
    const duplicates = enrichedComponents.filter((newComponent) =>
      existingComponents.some(
        (existingComponent) =>
          existingComponent.componentId === newComponent.componentId &&
          existingComponent.inventoryId === newComponent.inventoryId
      )
    );

    if (duplicates.length > 0) {
      const duplicateNames = duplicates
        .map((comp) => comp.categoryName)
        .join(", ");
      alert(`The following components are already added: ${duplicateNames}`);
      return;
    }

    // Only uncheck the master "In Public" checkbox
    setInPublicAll(false);
    setNoIssuesChecked(false);

    // Add the new components
    setSelectedComponents((prevSelectedComponents) => [
      ...prevSelectedComponents,
      ...enrichedComponents,
    ]);

    setDataVal((prevDataVal) => [...prevDataVal, ...enrichedComponents]);
    setShowModal(false);
    setSelected([]);
  };
  const handleDeleteComponent = (componentId) => {
    // Remove the component with the matching componentId from dataVal
    const updatedDataVal = dataVal.filter(
      (component) => component.componentId !== componentId
    );

    // Update state
    setDataVal(updatedDataVal);
  };

  const logFormData = (formData) => {
    const parts = formData._parts || [];
    parts.forEach(([key, value]) => {
      console.log(
        `${key}:`,
        key.includes("document") ? value.uri || value : value
      );
    });
  };
  const getComponentNameById = (componentId) => {
    const component = responseDrop.find(
      (item) => item.componentId === componentId
    );
    return component ? component.name.trim() : "Component not found";
  };
  const handleConditionSelection = (index, conditionId) => {
    setDataVal((prevDataVal) => {
      const updatedData = [...prevDataVal];
      updatedData[index].conditionId =
        updatedData[index].conditionId === conditionId ? null : conditionId;
      return updatedData;
    });

    // Automatically uncheck the "No Issues" checkbox when a condition is changed
    if (noIssuesChecked) {
      setNoIssuesChecked(false);
    }
  };
  const handleNoteChange = (index, text) => {
    setDataVal((prevDataVal) => {
      const updatedData = [...prevDataVal];
      updatedData[index].notes = text;
      return updatedData;
    });
  };

  const handleNoteCheckChange = (componentId, value) => {
    setDataVal((prevDataVal) => {
      const updatedData = prevDataVal.map((item) => {
        if (item.componentId === componentId) {
          return { ...item, isPublic: value };
        }
        return item;
      });
      // Check if all notecheck values are the same
      const allChecked = updatedData.every((item) => item.isPublic === true);
      setInPublicAll(allChecked);
      return updatedData;
    });
  };

  const saveExterior = async () => {
    const hasUnselectedConditions = dataVal.some(
      (item) => item.conditionId === null || item.conditionId === 0
    );

    if (hasUnselectedConditions) {
      Alert.alert(
        "Missing Condition",
        "Please select a condition (All Ok, Minor Issues or Not Ok)",
        [{ text: "OK", style: "default" }]
      );
      return;
    }

    saveDataFromApi(token);
  };
  const saveDataFromApi = async (token) => {
    if (!dataVal || dataVal.length === 0) {
      // Skip API call and navigate to next screen
      handleNextStep();
      return;
    }
    // Removed hardcoded batch size limit based on image showing array for ChunkData
    console.log("Total records", dataVal.length);
    const batchSize = 10; // Let's use a reasonable batch size, adjust if needed
    const totalBatches = Math.ceil(dataVal.length / batchSize);
    setLoading(true);
    try {
      for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
        const batchItems = dataVal.slice(
          batchIndex * batchSize,
          (batchIndex + 1) * batchSize
        );
        const formData = new FormData();

        // Append chunk information
        formData.append("ChunkNumber", batchIndex + 1);
        formData.append("TotalChunks", totalBatches);

        batchItems.forEach((item, itemIndex) => {
          const imagePath = item.image;
          const componentName = getComponentNameById(item.componentId);

          // Append item data within the ChunkData array structure
          formData.append(`ChunkData[${itemIndex}].id`, item.id);
          formData.append(
            `ChunkData[${itemIndex}].compCategoryId`,
            item.componentCatId
          );
          formData.append(
            `ChunkData[${itemIndex}].inventoryId`,
            item.inventoryId
          );
          formData.append(
            `ChunkData[${itemIndex}].categoryName`,
            componentName
          );
          formData.append(
            `ChunkData[${itemIndex}].componentId`,
            item.componentId
          );
          formData.append(`ChunkData[${itemIndex}].crCoreId`, item.crCoreId);
          formData.append(
            `ChunkData[${itemIndex}].isPublic`,
            item.isPublic || false
          );
          formData.append(`ChunkData[${itemIndex}].notes`, item.notes || ""); // Corrected to item.notes
          formData.append(
            `ChunkData[${itemIndex}].conditionId`,
            item.conditionId
          );

          if (item.image) {
            console.log(
              `Debug: Processing image for itemIndex ${itemIndex}, image:`,
              item.image
            );
            // Handle both local file paths and remote URLs
            if (item.image.startsWith("file://")) {
              const filename = item.image.split("/").pop();
              const match = /\.(\w+)$/.exec(filename);
              const type = match ? `image/${match[1]}` : "image/jpeg";

              console.log(
                `Debug: Appending file to formData: uri=${item.image}, type=${type}, name=${filename}`
              );
              formData.append(`ChunkData[${itemIndex}].document`, {
                uri: item.image,
                type: type,
                name: filename,
              });
            } else if (item.image.startsWith("data:image")) {
              console.log(
                `Debug: Appending base64 image to formData for itemIndex ${itemIndex}`
              );
              formData.append(`ChunkData[${itemIndex}].document`, {
                uri: item.image,
                type: "image/jpeg",
                name: "scanned_document.jpg",
              });
            } else if (item.image.startsWith("http")) {
              console.log(
                `Debug: Appending remote image path to formData for itemIndex ${itemIndex}`
              );
              // For remote URLs, just pass the URL (assuming API handles this)
              formData.append(`ChunkData[${itemIndex}].imagePath`, item.image);
            }
          } else {
            console.log(`Debug: No image found for itemIndex ${itemIndex}`);
          }
        });

        console.log(`Uploading batch ${batchIndex + 1} of ${totalBatches}`);
        console.log("formData content before send:");
        logFormData(formData); // This function is already present

        const response = await postDataWithImage(
          API.AddUpdateConditionReportChunked,
          formData,
          token
        );

        if (!response?.success || response.status !== 200) {
          // If any batch fails, throw an error to stop the process
          throw new Error(
            response?.data?.message || `Batch ${batchIndex + 1} upload failed`
          );
        }

        console.log(`✅ Batch ${batchIndex + 1} uploaded successfully`);
      }
      // If all batches succeed, refetch data and navigate
      fetchDataFromApi(token);
      handleNextStep();
    } catch (error) {
      console.log("Error saving data:", error);
      Alert.alert(
        "Save Failed",
        error.message || "An error occurred while saving."
      );
    } finally {
      setLoading(false);
    }
  };

  // const saveDataFromApi = async (token) => {
  //   try {
  //     const formData = new FormData();
  //     dataVal.forEach((item, index) => {
  //       const componentName = getComponentNameById(item.componentId);
  //       formData.append(`[${index}].id`, item.id);
  //       formData.append(`[${index}].compCategoryId`, item.componentCatId);
  //       formData.append(`[${index}].inventoryId`, item.inventoryId);
  //       formData.append(`[${index}].categoryName`, componentName);
  //       formData.append(`[${index}].componentId`, item.componentId);
  //       formData.append(`[${index}].crCoreId`, item.crCoreId);
  //       formData.append(`[${index}].isPublic`, item.isPublic || false);
  //       formData.append(`[${index}].notes`, item.notes || "");
  //       formData.append(`[${index}].conditionId`, item.conditionId);

  //       // Add image/document if it exists
  //       if (item.image) {
  //         // Handle both local file paths and remote URLs
  //         if (item.image.startsWith("file://")) {
  //           const filename = item.image.split("/").pop();
  //           const match = /\.(\w+)$/.exec(filename);
  //           const type = match ? `image/${match[1]}` : "image/jpeg";

  //           formData.append(`[${index}].document`, {
  //             uri: item.image,
  //             type: type,
  //             name: filename,
  //           });
  //         } else if (item.image.startsWith("data:image")) {
  //           // Handle base64 images from scanner
  //           formData.append(`[${index}].document`, {
  //             uri: item.image,
  //             type: "image/jpeg",
  //             name: "scanned_document.jpg",
  //           });
  //         } else if (item.image.startsWith("http")) {
  //           // For remote URLs, just pass the URL
  //           formData.append(`[${index}].imagePath`, item.image);
  //         }
  //       }
  //     });

  //     logFormData(formData);
  //     console.log("formData", formData);
  //     setLoading(true);

  //     const response = await postDataWithImage(
  //       API.AddUpdateConditionReport,
  //       formData,
  //       token
  //     );
  //     if (response?.success) {
  //       console.log("Upload successful:", response.data, formData);
  //       if (response.status === 200) {
  //         const result = response.data;
  //         console.log("Result message:", result);
  //         fetchDataFromApi(token);
  //         handleNextStep();
  //       } else {
  //         alert(response.data.message);
  //       }
  //     } else {
  //       console.log("Response error:", response?.error);
  //     }
  //   } catch (error) {
  //     console.log("Error fetching data:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const updateImagePath = (index, imagePath) => {
    setDataVal((prevDataVal) => {
      const updatedData = [...prevDataVal];
      updatedData[index].image = imagePath; // Ensure you're updating `imagePath`, not `image`
      return updatedData;
    });
  };
  //filter data if component not found
  const filteredData = dataVal.filter((item) =>
    responseDrop.some((component) => component.componentId === item.componentId)
  );
  const combinedData = [...dataVal, ...selectedComponents];
  return (
    <View style={{ backgroundColor: AppColors.lightBlue, flex: 1 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          padding: 20,
        }}
      >
        <Text style={styles.header}>Exterior</Text>
        <TouchableOpacity style={styles.btn} onPress={() => setShowModal(true)}>
          <AntDesign name="pluscircle" size={20} color={AppColors.blue} />
          <Text
            style={{
              color: AppColors.blue,
              fontFamily: "LatoRegular",
              marginLeft: 5,
            }}
          >
            COMPONENT
          </Text>
        </TouchableOpacity>
      </View>
      {/* <SearchBar /> */}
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
            <Text style={styles.checkboxLabel}>No Issues</Text>
            <Checkbox
              value={noIssuesChecked}
              onValueChange={(value) => toggleNoIssues(value)}
              color={noIssuesChecked ? "#4630EB" : "gray"}
              style={{ borderRadius: 5 }}
            />
          </View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={styles.checkboxLabel}>In Public</Text>
            <Checkbox
              value={inPublicAll}
              onValueChange={(value) => toggleAllCheckboxes(value)}
              color={inPublicAll ? "#4630EB" : "gray"}
              style={{ borderRadius: 5 }}
            />
          </View>
        </View>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View testID="mainBox" style={{ marginHorizontal: 10 }}>
          <View
            testID="InventoryView"
            style={[
              appStyles.dashboardTable,
              { backgroundColor: AppColors.lightBlue },
            ]}
          >
            <FlatList
              data={dataVal}
              renderItem={({ item, index }) => (
                <InventoryCell
                  key={index}
                  index={index}
                  value={item}
                  responseData={dataVal}
                  conditionData={dataVal}
                  responseDrop={responseDrop}
                  updateImagePath={updateImagePath}
                  handleConditionSelection={handleConditionSelection}
                  handleNoteChange={handleNoteChange}
                  handleNoteCheckChange={handleNoteCheckChange}
                  handleDeleteComponent={handleDeleteComponent}
                  inPublicAll={inPublicAll}
                />
              )}
              keyExtractor={(item, index) => index.toString()}
              horizontal={false}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            />
          </View>
        </View>
      </ScrollView>
      <View style={{ padding: 16 }}>
        <Text style={styles.noteTitle}>Note:</Text>
        <Text style={styles.noteText}>
          Condition Response Required on ALL COMPONENTS before Save Allowed.
        </Text>
      </View>
      <TouchableOpacity style={styles.button} onPress={saveExterior}>
        <Text style={styles.btntext}>SAVE AND NEXT</Text>
      </TouchableOpacity>
      <View>
        <Modal animationType="slide" visible={showModal} transparent={true}>
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              marginHorizontal: 10,
            }}
          >
            <View
              style={{
                backgroundColor: "white",
                width: "100%",
                padding: 20,
                borderRadius: 10,
              }}
            >
              <Text
                style={{
                  fontFamily: "LatoBold",
                  fontSize: 18,
                  marginBottom: 10,
                }}
              >
                Add Component
              </Text>
              <MultipleSelectList
                label="Select Component"
                data={newData}
                defaultId={AppUtils?.componentCatId}
                onSelect={() =>
                  setSelected((prevSelected) => [...prevSelected, selected])
                }
                setSelected={setSelected}
              />
              <View
                style={{
                  flexDirection: "row",
                  marginVertical: 10,
                  marginHorizontal: 20,
                  gap: 10,
                }}
              >
                <TouchableOpacity
                  style={[styles.buttonmodal]}
                  onPress={() => setShowModal(false)}
                >
                  <Text
                    style={[
                      styles.btntextmodal,
                      { backgroundColor: AppColors.red },
                    ]}
                  >
                    CANCEL
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.buttonmodal}
                  onPress={() => handleAddComponents()}
                >
                  <Text style={styles.btntextmodal}>ADD</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
      {loading && Indicator()}
    </View>
  );
};

const SearchBar = () => {
  return (
    <View testID="Search" style={styles.searchContainer}>
      <Image
        source={require("../../../assets/search.png")}
        style={styles.icon}
      />
      <TextInput
        style={styles.input}
        placeholder="Search..."
        placeholderTextColor="#A0A0A0"
      />
    </View>
  );
};

const InventoryCell = ({
  index,
  responseData,
  responseDrop,
  updateImagePath,
  handleConditionSelection,
  handleNoteChange,
  handleNoteCheckChange,
  handleDeleteComponent,
}) => {
  const data = responseData[index];
  if (!data) return null;
  const [image, setImage] = useState(data?.image || null);
  const [selectedCondition, setSelectedCondition] = useState(
    data?.conditionId || null
  );
  const [isCameraModalVisible, setIsCameraModalVisible] = useState(false);
  useEffect(() => {
    setSelectedCondition(data?.conditionId || null);
    setImage(data?.image || null);
  }, [data?.conditionId, data?.image]);

  const handleCheckboxChange = (value) => {
    handleNoteCheckChange(data.componentId, value);
  };

  const handlePickImage = (compressedUri, fileName) => {
    console.log("the uri is-------", compressedUri);
    // let uriToUse = compressedUri.path;
    // if (uriToUse && !uriToUse.startsWith('file://') && !uriToUse.startsWith('http') && !uriToUse.startsWith('data:image')) {
    //   uriToUse = `file://${uriToUse}`;
    // }
    setImage(compressedUri);
    updateImagePath(index, compressedUri);
  };

  const deleteImage = () => {
    setImage(null);
    updateImagePath(index, null);
  };

  const handleImagePress = () => {
    Alert.alert(
      "Select Option",
      "Would you like to delete the image or upload a new one?",
      [
        {
          text: "Delete",
          onPress: deleteImage,
          style: "destructive",
        },
        {
          text: "Upload New",
          onPress: () => setIsCameraModalVisible(true),
        },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };

  const getComponentNameById = (componentId) => {
    const component = responseDrop.find(
      (item) => item.componentId === componentId
    );
    return component ? component.name.trim() : "";
  };

  const componentName = getComponentNameById(responseData[index]?.componentId);
  if (!componentName) return null;

  // const handleConditionSelection = (conditionId) => {
  //   setSelectedCondition(
  //     selectedCondition === conditionId ? null : conditionId
  //   );
  //   setCondition(selectedCondition === conditionId ? null : conditionId);
  // };
  const handleConditionPress = (conditionId) => {
    // Call the function passed from the parent
    handleConditionSelection(index, conditionId);
    setSelectedCondition(
      selectedCondition === conditionId ? null : conditionId
    );
  };

  return (
    <View key={index} testID={`box${index}`} style={appStyles.tableBox}>
      <CustomImageEditor
        visible={isCameraModalVisible}
        onClose={() => setIsCameraModalVisible(false)}
        onPickImage={handlePickImage}
      />
      <View style={appStyles.contentContainer}>
        <View style={appStyles.textTableContainer}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={[appStyles.boldLato, { fontSize: 16 }]}>
              {componentName}
            </Text>
            {image ? (
              <TouchableOpacity
                onPress={handleImagePress}
                style={styles.browser}
              >
                <Image
                  source={{ uri: image }}
                  style={styles.image}
                  onError={() => console.error("Failed to load image")}
                />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity onPress={() => setIsCameraModalVisible(true)}>
                <Image
                  style={{
                    width: 23,
                    height: 20,
                    marginTop: 6,
                  }}
                  source={require("../../../assets/image.png")}
                />
              </TouchableOpacity>
            )}
          </View>
          <View
            style={{
              marginTop: 20,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Checkbox
              value={data?.isPublic || false}
              onValueChange={(value) => handleCheckboxChange(value)}
              color={data?.isPublic ? AppColors.blue : "gray"}
              style={{
                borderRadius: 4,
                height: 19,
                width: 19,
                borderWidth: 2,
              }}
            />
            <View
              style={{
                borderWidth: 1,
                borderRadius: 10,
                width: "90%",
                height: 56,
                marginLeft: 5,
                borderColor: "#ccc",
              }}
            >
              <TextInput
                style={[
                  appStyles.purpleLato,
                  { fontFamily: "LatoMedium", marginLeft: 5 },
                ]}
                value={responseData[index]?.note}
                onChangeText={(text) => handleNoteChange(index, text)}
                placeholder="Type Notes"
                multiline={true}
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </View>
          <View
            style={{
              width: "100%",
              justifyContent: "space-between",
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                paddingVertical: 10,
                width: 130,
                justifyContent: "space-around",
              }}
            >
              <TouchableOpacity
                style={[
                  styles.selector,
                  {
                    backgroundColor:
                      selectedCondition === 1 ? "#34C387" : "#D3D3D3",
                  },
                ]}
                onPress={() => handleConditionPress(1)}
              >
                <AntDesign
                  name="check"
                  size={24}
                  color={selectedCondition === 1 ? "white" : "#34C387"}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.selector,
                  {
                    backgroundColor:
                      selectedCondition === 2 ? "#DAA520" : "#D3D3D3",
                  },
                ]}
                onPress={() => handleConditionPress(2)}
              >
                <AntDesign
                  name="warning"
                  size={24}
                  color={selectedCondition === 2 ? "white" : "#DAA520"}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.selector,
                  {
                    backgroundColor:
                      selectedCondition === 3 ? "#8F1923" : "#D3D3D3",
                  },
                ]}
                onPress={() => handleConditionPress(3)}
              >
                <AntDesign
                  name="close"
                  size={24}
                  color={selectedCondition === 3 ? "white" : "#8F1923"}
                />
              </TouchableOpacity>
            </View>
            <View style={{}}>
              <TouchableOpacity
                onPress={() => {
                  Alert.alert(
                    "Delete Confirmation",
                    "Are you sure you want to delete this component?",
                    [
                      {
                        text: "No",
                        style: "cancel",
                      },
                      {
                        text: "Yes",
                        onPress: () =>
                          handleDeleteComponent(
                            responseData[index]?.componentId
                          ),
                        style: "destructive",
                      },
                    ]
                  );
                }}
              >
                <MaterialIcons name="delete-outline" size={28} color="red" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
        {/* <TouchableOpacity onPress={deleteImage}> */}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    fontSize: 20,
    fontFamily: "LatoBold",
    color: "#28043D",
    fontWeight: "600",
  },
  btn: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderStyle: "dotted",
    borderColor: AppColors.blue,
  },
  btntext: {
    color: "red",
    fontSize: 14,
    fontFamily: "LatoRegular",
    fontWeight: "600",
    paddingLeft: 5,
    paddingBottom: 3,
  },
  searchContainer: {
    flexDirection: "row",
    backgroundColor: AppColors.border,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#BAD2FB",
    height: 57,
    paddingHorizontal: 16,
  },
  icon: {
    width: 20,
    height: 20,
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    fontFamily: "LatoRegular",
    color: "#000000",
  },
  checkboxLabel: {
    fontSize: 16,
    fontFamily: "LatoSemibold",
    marginRight: 5,
  },
  noteTitle: {
    fontSize: 18,
    fontFamily: "LatoBold",
    color: "rgba(40, 4, 61, 0.5)",
    fontWeight: "700",
  },
  noteText: {
    fontSize: 16,
    fontFamily: "LatoRegular",
    color: "rgba(40, 4, 61, 0.5)",
    fontWeight: "400",
  },
  selector: {
    width: 35,
    height: 35,
    borderRadius: 3,
    justifyContent: "center",
    alignItems: "center",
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
  buttonmodal: {
    justifyContent: "center",
    alignItems: "center",
  },
  btntextmodal: {
    color: "white",
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
    paddingVertical: 15,
    paddingHorizontal: 40,
    backgroundColor: 10,
    backgroundColor: AppColors.blue,
    borderRadius: 10,
  },
  image: {
    width: 35,
    height: 35,
    borderRadius: 5,
    marginRight: 10,
  },
});

export default Exterior;
