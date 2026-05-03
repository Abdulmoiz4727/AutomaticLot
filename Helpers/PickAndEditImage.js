import React, { useState } from "react";
import {
  View,
  Image,
  Alert,
  StyleSheet,
  TouchableOpacity,
  Text,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";

const PickAndEditImage = ({ onImageSelected }) => {
  const [imageUri, setImageUri] = useState(null);

  const pickImage = async () => {
    Alert.alert("Choose Image", "Select from gallery or take a new one?", [
      { text: "Camera", onPress: () => openCamera() },
      { text: "Gallery", onPress: () => openGallery() },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const manipulateImage = async (uri) => {
    try {
      const manipulatedImage = await ImageManipulator.manipulateAsync(
        uri,
        [
          { resize: { width: 1200 } },
          { crop: { originX: 0, originY: 0, width: 1200, height: 1200 } },
        ],
        { compress: 0.8 }
      );

      setImageUri(manipulatedImage.uri);
      onImageSelected(manipulatedImage.uri);
    } catch (error) {
      console.error("Error manipulating image:", error);
      Alert.alert("Error", "Failed to process image");
    }
  };

  const openGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      alert("Permission to access gallery is required!");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      await manipulateImage(result.assets[0].uri);
    }
  };

  const openCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      alert("Permission to access camera is required!");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      await manipulateImage(result.assets[0].uri);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.uploadContainer}>
        <TouchableOpacity onPress={pickImage} style={styles.browser}>
          <Image
            style={styles.uploadIcon}
            source={require("../assets/image.png")}
          />
          <Text style={styles.uploadText}>UPLOAD IMAGE</Text>
          <Text style={styles.uploadDescription}>Click for Browse files.</Text>
        </TouchableOpacity>
      </View>
      {/* {imageUri && (
        <Image style={styles.previewImage} source={{ uri: imageUri }} />
      )} */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
  previewImage: {
    height: 200,
    width: 200,
    marginTop: 10,
    borderRadius: 8,
  },
  uploadContainer: {
    marginVertical: 30,
  },
  browser: {
    backgroundColor: "white",
    borderWidth: 1,
    borderRadius: 16.96,
    borderStyle: "dashed",
    borderColor: "rgba(66, 133, 244, 0.52)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 0,
    paddingVertical: 30,
    paddingHorizontal: 60,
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

export default PickAndEditImage;
