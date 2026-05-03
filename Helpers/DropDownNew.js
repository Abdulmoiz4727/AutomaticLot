import React, { useState, useEffect } from "react";
import { View, StyleSheet, Text } from "react-native";
import { SelectList } from "react-native-dropdown-select-list";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AppColors from "../Designables/AppColors";
import AppUtils from "./AppUtils";
import { Constants } from "../Controllers/Constant";
import appStyles from "../Styles/appStyles";

const DropDownNew = ({
  label,
  type,
  defaultId = "",
  onSelectionChange,
  data,
  containerStyle,
  disabled
}) => {
  const [serverData, setServerData] = useState([]);
  const [selectedKey, setSelectedKey] = useState("");
  const [selectedValue, setSelectedValue] = useState("");
  const [defaultOption, setDefaultOption] = useState(null);
  //  console.log("defualt id is",defaultId)
  useEffect(() => {
    if (data) {
      setServerData(data);
      if (defaultId !== null) {
        const defaultItem = data.find(
          (item) => item.key == defaultId
        );
        if (defaultItem) {
          setDefaultOption(defaultItem);
          setSelectedKey(defaultItem.key);
          setSelectedValue(defaultItem.value);
        }
      }
    }
  }, [type, defaultId, data]);
  const hasAsterisk = label?.includes('*');
  const labelText = hasAsterisk ? label.replace('*', '') : label;
  return (
    <View
      style={[
        styles.container,
        containerStyle,
        disabled && styles.disabledContainer, // Disable container styling
      ]}
    >
      <View
        style={[
          styles.dropdownContainer,
          disabled && styles.disabledDropdownContainer, // Disable dropdown container
        ]}
      >
        <Text
          style={[
            styles.placeholderText,
            disabled && styles.disabledPlaceholderText, // Disable placeholder text
          ]}
        >
          {label && (
            <>
              <Text>{labelText}</Text>
              {hasAsterisk && <Text style={styles.asterisk}> *</Text>} {/* Conditionally render the asterisk */}
            </>
          )}
        </Text>
        <DropDown
          data={serverData}
          setSelectedKey={setSelectedKey}
          setSelectedValue={setSelectedValue}
          defaultOption={defaultOption}
          onSelectionChange={onSelectionChange}
          disabled={disabled}
        />
      </View>
    </View>
  );
};
const DropDown = ({
  data,
  setSelectedKey,
  setSelectedValue,
  defaultOption,
  onSelectionChange,
  disabled
}) => {
  return (
    <SelectList
      setSelected={(val) => {
        if (disabled) return;
        const selectedItem = data.find((item) => item.value === val);
        if (selectedItem) {
          setSelectedKey(selectedItem.key);
          setSelectedValue(selectedItem.value);
          onSelectionChange(selectedItem);
        }
      }}
      data={data
        .filter((item) => item.value) // 🔹 Remove undefined/null values
        .map((item) => ({
          key: item.key,
          value: item.value.toString(), // 🔹 Convert to string to avoid undefined errors
        }))
      }
      save="value"
      fontFamily="LatoRegular"
      boxStyles={styles.boxStyles}
      dropdownStyles={[styles.dropdownStyles, disabled && { display: "none" }]} 
      dropdownTextStyles={styles.dropdownTextStyles}
      inputStyles={[styles.inputStyles, disabled && styles.disabledlabel]}
      closeicon={
        <MaterialCommunityIcons
          name="close"
          size={18}
          color="black"
          opacity={0.5}
        />
      }
      arrowicon={
        <View style={styles.iconContainer}>
          <MaterialCommunityIcons
            name="chevron-down"
            size={20}
            color="black"
            opacity={0.5}
            style={{ justifyContent: "space-between" }}
          />
        </View>
      }
      placeholder="Select"
      searchPlaceholder="Search..."
      searchicon={
        <MaterialCommunityIcons 
          name="magnify" 
          size={18} 
          color="transparent"
          style={{ position: "absolute", bottom: -10,marginRight: 10 }} // Move it down
        />
      }
      search={true}
      defaultOption={defaultOption}
      disabled={disabled}
    />
  );
};


// const DropDown = ({
//   data,
//   setSelectedKey,
//   setSelectedValue,
//   defaultOption,
//   onSelectionChange,
//   disabled
// }) => {
//   return (
//     <SelectList
//       setSelected={(val) => {
//         if (disabled) return; 
//         const selectedItem = data.find((item) => item.value === val);
//         if (selectedItem) {
//           setSelectedKey(selectedItem.key);
//           setSelectedValue(selectedItem.value);
//           onSelectionChange(selectedItem);
//         }
//       }}
//       data={data.map((item) => item.value)}
//       save="value"
//       fontFamily="LatoRegular"
//       boxStyles={styles.boxStyles}
//       dropdownStyles={[styles.dropdownStyles, disabled && { display: "none" }]} 
//       dropdownTextStyles={styles.dropdownTextStyles}
//       inputStyles={[styles.inputStyles,disabled && styles.disabledlabel]}
//       closeicon={
//         <MaterialCommunityIcons
//           name="close"
//           size={18}
//           color="black"
//           opacity={0.5}
//         />
//       }
//       arrowicon={
//         <View style={styles.iconContainer}>
//           <MaterialCommunityIcons
//             name="chevron-down"
//             size={20}
//             color="black"
//             opacity={0.5}
//             style={{ justifyContent: "space-between" }}
//           />
//         </View>
//       }
//       placeholder="Select"
//       searchPlaceholder="Select"
//       searchicon={null}
//       search={false}
//       defaultOption={defaultOption}
//       disabled={disabled} 
//     />
//   );
// };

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
  label: {
    fontSize: 16,
    fontWeight: "bold",
    color: AppColors.black,
    marginBottom: 4,
  },
  dropdownContainer: {
    borderColor: AppColors.red,
    borderWidth: 0,
    borderRadius: 8,
  },
  placeholderText: {
    paddingHorizontal: 12,
    //  backgroundColor: "white",
    position: "absolute",
    top: 8,
    left: 0,
    zIndex: 1,
    fontSize: 13,
    fontFamily: "LatoRegular",
    color: AppColors.placeHolder, // Placeholder color
  },
  boxStyles: {
    paddingHorizontal: 12,
    height: 56,
    borderColor: "#ccc",
  },
  dropdownStyles: {
    borderColor: "#ccc",
  },
  dropdownTextStyles: {
    fontSize: 16,
    color: AppColors.black,
    opacity: 1,
  },
  inputStyles: {
   
    top: 16,
    fontSize: 16,
    color: AppColors.black,
    opacity: 1,
  },
  asterisk: {
    fontSize: 16,
    color: "red", // Red color for the asterisk
  },
  disabledContainer: {
    backgroundColor: "#f0f0f0", // Gray background for disabled state
  },
  disabledDropdownContainer: {
    backgroundColor: "#e0e0e0", // Lighter gray for disabled dropdown
  },
  disabledPlaceholderText: {
    color: "#aaa", // Lighter color for disabled placeholder
  },
  disabledlabel: {
    fontSize: 16,
    color: AppColors.black,
    opacity: 0.5,
  },
});

export default DropDownNew;
