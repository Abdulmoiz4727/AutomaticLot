import React, { useState } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Dimensions
} from "react-native";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
const screenWidth = Dimensions.get("window").width;
const CustomAlert = ({
  isVisible,
  onClose,
  onConfirm,
  onSave,
  title = "Alert",
  message,
  confirmText = "Yes",
  cancelText = "No",
  confirmColor = "#4CAF50",
  cancelColor = "#f44336",
  isTextFieldShow = false
}) => {
  const [year, setYear] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const handleSave = () => {
    if (!year.trim() || !make.trim() || !model.trim()) {
      alert("All fields are required.");
      return;
    }
    onSave({ year, make, model });
    setYear("");
    setMake("");
    setModel("");
  };
  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View style={styles.modalBackground}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            style={styles.modalContainer}
          >
            <ScrollView
              contentContainerStyle={styles.scrollViewContent}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.modalTitle}>{title}</Text>
              <Text style={styles.modalText}>{message}</Text>

              <View style={styles.buttonsContainer}>
                <TouchableOpacity
                  onPress={onConfirm}
                  style={[styles.button, { backgroundColor: confirmColor }]}
                >
                  <Text style={styles.buttonText}>{confirmText}</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onClose}
                  style={[styles.button, { backgroundColor: cancelColor }]}
                >
                  <Text style={styles.buttonText}>{cancelText}</Text>
                </TouchableOpacity>
              </View>
              {isTextFieldShow && (
                <>
              <View style={styles.fieldBox}>
                <CustomOutlinedTextField
                  label="Year"
                  value={year}
                  onChangeText={setYear}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.fieldBox}>
                <CustomOutlinedTextField
                  label="Make"
                  value={make}
                  onChangeText={setMake}
                />
              </View>

              <View style={styles.fieldBox}>
                <CustomOutlinedTextField
                  label="Model"
                  value={model}
                  onChangeText={setModel}
                />
              </View>

              <View style={styles.fieldBox}>
                <TouchableOpacity
                  onPress={handleSave}
                  style={[styles.button, { backgroundColor: cancelColor }]}
                >
                  <Text style={styles.buttonText}>Save</Text>
                </TouchableOpacity>
              </View>
              </>
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalContainer: {
    width: screenWidth - 40,
    backgroundColor: "white",
    padding: 20,
    borderRadius: 10,
    alignItems: "center",
  },
  scrollViewContent: {
    alignItems: "center",
    paddingBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    textAlign: "center",
    color: "#333",
  },
  modalText: {
    fontSize: 16,
    marginBottom: 20,
    textAlign: "center",
  },
  buttonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 5,
    margin: 5,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 15,
  },
  fieldBox: {
    marginVertical: 10,
    width: "100%",
    paddingHorizontal: 5,
  },
});

export default CustomAlert;
