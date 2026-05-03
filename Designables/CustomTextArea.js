import React, { useState, useEffect } from "react";
import { View, StyleSheet, Text } from "react-native";
import { TextInput, Provider as PaperProvider } from "react-native-paper";
const CustomTextArea = ({
  label,
  value,
  serverValue,
  onChangeText,
  keyboardType,
  editable = true,
  customBorderTopRight = 10,
  customBorderBottomRight = 10,
  backgroundColor = "white",
}) => {
  const [text, setText] = useState(value || "");

  useEffect(() => {
    setText(value || "");
  }, [value]);

  const handleChange = (newValue) => {
    setText(newValue);
    onChangeText(newValue);
  };
  const hasAsterisk = label?.includes("*");
  const labelText = hasAsterisk ? (
    <Text>
      {label.replace("*", "")}
      <Text style={styles.asterisk}>*</Text>
    </Text>
  ) : (
    label
  );
  return (
    <PaperProvider>
      <TextInput
        label={labelText}
        value={text}
        mode="flat"
        onChangeText={handleChange}
        style={[
          styles.input,
          {
            borderBottomWidth: 1,
            borderTopRightRadius: customBorderTopRight,
            borderTopLeftRadius: 10,
            borderBottomRightRadius: customBorderBottomRight,
            backgroundColor: backgroundColor,
          },
        ]}
        labelStyle={{ color: "gray" || "gray" }} // Customize label color
        underlineColor={"transparent"}
        theme={{
          colors: {
            primary: "gray", // Customize underline color (note: this may not affect if underline is hidden)
          },
        }}
        keyboardType={keyboardType}
        editable={editable}
        multiline={true}
        numberOfLines={4}
        textAlignVertical="top"
      />
    </PaperProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
  },
  input: {
    fontSize: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    backgroundColor: "#fff",
    minHeight: 100,
    maxHeight: 150,
  },
  asterisk: {
    fontSize: 16,
    color: "red",
  },
});

export default CustomTextArea;
