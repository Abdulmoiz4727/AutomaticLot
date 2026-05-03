import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
  Platform,
  Image,
} from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

const CameraModal = ({
  visible,
  onClose,
  onPickImage,
}) => {
  const showPermissionAlert = (type) => {
    Alert.alert(
      `${type} Permission Required`,
      `App needs ${type.toLowerCase()} permission to proceed.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Open Settings',
          onPress: () => {
            Linking.openSettings();
          },
        },
      ],
      { cancelable: false }
    );
  };

  const compressImage = async (uri, width, height) => {
    const MAX_WIDTH = 1024;
    const MAX_HEIGHT = 1024;
    const MAX_SIZE_MB = 2;
    let newWidth = width;
    let newHeight = height;

    // Calculate initial compression ratio based on image size
    let compressionRatio = 0.3; // Start with very low quality
    const sizeInMB = (width * height * 4) / (1024 * 1024);
    console.log('Original image size:', sizeInMB.toFixed(2), 'MB');
    
    if (sizeInMB > MAX_SIZE_MB) {
      // Adjust compression ratio based on how much larger the image is
      compressionRatio = Math.max(0.1, MAX_SIZE_MB / sizeInMB);
      console.log('Applying compression ratio:', compressionRatio);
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
        [{ resize: { width: Math.round(newWidth), height: Math.round(newHeight) } }],
        { compress: compressionRatio, format: ImageManipulator.SaveFormat.JPEG }
      );

      // Get the compressed image size
      const compressedSize = await new Promise((resolve) => {
        Image.getSize(result.uri, (w, h) => {
          const size = (w * h * 4) / (1024 * 1024);
          resolve(size);
        });
      });

      console.log('Compressed image size:', compressedSize.toFixed(2), 'MB');

      if (compressedSize > MAX_SIZE_MB) {
        // If still too large, compress further with more aggressive settings
        console.log('Applying additional compression...');
        const finalResult = await ImageManipulator.manipulateAsync(
          result.uri,
          [],
          { compress: 0.2, format: ImageManipulator.SaveFormat.JPEG }
        );
        return finalResult.uri;
      }

      return result.uri;
    } catch (error) {
      console.error('Error compressing image:', error);
      return uri;
    }
  };

  const checkImageSize = (uri) => {
    return new Promise((resolve) => {
      Image.getSize(uri, async (width, height) => {
        // Calculate approximate file size based on dimensions
        // Assuming 4 bytes per pixel (RGBA)
        const approximateSizeInBytes = width * height * 4;
        const sizeInMB = approximateSizeInBytes / (1024 * 1024);
        console.log('Image dimensions:', width, 'x', height);
        console.log('Image size:', sizeInMB.toFixed(2), 'MB');
        
        if (sizeInMB > 2) {
          try {
            console.log('Image exceeds 2MB, compressing...');
            const compressedUri = await compressImage(uri, width, height);
            resolve(compressedUri);
          } catch (error) {
            console.error('Error compressing image:', error);
            resolve(false);
          }
        } else {
          console.log('Image size is within limits, no compression needed');
          resolve(uri);
        }
      }, (error) => {
        console.error('Error getting image size:', error);
        resolve(false);
      });
    });
  };

  const handleCameraPermission = async () => {
    try {
      const { status, canAskAgain } = await ImagePicker.requestCameraPermissionsAsync();
      if (status === 'granted') {
        // Add a small delay before closing modal
       

        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.3,
          aspect: [4, 3],
        });

        if (!result.canceled) {
          const processedUri = await checkImageSize(result.assets[0].uri);
          if (processedUri) {
            onPickImage(processedUri, result.assets[0].fileName || 'camera_image.jpg');
          }
        }
      } else if (!canAskAgain) {
        showPermissionAlert('Camera');
      } else {
        Alert.alert(
          'Permission Denied',
          'Camera permission was denied. Please allow it to take photos.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const handleGalleryPermission = async () => {
    try {
      const { status, canAskAgain } = await MediaLibrary.requestPermissionsAsync();
      if (status === 'granted') {
        // Add a small delay before closing modal
        setTimeout(() => {
          onClose(); // Close modal before opening gallery
        }, 100);

        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.3,
          aspect: [4, 3],
        });

        if (!result.canceled) {
          const processedUri = await checkImageSize(result.assets[0].uri);
          if (processedUri) {
            onPickImage(processedUri, result.assets[0].fileName || 'picked_image.jpg');
          }
        }
      } else if (!canAskAgain) {
        showPermissionAlert('Gallery');
      } else {
        Alert.alert(
          'Permission Denied',
          'Gallery permission was denied. Please allow it to pick images.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image from gallery');
    }
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Choose Option</Text>

          <TouchableOpacity 
            style={styles.modalButton} 
            onPress={() => {
                onClose();
                setTimeout(() => {
                    handleCameraPermission();
                }, 300);
              }}
          
          >
            <Text style={styles.modalButtonText}>Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.modalButton} 
            onPress={() => {
                onClose();
                setTimeout(() => {
                    handleGalleryPermission();
                }, 300);
              }}
           // onPress={handleGalleryPermission}
          >
            <Text style={styles.modalButtonText}>Gallery</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modalButton, styles.cancelButton]}
            onPress={onClose}
          >
            <Text style={[styles.modalButtonText, styles.cancelButtonText]}>
              Cancel
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalButton: {
    backgroundColor: '#007bff',
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  modalButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
  cancelButton: {
    backgroundColor: '#ccc',
  },
  cancelButtonText: {
    color: '#000',
  },
});

export default CameraModal;
