import React, { useState } from "react";
import {
  View,
  Image,
  FlatList,
  TouchableOpacity,
  Modal,
  StyleSheet,
  Text,
} from "react-native";
import EmptyListMessage from "../../Helpers/EmptyListMessage";

const PhotoGallery = ({ imagesData }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  if (!imagesData || imagesData.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No Image Found</Text>
      </View>
    );
  }

  // Convert comma-separated string to array
  const imageUrls = imagesData[0].Images
    ? imagesData[0].Images.split(",").filter((url) => url.trim() !== "")
    : [];

  const handleImagePress = (url) => {
    setSelectedImage(url);
    setModalVisible(true);
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Image Grid */}
      <FlatList
        data={imageUrls}
        keyExtractor={(item, index) => index.toString()}
        numColumns={3}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => handleImagePress(item)}>
            <Image
              source={{ uri: item }}
              style={styles.imageThumb}
              resizeMode="cover"
            />
          </TouchableOpacity>
        )}
      />

      {/* Full-Screen Modal */}
      <Modal visible={modalVisible} transparent={true}>
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.modalBackground}
            onPress={() => setModalVisible(false)}
          >
            {selectedImage && (
              <Image
                source={{ uri: selectedImage }}
                style={styles.fullImage}
                resizeMode="contain"
              />
            )}
          </TouchableOpacity>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  imageThumb: {
    width: 120,
    height: 120,
    marginRight: 10,
    marginBottom: 10,
    borderRadius: 8,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  fullImage: {
    width: "100%",
    height: "100%",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 30,
  },
  emptyText: {
    fontSize: 16,
    color: "#999",
  },
});

export default PhotoGallery;
