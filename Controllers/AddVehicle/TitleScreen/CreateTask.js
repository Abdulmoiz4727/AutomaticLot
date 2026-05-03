import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  FlatList,
  Alert,
  LogBox,
} from "react-native";
import React, { useEffect, useState } from "react";
import appStyles from "../../../Styles/appStyles";
import BackArrow from "../../../Helpers/BackArrow";
import DropDownNew from "../../../Helpers/DropDownNew";
import AppUtils from "../../../Helpers/AppUtils";
import { Constants } from "../../Constant";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import CustomTextArea from "../../../Designables/CustomTextArea";
import AppColors from "../../../Designables/AppColors";
import * as ImagePicker from "expo-image-picker";
import SwitchButton from "../../../Designables/SwitchButton";
import SimpleLineIcons from "@expo/vector-icons/SimpleLineIcons";
import randomColor from "randomcolor";
import { fetchDataPostApi, fetchDataGetApi } from "../../Api";
import { API } from "../../Constant";
import Indicator from "../../../Helpers/Indicator";
import AddMilestone from "./AddMilestone";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import MultiSelect from "react-native-multiple-select";
import CustomDateTimePicker from "../../../Helpers/CustomDateTimePicker";
import moment from "moment";
import SwitchButtonWithText from "../../../Designables/SwitchButtonWithText";
import ToggleSwitchButton from "../../../Helpers/ToggleSwitchButton";
import GetCommonApi from "../../../Helpers/GetCommonApi";

