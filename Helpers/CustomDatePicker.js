import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import moment from "moment";

const CustomDatePicker = ({
  label,
  defaultDateString,
  onConfirm,
  disabled,
  showDefault = true,
}) => {
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    defaultDateString ? moment(defaultDateString) : null
  );

  useEffect(() => {
    if (defaultDateString) {
      setSelectedDate(moment(defaultDateString));
    } else if (showDefault) {
      setSelectedDate(moment()); // fallback to today if showDefault = true
    } else {
      setSelectedDate(null); // no default shown
    }
  }, [defaultDateString, showDefault]);

  const handleConfirm = (date) => {
    setSelectedDate(moment(date));
    setDatePickerVisibility(false);
    if (onConfirm) {
      onConfirm(date);
    }
  };

  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => !disabled && setDatePickerVisibility(true)}
        style={[styles.buttonWrapper, disabled && { opacity: 0.5 }]}
        disabled={disabled}
      >
        <View style={{ width: "93%" }}>
          <Text style={[styles.label, disabled && { color: "#999" }]}>
            {label}
          </Text>
          <Text style={[styles.text, disabled && { color: "#999" }]}>
            {selectedDate ? selectedDate.format("MM/DD/YYYY") : "Select Date"}
          </Text>
        </View>
        <View>
          <Image
            style={{
              height: 22.57,
              width: 21,
              opacity: disabled ? 0.5 : 1,
            }}
            source={require("../assets/calender1.png")}
          />
        </View>
      </TouchableOpacity>

      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="date"
        date={selectedDate ? selectedDate.toDate() : new Date()}
        onConfirm={handleConfirm}
        onCancel={hideDatePicker}
        headerTextIOS="Select Date"
        confirmTextIOS="Confirm"
        cancelTextIOS="Cancel"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  label: {
    fontSize: 13,
    paddingBottom: 25,
    color: "gray",
    fontFamily: "LatoRegular",
  },
  text: {
    fontSize: 16,
    color: "#333",
    position: "absolute",
    left: 0,
    paddingTop: 15,
  },
  buttonWrapper: {
    width: "100%",
    height: "100%",
    flexDirection: "row",
    alignItems: "center",
  },
});

export default CustomDatePicker;
