import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import moment from "moment";

const CommonDatePicker = ({
  defaultDateString = "", 
  placeholder = "Select Date", 
  mode = "date", 
  onConfirm 
}) => {
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);

  // Initialize selectedDate based on defaultDateString
  useEffect(() => {
    // Handle case where defaultDateString is the placeholder text
    if (defaultDateString && defaultDateString !== "Completion Date") {
      const parsedDate = moment(defaultDateString, ["MM/DD/YYYY", moment.ISO_8601], true); // Use both MM/DD/YYYY and ISO 8601 parsing
      if (parsedDate.isValid()) {
        setSelectedDate(parsedDate);
      } else {
        console.error("Invalid date format:", defaultDateString);
        setSelectedDate(null); // Reset to null if invalid
      }
    } else {
      setSelectedDate(null); // Handle case when defaultDateString is empty or the placeholder text
    }
  }, [defaultDateString]);

  const handleDateChange = (date) => {
    const newDate = moment(date);
    if (newDate.isValid()) {
      setSelectedDate(newDate); // Update local state
      setDatePickerVisibility(false);

      // Pass the formatted date to the parent
      if (onConfirm) {
        onConfirm(newDate.format("MM/DD/YYYY"));
      }
    } else {
      console.error("Invalid date selected");
    }
  };

  // Show and hide the date picker
  const showDatePicker = () => setDatePickerVisibility(true);
  const hideDatePicker = () => setDatePickerVisibility(false);

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={showDatePicker} style={styles.datePickerButton}>
        <Text style={styles.dateText}>
          {selectedDate
            ? selectedDate.format("MM/DD/YYYY") // Display selected date
            : placeholder // Display placeholder if no date is selected
          }
        </Text>
      </TouchableOpacity>

      <DateTimePickerModal
        isVisible={isDatePickerVisible}
        mode={mode}
        date={selectedDate ? selectedDate.toDate() : new Date()} // Use defaultDate or today
        onConfirm={handleDateChange}
        onCancel={hideDatePicker}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 0,
  },
  datePickerButton: {
   
    width: "100%", // Make the button cover the entire width of the container
    paddingVertical: 0,
  
    justifyContent: "center",
    alignItems: "center",
    height:"100%",
  },
  dateText: {
    fontSize: 16,
    color: "#333",
    position: "absolute",
    left: 0,
  },
});

export default CommonDatePicker;
