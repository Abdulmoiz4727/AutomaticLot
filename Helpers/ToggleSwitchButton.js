import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";

const ToggleSwitchButton = ({
  selected,
  onSelect,
  option1 = "Individual",
  option2 = "Business",
  containerStyle = {},
}) => {
  return (
    <View style={[styles.container, containerStyle]}>
      <TouchableOpacity
        style={[styles.button, selected === option1 && styles.selectedButton]}
        onPress={() => onSelect(option1)}
      >
        <Text
          style={[
            styles.buttonText,
            selected === option1 && styles.selectedText,
          ]}
        >
          {option1}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, selected === option2 && styles.selectedButton]}
        onPress={() => onSelect(option2)}
      >
        <Text
          style={[
            styles.buttonText,
            selected === option2 && styles.selectedText,
          ]}
        >
          {option2}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    overflow: "hidden",
    alignSelf: "flex-start",
    padding: 2,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "white",
  },
  selectedButton: {
    backgroundColor: "#4285F4",
    borderRadius: 5,
  },
  buttonText: {
    color: "#333",
    fontWeight: "600",
  },
  selectedText: {
    color: "#fff",
  },
});

export default ToggleSwitchButton;