LogBox.ignoreLogs([
  "Warning: Unknown: Support for defaultProps will be removed",
]);
LogBox.ignoreLogs([
  "VirtualizedLists should never be nested inside plain ScrollViews",
]);
LogBox.ignoreLogs([
  "VirtualizedLists should never be nested inside plain ScrollViews with the same orientation because it can break windowing and other functionality - use another VirtualizedList-backed container instead. ", // Suppress the warning
]);
const CreateTask = ({ navigation, route }) => {
  const id = route.params?.id || 0;
  const itemId = route.params?.itemId;
  const value = route.params?.value;
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [switchbtn, setSwitchBtn] = useState({ isClosed: false });
  const [dueDate, setDueDate] = useState(AppUtils.getTomorrowDate());
  const [dueTime, setDueTime] = useState(AppUtils.getTodayTime());
  const [startDate, setStartDate] = useState(AppUtils.getTodayDateMonth());
  const [startTime, setStartTime] = useState(AppUtils.getTodayTime());
  const [taskDetail, setTaskDetail] = useState();
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedOption, setSelectedOption] = useState("");
  const [selectedOptionName, setSelectedOptionName] = useState("");
  const [onReset, setOnReset] = useState(false);
  const [showMilestone, setShowMilestone] = useState(id !== 0);
  const [textField, setTextField] = useState({
    Description: "",
    TaskDescription: "",
    milestone: "",
  });
  const [dropDown, setDropDown] = useState({
    storeId: AppUtils.get(Constants.defualtStore),
    moduleTypeId: 200,
    subModuleTypeId: 203,
    tag: "",
  });
  const [dropDownData, setDropDownData] = useState({
    storeData: [],
    moduleData: [],
    subModuleData: [],
    tagData: [],
  });
  // console.log("itemid--------", itemId);
  const handleSwitchBtnChange = (value) => {
    setSwitchBtn({ isClosed: value === "Close" });
  };
  useEffect(() => {
    getDropDownDataApi();
    getTagData();
    if (id > 0) {
      setShowMilestone(id);
      getTaskDetailApi();
    }
  }, [id]);

  const getTagData = async () => {
    const token = AppUtils.get(Constants.token);
    const data = await GetCommonApi(API.GetProjectTaskTagList, {}, token);
    if (data) {
      const response = data.data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.name,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.GetProjectTaskTagList, transformedModuleData);
    }
  };
  const getTaskDetailApi = async () => {
    setLoading(true);
    const token = AppUtils.get(Constants.token);
    const id = route.params?.id || "";

    try {
      const requestBody = {
        taskid: id,
      };
      console.log("The detail task id:", id);

      // Fetch task details from the API
      const response = await fetchDataGetApi(API.GetTask, requestBody, token);

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          const detail = responseDataVal.data;
          setTaskDetail(detail);
          console.log("the detail is", detail);
          // Set date and time details
          setDueDate(AppUtils.convertDateOnly(detail.taskDueDate));
          setStartDate(AppUtils.convertDateOnly(detail.taskStartDate));
          setDueTime(detail.taskDueTime);
          setStartTime(detail.taskStartTime);
          // setSwitchText(detail.isClosed === false ? "Open" : "Close");
          setSelectedOption(detail.assignedTo);
          setDropDown((prevState) => ({
            ...prevState,
            storeId: detail.storeId,
            moduleTypeId: detail.moduleTypeId,
            subModuleTypeId: detail.subModuleTypeId,
            tag: detail.tag,
          }));
          setTextField((prev) => ({
            ...prev,
            TaskDescription: detail.TaskDescription,
            Description: detail.taskDescription,
            milestone: detail.milestone,
          }));

          //  console.log("save value in dropdown", dropDown);
          // Logging the assignedTo field from the fetched data (fixed reference)

          // Find the assigned user from the Employee list
          const assigned = AppUtils.get(Constants.Employee).find(
            (item) => item.key === String(detail.assignedTo) // Use detail.assignedTo here
          );

          // Log assigned user (for debugging purposes)
          if (assigned) {
            // console.log("Assigned user:", assigned);
            setSelectedOptionName(assigned.value); // Set the selected name (or value)
          } else {
            console.log("No assigned user found for key:", detail.assignedTo);
            setSelectedOptionName(""); // Fallback if no match
          }
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          alert(response.data.message);
          setLoading(false);
        }
      } else {
        console.log("Response error:", response?.error);
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getDropDownDataApi = async () => {
    setLoading(true);
    const token = AppUtils.get(Constants.token);
    try {
      const fetchTagList = fetchDataGetApi(
        API.GetProjectTaskTagList,
        [],
        token
      );
      // const fetchParentModeule = fetchDataGetApi(API.GetParentModules, [], token);
      // const fetchSubModeule = fetchDataGetApi(API.GetSubModulesByParentModuleId, {parentModuleId: 200}, token);
      const [tagResponse] = await Promise.all([fetchTagList]);
      if (tagResponse?.success && tagResponse.status === 200) {
        const tagList = tagResponse.data?.data || [];
        // console.log("Tag List:", tagList);
        const transformedModuleData =
          tagList.map((item) => ({
            key: 0,
            value: item.name,
          })) || [];
        setDropDownData((prev) => ({
          ...prev,
          tagData: transformedModuleData || "", // Example processing
        }));
      } else {
        console.log("Tag List Response error:", tagResponse?.error);
      }
    } catch (error) {
      setLoading(false);
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskSelectDate = (date) => {
    const formattedDate = new Date(date).toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
    });
    setSelectDate(formattedDate);
    hideDatePicker();
    showTimePicker();
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };
  const handleImagePress = () => {
    Alert.alert(
      "Select Option",
      "Would you like to delete the image or upload a new one?",
      [
        {
          text: "Delete",
          onPress: () => setImage(null),
          style: "destructive",
        },
        { text: "Upload New", onPress: pickImage },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };
  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };
  const handleDropDownChange = (value, type) => {
    console.log(`${type} selected:`, JSON.stringify(value, null, 2));
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };
  const handleDropDowntag = (value, type) => {
    console.log(`${type} selected:`, JSON.stringify(value, null, 2));
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value,
    }));
  };
  const saveTask = async () => {
    if (!textField.Description) {
      Alert.alert("Alert", "(*) field are required");
      return;
    }
    const token = AppUtils.get(Constants.token);
    const success = await fetchDataFromApi(token);
    if (success) {
      console.log("Task saved successfully, showing milestone.");
      setShowMilestone(true);
    } else {
      console.log("Task save failed, milestone will not be shown.");
    }
  };
  const fetchDataFromApi = async (token) => {
    const id = route.params?.id || "0";
    try {
      const requestBody = {
        id: id,
        isClosed: switchbtn.isClosed,
        taskDescription: textField.Description,
        assignedTo: selectedOption,
        storeId: dropDown.storeId,
        moduleTypeId: dropDown.moduleTypeId,
        subModuleTypeId: dropDown.subModuleTypeId,
        followers: dropDownMulti.Employee,
        tag: dropDown.tag,
        attachment: null,
        document: image,
        taskStatusId: 1,
        itemId: itemId || 0,
        isTaskOpen: showMilestone,
        taskDueDate: dueDate,
        taskDueTime: dueTime,
        taskStartDate: startDate,
        taskStartTime: startTime,
        attachment: "",
      };

      console.log("params are", requestBody);
      // return;
      setLoading(true);

      const response = await fetchDataPostApi(
        API.AddUpdateTask,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          Alert.alert("Alert", responseDataVal.message, [
            {
              text: "OK",
              onPress: () => {
                setShowMilestone(true), navigation.goBack();
              },
            },
          ]);
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          alert(response.data.message);
        }
      } else {
        console.log("Response error:", response?.error);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  const [dropDownMulti, setDropDownMulti] = useState({
    Employee: [],
  });
  const handleDropDownChangeMulti = (field, selectedItems) => {
    const selectedKeys = selectedItems.map((item) => item.key);
    const selectedValues = selectedItems.map((item) => item.value);
    console.log("Selected items for only keys", field, selectedKeys);
    setDropDownMulti((prevState) => ({
      ...prevState,
      [field]: selectedKeys,
      [`server${field.charAt(0).toUpperCase() + field.slice(1)}`]: selectedKeys,
    }));
  };

  useEffect(() => {
    if (taskDetail?.followers) {
      const defaultFollowers = taskDetail.followers?.map((item) =>
        String(item.key)
      );

      setDropDownMulti((prevState) => ({
        ...prevState,
        Employee: defaultFollowers, // Assuming 'Employee' corresponds to followers
        serverEmployee: defaultFollowers, // Update server field if needed
      }));
    }
  }, [taskDetail]);
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Create Task</Text>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled">
        {/* <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginHorizontal: 16,
            marginVertical: 20,
          }}
        >
          <View style={styles.switchView}>
            <SwitchButton
              initialState={!taskDetail?.isClosed}
              onToggle={handleSwitchBtnChange}
              switchWidth={46}
              switchHeight={25.5}
              backgroundColor="#4285F4"
            />
          </View> */}
        {/* <Text
            style={{
              fontSize: 18,
              marginLeft: 15,
              fontFamily: "LatoBold",
              color: switchText === "Open" ? "#4285F4" : "gray",
            }}
          >
            {switchText}
          </Text> */}
        {/* </View> */}

        <View>
          <DropDownNew
            label="Store Name*"
            type={"storeId"}
            defaultId={
              taskDetail?.storeId || AppUtils.get(Constants.defualtStore)
            }
            onSelectionChange={(value) =>
              handleDropDownChange(value, "storeId")
            }
            data={AppUtils.get(Constants.getStores)}
          />
        </View>
        <View style={styles.ListBox}>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <CustomDateTimePicker
              label="Start Date"
              defaultDateString={taskDetail?.taskStartDateTime} // Default date for start date
              onConfirm={(dateTime) => {
                setStartDate(moment(dateTime).format("MM/DD/YYYY"));
                setStartTime(moment(dateTime).format("HH:mm"));
              }}
            />
          </View>
        </View>
        <View style={[styles.ListBox, { zIndex: 1 }]}>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <CustomDateTimePicker
              label="Due Date"
              defaultDateString={
                taskDetail?.taskDueDateTime
                  ? moment(taskDetail.taskDueDateTime).toDate()
                  : moment().add(2, "day").toDate()
              }
              onConfirm={(dateTime) => {
                setDueDate(moment(dateTime).format("MM/DD/YYYY"));
                setDueTime(moment(dateTime).format("HH:mm"));
              }}
            />
          </View>
        </View>
        <DropDownNew
          label="Module*"
          type={"moduleTypeId"}
          defaultId={taskDetail?.moduleTypeId || 200}
          onSelectionChange={(value) =>
            handleDropDownChange(value, "moduleTypeId")
          }
          data={AppUtils.get(Constants.GetParentModules) || []}
        />
        <DropDownNew
          label="Sub Module"
          type={"Function"}
          defaultId={taskDetail?.subModuleTypeId || 203}
          onSelectionChange={(value) =>
            handleDropDownChange(value, "subModuleTypeId")
          }
          data={AppUtils.get(Constants.GetSubModulesByParentModuleId) || []}
        />
        <View style={appStyles.fieldBox}>
          <CustomTextArea
            label="Description*"
            value={taskDetail?.taskDescription}
            onChangeText={(value) => handleChangeText("Description", value)}
          />
        </View>

        <View style={{ marginHorizontal: 10 }}>
          <ToggleSwitchButton
            option1="Open"
            option2="Close"
            onSelect={handleSwitchBtnChange}
            selected={switchbtn?.isClosed ? "Close" : "Open"}
          />
        </View>
        <View style={styles.dropDownInner}>
          <View style={styles.dropDownContainer}>
            <MultiSelectDropDown
              data={AppUtils.get(Constants.EmployeeBDC)}
              name={"Followers"}
              onSelect={(item) => handleDropDownChangeMulti("Employee", item)}
              selectedValue={dropDownMulti.Employee}
              onReset={onReset}
              setOnReset={setOnReset}
            />
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            width: "100%",
          }}
        >
          <View style={{ alignItems: "center", justifyContent: "center" }}>
            <View
              style={{
                flexDirection: "row",
                marginLeft: 15,
              }}
            >
              <TouchableOpacity
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                }}
                onPress={() => setShowDropdown(!showDropdown)}
              >
                <Text style={appStyles.headingtext}>Assigns</Text>
                <SimpleLineIcons
                  name="user-follow"
                  size={20}
                  color="white"
                  style={{
                    backgroundColor: "black",
                    padding: 6,
                    borderRadius: 15,
                    marginLeft: 5,
                  }}
                />
              </TouchableOpacity>

              {selectedOptionName && (
                <View
                  style={{
                    backgroundColor: randomColor(),
                    height: 32,
                    width: 32,
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: 15,
                    marginLeft: -12,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 15,
                      color: "white",
                      fontFamily: "LatoBold",
                    }}
                  >
                    {selectedOptionName.charAt(0)}
                  </Text>
                </View>
              )}
            </View>
            {showDropdown && (
              <View style={[styles.dropdown, { maxHeight: 200 }]}>
                <FlatList
                  data={AppUtils.get(Constants.EmployeeBDC)}
                  keyExtractor={(item, index) => index.toString()}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.dropdownItem}
                      onPress={() => {
                        setSelectedOption(item.key);
                        setSelectedOptionName(item.value);
                        setShowDropdown(false);
                      }}
                    >
                      <Text style={styles.dropdownText}>{item.value}</Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            )}
          </View>
        </View>

        <View>
          <DropDownNew
            label="Tags*"
            type={"tag"}
            defaultId={taskDetail?.tag}
            onSelectionChange={(value) => handleDropDowntag("tag", value)}
            data={AppUtils.get(Constants.GetProjectTaskTagList)}
          />
        </View>
        {/* <View>
          {image ? (
            <TouchableOpacity onPress={handleImagePress} style={styles.browser}>
              <Image
                source={{ uri: image }}
                style={{ height: 200, width: 300, borderRadius: 16.16 }}
              />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={pickImage} style={styles.browser}>
              <View
                style={{
                  padding: 20,
                  justifyContent: "center",
                  alignItems: "center",
                  alignSelf: "center",
                }}
              >
                <Image
                  style={{ width: 55, height: 46.67 }}
                  source={require("../../../assets/image.png")}
                />
                <Text
                  style={{
                    color: "#100942",
                    fontSize: 16,
                    fontFamily: "LatoRegular",
                    lineHeight: 23.92,
                    fontWeight: "700",
                    paddingTop: 20,
                    paddingBottom: 10,
                  }}
                >
                  UPLOAD IMAGE
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: "LatoRegular",
                    lineHeight: 19.2,
                    fontWeight: "400",
                  }}
                >
                  Drag & drop here or just click for Browse files.
                </Text>
              </View>
            </TouchableOpacity>
          )}
        </View> */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-evenly",
            marginVertical: 20,
            marginHorizontal: 20,
          }}
        >
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.button}
          >
            <Text style={[styles.btntext, { backgroundColor: "red" }]}>
              CLOSE
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={saveTask}>
            <Text style={styles.btntext}>SAVE</Text>
          </TouchableOpacity>
        </View>
        {loading && <Indicator />}
        {showMilestone ? (
          <View>
            <HorizentallLine />
            <AddMilestone
              textField={textField}
              handleChangeText={handleChangeText}
              id={id}
              startDate={startDate}
              setStartDate={setStartDate}
              startTime={startTime}
              setStartTime={setStartTime}
            />
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};
const HorizentallLine = () => {
  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: AppColors.border,
        flex: 1,
        marginVertical: 20,
      }}
    />
  );
};
const MultiSelectDropDown = ({ data, name, onSelect, selectedValue }) => {
  const [selectedItems, setSelectedItems] = useState(selectedValue || []);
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
    <View>
      <MultiSelect
        items={data.map((item) => ({ id: item.key, name: item.value }))}
        uniqueKey="id"
        onSelectedItemsChange={onSelectedItemsChange}
        selectedItems={selectedValue}
        selectText={`${name}`}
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
  dropdownIcon: {
    marginRight: 10,
  },
  ListBox: {
    borderWidth: 0.5,
    borderColor: "gray",
    borderRadius: 10,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 15,
    marginVertical: 10,
    marginHorizontal: 10,
  },
  textBox: {
    fontSize: 16,
  },
  btntext: {
    color: "white",
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
    paddingVertical: 20,
    paddingHorizontal: 30,
    backgroundColor: AppColors.blue,
    borderRadius: 15,
  },
  browser: {
    marginHorizontal: 16,
    backgroundColor: "white",
    borderWidth: 1,
    borderRadius: 16.96,
    borderStyle: "dashed",
    borderColor: "rgba(66, 133, 244, 0.52)",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 10,
  },
  dropdown: {
    marginTop: 10,
    backgroundColor: "white",
    borderRadius: 5,
    borderColor: "black",
    borderWidth: 0.2,
    width: 150,
  },
  dropdownItem: {
    width: 150,
    padding: 10,
  },
  dropdownText: {
    fontSize: 16,
    fontFamily: "LatoRegular",
  },
  dropDownInner: {
    marginVertical: 10,
    marginHorizontal: 10,
    justifyContent: "space-between",
    flexDirection: "row",
  },
  dropDownContainer: {
    flex: 1,

    // Ensure equal width for both dropdowns
    //   marginHorizontal: 4, // Adjust horizontal spacing between dropdowns as needed
  },
});
export default CreateTask;
