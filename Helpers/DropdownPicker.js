import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  StyleSheet,
  Text,
  ActivityIndicator,
  TextInput,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AppColors from "../Designables/AppColors";
import { debounce } from "lodash";

const DropdownPicker = ({
  label,
  onSelectionChange,
  containerStyle,
  disabled,
  fetchApi,
  defaultId, // 👈 saved value ka key (jaise "373884")
  fallbackData = [],   // 👈 new prop
}) => {
  const [selectedValue, setSelectedValue] = useState(null);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  const hasAsterisk = label?.includes("*");
  const labelText = hasAsterisk ? label.replace("*", "") : label;

  // 👇 Set default when component mounts

  useEffect(() => {
    if (defaultId && fallbackData.length > 0) {
      const found = fallbackData.find((item) => item.key === defaultId);
      if (found) {
        setSelectedValue(found.key);
        // agar data empty hai to at least default dikh jaye
        setData([found]);
      }
    }
  }, [defaultId, fallbackData]);
  // Debounced search API
  const handleSearch = useCallback(
    debounce(async (text) => {
      if (fetchApi && text.length >= 2) {
        setLoading(true);
        const result = await fetchApi(text);
        setData(result);

        // 👇 if defaultId exists, ensure label appears
        if (defaultId && result.some((item) => item.key === defaultId)) {
          setSelectedValue(defaultId);
        }

        setLoading(false);
      }
    }, 400),
    [defaultId]
  );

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
           disable={disabled} 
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
          data={data}
          maxHeight={300}
          labelField="value"
          valueField="key"
          placeholder="Search..."
          search={!disabled} 
          renderInputSearch={() => (
               !disabled && (
            <TextInput
              style={styles.inputSearchStyle}
              placeholder="Search..."
              onChangeText={handleSearch}
            />
               )
          )}
          value={selectedValue} // 👈 state se bind
          onChange={(item) => {
            if (disabled) return;
            setSelectedValue(item.key);
            onSelectionChange && onSelectionChange(item);
          }}
          renderRightIcon={() =>
            loading ? (
              <ActivityIndicator size="small" color={AppColors.black} />
            ) : (
              <View style={styles.iconContainer}>
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={20}
                  color="black"
                  opacity={0.5}
                />
              </View>
            )
          }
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
    elevation: 3,
    shadowColor: "#000",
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
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderColor: "#ccc",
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

export default DropdownPicker;
