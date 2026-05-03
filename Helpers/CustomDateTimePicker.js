import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Image } from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import moment from "moment";

const CustomDateTimePicker = ({ label, defaultDateString, onConfirm }) => {
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [selectedDate, setSelectedDate] = useState(
    defaultDateString ? moment(defaultDateString) : moment()
  );

  useEffect(() => {
    if (defaultDateString) {
      setSelectedDate(moment(defaultDateString));
    }
  }, [defaultDateString]);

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
        onPress={() => setDatePickerVisibility(true)} 
        style={styles.buttonWrapper}
      >
        <View style={{ width: "93%" }}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.text}>
            {selectedDate.format("MM/DD/YYYY HH:mm")}
          </Text>
        </View>
        <View>
          <Image
            style={{
              height: 22.57,
              width: 21,
            }}
            source={require("../assets/calender1.png")}
          />
        </View>
      </TouchableOpacity>

      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode="datetime"
        date={selectedDate.toDate()}
        onConfirm={handleConfirm}
        onCancel={hideDatePicker}
        headerTextIOS="Select Date and Time"
        confirmTextIOS="Confirm"
        cancelTextIOS="Cancel"
        is24Hour={true}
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
  }
});

export default CustomDateTimePicker;
