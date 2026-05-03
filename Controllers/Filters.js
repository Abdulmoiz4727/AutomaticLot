import React, { useState, useEffect, useCallback } from "react";
import {
  Text,
  View,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import TopHeader from "./TopHeader";
import appStyles from "../Styles/appStyles";
import AppColors from "../Designables/AppColors";
import { SelectList } from "react-native-dropdown-select-list";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import AppUtils from "../Helpers/AppUtils";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { Constants } from "./Constant";
import MultiSelect from "react-native-multiple-select";
import { color } from "react-native-elements/dist/helpers";
import { LogBox } from "react-native";
import { debounce } from "lodash";

const SearchBar = () => {
  return (
    <>
      <View testID="Search" style={searchStyles.searchContainer}>
        <Image
          source={require("../assets/search.png")}
          style={searchStyles.icon}
        />
        <TextInput
          style={searchStyles.input}
          placeholder="Search..."
          placeholderTextColor="#A0A0A0"
        />
      </View>
    </>
  );
};

const Filters = ({ visible, onClose, onDismiss, reset }) => {
  const initialDropDownState = {
    price: [],
    bodyType: [],
    customTag: null,
    location: null,
    inOpp: null,
    retailReady: null,
    online: null,
    source: null,
    bgPresent: null,
    warrantyActive: null,
    exterior: null,
    isCPO: null,
    arbitration: null,
    serviceDemo: null,
    rental: null,
    floorDemo: null,
    otherDemo: null,
    leasable: null,
    availabilityStatus: [],
    titleStatus: null,
    keyStatus: null,
    yearFrom: null,
    yearTo: null,
    cost: [],
    bookPrice: [],
  };
  const initialDropDownMulti = {
    price: [],
    bodyType: [],
    serverBodyType: [],
    serverPrice: [],
    availabilityStatus: [
      "Available / Not Ready",
      "Available / Ready",
      "Deposit Hold",
    ],
    serverAvailabilityStatus: ["1", "2", "3"],
    cost: [],
    bookPrice: [],
  };

  const [onReset, setOnReset] = useState(false);
  const [dropDown, setDropDown] = useState(initialDropDownState);
  const [dropDownMulti, setDropDownMulti] = useState(initialDropDownMulti);
  const [selectedTags, setSelectedTags] = useState([]);
  const [hasChanges, setHasChanges] = useState(false);
  const storeData = AppUtils.get(Constants.getStores) || [];
  const tags = storeData;

  // Reset state when modal is closed
  useEffect(() => {
    if (!visible) {
      setDropDown(initialDropDownState);
      setDropDownMulti(initialDropDownMulti);
      setSelectedTags([]);
      setHasChanges(false);
    }
  }, [visible]);

  const handleTagClick = (tag) => {
    setHasChanges(true);
    setSelectedTags((prevSelectedTags) => {
      const isSelected = prevSelectedTags.some(
        (selectedTag) => selectedTag.key === tag.key
      );

      if (isSelected) {
        return prevSelectedTags.filter(
          (selectedTag) => selectedTag.key !== tag.key
        );
      } else {
        return [...prevSelectedTags, tag];
      }
    });
  };

  const handleDropDownChangeMulti = (field, selectedItems) => {
    setHasChanges(true);
    const selectedKeys = selectedItems.map((item) => item.key);
    const selectedValues = selectedItems.map((item) => item.value);
    setDropDownMulti((prevState) => ({
      ...prevState,
      [field]: selectedValues,
      [`server${field.charAt(0).toUpperCase() + field.slice(1)}`]: selectedKeys,
    }));
  };

  const handleDropDownChange = (name, value) => {
    setHasChanges(true);
    setDropDown({ ...dropDown, [name]: value });
  };

  const resetButtonClick = () => {
    setDropDown(initialDropDownState);
    setDropDownMulti(initialDropDownMulti);
    setSelectedTags([]);
    setHasChanges(false);
    onDismiss({}, true);
    setOnReset(true);
  };

  const applyButtonClick = () => {
    // If no changes were made, just close the modal
    if (!hasChanges) {
      onClose();
      return;
    }

    const storeIds =
      selectedTags && selectedTags.length > 0
        ? selectedTags.map((tag) => tag.key)
        : [];
    const storeValues =
      selectedTags && selectedTags.length > 0
        ? selectedTags.map((tag) => tag.value)
        : [];

    const filterData = {
      storeIds: storeIds,
      storeValue: storeValues,
      price: dropDownMulti.price.length > 0 ? dropDownMulti.price : [],
      serverPrice:
        dropDownMulti.serverPrice.length > 0 ? dropDownMulti.serverPrice : [],
      bodyType: dropDownMulti.bodyType.length > 0 ? dropDownMulti.bodyType : [],
      serverBodyType:
        dropDownMulti.serverBodyType.length > 0
          ? dropDownMulti.serverBodyType
          : [],
      customTag: dropDown.customTag ? dropDown.customTag.value : "",
      serverCustomTag: dropDown.customTag ? dropDown.customTag.key : "",
      vehicleStatus: dropDown.location ? dropDown.location.value : "",
      serverVehicleStatus: dropDown.location ? dropDown.location.key : "",
      availabilityStatus:
        dropDownMulti.availabilityStatus.length > 0
          ? dropDownMulti.availabilityStatus
          : ["Available / Not Ready", "Available / Ready", "Deposit Hold"],
      serverAvailabilityStatus:
        dropDownMulti.serverAvailabilityStatus.length > 0
          ? dropDownMulti.serverAvailabilityStatus
          : ["1", "2", "3"],
      isInOpp: dropDown.inOpp ? dropDown.inOpp.key : null,
      isRetailReady: dropDown.retailReady ? dropDown.retailReady.key : null,
      isOnline: dropDown.online ? dropDown.online.key : null,
      sourceType: dropDown.source ? dropDown.source.value : null,
      serverSourceType: dropDown.source ? dropDown.source.key : null,
      isBGPresent: dropDown.bgPresent ? dropDown.bgPresent.key : null,
      isWarantyActive: dropDown.warrantyActive
        ? dropDown.warrantyActive.key
        : null,
      exteriorColor: dropDown.exteriorColor ? dropDown.exterior.value : null,
      serverExteriorColor: dropDown.exterior ? dropDown.exterior.key : null,
      isCPO: dropDown.isCPO ? dropDown.isCPO.key : null,
      isArbitration: dropDown.arbitration ? dropDown.arbitration.key : null,
      isServiceDemo: dropDown.serviceDemo ? dropDown.serviceDemo.key : null,
      isRental: dropDown.rental ? dropDown.rental.key : null,
      isFloorDemo: dropDown.floorDemo ? dropDown.floorDemo.key : null,
      isOtherDemo: dropDown.otherDemo ? dropDown.otherDemo.key : null,
      isLeasable: dropDown.leasable ? dropDown.leasable.key : null,
      titleStatus: dropDown.titleStatus ? dropDown.titleStatus.value : null,
      serverTitleStatus: dropDown.titleStatus ? dropDown.titleStatus.key : null,
      keyStatus: dropDown.keyStatus ? dropDown.keyStatus.value : null,
      serverKeyStatus: dropDown.keyStatus ? dropDown.keyStatus.key : null,
      yearFrom: dropDown.yearFrom ? dropDown.yearFrom.key : null,
      yearTo: dropDown.yearTo ? dropDown.yearTo.key : null,
      bookPrice:
        dropDownMulti.bookPrice.length > 0 ? dropDownMulti.bookPrice : [],
      cost: dropDownMulti.cost ? dropDownMulti.cost : [],
    };

    onDismiss(filterData, false);
  };

  LogBox.ignoreLogs([
    "VirtualizedLists should never be nested inside plain ScrollViews",
  ]);

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled={true}
        >
          <View style={styles.modalContent}>
            <View
              testID="Store"
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginLeft: 16,
              }}
            >
              <Text style={appStyles.boldLato}>Store</Text>
              <View
                testID="Buttons"
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                }}
              >
                <TouchableOpacity activeOpacity={1} onPress={onClose}>
                  <View
                    testID="reset"
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      flex: 1,
                    }}
                  >
                    <Image
                      source={require("../assets/closeBorder.png")}
                      style={styles.resetIcon}
                    />
                    <Text style={styles.textNormal}>Close</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity activeOpacity={1} onPress={resetButtonClick}>
                  <View
                    testID="reset"
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      marginRight: 16,
                    }}
                  >
                    <Image
                      source={require("../assets/reset.png")}
                      style={styles.resetIcon}
                    />
                    <Text style={styles.textNormal}>Reset</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
            <TagsView
              tags={tags}
              selectedTags={selectedTags}
              onTagClick={handleTagClick}
              onReset={onReset}
              setOnReset={setOnReset}
            />
            <HorizentallLine />
            <TextfieldView
              selectStore={selectedTags}
              onApply={applyButtonClick}
              handleDropDownChange={handleDropDownChange}
              dropDown={dropDown}
              dropDownMulti={dropDownMulti}
              handleDropDownChangeMulti={handleDropDownChangeMulti}
              onReset={onReset}
              setOnReset={setOnReset}
            />
          </View>

          <View style={{ alignItems: "center", marginTop: -15 }}>
            <TouchableOpacity
              style={{ width: 30, height: 30 }}
              onPress={onClose}
            >
              <Image
                source={require("../assets/filterDown.png")}
                style={searchStyles.buttonIcon}
              />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const TagsView = ({ tags, selectedTags, onTagClick, onReset, setOnReset }) => {
  var defaultSelectedTagKey = AppUtils.get(Constants.defualtStore)
    ? AppUtils.get(Constants.defualtStore)
    : [];

  // Only add default tag if no tags are selected and it's not a reset operation
  useEffect(() => {
    if (!onReset && (!selectedTags || selectedTags.length === 0)) {
      const defaultTag = tags.find((tag) => tag.key === defaultSelectedTagKey);
      if (defaultTag) {
        onTagClick(defaultTag);
      }
    }
  }, []);

  return (
    <View style={styles.tagsOuter}>
      {tags.map((tag, index) => {
        const isSelected = selectedTags?.some(
          (selectedTag) => selectedTag.key === tag.key
        );

        return (
          <TouchableOpacity key={index} onPress={() => onTagClick(tag)}>
            <View
              style={[
                styles.innerBox,
                { backgroundColor: isSelected ? "#4285F4" : "#fff" },
              ]}
            >
              <Text
                style={[
                  styles.textStyle,
                  {
                    color: isSelected ? "#fff" : AppColors.purple,
                    opacity: isSelected ? 1 : 0.6,
                  },
                ]}
              >
                {tag.value}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const TextfieldView = ({
  selectStore,
  onApply,
  handleDropDownChange,
  dropDown,
  handleDropDownChangeMulti,
  dropDownMulti,
  onReset,
  setOnReset,
}) => {
  const data = [
    { key: "true", value: "Yes" },
    { key: "false", value: "No" },
  ];

  const priceData = [
    { key: "0-0", value: "All" },
    { key: "1-10000", value: "$1-$10k" },
    { key: "10000-15000", value: "$10-$15k" },
    { key: "15000-25000", value: "$15-$25" },
    { key: "25000-35000", value: "$25-$35k" },
    { key: "35000-50000", value: "$35-$50k" },
    { key: "50000-0", value: "$50k Above" },
    { key: "1-15000", value: "Under $15k" },
    { key: "1-25000", value: "Under $25k" },
    { key: "1-35000", value: "Under $35k" },
    { key: "1-45000", value: "Under $45k" },
  ];

  const vehicleStatus = [
    { key: "1", value: "Never Checked In" },
    { key: "2", value: "Checked In" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Missing" },
  ];

  const sourceData = [
    { key: "1", value: "Auction" },
    { key: "2", value: "Consignment" },
    { key: "3", value: "Trade" },
    { key: "4", value: "Private" },
    { key: "5", value: "Other" },
  ];

  const availabilityStatusData = [
    { key: "1", value: "Available / Not Ready" },
    { key: "2", value: "Available / Ready" },
    { key: "3", value: "Deposit Hold" },
    { key: "4", value: "Sold" },
  ];

  const titleStatusData = [
    { key: "1", value: "Never Checked In" },
    { key: "2", value: "Missing" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Checked In" },
    { key: "5", value: "Floored" },
  ];

  const keyStatusData = [
    { key: "1", value: "Never Checked In" },
    { key: "2", value: "Missing" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Checked In" },
  ];
  const yearData = (count = 6) => {
    const currentYear = new Date().getFullYear();
    const startYear = currentYear - count + 1;
    return Array.from({ length: count }, (_, index) => {
      const year = startYear + index + 1;
      return {
        key: year.toString(), // key as string for dropdown
        value: `${year}`, // value as the year itself
      };
    });
  };
  const years = yearData();

  return (
    <KeyboardAwareScrollView
      style={{ marginVertical: 20 }}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
      nestedScrollEnabled={true}
      onPress={() => Keyboard.dismiss()}
    >
      <View style={styles.dropDownMain}>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <MultiSelectDropDown
              data={priceData}
              name={"Price"}
              onSelect={(item) => handleDropDownChangeMulti("price", item)}
              selectedValue={dropDownMulti.price}
              onReset={onReset}
              setOnReset={setOnReset}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <MultiSelectDropDown
              data={AppUtils.get(Constants.bodyType)}
              name={"Body Type"}
              onSelect={(item) => handleDropDownChangeMulti("bodyType", item)}
              selectedValue={dropDownMulti.bodyType}
              onReset={onReset}
              setOnReset={setOnReset}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={AppUtils.get(Constants.customTags)}
              name={"Custom Tag"}
              onSelect={(item) => handleDropDownChange("customTag", item)}
              selectedValue={dropDown.customTags}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={vehicleStatus}
              name={"Location"}
              onSelect={(item) => handleDropDownChange("location", item)}
              selectedValue={dropDown.location}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={data}
              name={"In Opp"}
              onSelect={(item) => handleDropDownChange("inOpp", item)}
              selectedValue={dropDown.inOpp}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={data}
              name={"Retail Ready"}
              onSelect={(item) => handleDropDownChange("retailReady", item)}
              selectedValue={dropDown.retailReady}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={data}
              name={"Online"}
              onSelect={(item) => handleDropDownChange("online", item)}
              selectedValue={dropDown.online}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={sourceData}
              name={"Source"}
              onSelect={(item) => handleDropDownChange("source", item)}
              selectedValue={dropDown.source}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={data}
              name={"BG Present"}
              onSelect={(item) => handleDropDownChange("bgPresent", item)}
              selectedValue={dropDown.bgPresent}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={data}
              name={"Warranty Active"}
              onSelect={(item) => handleDropDownChange("warrantyActive", item)}
              selectedValue={dropDown.warrantyActive}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={AppUtils.get(Constants.exteriorColors)}
              name={"Exterior"}
              onSelect={(item) => handleDropDownChange("exterior", item)}
              selectedValue={dropDown.exterior}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={data}
              name={"Is CPO"}
              onSelect={(item) => handleDropDownChange("isCPO", item)}
              selectedValue={dropDown.isCPO}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={data}
              name={"Arbitration"}
              onSelect={(item) => handleDropDownChange("arbitration", item)}
              selectedValue={dropDown.arbitration}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={data}
              name={"Service Demo"}
              onSelect={(item) => handleDropDownChange("serviceDemo", item)}
              selectedValue={dropDown.serviceDemo}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={data}
              name={"Rental"}
              onSelect={(item) => handleDropDownChange("rental", item)}
              selectedValue={dropDown.rental}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={data}
              name={"Floor Demo"}
              onSelect={(item) => handleDropDownChange("floorDemo", item)}
              selectedValue={dropDown.floorDemo}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={data}
              name={"Other Demo"}
              onSelect={(item) => handleDropDownChange("otherDemo", item)}
              selectedValue={dropDown.otherDemo}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={data}
              name={"Leasable"}
              onSelect={(item) => handleDropDownChange("leasable", item)}
              selectedValue={dropDown.leasable}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <MultiSelectDropDown
              data={availabilityStatusData}
              name={"Availability Status"}
              onSelect={(item) =>
                handleDropDownChangeMulti("availabilityStatus", item)
              }
              selectedValue={dropDownMulti.serverAvailabilityStatus}
              onReset={onReset}
              setOnReset={setOnReset}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={keyStatusData}
              name={"Key Status"}
              onSelect={(item) => handleDropDownChange("keyStatus", item)}
              selectedValue={dropDown.keyStatus}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={titleStatusData}
              name={"Title Status"}
              onSelect={(item) => handleDropDownChange("titleStatus", item)}
              selectedValue={dropDown.titleStatus}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={years}
              name={"Year From"}
              onSelect={(item) => handleDropDownChange("yearFrom", item)}
              selectedValue={dropDown.yearFrom}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <DropDown
              data={years}
              name={"Year To"}
              onSelect={(item) => handleDropDownChange("yearTo", item)}
              selectedValue={dropDown.yearTo}
            />
          </View>
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <MultiSelectDropDown
              data={priceData}
              name={"Cost"}
              onSelect={(item) => handleDropDownChangeMulti("cost", item)}
              selectedValue={dropDownMulti.cost}
              onReset={onReset}
              setOnReset={setOnReset}
            />
          </View>
          <View style={styles.dropDownContainer}>
            <MultiSelectDropDown
              data={priceData}
              name={"Book Price"}
              onSelect={(item) => handleDropDownChangeMulti("bookPrice", item)}
              selectedValue={dropDownMulti.bookPrice}
              onReset={onReset}
              setOnReset={setOnReset}
            />
          </View>
        </View>

        <TouchableOpacity style={appStyles.blueButton} onPress={onApply}>
          <Text style={appStyles.buttonText}>APPLY</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAwareScrollView>
  );
};

const DropDown = ({ data, name, onSelect, selectedValue }) => {
  const [selectedItem, setSelectedItem] = useState(selectedValue);

  useEffect(() => {
    if (selectedValue !== undefined) {
      setSelectedItem(selectedValue);
    }
  }, [selectedValue]);

  const handleItemSelected = (value) => {
    const item = data.find((d) => d.value === value);
    if (item) {
      setSelectedItem(item);
      if (onSelect) {
        onSelect(item); // Call the parent handler function
      }
    }
  };

  return (
    <SelectList
      setSelected={handleItemSelected}
      data={data.map((item) => ({ value: item.value, key: item.key }))}
      save="value"
      fontFamily="LatoRegular"
      boxStyles={{ borderColor: "#C8C8C8" }}
      dropdownStyles={{ borderColor: "#C8C8C8" }}
      dropdownTextStyles={{ color: "#000", opacity: 0.5 }}
      inputStyles={{ color: "#000", opacity: 0.5 }}
      closeicon={
        <MaterialCommunityIcons
          name="close"
          size={18}
          color="black"
          opacity={0.5}
        />
      }
      placeholder={name}
      searchPlaceholder="Select"
      defaultOption={
        selectedItem
          ? { key: selectedItem.key, value: selectedItem.value }
          : { key: "", value: "" }
      }
      value={selectedItem ? selectedItem.value : ""}
    />
  );
};

const MultiSelectDropDown = ({
  data,
  name,
  onSelect,
  selectedValue,
  onReset,
  setOnReset,
}) => {
  const [selectedItems, setSelectedItems] = useState(selectedValue || []);

  useEffect(() => {
    if (onReset) {
      setSelectedItems([]); // Reset the selected items
      setOnReset(false); // Set `onReset` back to false
    }
  }, [onReset, setOnReset]);

  const onSelectedItemsChange = (selected) => {
    setSelectedItems(selected); // Update selected items
    if (onSelect) {
      // Map selected IDs to the full data objects
      const selectedObjects = data.filter((item) =>
        selected.includes(item.key)
      );
      onSelect(selectedObjects);
    }
  };

  return (
    <View style={{ marginBottom: 2, zIndex: 1000 }}>
      <MultiSelect
        items={data.map((item) => ({ id: item.key, name: item.value }))}
        uniqueKey="id"
        onSelectedItemsChange={onSelectedItemsChange}
        selectedItems={selectedItems}
        selectText={`Select ${name}`}
        searchInputPlaceholderText="Search items..."
        tagRemoveIconColor="#ccc"
        tagBorderColor="#ccc"
        tagTextColor="#000"
        hideDropdown={false}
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
        submitButtonColor={AppColors.blue}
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

const HorizentallLine = () => {
  return (
    <View
      style={{ borderBottomWidth: 1, borderBottomColor: AppColors.border }}
    />
  );
};

const styles = StyleSheet.create({
  Container: {
    flex: 1,
    margin: 16,
  },
  searchInput: {
    color: "#000",
    fontSize: 16,
    backgroundColor: "transparent",
  },
  dropdownMenu: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: "#EDF3FE",
    height: 46,
  },
  dropdownMenuSubsection: {
    height: 40,
    borderBottomWidth: 0,
    backgroundColor: "#EDF3FE",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  listContainer: {
    backgroundColor: "#EDF3FE",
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
  dropdownIcon: {
    marginRight: 10,
  },

  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    marginTop: 50,
  },
  modalContent: {
    backgroundColor: "#EDF3FE",
    paddingVertical: 16,
    borderRadius: 0,
    elevation: 5,
  },
  resetIcon: {
    width: 24,
    height: 24,
  },
  textStyle: {
    fontFamily: "LatoRegular",
    fontSize: 16,
    color: AppColors.purple,
    opacity: 0.6,
  },
  tagsOuter: {
    flexDirection: "row",
    margin: 8,
    flexWrap: "wrap",
  },
  dropDownMain: {
    marginHorizontal: 16,
    paddingVertical: 16,
  },
  dropDownInner: {
    marginVertical: 4,
    justifyContent: "space-between",
    gap: 8,
    flexDirection: "row",
  },
  dropDownFull: {
    marginVertical: 4,
  },
  dropDownContainer: {
    flex: 1,
  },
  innerBox: {
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginVertical: 4,
    borderRadius: 22,
    marginHorizontal: 8,
    borderWidth: 1,
    borderColor: "rgba(66, 133, 244, 0.3)",
  },
  textNormal: {
    color: "#28043D",
    fontSize: 14,
    opacity: 0.6,
    fontFamily: "LatoRegular",
  },

  modalText: {
    fontSize: 18,
    marginBottom: 10,
  },
  closeButton: {
    color: "blue",
    fontSize: 16,
    textAlign: "center",
  },
});

export default Filters;
