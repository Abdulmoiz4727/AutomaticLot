import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import RNPickerSelect from "react-native-picker-select";

const CustomYearPicker = ({
  label,
  defaultYearString,
  onConfirm,
  disabled,
  yearOptions,
}) => {
  const currentYear = new Date().getFullYear();

  // Generate year options (e.g., 1900–2100)

  //const [selectedYear, setSelectedYear] = useState(defaultYearString || null);
  const [selectedYear, setSelectedYear] = useState(
    defaultYearString || `${currentYear}`
  );
  const hasAsterisk = label?.includes("*");
  const labelText = hasAsterisk ? label.replace("*", "") : label;
  useEffect(() => {
    if (defaultYearString) {
      setSelectedYear(defaultYearString);
    }
  }, [defaultYearString]);

  const handleValueChange = (value) => {
    setSelectedYear(value);
    if (onConfirm) {
      onConfirm(value); // Pass the year back to parent
    }
  };

  return (
    <View
      style={[
        styles.container,
        disabled && { backgroundColor: "rgb(236, 238, 243)" },
      ]}
    >
      <TouchableOpacity
        style={[styles.buttonWrapper, disabled && { opacity: 0.5 }]}
        disabled={disabled}
      >
        <View style={{ width: "90%" }}>
          <Text style={styles.label}>
            {label && (
              <>
                <Text>{labelText}</Text>
                {hasAsterisk && <Text style={styles.asterisk}> *</Text>}{" "}
                {/* Conditionally render the asterisk */}
              </>
            )}
          </Text>
          <RNPickerSelect
            onValueChange={handleValueChange}
            items={yearOptions}
            value={selectedYear}
            placeholder={{ label: "Select year", value: null }}
            style={{
              inputIOS: styles.text,
              inputAndroid: styles.text,
              placeholder: {
                color: "redrgb(177,178,182)", // Customize placeholder color
              },
            }}
            disabled={disabled}
          />
        </View>
        <View>
          <Image
            style={{ height: 22, width: 21, marginTop: 17 }}
            source={require("../assets/calender1.png")}
          />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    height: 56,
    paddingHorizontal: 16,
    marginRight: 8,
    // paddingRight:8
  },
  label: {
    fontSize: 13,
    paddingTop: 8,
    color: "gray",
    fontFamily: "LatoRegular",
  },
  text: {
    fontSize: 16,
    color: "#333",
    paddingTop: 5,
  },
  buttonWrapper: {
    width: "100%",
    flexDirection: "row",
  },
  asterisk: {
    fontSize: 16,
    color: "red", // Red color for the asterisk
  },
});

export default CustomYearPicker;
