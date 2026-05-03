import React, { useState, useEffect } from "react";
import { View, StyleSheet, Text } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AppColors from "../Designables/AppColors";

const DropDownElement = ({
  label,
  data,
  defaultId = "",
  onSelectionChange,
  containerStyle,
  disabled,
}) => {
  const [selectedValue, setSelectedValue] = useState(null);

  useEffect(() => {
    if (defaultId && data.length) {
      const defaultItem = data.find((item) => item.key === defaultId);
      if (defaultItem) {
        setSelectedValue(defaultItem.key);
        onSelectionChange && onSelectionChange(defaultItem);
      }
    }
  }, [defaultId, data]);

  const hasAsterisk = label?.includes("*");
  const labelText = hasAsterisk ? label.replace("*", "") : label;

  return (
    <View
      style={[
        styles.container,
        containerStyle,
        disabled && styles.disabledContainer,
      ]}
    >
      <View
        style={[
          styles.dropdownContainer,
          disabled && styles.disabledDropdownContainer,
        ]}
      >
        {label && (
          <Text
            style={[
              styles.placeholderText,
              disabled && styles.disabledPlaceholderText,
            ]}
          >
            {labelText}
            {hasAsterisk && <Text style={styles.asterisk}> *</Text>}
          </Text>
        )}

        <Dropdown
          style={[styles.dropdown, disabled && { backgroundColor: "#f0f0f0" }]}
          placeholderStyle={[
            styles.inputStyles,
            disabled && styles.disabledLabel,
          ]}
          selectedTextStyle={[
            styles.dropdownTextStyles,
            disabled && styles.disabledLabel,
          ]}
          itemTextStyle={styles.dropdownItemText}
          containerStyle={styles.dropdownListContainer}
          inputSearchStyle={styles.inputSearchStyle}
          data={data.filter((item) => item.value)}
          maxHeight={300}
          labelField="value"
          valueField="key"
          placeholder="Select"
          search
          searchPlaceholder="Search..."
          value={selectedValue}
          onChange={(item) => {
            if (disabled) return;
            setSelectedValue(item.key);
            onSelectionChange && onSelectionChange(item);
          }}
          renderRightIcon={() => (
            <View style={styles.iconContainer}>
              <MaterialCommunityIcons
                name="chevron-down"
                size={20}
                color="black"
                opacity={0.5}
              />
            </View>
          )}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    marginHorizontal: 10,
    marginVertical: 8,
    backgroundColor: "white",
    borderRadius: 10,
  },
  dropdownContainer: {
    borderRadius: 8,
  },
  placeholderText: {
    paddingHorizontal: 12,
    position: "absolute",
    top: 8,
    left: 0,
    zIndex: 1,
    fontSize: 13,
    fontFamily: "LatoRegular",
    color: AppColors.placeHolder,
  },
  dropdown: {
    height: 56,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  dropdownListContainer: {
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: "white",
    elevation: 3, // shadow on Android
    shadowColor: "#000", // shadow on iOS
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  dropdownItemText: {
    fontSize: 16,
    color: AppColors.black,
    marginTop: -20,
  },
  dropdownTextStyles: {
    fontSize: 16,
    color: AppColors.black,
    opacity: 1,
    top: 10,
  },
  inputStyles: {
    fontSize: 16,
    color: AppColors.black,
    opacity: 1,
    top: 10,
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 16,
  },
  asterisk: {
    fontSize: 16,
    color: "red",
  },
  disabledContainer: {
    backgroundColor: "#f0f0f0",
  },
  disabledDropdownContainer: {
    backgroundColor: "#e0e0e0",
  },
  disabledPlaceholderText: {
    color: "#aaa",
  },
  disabledLabel: {
    fontSize: 16,
    color: AppColors.black,
    opacity: 0.5,
  },
});

export default DropDownElement;
