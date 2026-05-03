import React from "react";
import { Modal, View, Text, StyleSheet, TouchableOpacity } from "react-native";
import AntDesign from "@expo/vector-icons/AntDesign";

const CustomModal = ({
  visible,
  onClose,
  title = "Modal Title",
  children = "",
  closeButtonLabel = "Close",
  modalStyle,
  contentStyle,
  closeButtonStyle,
  closeButtonTextStyle,
}) => {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, modalStyle]}>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity onPress={onClose}>
              <AntDesign name="close" size={24} color="black" />
            </TouchableOpacity>
          </View>
          <View style={[styles.content, contentStyle]}>{children}</View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 10,
    marginVertical: 50,
  },
  modalContainer: {
    width: "100%",
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
  },
  content: {
    marginBottom: 20,
  },
  //   closeButton: {
  //     alignSelf: "center",
  //     backgroundColor: "#2196F3",
  //     padding: 10,
  //     borderRadius: 5,
  //   },
  //   closeButtonText: {
  //     color: "white",
  //     fontSize: 16,
  //     textAlign: "center",
  //   },
});

export default CustomModal;
