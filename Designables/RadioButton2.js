import React from "react";
import {
  View,
  Image,
  TouchableOpacity,
  StyleSheet,
  Text,
  Dimensions,
} from "react-native";

const RadioButton2 = ({ values, selected, onChange, type }) => {
  const handleRadioChange = (label, id) => {
    if (onChange) {
      onChange(label, id, type);
    }
  };

  return (
    <View style={styles.container}>
      {values.map((value, index) => (
        <TouchableOpacity
          key={index}
          style={styles.radioItem}
          onPress={() => handleRadioChange(value.label, value.id)}
        >
          <View style={styles.radioButton}>
            <Image
              source={
                selected === value.id
                  ? require("../assets/General/radioEnable.png")
                  : require("../assets/General/radioDisable.png")
              }
              style={styles.image}
            />
            <View style={styles.textContainer}>
              <Text
                style={
                  selected === value.id
                    ? styles.selectedText
                    : styles.unselectedText
                }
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
    height: 25,
  },
  unselectedText: {
    fontFamily: "LatoRegular",
    fontSize: 16,
    opacity: 0.7,
    height: 25,
    color: "rgba(16, 9, 66, 0.6)",
  },
});

export default RadioButton2;
