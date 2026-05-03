import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import AppColors from "./AppColors";

const CustomSegmentedControl = ({
  values,
  onSelect,
  selectedIndex = 1,
  radius = 0,
  disabledIndexes = [],
}) => {
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  useEffect(() => {
    setActiveIndex(selectedIndex); // Update activeIndex when selectedIndex changes
  }, [selectedIndex]);
  const handleSegmentPress = (index) => {
    setActiveIndex(index);
    onSelect?.(index);
  };

  return (
    <View style={{ backgroundColor: "#EEE", borderRadius: radius }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.scrollView}
      >
        {values.map((value, index) => {
          const isDisabled = disabledIndexes.includes(index);
          const isActive = activeIndex === index;

          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.segment,
                isActive && styles.segmentActive,
                isDisabled && styles.segmentDisabled,
              ]}
              onPress={() => handleSegmentPress(index)}
              disabled={isDisabled} // Optional native disable
            >
              <Text
                style={[
                  styles.segmentText,
                  isActive && styles.segmentTextActive,
                  isDisabled && styles.segmentTextDisabled,
                ]}
              >
                {value}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flexDirection: "row",
    paddingVertical: 8,
    backgroundColor: "white",
  },
  segment: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: "white",
    borderRadius: 8,
    // marginHorizontal: 10,
  },
  segmentActive: {
    backgroundColor: AppColors.blue, // Active color
  },
  segmentText: {
    fontSize: 16,
    color: AppColors.purple,
    fontFamily: "LatoRegular",
  },
  segmentTextActive: {
    color: AppColors.white, // Active text color
  },
  defaultOption: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: "red",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  defaultOptionText: {
    fontSize: 16,
    color: AppColors.gray, // Default text color
    fontFamily: "LatoRegular",
  },
  segmentDisabled: {
    backgroundColor: "#ddd", // Greyed out
  },
  segmentTextDisabled: {
    color: "#999", // Light text color
  },
});

export default CustomSegmentedControl;
