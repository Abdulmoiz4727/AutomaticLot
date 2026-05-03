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
import * as Camera from 'expo-camera';
import DocumentScanner from 'react-native-document-scanner-plugin';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as FileSystem from 'expo-file-system';
import * as Print from 'expo-print';

const MAX_PDF_SIZE_BYTES = 2 * 1024 * 1024; // 2MB limit in bytes
const MAX_IMAGE_DIMENSION = 1200; // Reduced from 1500 to 1200
const IMAGE_COMPRESSION_QUALITY = 0.5; // Reduced from 0.7 to 0.5

const AttachmentModal = ({
  visible,
  onClose,
  onScanDocument,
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

  const processScannedImage = async (imageUri) => {
    try {
      const fileInfo = await FileSystem.getInfoAsync(imageUri);
      if (!fileInfo.exists) {
        console.warn('Scanned image file not found:', imageUri);
        return null; // Skip if file not found
      }

      let processedUri = imageUri;

      // Check image dimensions and resize if needed
      const { width, height } = await new Promise((resolve, reject) => {
          Image.getSize(imageUri, (w, h) => resolve({ width: w, height: h }), reject);
      });

      if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
          // Calculate aspect ratio and resize to fit within max dimension
          const aspectRatio = width / height;
          let newWidth, newHeight;
          
          if (width > height) {
              newWidth = MAX_IMAGE_DIMENSION;
              newHeight = Math.round(MAX_IMAGE_DIMENSION / aspectRatio);
          } else {
              newHeight = MAX_IMAGE_DIMENSION;
              newWidth = Math.round(MAX_IMAGE_DIMENSION * aspectRatio);
          }

          // First apply resize
          const resizedImage = await ImageManipulator.manipulateAsync(
            processedUri,
            [{ resize: { width: newWidth, height: newHeight } }],
            { format: ImageManipulator.SaveFormat.JPEG }
          );
          processedUri = resizedImage.uri;
      }

      // Then apply compression
      const compressedImage = await ImageManipulator.manipulateAsync(
        processedUri,
        [], // No transformations needed for compression
        { compress: IMAGE_COMPRESSION_QUALITY, format: ImageManipulator.SaveFormat.JPEG }
      );

      console.log('Processed scanned image:', compressedImage.uri);
      return compressedImage.uri;

    } catch (error) {
      console.error('Error processing scanned image:', imageUri, error);
      return null; // Return null if processing fails
    }
  };

  const handleScanDocument = async () => {
    try {
      console.log('Calling DocumentScanner.scanDocument...');
      const { scannedImages } = await DocumentScanner.scanDocument({
        responseType: 'imageFilePath',
        maxNumDocuments: 0,
        croppedImageQuality: 0.3, // Reverted from 0.4 to 0.6
      });
      console.log('DocumentScanner.scanDocument returned.');

      if (scannedImages && scannedImages.length > 0) {
        console.log('Scan successful. Number of scanned images:', scannedImages.length);
        console.log('Scanned images file paths:', scannedImages);

        let htmlContent = `
          <html>
            <head>
              <style>
                .page {
                  page-break-after: always;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  width: 100%;
                  height: 100%;
                  margin: 0;
                  padding: 0;
                }
                .page:last-child {
                  page-break-after: auto;
                }
                img {
                  max-width: 100%;
                  max-height: 100%;
                  object-fit: contain;
                }
              </style>
            </head>
            <body>
        `;

        const processedImageUris = [];
        for (const imageUri of scannedImages) {
           const processedUri = await processScannedImage(imageUri);
           if(processedUri) {
               processedImageUris.push(processedUri);
           }
        }

        if (processedImageUris.length === 0) {
             Alert.alert('Error', 'No images were processed successfully for PDF generation.');
             onClose();
             return; // Exit if no images could be processed
        }

        for (const imageUri of processedImageUris) {
          try {
            const base64 = await FileSystem.readAsStringAsync(imageUri, { encoding: FileSystem.EncodingType.Base64 });
            htmlContent += `
              <div class="page">
                <img src="data:image/jpeg;base64,${base64}" />
              </div>
            `;
          } catch (error) {
            console.error('Error reading processed image as base64:', imageUri, error);
            // Optionally skip this image or show an alert
          }
        }

        htmlContent += `
            </body>
          </html>
        `;

        // Generate PDF from HTML
        const { uri, numberOfPages } = await Print.printToFileAsync({
          html: htmlContent,
          // You can adjust paper size and orientation here if needed
          // paperSize: Print.PaperSize.A4,
          // orientation: Print.Orientation.Portrait,
        });

        console.log('PDF generated at:', uri, 'with', numberOfPages, 'pages.');

        // Check the size of the generated PDF
        const pdfFileInfo = await FileSystem.getInfoAsync(uri);
        console.log('Generated PDF size:', pdfFileInfo.size, 'bytes');

        if (pdfFileInfo.size > MAX_PDF_SIZE_BYTES) {
            Alert.alert('Warning', 'Generated PDF exceeds 2MB and might be too large. Consider rescanning with lower quality if needed.');
        }

        // Pass the PDF URI to the onScanDocument callback
        onScanDocument(uri, 'scanned_document.pdf');
        onClose();

      } else {
        console.log('Scan cancelled or no image detected');
        onClose();
      }
    } catch (error) {
      console.error('Scanning or PDF generation error:', error);
      Alert.alert('Error', 'Failed to scan document or generate PDF. Please try again.');
      onClose();
    }
  };

  const handleGalleryPermission = async () => {
    try {
      const { status, canAskAgain } = await MediaLibrary.requestPermissionsAsync();
      if (status === 'granted') {
        onClose();
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.5, // Increased from 0.1 to 0.5 for better initial quality
          aspect: [4, 3],
        });

        if (!result.canceled) {
          // Process the image before passing it to onPickImage
          const processedUri = await processScannedImage(result.assets[0].uri);
          if (processedUri) {
            onPickImage(processedUri, result.assets[0].fileName || 'picked_image.jpg');
          } else {
            Alert.alert('Error', 'Failed to process the selected image');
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

  const handlePickImage = async (result) => {
     if (!result.canceled) {
      let uri = result.assets[0].uri;
      // Removed compression here, assuming it's handled by the upload logic
      onPickImage(uri, result.assets[0].fileName || 'picked_image.jpg');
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
               handleScanDocument();
            }}
          >
            <Text style={styles.modalButtonText}>Scan Document</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.modalButton}
             onPress={() => {
               onClose(); // Close modal immediately on press
              // No setTimeout needed here
              handleGalleryPermission();
            }}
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

export default AttachmentModal;
