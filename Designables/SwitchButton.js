import React, { useState, useEffect } from "react";
import { View, TouchableOpacity, StyleSheet, Text } from "react-native";
import AppColors from "./AppColors";

const SwitchButton = ({
  initialState = false,
  onToggle,
  type,
  switchWidth = 60,
  switchHeight = 30,
  editable = true,
  backgroundColor,
}) => {
  const [isEnabled, setIsEnabled] = useState(initialState);

  useEffect(() => {
    setIsEnabled(initialState);
  }, [initialState]);

  const toggleSwitch = () => {
    if (!editable) return; // Prevent toggling if not editable

    const newState = !isEnabled;
    setIsEnabled(newState);
    if (onToggle) {
        onToggle(newState, type);
     // onToggle(type, newState); // Pass the type and the new state
    }
  };
  return (
    <TouchableOpacity
      style={[
        styles.switch,
        {
          width: switchWidth,
          height: switchHeight,
          backgroundColor: isEnabled
            ? backgroundColor || AppColors.blue
            : "#B2B2B2",
        },
      ]}
      onPress={toggleSwitch}
      disabled={!editable}
    >
      <View style={[styles.handle, { left: isEnabled ? "45%" : "5%" }]} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  switch: {
    borderRadius: 15,
    justifyContent: "center",
  },
  handle: {
    width: "50%",
    height: "85%",
    paddingLeft: 15,
    borderRadius: 15,
    backgroundColor: "white",
    position: "absolute",
  },
});

export default SwitchButton;
