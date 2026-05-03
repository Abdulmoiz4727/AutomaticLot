// const CustomImageEditor = ({ visible, onClose, onPickImage }) => {
// };
// export default CustomImageEditor;

import React, { useState, useEffect, useRef } from "react";
import { Modal, View, Text, Image, Platform, Animated } from "react-native";
import ImagePicker from "react-native-image-crop-picker";
import ActionSheet from "react-native-actionsheet";
import * as ImageManipulator from "expo-image-manipulator";
import RNFS from "react-native-fs";

// Only import ImageEditor on iOS
let ImageEditor;
if (Platform.OS === "ios") {
  ImageEditor = require("@thienmd/react-native-image-editor").default;
}

const CustomImageEditor = ({ visible, onClose, onPickImage }) => {
  const [hasStarted, setHasStarted] = useState(false);
  const [isNativeEditorActive, setIsNativeEditorActive] = useState(false);
  const [isActionSheetShowing, setIsActionSheetShowing] = useState(false);
  const actionSheetRef = useRef();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible && !hasStarted) {
      setHasStarted(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      setTimeout(() => {
        setIsActionSheetShowing(true);
        actionSheetRef.current?.show();
      }, 100);
    } else if (!visible && hasStarted) {
      setHasStarted(false);
      setIsNativeEditorActive(false);
      setIsActionSheetShowing(false);
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, hasStarted]);

  const compressImage = async (uri, width, height) => {
    const MAX_WIDTH = 800; // Reduced from 1024
    const MAX_HEIGHT = 800; // Reduced from 1024
    const MAX_SIZE_MB = 1; // Reduced from 2
    let newWidth = width;
    let newHeight = height;

    // Calculate initial compression ratio based on image size
    let compressionRatio = 0.2; // Start with very low quality
    const sizeInMB = (width * height * 4) / (1024 * 1024);
    console.log("Original image size:", sizeInMB.toFixed(2), "MB");

    if (sizeInMB > MAX_SIZE_MB) {
      // More aggressive compression for larger images
      compressionRatio = Math.max(0.1, MAX_SIZE_MB / sizeInMB);
      console.log("Applying compression ratio:", compressionRatio);
    }

    if (width > MAX_WIDTH) {
      newWidth = MAX_WIDTH;
      newHeight = (height * MAX_WIDTH) / width;
    }

    if (newHeight > MAX_HEIGHT) {
      newHeight = MAX_HEIGHT;
      newWidth = (newWidth * MAX_HEIGHT) / newHeight;
    }

    try {
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [
          {
            resize: {
              width: Math.round(newWidth),
              height: Math.round(newHeight),
            },
          },
        ],
        { compress: compressionRatio, format: ImageManipulator.SaveFormat.JPEG }
      );

      // Get the compressed image size
      const compressedSize = await new Promise((resolve) => {
        Image.getSize(result.uri, (w, h) => {
          const size = (w * h * 4) / (1024 * 1024);
          resolve(size);
        });
      });

      console.log("Compressed image size:", compressedSize.toFixed(2), "MB");

      if (compressedSize > MAX_SIZE_MB) {
        // If still too large, compress further with more aggressive settings
        console.log("Applying additional compression...");
        const finalResult = await ImageManipulator.manipulateAsync(
          result.uri,
          [],
          { compress: 0.1, format: ImageManipulator.SaveFormat.JPEG }
        );
        return finalResult.uri;
      }

      return result.uri;
    } catch (error) {
      console.error("Error compressing image:", error);
      return uri;
    }
  };

  const checkImageSize = (uri) => {
    return new Promise((resolve) => {
      Image.getSize(
        uri,
        async (width, height) => {
          // Calculate approximate file size based on dimensions
          // Assuming 4 bytes per pixel (RGBA)
          const approximateSizeInBytes = width * height * 4;
          const sizeInMB = approximateSizeInBytes / (1024 * 1024);
          console.log("Image dimensions:", width, "x", height);
          console.log("Image size:", sizeInMB.toFixed(2), "MB");

          if (sizeInMB > 1) {
            // Changed from 2 to 1
            try {
              console.log("Image exceeds 1MB, compressing...");
              const compressedUri = await compressImage(uri, width, height);
              resolve(compressedUri);
            } catch (error) {
              console.error("Error compressing image:", error);
              resolve(false);
            }
          } else {
            console.log("Image size is within limits, no compression needed");
            resolve(uri);
          }
        },
        (error) => {
          console.error("Error getting image size:", error);
          resolve(false);
        }
      );
    });
  };

  const getImagePath = async (image) => {
    if (Platform.OS === "android") {
      // For Android, ensure we have the correct file path
      if (image.path) {
        // Check if the path is a content URI
        if (image.path.startsWith("content://")) {
          // Convert content URI to file path
          const destPath = `${RNFS.CachesDirectoryPath}/${Date.now()}.jpg`;
          await RNFS.copyFile(image.path, destPath);
          return destPath;
        }
        return image.path;
      }
      return null;
    }
    return image.path;
  };

  const prepareImageForUpload = async (imagePath) => {
    try {
      // For Android, we need to handle the file differently
      if (Platform.OS === "android") {
        // Read the file as base64
        const base64Data = await RNFS.readFile(imagePath, "base64");
        // Return just the base64 data without the data URI prefix
        return base64Data;
      } else {
        // For iOS, keep the existing behavior
        const base64Data = await RNFS.readFile(imagePath, "base64");
        return `data:image/jpeg;base64,${base64Data}`;
      }
    } catch (error) {
      console.error("Error preparing image for upload:", error);
      return null;
    }
  };

  const handlePickerOption = async (index) => {
    setIsActionSheetShowing(false);
    try {
      let image;
      if (index === 0) {
        // Camera
        setIsNativeEditorActive(true);
        image = await ImagePicker.openCamera({
          mediaType: "photo",
          cropping: false,
          includeBase64: false,
          forceJpg: true,
        });
      } else if (index === 1) {
        // Gallery
        setIsNativeEditorActive(true);
        image = await ImagePicker.openPicker({
          mediaType: "photo",
          cropping: false,
          includeBase64: false,
          forceJpg: true,
        });
      } else if (index === 2) {
        // User cancelled from ActionSheet
        onClose?.();
        return;
      }

      if (image) {
        const imagePath = await getImagePath(image);
        if (imagePath) {
          if (Platform.OS === "ios") {
            openNativeImageEditor(imagePath);
          } else {
            // For Android, process the image
            try {
              const processedUri = await checkImageSize(imagePath);
              if (processedUri) {
                // Convert the processed image to base64 for upload
                const base64Image = await prepareImageForUpload(processedUri);
                if (base64Image) {
                  // For Android, we need to pass additional metadata
                  onPickImage(processedUri, {
                    base64: base64Image,
                    type: "image/jpeg",
                    name: `image_${Date.now()}.jpg`,
                    formData: {
                      "images[0].document": base64Image,
                      "images[0].sequence": "0",
                      "images[0].isPublic": "true",
                    },
                  });
                } else {
                  onPickImage(processedUri);
                }
              } else {
                const base64Image = await prepareImageForUpload(imagePath);
                if (base64Image) {
                  onPickImage(imagePath, {
                    base64: base64Image,
                    type: "image/jpeg",
                    name: `image_${Date.now()}.jpg`,
                    formData: {
                      "images[0].document": base64Image,
                      "images[0].sequence": "0",
                      "images[0].isPublic": "true",
                    },
                  });
                } else {
                  onPickImage(imagePath);
                }
              }
            } catch (error) {
              console.error("Error processing Android image:", error);
              const base64Image = await prepareImageForUpload(imagePath);
              if (base64Image) {
                onPickImage(imagePath, {
                  base64: base64Image,
                  type: "image/jpeg",
                  name: `image_${Date.now()}.jpg`,
                  formData: {
                    "images[0].document": base64Image,
                    "images[0].sequence": "0",
                    "images[0].isPublic": "true",
                  },
                });
              } else {
                onPickImage(imagePath);
              }
            } finally {
              setIsNativeEditorActive(false);
              onClose?.();
            }
          }
        } else {
          console.error("Failed to get image path");
          setIsNativeEditorActive(false);
          onClose?.();
        }
      } else {
        setIsNativeEditorActive(false);
        onClose?.();
      }
    } catch (err) {
      console.warn("Image pick error:", err);
      setIsNativeEditorActive(false);
      onClose?.();
    }
  };

  const openNativeImageEditor = (imagePath) => {
    if (Platform.OS !== "ios") {
      return;
    }

    setIsNativeEditorActive(true);
    ImageEditor.Edit({
      path: imagePath,
      onDone: async (editedImagePath) => {
        console.log("Edited image:", editedImagePath);
        try {
          const processedUri = await checkImageSize(editedImagePath);
          if (processedUri) {
            // Convert the processed image to base64 for upload
            const base64Image = await prepareImageForUpload(processedUri);
            if (base64Image) {
              onPickImage(processedUri, {
                base64: base64Image,
                type: "image/jpeg",
                name: `image_${Date.now()}.jpg`,
                formData: {
                  "images[0].document": base64Image,
                  "images[0].sequence": "0",
                  "images[0].isPublic": "true",
                },
              });
            } else {
              onPickImage(processedUri);
            }
          } else {
            const base64Image = await prepareImageForUpload(editedImagePath);
            if (base64Image) {
              onPickImage(editedImagePath, {
                base64: base64Image,
                type: "image/jpeg",
                name: `image_${Date.now()}.jpg`,
                formData: {
                  "images[0].document": base64Image,
                  "images[0].sequence": "0",
                  "images[0].isPublic": "true",
                },
              });
            } else {
              onPickImage(editedImagePath);
            }
          }
        } catch (error) {
          console.error("Error processing edited image:", error);
          const base64Image = await prepareImageForUpload(editedImagePath);
          if (base64Image) {
            onPickImage(editedImagePath, {
              base64: base64Image,
              type: "image/jpeg",
              name: `image_${Date.now()}.jpg`,
              formData: {
                "images[0].document": base64Image,
                "images[0].sequence": "0",
                "images[0].isPublic": "true",
              },
            });
          } else {
            onPickImage(editedImagePath);
          }
        } finally {
          setIsNativeEditorActive(false);
          onClose?.();
        }
      },
      onCancel: () => {
        setIsNativeEditorActive(false);
        console.log("Editing cancelled");
        onClose?.();
      },
    });
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <ActionSheet
          ref={actionSheetRef}
          title={"Select Image"}
          options={["Camera", "Gallery", "Cancel"]}
          cancelButtonIndex={2}
          onPress={handlePickerOption}
        />
      </Animated.View>
    </Modal>
  );
};

export default CustomImageEditor;
