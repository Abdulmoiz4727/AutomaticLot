import React, { useState } from "react";
import {
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
  Text,
  Dimensions,
} from "react-native";
import AppColors from "./AppColors";

const booleanToIdMapping = {
  true: 1, // or any other id that you want to map to true
  false: 2, // or any other id that you want to map to false
};
const RadioButton = ({ values, defaultId, onChange, type }) => {
  const numericDefaultId =
    typeof defaultId === "boolean" ? booleanToIdMapping[defaultId] : defaultId;
  const initialSelected = values.find((item) => item.id === defaultId);
  const [selectedValue, setSelectedValue] = useState(
    initialSelected ? initialSelected.label : ""
  );

  const handleRadioChange = (label, id) => {
    setSelectedValue(label);
    if (onChange) {
      onChange(label, id, type);
    }
  };

  return (
    <View style={styles.container}>
      {/* {values.map((value, index) => (
        <TouchableOpacity
          key={index}
          style={styles.radioItem}
          onPress={() => handleRadioChange(value.label, value.id)}
        >
          <View style={styles.radioButton}>
            <Image
              source={
                selectedValue === value.label
                  ? require("../assets/General/radioEnable.png")
                  : require("../assets/General/radioDisable.png")
              }
              style={styles.image}
            />
            <View style={styles.textContainer}>
              <Text
                style={
                  selectedValue === value.label
                    ? styles.selectedText
                    : styles.unselectedText
                }
              >
                {value.label}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      ))} */}
      {values.map((value, index) => (
        <TouchableOpacity
          key={index}
          style={[
            styles.radioItem,
            value.disabled && styles.disabledItem, // Optional style for disabled item
          ]}
          onPress={() =>
            !value.disabled && handleRadioChange(value.label, value.id)
          }
          disabled={value.disabled}
        >
          <View style={styles.radioButton}>
            <Image
              source={
                selectedValue === value.label
                  ? require("../assets/General/radioEnable.png")
                  : require("../assets/General/radioDisable.png")
              }
              style={[
                styles.image,
                value.disabled && { opacity: 0.4 }, // Optional: fade radio image
              ]}
            />
            <View style={styles.textContainer}>
              <Text
                style={[
                  value.disabled
                    ? styles.disabledText
                    : selectedValue === value.label
                    ? styles.selectedText
                    : styles.unselectedText,
                  value.label === "Sold" &&
                    selectedValue === value.label && {
                      color: "green",
                      fontFamily: "LatoBold",
                    },
                ]}
              >
                {value.label}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 10,
  },
  radioItem: {
    alignItems: "center",
    marginBottom: 8,
  },
  image: {
    width: 34,
    height: 34,
    marginRight: 4,
    marginTop: 8,
  },
  radioButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  textContainer: {
    width: Dimensions.get("window").width / 2 - 48,
  },
  selectedText: {
    fontFamily: "LatoSemibold",
    fontSize: 16,
    color: "black",
    opacity: 0.7,
  },
  unselectedText: {
    fontFamily: "LatoRegular",
    fontSize: 16,
    opacity: 0.7,

    color: "rgba(16, 9, 66, 0.6)",
  },
  disabledItem: {
    opacity: 0.6,
  },

  disabledText: {
    fontFamily: "LatoRegular",
    fontSize: 16,
    color: "gray",
    opacity: 0.6,
  },
});

export default RadioButton;
