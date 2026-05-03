import React, { useState, useRef } from 'react';
import { View, Image, TouchableOpacity, Text, Modal, ScrollView, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import SignatureScreen from 'react-native-signature-canvas';
import ViewShot from 'react-native-view-shot';
import { Svg, Text as SvgText, Rect } from 'react-native-svg';

const ImageEditor = ({ isVisible, onClose, onImagesSelected }) => {
  const [images, setImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(null);
  const [stickers, setStickers] = useState([]);
  const [drawMode, setDrawMode] = useState(false);
  const viewShotRef = useRef();

  // Pick multiple images
  const pickImage = async (fromCamera) => {
    const options = {
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      allowsMultipleSelection: !fromCamera,
    };

    const result = await (fromCamera
      ? ImagePicker.launchCameraAsync(options)
      : ImagePicker.launchImageLibraryAsync(options));

    if (!result.canceled) {
      const newImages = result.assets.map(asset => ({
        uri: asset.uri,
        stickers: [],
        signature: null,
      }));
      setImages([...images, ...newImages]);
    }
  };

  // Edit image with manipulations
  const editImage = async (action) => {
    const manipulations = [];
    if (action === 'rotate') manipulations.push({ rotate: 90 });
    
    const edited = await ImageManipulator.manipulateAsync(
      selectedImage.uri,
      manipulations,
      { compress: 1, format: ImageManipulator.SaveFormat.PNG }
    );
    
    setSelectedImage(prev => ({
      ...prev,
      uri: edited.uri,
      stickers: prev.stickers,
      signature: prev.signature
    }));
  };

  // Save edited image
  const captureAndSave = async () => {
    if (viewShotRef.current) {
      const uri = await viewShotRef.current.capture();
      const updatedImages = images.map(img => 
        img.uri === selectedImage.uri ? { ...img, uri } : img
      );
      setImages(updatedImages);
    }
  };

  // Add sticker to image
  const addSticker = () => {
    const newSticker = {
      id: Date.now(),
      emoji: "😀",
      position: { x: 50, y: 50 }
    };
    setSelectedImage(prev => ({
      ...prev,
      stickers: [...prev.stickers, newSticker]
    }));
  };

  // Handle drawing save
  const handleSignature = (signature) => {
    setSelectedImage(prev => ({
      ...prev,
      signature
    }));
    setDrawMode(false);
  };

  return (
    <Modal visible={isVisible} animationType="slide">
      <View style={styles.container}>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.button} onPress={() => pickImage(false)}>
            <Text style={styles.buttonText}>📁 Gallery</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={() => pickImage(true)}>
            <Text style={styles.buttonText}>📷 Camera</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal style={styles.imageScroll}>
          {images.map((image, index) => (
            <TouchableOpacity key={index} onPress={() => setSelectedImage(image)}>
              <Image source={{ uri: image.uri }} style={styles.thumbnail} />
            </TouchableOpacity>
          ))}
        </ScrollView>

        {selectedImage && (
          <View style={styles.editorContainer}>
            <ViewShot ref={viewShotRef} style={styles.imageContainer}>
              <Image source={{ uri: selectedImage.uri }} style={styles.mainImage} />
              
              {selectedImage.signature && (
                <Image 
                  source={{ uri: selectedImage.signature }}
                  style={[StyleSheet.absoluteFill, { tintColor: 'red' }]}
                />
              )}

              <Svg style={StyleSheet.absoluteFill}>
                {selectedImage.stickers.map(sticker => (
                  <SvgText
                    key={sticker.id}
                    x={sticker.position.x}
                    y={sticker.position.y}
                    fontSize="40"
                    fill="yellow"
                  >
                    {sticker.emoji}
                  </SvgText>
                ))}
              </Svg>
            </ViewShot>

            <View style={styles.toolbar}>
              <TouchableOpacity style={styles.toolButton} onPress={() => editImage('rotate')}>
                <Text>🔄 Rotate</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.toolButton} onPress={addSticker}>
                <Text>😀 Sticker</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.toolButton} onPress={() => setDrawMode(true)}>
                <Text>✏️ Draw</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.toolButton} onPress={captureAndSave}>
                <Text>💾 Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {drawMode && (
          <View style={styles.drawingContainer}>
            <SignatureScreen
              onOK={handleSignature}
              descriptionText="Draw on the image"
              clearText="Clear"
              confirmText="Save"
              webStyle={`.m-signature-pad--footer { display: none; } .m-signature-pad { background: transparent }`}
            />
          </View>
        )}

        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <Text style={styles.closeText}>Done</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5'
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 20
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 10,
    marginHorizontal: 10,
    borderRadius: 5
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold'
  },
  imageScroll: {
    maxHeight: 100,
    marginBottom: 20
  },
  thumbnail: {
    width: 80,
    height: 80,
    marginRight: 10,
    borderRadius: 5
  },
  editorContainer: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 10
  },
  imageContainer: {
    flex: 1,
    backgroundColor: '#e0e0e0',
    borderRadius: 10
  },
  mainImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain'
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10
  },
  toolButton: {
    padding: 10,
    backgroundColor: '#ddd',
    borderRadius: 5
  },
  drawingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.9)'
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#ff4444',
    padding: 10,
    borderRadius: 5
  },
  closeText: {
    color: 'white',
    fontWeight: 'bold'
  }
});

export default ImageEditor;