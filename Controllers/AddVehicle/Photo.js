import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  FlatList,
  StyleSheet,
  Dimensions,
  Alert,
  ActivityIndicator,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Camera } from "expo-camera";
import { Constants } from "../Constant";
import { postDataWithImage, fetchDataGetApi } from "../Api";
import { API } from "../Constant";
import AppUtils from "../../Helpers/AppUtils";
import PickAndEditImage from "../../Helpers/PickAndEditImage";
import CachedImage from "../../Helpers/CachedImage";
import CustomImageEditor from "../../Components/CustomImageEditor";
import ToggleSwitchButton from "../../Helpers/ToggleSwitchButton";
import SocialMedia from "./SocialMedia";
import AppColors from "../../Designables/AppColors";
import PhotoGallery from "./PhotoGallery";

const { width } = Dimensions.get("window");

const Photo = ({ route, navigation }) => {
  const [images, setImages] = useState([]);
  const [serverImages, setServerImages] = useState([]);
  const [imagesData, setImagesData] = useState([]);
  const [hasPermission, setHasPermission] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkedStates, setCheckedStates] = useState([]);
  const [isImageEditorVisible, setIsImageEditorVisible] = useState(false);
  const [serverImageStates, setServerImageStates] = useState([]);
  const [thumbnailIndex, setThumbnailIndex] = useState(null);
  const [switchbtn, setSwitchBtn] = useState("Image");
  const [selectedOption, setSelectedOption] = useState("Internal");

  // Request permissions and fetch server images when component mounts
  React.useEffect(() => {
    (async () => {
      const { status: cameraStatus } =
        await Camera.requestCameraPermissionsAsync();
      const { status: libraryStatus } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      setHasPermission(
        cameraStatus === "granted" && libraryStatus === "granted"
      );

      // Fetch server images
      const token = await AppUtils.get(Constants.token);
      fetchDataFromApi(token);
    })();
  }, []);

  // Fetch images from server
  const fetchDataFromApi = async (token) => {
    const id = route.params?.id || "";
    try {
      setLoading(true);
      const requestBody = {
        inventoryId: id,
      };
      const [response, response1] = await Promise.all([
        fetchDataGetApi(
          API.GetInventoryImagesByInventoryId,
          requestBody,
          token
        ),
        fetchDataGetApi(API.GetInventoryMarketingImages, requestBody, token),
      ]);
      if (
        response?.success &&
        response1?.success &&
        response.status === 200 &&
        response1.status === 200
      ) {
        const responseDataVal = response.data;
        const responseDataImage = response1.data?.data || [];
        const serverImagesData = responseDataVal.data || [];
        setServerImages(serverImagesData);
        setImagesData(responseDataImage);
        // Initialize server image states based on IsPublic
        setServerImageStates(serverImagesData.map((img) => img.IsPublic));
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

  // Handle server image press for slideshow
  const handleServerImagePress = (index) => {
    if (serverImages.length > 0) {
      navigation.navigate("Slideshow", {
        images: serverImages,
        initialIndex: index,
      });
    }
  };

  // Pick image from gallery
  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled) {
        setImages((prevImages) => {
          const newIndex = prevImages.length;
          setCheckedStates((prev) => [...prev, false]); // Add default false for new image
          return [...prevImages, { uri: result.assets[0].uri, id: newIndex }];
        });
      }
    } catch (error) {
      console.log("Error picking image:", error);
    }
  };

  // Take photo using camera
  const takePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled) {
        setImages((prevImages) => {
          const newIndex = prevImages.length;
          setCheckedStates((prev) => [...prev, false]); // Add default false for new image
          return [...prevImages, { uri: result.assets[0].uri, id: newIndex }];
        });
      }
    } catch (error) {
      console.log("Error taking photo:", error);
    }
  };

  // Handle checkbox toggle for public/private images
  const handleCheckboxToggle = (index) => {
    const updatedCheckedStates = [...checkedStates];
    updatedCheckedStates[index] = !updatedCheckedStates[index];
    setCheckedStates(updatedCheckedStates);
  };

  // Handle image press for deletion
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

  // Add handler for server image checkbox toggle
  const handleServerCheckboxToggle = (index) => {
    const updatedStates = [...serverImageStates];
    updatedStates[index] = !updatedStates[index];
    setServerImageStates(updatedStates);
    console.log("Server image state changed:", {
      index,
      originalState: serverImages[index].IsPublic,
      newState: updatedStates[index],
    });
  };

  // Modify handler for thumbnail checkbox toggle
  const handleThumbnailToggle = (index) => {
    console.log("Thumbnail toggle:", {
      previousIndex: thumbnailIndex,
      newIndex: index,
      serverImages: serverImages.map((img) => ({
        id: img.Id,
        isThumbnail: img.IsThumbnail,
      })),
    });
    setThumbnailIndex(index);
  };

  // Modify hasChanges to include thumbnail changes
  const hasChanges = () => {
    // Check if there are new images
    if (images.length > 0) return true;

    // Check if any server image states have changed
    const statesChanged = serverImages.some((image, index) => {
      const originalState = image.IsPublic;
      const currentState = serverImageStates[index];
      return originalState !== currentState;
    });

    // Check if thumbnail selection has changed
    const originalThumbnailIndex = serverImages.findIndex(
      (img) => img.IsThumbnail
    );
    const thumbnailChanged = originalThumbnailIndex !== thumbnailIndex;

    console.log("Change detection:", {
      originalThumbnailIndex,
      currentThumbnailIndex: thumbnailIndex,
      thumbnailChanged,
      statesChanged,
      serverImages: serverImages.map((img) => ({
        id: img.Id,
        isThumbnail: img.IsThumbnail,
      })),
    });

    return statesChanged || thumbnailChanged;
  };

  // Modify handleSave to handle thumbnail at sequence 0
  const handleSave = async () => {
    try {
      setLoading(true);
      const token = await AppUtils.get(Constants.token);
      const inventoryId = route.params?.id || "";
      const formData = new FormData();

      formData.append("inventoryId", inventoryId);

      // Add new images
      images.forEach((image, index) => {
        const localUri = image.uri;
        const filename = localUri.split("/").pop();
        const match = /\.(\w+)$/.exec(filename);
        const type = match ? `image/${match[1]}` : "image/jpeg";

        formData.append(`images[${index}].document`, {
          uri: localUri,
          name: filename,
          type: type,
        });
        formData.append(`images[${index}].sequence`, index);
        formData.append(
          `images[${index}].isPublic`,
          checkedStates[index] || false
        );
      });

      // Add server image updates with thumbnail at sequence 0
      const serverImageUpdates = serverImages.map((image, index) => ({
        id: image.Id,
        isPublic: serverImageStates[index],
        sequence:
          index === thumbnailIndex
            ? 0
            : index < thumbnailIndex
            ? index + 1
            : index,
      }));

      // Sort the updates to ensure thumbnail is first
      serverImageUpdates.sort((a, b) => a.sequence - b.sequence);

      // Append the sorted updates to formData
      serverImageUpdates.forEach((update, index) => {
        formData.append(`listImages[${index}].id`, update.id);
        formData.append(`listImages[${index}].sequence`, update.sequence);
        formData.append(`listImages[${index}].isPublic`, update.isPublic);
      });

      console.log("Saving changes:", {
        inventoryId,
        serverImageUpdates,
      });

      const response = await postDataWithImage(
        API.AddInventoryImages,
        formData,
        token
      );

      if (response?.success) {
        setLoading(false);
        Alert.alert("Success", "Images saved successfully", [
          {
            text: "OK",
            onPress: () => {
              if (navigation) {
                navigation.goBack();
              }
            },
          },
        ]);
        // Refresh the server images after successful save
        await fetchDataFromApi(token);
      } else {
        setLoading(false);
        Alert.alert(
          "Error",
          response?.data?.message || "Failed to save images"
        );
      }
    } catch (error) {
      setLoading(false);
      console.log("Error saving images:", error);
      Alert.alert("Error", "Failed to save images");
    } finally {
      setLoading(false);
    }
  };

  // Modify renderServerImageItem to include thumbnail checkbox
  const renderServerImageItem = ({ item, index }) => (
    <TouchableOpacity
      style={styles.imageContainer}
      onPress={() => handleServerImagePress(index)}
    >
      <CachedImage uri={item.ImagePath} style={styles.imageThumbnail} />
      <View style={styles.checkboxContainer}>
        <TouchableOpacity
          onPress={() => handleServerCheckboxToggle(index)}
          style={styles.checkbox}
        >
          <Image
            source={
              serverImageStates[index]
                ? require("../../assets/checked.png")
                : require("../../assets/unchecked.png")
            }
            style={styles.checkboxIcon}
          />
        </TouchableOpacity>
        <Text style={styles.checkboxLabel}>Public</Text>
      </View>
      <View style={styles.checkboxContainer}>
        <TouchableOpacity
          onPress={() => handleThumbnailToggle(index)}
          style={styles.checkbox}
        >
          <Image
            source={
              thumbnailIndex === index
                ? require("../../assets/checked.png")
                : require("../../assets/unchecked.png")
            }
            style={styles.checkboxIcon}
          />
        </TouchableOpacity>
        <Text style={styles.checkboxLabel}>Thumbnail</Text>
      </View>
    </TouchableOpacity>
  );

  // Render new image item with checkbox
  const renderListItem = ({ item, index }) => (
    <View style={{ height: 130 }}>
      <View style={styles.listItem}>
        <TouchableOpacity onPress={() => handleImagePress(index)}>
          <Image source={{ uri: item.uri }} style={styles.listImage} />
        </TouchableOpacity>
        <View style={styles.checkboxContainer}>
          <TouchableOpacity
            onPress={() => handleCheckboxToggle(index)}
            style={styles.checkbox}
          >
            <Image
              source={
                checkedStates[index]
                  ? require("../../assets/checked.png")
                  : require("../../assets/unchecked.png")
              }
              style={styles.checkboxIcon}
            />
          </TouchableOpacity>
          <Text style={styles.checkboxLabel}>Public</Text>
        </View>
      </View>
    </View>
  );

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

  if (hasPermission === null) {
    return (
      <View style={styles.centerContainer}>
        <Text>Requesting permissions...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.centerContainer}>
        <Text>No access to camera or photo library</Text>
      </View>
    );
  }
  const handleSwitchBtnChange = (value) => {
    console.log("Selected:", value);
    setSwitchBtn(value);
  };

  const handleSelect = (option) => {
    setSelectedOption(option);
  };
  const isInternalSelected = selectedOption === "Internal";
  const isPartySelected = selectedOption === "3rdParty";
  const DOMdays = AppUtils.get(Constants.DOMdays);
  // console.log("sgdh", imagesData);
  return (
    <View style={styles.container}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <View>
          <ToggleSwitchButton
            option1="Image"
            option2="Social Media"
            onSelect={handleSwitchBtnChange}
            selected={switchbtn}
          />
        </View>
        <Text style={{ fontFamily: "LatoBold", color: AppColors.purple }}>
          DOM ({DOMdays} days)
        </Text>
      </View>
      {switchbtn === "Image" ? (
        <>
          <View
            style={{
              flexDirection: "row",
              marginVertical: 10,
              alignItems: "center",
            }}
          >
            <TouchableOpacity onPress={() => handleSelect("Internal")}>
              <Text
                style={{
                  color: isInternalSelected ? AppColors.blue : AppColors.purple,
                  fontWeight: isInternalSelected ? "bold" : "normal",
                  textDecorationLine: isInternalSelected
                    ? "underline"
                    : "normal",
                  fontFamily: "LatoBold",
                  fontSize: 15,
                }}
              >
                Internal
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleSelect("3rdParty")}>
              <Text
                style={{
                  color: isPartySelected ? AppColors.blue : AppColors.purple,
                  fontWeight: isPartySelected ? "bold" : "normal",
                  textDecorationLine: isPartySelected ? "underline" : "normal",
                  fontSize: 15,
                  fontFamily: "LatoBold",
                  paddingLeft: 10,
                }}
              >
                3rd Party
              </Text>
            </TouchableOpacity>
          </View>
          {isInternalSelected ? (
            <>
              <CustomImageEditor
                visible={isImageEditorVisible}
                onClose={() => setIsImageEditorVisible(false)}
                onPickImage={handleImagePick}
              />

              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Photos</Text>
                <TouchableOpacity
                  style={styles.slideshowButton}
                  onPress={() => handleServerImagePress(0)}
                >
                  <Image
                    style={styles.slideshowIcon}
                    source={require("../../assets/slideshow.png")}
                  />
                  <Text style={styles.slideshowText}>SLIDE SHOW</Text>
                </TouchableOpacity>
              </View>
              <View style={{ marginVertical: 10 }}>
                <TouchableOpacity
                  onPress={handleUploadPress}
                  style={styles.browser}
                >
                  <Image
                    style={{ height: 80, width: 100 }}
                    source={require("../../assets/image.png")}
                  />
                  <Text style={styles.uploadText}>UPLOAD IMAGE</Text>
                  <Text style={styles.uploadDescription}>
                    Click for Browse files.
                  </Text>
                </TouchableOpacity>
              </View>
              {/* New Images Section */}
              <FlatList
                data={images}
                renderItem={renderListItem}
                keyExtractor={(item) => item.id.toString()}
                numColumns={3}
                contentContainerStyle={styles.listContent}
              />
              {/* Server Images Section */}
              {serverImages.length > 0 && (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>
                      Vehicle Photos ({serverImages.length})
                    </Text>
                  </View>
                  <FlatList
                    data={serverImages}
                    renderItem={renderServerImageItem}
                    keyExtractor={(item, index) => `server-${index}`}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.horizontalListContent}
                  />
                </View>
              )}

              <TouchableOpacity
                style={[
                  styles.saveButton,
                  {
                    opacity: loading ? 0.7 : 1,
                    backgroundColor: "#4285F4",
                    //    backgroundColor: hasChanges() ? '#4285F4' : '#ccc'
                  },
                ]}
                onPress={handleSave}
                disabled={loading}
                //   disabled={loading || !hasChanges()}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    SAVE CHANGES
                    {/* {hasChanges() ? 'SAVE CHANGES' : 'NO CHANGES'} */}
                  </Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <PhotoGallery imagesData={imagesData} />
          )}
        </>
      ) : (
        <SocialMedia id={route.params.id} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 15,
    borderRadius: 10,
    width: "48%",
  },
  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#100942",
    fontFamily: "LatoBold",
  },
  slideshowButton: {
    flexDirection: "row",
    alignItems: "center",
    borderColor: "gray",
    borderWidth: 1,
    padding: 10,
    paddingHorizontal: 15,
    borderRadius: 10,
  },
  slideshowIcon: {
    height: 18,
    width: 22,
    marginRight: 5,
  },
  slideshowText: {
    fontSize: 14,
    color: "#333",
  },
  horizontalListContent: {
    paddingVertical: 10,
  },
  imageContainer: {
    marginRight: 10,
    alignItems: "center",
  },
  imageThumbnail: {
    width: 120,
    height: 120,
    borderRadius: 10,
  },
  imageLabel: {
    marginTop: 5,
    fontSize: 12,
    color: "#333",
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingVertical: 10,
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
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 5,
  },
  checkbox: {
    marginRight: 5,
  },
  checkboxIcon: {
    width: 20,
    height: 20,
  },
  checkboxLabel: {
    fontSize: 12,
    color: "#333",
  },
  saveButton: {
    padding: 15,
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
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
});

export default Photo;
