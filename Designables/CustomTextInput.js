import React from "react";
import { TextInput, StyleSheet, View } from "react-native";

const CustomTextInput = ({ label, value, onChangeText, secureTextEntry }) => {
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={label}
        secureTextEntry={secureTextEntry}
        autoCapitalize="none"
        textAlignVertical="top"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  input: {
    height: 140,
    borderColor: "#ccc",
    borderWidth: 1,
    paddingHorizontal: 10,
    borderRadius: 10,
    paddingTop: 10,
  },
});

export default CustomTextInput;
