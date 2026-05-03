import { TextInput, View, Text, StyleSheet } from "react-native";
import React from "react";

const CustomTextInput = ({ placeholderColor, disabled, label, ...props }) => {
  return (
    <View style={styles.emailContainer}>
      <TextInput
        {...props}
        placeholderTextColor={placeholderColor || "#707070"}
        style={[styles.input, disabled && styles.disabledInput]}
      />
      <Text style={styles.outlineText}>{label} </Text>
    </View>
  );
};

export default CustomTextInput;

const styles = StyleSheet.create({
  emailContainer: {
    justifyContent: "center",
    borderRadius: 10,
    borderColor: "#717171",
    borderWidth: 1,
    height: 56,
    marginHorizontal: 15,
    marginBottom: 15,
  },
  input: {
    fontSize: 15,
    paddingHorizontal: 20,
    width: 250,
  },
  outlineText: {
    fontSize: 15,
    position: "absolute",
    top: -10,
    left: 15,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    color: "#4285F4",
    fontWeight: "400",
    fontFamily: "LatoRegular",
  },
  disabledInput: {
    backgroundColor: "#EFEFEF",
  },
});
