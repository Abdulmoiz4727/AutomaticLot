import React, { useState, useEffect } from "react";
import { View, StyleSheet, Text } from "react-native";
//import { TextField } from "rn-material-ui-textfield";
import { TextInput, Provider as PaperProvider } from "react-native-paper";
const CustomOutlinedTextField = ({
  label,
  value,
  serverValue,
  onChangeText,
  keyboardType,
  editable = true,
  customBorderTopRight = 10,
  customBorderBottomRight = 10,
  backgroundColor = "white",
  maxLength,
  placeholder,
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
        placeholder={placeholder}
        label={labelText}
        value={text}
        mode="flat" // Use flat mode
        onChangeText={handleChange}
        style={[
          styles.input,
          {
            borderBottomWidth: 1, // Hide bottom underline
            borderTopRightRadius: 10,
            borderTopLeftRadius: 10,
            borderTopRightRadius: customBorderTopRight,
            borderBottomRightRadius: customBorderBottomRight,
            backgroundColor: backgroundColor,
          },
        ]}
        labelStyle={{ color: "gray" || "gray" }} // Customize label color
        underlineColor={"transparent"}
        theme={{
          colors: {
            primary: "gray", // Customize underline color (note: this may not affect if underline is hidden)
            placeholder: "gray",
          },
        }}
        keyboardType={keyboardType}
        editable={editable}
        maxLength={maxLength}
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
    height: 54,
    backgroundColor: "#fff",
  },
  asterisk: {
    fontSize: 16,
    color: "red", // Red color for the asterisk
  },
});
//   const [fieldValue, setFieldValue] = useState(initialValue);
//   const [contentInsetTop, setContentInsetTop] = useState(initialValue ? 8 : 0);

//   useEffect(() => {
//     setFieldValue(initialValue);
//     setContentInsetTop(initialValue ? 8 : 0);
//   }, [initialValue]);
//   const handleFocus = () => {
//     setContentInsetTop(8);
//   };

//   const handleBlur = () => {
//     if (!fieldValue) {
//       setContentInsetTop(0);
//     }
//   };

//   const handleChangeText = (text) => {
//     setFieldValue(text);
//     onChangeText(text);
//   };

//   return (
//     <View>
//       <TextInput
//         label={label}
//         value={fieldValue}
//         onChangeText={handleChangeText}
//         onFocus={handleFocus}
//         onBlur={handleBlur}
//         containerStyle={styles.textFieldContainer}
//         inputStyle={styles.textFieldInput}
//         labelTextStyle={styles.textFieldLabel}
//         contentInset={{ top: contentInsetTop, left: 10, bottom: 0, right: 10 }}
//         activeLineWidth={0}
//         disabledLineWidth={0}
//         lineWidth={0}
//         keyboardType={keyboardType}
//       />
//       {/* Display the server value */}
//       {/* <Text>Server Value: {serverValue}</Text> */}
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   textFieldContainer: {
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: "#ccc",
//     height: 56,
//     backgroundColor: "#fff",
//   },
//   textFieldInput: {
//     fontSize: 16, // Adjust font size as per your requirement
//     color: "black",
//     fontFamily: "LatoRegular",
//   },
//   textFieldLabel: {
//     fontSize: 14, // Adjust font size as per your requirement
//     color: "gray",
//     fontFamily: "LatoRegular",
//   },
// });

export default CustomOutlinedTextField;
