import React, { useState, useMemo } from "react";
import { View, StyleSheet } from "react-native";
import MultiSelect from "react-native-multiple-select";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";

const MultiSelectDropDown = ({
  data,
  name,
  onSelect,
  selectedValue,
  hideSelectedValues = false,
}) => {
  const [selectedItems, setSelectedItems] = useState(
    selectedValue
      ? selectedValue.map((item) =>
          typeof item === "string" ? item : String(item)
        )
      : []
  );

  const memoizedItems = useMemo(
    () =>
      data.map((item) => ({
        id: typeof item.key === "string" ? item.key : String(item.key), // Ensure ID is a string
        name: item.value,
      })),
    [data]
  );

  const onSelectedItemsChange = (selected) => {
    setSelectedItems(selected); // Update selected items
    if (onSelect) {
      // Map selected IDs to the full data objects
      const selectedObjects = data.filter((item) =>
        // selected.includes(item.key)
        selected.includes(
          typeof item.key === "string" ? item.key : String(item.key)
        )
      );
      onSelect(selectedObjects);
    }
  };

  return (
    <View>
      <MultiSelect
        items={memoizedItems}
        uniqueKey="id"
        onSelectedItemsChange={onSelectedItemsChange}
        selectedItems={selectedItems}
        selectText={`${name}`}
        searchInputPlaceholderText="Search items..."
        tagRemoveIconColor="#ccc"
        tagBorderColor="#ccc"
        tagTextColor="#000"
        hideDropdown={false}
        hideTags={hideSelectedValues}
        selectedItemIconColor="#000"
        selectedItemTextColor="#000"
        itemTextColor="#000"
        displayKey="name"
        altFontFamily="LatoRegular"
        itemFontFamily="LatoRegular"
        itemFontSize={16}
        searchInputStyle={styles.searchInput}
        submitButtonText="Done"
        styleDropdownMenu={styles.dropdownMenu}
        styleDropdownMenuSubsection={styles.dropdownMenuSubsection}
        styleIndicator={{
          width: 30,
          height: 30,
          alignItems: "center",
          justifyContent: "center",
          marginRight: -14,
        }}
        dropdownIcon={
          <MaterialCommunityIcons
            name="close"
            size={18}
            color="black"
            opacity={0.5}
          />
        }
        styleListContainer={styles.listContainer}
        styleItemsContainer={styles.itemsContainer}
        styleSelectorContainer={styles.selectorContainer}
        dropdownTextStyle={styles.dropdownText}
        dropdownListTextStyle={styles.dropdownListText}
        submitButtonColor="#2196F3"
        renderDropdownIcon={() => (
          <MaterialCommunityIcons
            name="close"
            size={18}
            color="black"
            opacity={0.5}
          />
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  dropdownMenu: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "white",
    height: 46,
  },
  dropdownMenuSubsection: {
    height: 40,
    borderBottomWidth: 0,
    backgroundColor: "white",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  listContainer: {
    backgroundColor: "white",
  },
  itemsContainer: {
    maxHeight: 200,
    backgroundColor: "#EDF3FE",
  },
  selectorContainer: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    padding: 8,
    backgroundColor: "transparent",
  },
  dropdownText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#3A3A3A",
  },
  dropdownListText: {
    fontSize: 16,
    color: "#3A3A3A",
    fontWeight: "400",
  },
});

export default MultiSelectDropDown;
