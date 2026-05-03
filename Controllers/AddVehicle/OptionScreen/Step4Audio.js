import React, { useState, useEffect, useRef } from "react";
import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { CheckBox } from "react-native-elements";
import { FontAwesome } from "@expo/vector-icons";
import Checkbox from "expo-checkbox";
import AppColors from "../../../Designables/AppColors";

const Step4Audio = ({
  selectedOptions,
  handleCheckboxChange,
  Options,
  selectedOptionList,
  onStarChange,
  starSelected,
}) => {
  console.log({ selectedOptions }, { selectedOptionList }, { Options });

  const isInitialRender = useRef(true);
  const [selectAll, setSelectAll] = useState();

  useEffect(() => {
    if (
      isInitialRender.current &&
      selectedOptionList &&
      selectedOptionList.length > 0
    ) {
      const initialSelected = Options.map((option) =>
        selectedOptionList.some((item) => String(item.id) === option.id)
      );
      // Set initial star states based on isMostImportant flag
      selectedOptionList.forEach((item) => {
        if (item.isMostImportant) {
          onStarChange(item.id, true);
        }
      });
      handleCheckboxChange(initialSelected);
      isInitialRender.current = false;
    }
  }, [selectedOptionList, Options, handleCheckboxChange]);
  useEffect(() => {
    const allSelected = selectedOptions.every(Boolean);
    setSelectAll(allSelected);
  }, [selectedOptions]);

  const handleSelectAll = (value) => {
    setSelectAll(value);
    const newSelectedOptions = Options.map(() => value);
    handleCheckboxChange(newSelectedOptions);
  };

  const isOptionImportant = (optionId) => {
    return (
      selectedOptionList?.some(
        (item) => String(item.id) === optionId && item.isMostImportant
      ) || false
    );
  };
  return (
    <View style={{ marginHorizontal: 20 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginVertical: 10,
        }}
      >
        <Checkbox
          value={selectAll}
          onValueChange={handleSelectAll}
          color={selectAll ? AppColors.blue : "gray"}
          style={{
            borderRadius: 4,
            height: 19,
            width: 19,
            borderWidth: 2,
          }}
        />
        <Text style={styles.checkboxLabel}>Select All</Text>
      </View>
      {Options.map((item, index) => (
        <View
          key={item.id} // Use item.id as the key
          style={{ flexDirection: "row", alignItems: "center" }}
        >
          <TouchableOpacity
            onPress={() => {
              if (!isOptionImportant(item.id)) {
                const newStarState = !starSelected[item.id];
                onStarChange(item.id, newStarState);
                if (newStarState) {
                  const newSelectedOptions = [...selectedOptions];
                  newSelectedOptions[index] = true;
                  handleCheckboxChange(newSelectedOptions);
                }
              }
            }}
          >
            <FontAwesome
              name={
                isOptionImportant(item.id) || starSelected[item.id]
                  ? "star"
                  : "star-o"
              }
              size={20}
              color={
                isOptionImportant(item.id)
                  ? "#FFD700"
                  : starSelected[item.id]
                  ? "#FFC107"
                  : "gray"
              }
            />
          </TouchableOpacity>
          <CheckBox
            checked={selectedOptions[index]}
            onPress={() => {
              const newSelectedOptions = [...selectedOptions];
              newSelectedOptions[index] = !newSelectedOptions[index]; // Toggle the checkbox
              // If the checkbox is selected, also select the star
              if (!newSelectedOptions[index]) {
                onStarChange(item.id, false);
              }
              handleCheckboxChange(newSelectedOptions);
            }}
            checkedIcon="check-square"
            checkedColor="#4285F4"
            containerStyle={{ margin: 3, padding: 3 }}
            textStyle={{
              color: selectedOptions[index]
                ? "#4285F4"
                : "rgba(40, 4, 61, 0.6)",
            }}
          />
          <Text
            style={[
              styles.text,
              {
                color: selectedOptions[index]
                  ? "#4285F4"
                  : "rgba(40, 4, 61, 0.6)",
                fontFamily: selectedOptions[index] ? "LatoBold" : "LatoMedium",
              },
            ]}
          >
            {item.value}
          </Text>
        </View>
      ))}
    </View>
  );
};

const styles = {
  text: {
    fontSize: 16,
    fontFamily: "LatoMedium",
  },
  checkboxLabel: {
    fontSize: 16,
    fontFamily: "LatoSemibold",
    marginLeft: 10,
  },
};

export default Step4Audio;
