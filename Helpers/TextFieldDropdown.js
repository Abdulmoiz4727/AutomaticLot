import React, { useState, useEffect } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  FlatList,
  StyleSheet,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";

const TextFieldDropdown = ({
  data = [],
  value,
  onChangeText,
  label,
  placeholder,
}) => {
  const [inputText, setInputText] = useState(value || "");
  const [selectedItem, setSelectedItem] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    setInputText(value || "");
  }, [value]);

  const handleFocus = () => {
    if (inputText === "") {
      setShowDropdown(true);
    }
  };

  const handleChangeText = (newValue) => {
    setInputText(newValue);
    setSelectedItem(null);
    onChangeText({ id: 0, value: newValue });

    // Show dropdown if there are matching items
    const hasMatch = data.some((item) =>
      item.value.toLowerCase().includes(newValue.toLowerCase())
    );
    setShowDropdown(hasMatch);
  };

  const handleSelect = (item) => {
    setInputText(item.value);
    setSelectedItem(item);
    onChangeText({ id: item.key, value: item.value }); // Send both id and value for selection
    setShowDropdown(false);
    Keyboard.dismiss();
  };

  const handleOutsidePress = () => {
    setShowDropdown(false);
    Keyboard.dismiss();
  };

  const hasAsterisk = label?.includes("*");
  const labelText = hasAsterisk ? (
    <Text>
      {label.replace("*", "")}
      <Text style={styles.asterisk}>*</Text>
    </Text>
  ) : (
    label
  );
  const filteredData = data.filter((item) =>
    item.value.toLowerCase().includes(inputText.toLowerCase())
  );
  return (
    <TouchableWithoutFeedback onPress={handleOutsidePress}>
      <View style={styles.wrapper}>
        <View style={styles.container}>
          <View style={styles.inputContainer}>
            {label && <Text style={styles.label}>{labelText}</Text>}
            <TextInput
              style={styles.input}
              value={inputText}
              placeholder={placeholder}
              onFocus={handleFocus}
              onChangeText={handleChangeText}
            />
          </View>
          {showDropdown && (
            <FlatList
              data={filteredData}
              keyExtractor={(item) => item.key}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={() => handleSelect(item)}
                >
                  <Text>{item.value}</Text>
                </TouchableOpacity>
              )}
              keyboardShouldPersistTaps="handled"
              style={styles.dropdown}
              nestedScrollEnabled
            />
          )}
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    // marginHorizontal: 10,
    // marginVertical: 8,
  },
  container: {
    width: "100%",
    padding: 10,
    backgroundColor: "white",
    borderRadius: 10,
  },
  inputContainer: {
    position: "relative",
  },
  label: {
    position: "absolute",
    left: 10,
    top: 8,
    fontSize: 13,
    fontFamily: "LatoRegular",
    color: "gray",
    zIndex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    height: 56,
    paddingTop: 20,
  },
  dropdown: {
    marginTop: 5,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    maxHeight: 200,
  },
  dropdownItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  asterisk: {
    color: "red",
  },
});

export default TextFieldDropdown;
