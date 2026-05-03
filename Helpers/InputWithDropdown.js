import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  Text,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { TextInput, Provider as PaperProvider } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AppColors from "../Designables/AppColors";

const InputWithDropdown = ({
  label,
  data = [], // [{key: '1', value: '2023'}, ...]
  value,
  onChangeText, // 🔹 now matches your existing form handler
  placeholder = "Select or type...",
  editable = true,
  disabled = false,
}) => {
  const [text, setText] = useState(value || "");
  const [filteredData, setFilteredData] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    setText(value || "");
  }, [value]);

  const handleChange = (input) => {
    setText(input);
    onChangeText(input); // 🔹 trigger parent form handler
    if (input.length > 0) {
      const filtered = data.filter((item) =>
        item.value.toLowerCase().includes(input.toLowerCase())
      );
      setFilteredData(filtered);
      setShowDropdown(true);
    } else {
      setShowDropdown(false);
    }
  };

  const handleSelect = (item) => {
    setText(item.value);
    onChangeText(item.value); // 🔹 update parent form
    setShowDropdown(false);
  };

  const hasAsterisk = label?.includes("*");
  const labelText = hasAsterisk ? label.replace("*", "") : label;

  return (
    <PaperProvider>
      <View style={styles.container}>
        {/* Label */}
        {label && (
          <Text style={[styles.label, disabled && styles.disabledLabel]}>
            {labelText}
            {hasAsterisk && <Text style={styles.asterisk}>*</Text>}
          </Text>
        )}

        {/* Input Field */}
        <TextInput
          placeholder={placeholder}
          value={text}
          onChangeText={handleChange}
          style={[styles.input, disabled && styles.disabledInput]}
          right={
            <TextInput.Icon
              icon={() => (
                <MaterialCommunityIcons
                  name={showDropdown ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="gray"
                />
              )}
              onPress={() => setShowDropdown(!showDropdown)}
            />
          }
          editable={editable && !disabled}
        />

        {/* Dropdown List */}
        {showDropdown && filteredData.length > 0 && (
          <View style={styles.dropdown}>
            <FlatList
              data={filteredData}
              keyExtractor={(item) => item.key.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.item}
                  onPress={() => handleSelect(item)}
                >
                  <Text style={styles.itemText}>{item.value}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}
      </View>
    </PaperProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 10,
    marginVertical: 8,
  },
  label: {
    fontSize: 14,
    marginBottom: 4,
    color: AppColors.black,
    fontFamily: "LatoRegular",
  },
  asterisk: {
    color: "red",
  },
  input: {
    fontSize: 16,
    backgroundColor: "white",
  },
  dropdown: {
    position: "absolute",
    top: 70,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    zIndex: 100,
    maxHeight: 150,
  },
  item: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  itemText: {
    fontSize: 16,
    color: AppColors.black,
  },
  disabledInput: {
    backgroundColor: "#f0f0f0",
    opacity: 0.7,
  },
  disabledLabel: {
    color: "#aaa",
  },
});

export default InputWithDropdown;
