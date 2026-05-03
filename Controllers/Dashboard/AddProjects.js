import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  ScrollView,
} from "react-native";
import React, { useState, useEffect, useRef } from "react";
import BackArrow from "../../Helpers/BackArrow";
import appStyles from "../../Styles/appStyles";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import {
  KeyboardAwareScrollView,
  KeyboardAwareFlatList,
} from "react-native-keyboard-aware-scroll-view";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import AppUtils from "../../Helpers/AppUtils";
import SwitchButton from "../../Designables/SwitchButton";
import CustomTextArea from "../../Designables/CustomTextArea";
import AppColors from "../../Designables/AppColors";
import AntDesign from "@expo/vector-icons/AntDesign";
import SimpleLineIcons from "@expo/vector-icons/SimpleLineIcons";
import DropDownNew from "../../Helpers/DropDownNew";
import { Constants, API } from "../Constant";
import * as ImagePicker from "expo-image-picker";
import randomColor from "randomcolor";
import { SegmentedButtons } from "react-native-paper";
import CommonDatePicker from "../../Helpers/CommonDatePicker";
import moment from "moment";
import GetCommonApi from "../../Helpers/GetCommonApi";
import Indicator from "../../Helpers/Indicator";
import CustomDateTimePicker from "../../Helpers/CustomDateTimePicker";
import MultiSelectDropDown from "../../Helpers/MultiSelectDropDown";
import { fetchDataWithHeader, postDataWithImage } from "../Api";

const AddProjects = ({ navigation, route }) => {
  const id = route.params?.id || "0";
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [selectDate, setSelectDate] = useState(AppUtils.getTodayDate());
  const [completionDate, setcompletionDate] = useState();
  const [switchText, setSwitchText] = useState("Close");
  const [textEntries, setTextEntries] = useState([]);
  const [status, setStatus] = React.useState(1);
  const [projectDetail, setProjectDetail] = useState();
  // const [taskListArr, setTaskListArr] = useState([]);
  const [taskListArr, setTaskListArr] = useState([]);
  const [tagArr, setTagArr] = useState([]);
  const [subModule, setSubModule] = useState([]);
  const [textField, setTextField] = useState({
    projectTitle: "",
    Description: "",
  });
  const [dropDown, setDropDown] = useState({
    storeId: AppUtils.get(Constants.defualtStore),
    moduleTypeId: 200,
    subModuleTypeId: 203,
    tag: "",
  });
  const [formValues, setFormValues] = useState([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    getProjectTagList();
    if (id !== "0") {
      getProjectDetails(id);
      getTaskList(id);
    } else {
      getSubModeuleData(200);
    }
  }, [id]);

  const getProjectDetails = async () => {
    setLoading(true);

    const data = await GetCommonApi(API.GetTaskProject, { id: id }, "");
    if (data) {
      setLoading(false);
      const response = data.data;

      setStatus(response.status);
      setcompletionDate(response.endTime);
      setSelectDate(response.startTime);
      setTextField((prevState) => ({
        ...prevState,
        projectTitle: response.name,
        Description: response.description,
      }));
      setProjectDetail(response);
    } else {
      setLoading(false);
    }
  };
  const getSubModeuleData = async (parentId) => {
    // console.log("the parentid is", parentId);

    const data = await GetCommonApi(
      API.GetSubModulesByParentModuleId,
      { parentModuleId: parentId ?? 200 },
      ""
    );

    if (data) {
      const response = data.data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.Value,
          value: item.Name,
        })) || [];
      setSubModule(transformedModuleData);
      // AppUtils.set(
      //   Constants.GetSubModulesByParentModuleId,
      //   transformedModuleData
      // );
    }
  };
  const getTaskList = async () => {
    setLoading(true);
    console.log("the id is", id);
    const data = await GetCommonApi(
      API.GetTaskListByProjectId,
      { projectId: id },
      ""
    );
    if (data) {
      setLoading(false);
      const response = data.data;
      if (Array.isArray(response) && response.length === 0) {
        getSubModeuleData(200);
      }

      if (Array.isArray(response)) {
        // setTaskListArr(response || []);
        setTaskListArr(
          response.map((task) => ({
            ...task,
            selectedFollowers: task.followers || [], // Initialize with existing followers or empty array
          }))
        );

        const formData = response.map((task) => {
          getSubModeuleData(task.moduleTypeId ?? 200);
          return {
            id: task.id ? task.id : 0,
            isClosed: task.isClosed,
            taskDescription: task.taskDescription,
            assignedTo: task.assignedTo,
            storeId: task.storeId,
            moduleTypeId: task.moduleTypeId,
            subModuleTypeId: task.subModuleTypeId,
            followers: task.followers
              ? task.followers.map((follower) => follower.key)
              : [],
            tag: task.tag,
            attachment: task.attachment || null,
            document: task.document || null,
            taskStatusId: task.taskStatusId,
            itemId: 0,
            isTaskOpen: task.isTaskOpen,
            taskDueDate: moment(task.taskDueDateTime).format("MM/DD/YYYY"),
            taskDueTime: moment(task.taskDueDateTime).format("HH:mm"),
            taskStartDate: moment(task.taskStartDateTime).format("MM/DD/YYYY"),
            taskStartTime: moment(task.taskStartDateTime).format("HH:mm"),
            viewedOn: task.viewedOn,
            modifiedOn: task.modifiedOn,
            createdOn: task.createdOn,
            projectId: id,
            taskStatusId: task.taskStatusId,
            isTaskOpen: !task.isClosed,
            // flatListData: task.flatListData || [],
          };
        });

        //console.log("the defualr param are",formData)
        // Set the form values for each task
        setFormValues(formData);
      } else {
        console.error("Expected an array but got:", response);
        setTaskListArr([]); // Fallback to an empty array
      }

      //   setTextEntries(response)
    } else {
      setLoading(false);
    }
  };
  const saveProject = async () => {
    if (!textField.projectTitle) {
      alert("Please fill in all the required fields.");
      return;
    }

    const id = route.params?.id || 0;
    const token = await AppUtils.get(Constants.token); // <-- await is likely needed

    try {
      const start = selectDate ? new Date(selectDate).toISOString() : null;
      const end = completionDate
        ? new Date(completionDate).toISOString()
        : null;

      const requestBody = {
        id: id,
        description: textField.Description,
        name: textField.projectTitle,
        status: status ?? 1,
        startTime: start,
        endTime: end,
      };

      setLoading(true);
      console.log("requestBody", requestBody);

      const response = await fetchDataWithHeader(
        API.AddTaskProject,
        requestBody,
        token
      );

      if (response?.success && response.status === 200) {
        const responseDataVal = response.data;
        console.log("project response", responseDataVal);

        if (formValues?.length) {
          saveProjectandtask();
        }
        navigation.goBack();
      } else {
        setLoading(false);
        alert(response?.data?.message || "Something went wrong!");
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      if (!formValues?.length) {
        setLoading(false);
      }
    }
  };

  const saveProjectandtask = async () => {
    const token = AppUtils.get(Constants.token);
    // Loop through each task and submit the data for each one
    let completedTasks = 0; // Counter to track how many tasks have been successfully processed
    let failedTasks = 0;
    let totalTasks = formValues.length;
    setLoading(true);
    for (let index = 0; index < totalTasks; index++) {
      const task = formValues[index];

      if (!validateParams(index)) {
        setLoading(false);
        alert("Please fill in all required fields before submitting.");
        return; // Stop the process if validation fails
      }
      if (!task.id) {
        // Check if task has an id to determine if it's new
        handleDataChange(index, "createdOn", AppUtils.getTodayDateTime());
        handleDataChange(index, "modifiedOn", AppUtils.getTodayDateTime());
      } else {
        handleDataChange(index, "modifiedOn", AppUtils.getTodayDateTime());
      }

      // Prepare data to submit
      const dataToSubmit = task;
      console.log("params are", dataToSubmit);

      try {
        const response = await postDataWithImage(
          API.AddUpdateTask,
          dataToSubmit,
          token
        );
        if (response?.success) {
          if (response.status === 200) {
            const responseDataVal = response.data;
            console.log("the task reponse", responseDataVal);
            completedTasks++;
          } else {
            failedTasks++;
            console.log(
              "Response data is null or undefined. Skipping AsyncStorage storage."
            );
            alert(response.data.message);
          }
        } else {
          failedTasks++;
          console.log("Response error:", response?.error);
        }
      } catch (error) {
        failedTasks++;
        console.log("Error fetching data:", error);
      }
      if (completedTasks + failedTasks === totalTasks) {
        setLoading(false); // Hide loading indicator when all tasks are processed
        if (completedTasks > 0) {
          // Show success message only if there were successful tasks
          Alert.alert(
            "Alert",
            `Successfully processed ${completedTasks} tasks.`,
            [
              {
                text: "OK",
                onPress: () => navigation.goBack(),
              },
            ]
          );
        }
        // If you need to alert user about failed tasks, you can show an alert here too
        if (failedTasks > 0) {
          console.log(`Failed to process ${failedTasks} tasks.`);
        }
      }
    }
  };
  const getProjectTagList = async () => {
    const data = await GetCommonApi(API.GetProjectTaskTagList, [], "");
    if (data) {
      const response = data.data;
      const tagList = response;

      const transformedModuleData =
        tagList.map((item) => ({
          key: item.name,
          value: item.name,
        })) || [];

      setTagArr(transformedModuleData);
    } else {
      // console.log("Tag List Response error:", tagResponse?.error);
    }
  };
  const validateParams = (index) => {
    const form = formValues[index];
    console.log("the form is", form);
    if (!form) return false;

    // Validate necessary parameters
    if (
      !form.taskStartDate ||
      !form.taskStartTime ||
      !form.taskDueDate ||
      !form.taskDueTime ||
      !form.taskDescription ||
      !form.followers ||
      !form.storeId ||
      !form.moduleTypeId ||
      !form.subModuleTypeId ||
      !form.assignedTo ||
      !form.tag
    ) {
      return false; // Return false if any parameter is empty
    }
    return true;
  };
  const handleDropDownChange = (value, type) => {
    console.log(`${type} selected:`, JSON.stringify(value, null, 2));
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };
  const handleFollowerChange = (taskId, selectedItems) => {
    const selectedKeys = selectedItems.map((item) => item.key); // Ensure correct mapping
    const updatedTasks = taskListArr.map((task) =>
      task.id === taskId
        ? {
            ...task,
            selectedFollowers: selectedKeys, // Update selected followers
          }
        : task
    );
    setTaskListArr(updatedTasks);
    console.log(`Task ${taskId} selected followers:`, selectedKeys);
    const taskIndex = taskListArr.findIndex((task) => task.id === taskId);
    handleDataChange(taskIndex, "followers", selectedKeys); // Ensure correct handling
  };

  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };

  const addTextEntry = () => {
    const now = new Date();
    const formattedDate = moment(now).format("MM/DD/YYYY");
    const formattedTime = moment(now).format("HH:mm");

    setTaskListArr((prevEntries) => [...prevEntries, {}]);
    setFormValues((prev) => [
      ...prev,
      {
        taskStartDate: formattedDate,
        taskStartTime: formattedTime,
        taskDueDate: formattedDate,
        taskDueTime: formattedTime,
        taskDescription: "",
        followers: [],
        storeId: AppUtils.get(Constants.defualtStore),
        moduleTypeId: 200,
        subModuleTypeId: "",
        assignedTo: "",
        tag: "",
        attachment: "",
        document: "",
        // ...any other fields
      },
    ]);
  };
  const removeTextEntry = (index) => {
    // setTextEntries((prevEntries) =>
    //   prevEntries.filter((_, idx) => idx !== index)
    // );
    setTaskListArr((prevEntries) =>
      prevEntries.filter((_, idx) => idx !== index)
    );
  };
  const handleDataChange = (taskIndex, value, field) => {
    if (field === "moduleTypeId") {
      getSubModeuleData(value.key);
    }
    const updatedFormValues = [...formValues];
    // If the value is an object (from dropdown), use value.key, else use value directly
    updatedFormValues[taskIndex] = {
      ...updatedFormValues[taskIndex],
      [field]: value && value.key !== undefined ? value.key : value,
    };
    setFormValues(updatedFormValues);
  };
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View style={appStyles.header}>
          <BackArrow />
          <Text style={appStyles.headingtext}>Add Projects</Text>
        </View>
        {/* <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined} // Customize behavior for iOS
        style={{ flex: 1 }}
      > */}
        <KeyboardAwareFlatList
          data={taskListArr}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode={"none"}
          ListHeaderComponent={
            <View
              style={{
                backgroundColor: AppColors.white,
              }}
            >
              <View style={appStyles.fieldBox}>
                <CustomOutlinedTextField
                  label="Project Title*"
                  value={AppUtils.getTextFieldValue(textField.projectTitle)}
                  onChangeText={(value) =>
                    handleChangeText("projectTitle", value)
                  }
                />
              </View>
              {/* </KeyboardAvoidingView> */}
              <View style={[styles.ListBox, { marginTop: 10 }]}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <CommonDatePicker
                    defaultDateString={selectDate ? selectDate : moment()} // Provide selected date
                    placeholder="Select a Date" // Placeholder text
                    onConfirm={(date) => {
                      const now = moment();
                      const selectedDate = moment(date, "MM/DD/YYYY");

                      selectedDate.set({
                        hour: now.hour(),
                        minute: now.minute(),
                        second: now.second(),
                        millisecond: now.millisecond(),
                      });

                      const formattedDateTime = selectedDate.toISOString();
                      setSelectDate(formattedDateTime);
                    }}
                  />
                </View>
              </View>
              {status === 0 && (
                <View style={[styles.ListBox, { marginTop: 10 }]}>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <CommonDatePicker
                      defaultDateString={
                        completionDate ? completionDate : "Completion Date"
                      } // Provide selected date
                      placeholder="Completion Date" // Placeholder text
                      onConfirm={(date) => {
                        const now = moment();
                        const selectedDate = moment(date, "MM/DD/YYYY");

                        selectedDate.set({
                          hour: now.hour(),
                          minute: now.minute(),
                          second: now.second(),
                          millisecond: now.millisecond(),
                        });

                        const formattedDateTime = selectedDate.toISOString();
                        setcompletionDate(formattedDateTime);
                      }}
                    />
                  </View>
                </View>
              )}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginHorizontal: 16,
                  marginVertical: 10,
                  zIndex: 1,
                }}
              >
                <View style={styles.switchView}>
                  <SegmentedButtons
                    value={status}
                    onValueChange={(value) => {
                      console.log("Selected Value:", value); // Debugging
                      setStatus(value); // Update the state when a button is clicked
                    }}
                    buttons={[
                      {
                        value: 1,
                        label: "Open",
                        style:
                          status === 1
                            ? styles.buttonSelected
                            : styles.buttonDefault,
                        labelStyle:
                          status === 1
                            ? styles.labelSelected
                            : styles.labelDefault,
                      },
                      {
                        value: 0,
                        label: "Complete",
                        style:
                          status === 0
                            ? styles.buttonSelected
                            : styles.buttonDefault,
                        labelStyle:
                          status === 0
                            ? styles.labelSelected
                            : styles.labelDefault,
                      },
                    ]}
                    style={styles.segmentedButtons}
                  />
                </View>
              </View>
              <View style={appStyles.fieldBox}>
                <CustomTextArea
                  label="Description"
                  value={AppUtils.getTextFieldValue(textField.Description)}
                  onChangeText={(value) =>
                    handleChangeText("Description", value)
                  }
                />
              </View>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginHorizontal: 18,
                  marginVertical: 15,
                  alignItems: "center",
                }}
              >
                <Text style={[appStyles.headingtext, { paddingLeft: -10 }]}>
                  Tasks
                </Text>
                <TouchableOpacity
                  onPress={addTextEntry}
                  style={{
                    borderColor: "green",
                    borderWidth: 1,
                    borderStyle: "dotted",
                    borderRadius: 6,
                    flexDirection: "row",
                    alignItems: "center",
                    paddingHorizontal: 15,
                  }}
                >
                  <AntDesign name="pluscircle" size={20} color="lightgreen" />
                  <Text
                    style={{
                      fontFamily: "LatoBold",
                      fontSize: 16,
                      color: "lightgreen",
                      paddingLeft: 10,
                      paddingVertical: 8,
                    }}
                  >
                    Add Task
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          }
          keyboardShouldPersistTaps="handled"
          // extraScrollHeight={10} // Adds extra space above the keyboard
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item, index }) => (
            <CreateTask
              //  key={item.id}
              index={index}
              value={item}
              navigation={navigation}
              onRemove={() => removeTextEntry(index)}
              handleFollowerChange={handleFollowerChange}
              tagArr={tagArr}
              handleDropDownChange={handleDropDownChange}
              handleDataChange={handleDataChange}
              formValues={formValues}
              setFormValues={setFormValues}
              subModule={subModule}
              //token={token}
            />
          )}
        />
        {/* </KeyboardAvoidingView> */}
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-around",
            marginVertical: 10,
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
          <TouchableOpacity style={styles.button} onPress={saveProject}>
            <Text style={styles.btntext}>SAVE PROJECT</Text>
          </TouchableOpacity>
        </View>
        {loading && <Indicator />}
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};
function ListHeaderComponent() {
  <View
    style={{
      backgroundColor: AppColors.white,
    }}
  >
    {/* <KeyboardAvoidingView
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    style={{ flex: 1 }}
  > */}
    <View style={appStyles.fieldBox}>
      <CustomOutlinedTextField
        label="Project Title"
        value={AppUtils.getTextFieldValue(textField.projectTitle)}
        onChangeText={(value) => handleChangeText("projectTitle", value)}
      />
    </View>
    {/* </KeyboardAvoidingView> */}
    <View style={[styles.ListBox, { marginTop: 10 }]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <CommonDatePicker
          defaultDateString={selectDate ? selectDate : moment()} // Provide selected date
          placeholder="Select a Date" // Placeholder text
          onConfirm={(date) => {
            setSelectDate(date);
          }}
        />
      </View>
    </View>
    <View style={[styles.ListBox, { marginTop: 10 }]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <CommonDatePicker
          defaultDateString={
            completionDate ? completionDate : "Completion Date"
          } // Provide selected date
          placeholder="Completion Date" // Placeholder text
          onConfirm={(date) => {
            setcompletionDate(date);
          }}
        />
      </View>
    </View>

    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        marginHorizontal: 16,
        marginVertical: 10,
        zIndex: 1,
      }}
    >
      <View style={styles.switchView}>
        <SegmentedButtons
          value={status}
          onValueChange={(value) => {
            console.log("Selected Value:", value); // Debugging
            setStatus(value); // Update the state when a button is clicked
          }}
          buttons={[
            {
              value: 1,
              label: "Open",
              style:
                status === 1 ? styles.buttonSelected : styles.buttonDefault,
              labelStyle:
                status === 1 ? styles.labelSelected : styles.labelDefault,
            },
            {
              value: 0,
              label: "Complete",
              style:
                status === 0 ? styles.buttonSelected : styles.buttonDefault,
              labelStyle:
                status === 0 ? styles.labelSelected : styles.labelDefault,
            },
          ]}
          style={styles.segmentedButtons}
        />
      </View>
    </View>
    <View style={[appStyles.fieldBox, { marginBottom: 100 }]}>
      <CustomTextArea
        label="Description"
        value={AppUtils.getTextFieldValue(textField.Description)}
        onChangeText={(value) => handleChangeText("Description", value)}
      />
    </View>
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        marginHorizontal: 18,
        marginVertical: 15,
        alignItems: "center",
      }}
    >
      <Text style={[appStyles.headingtext, { paddingLeft: -10 }]}>Tasks</Text>
      <TouchableOpacity
        onPress={addTextEntry}
        style={{
          borderColor: "green",
          borderWidth: 1,
          borderStyle: "dotted",
          borderRadius: 6,
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 15,
        }}
      >
        <AntDesign name="pluscircle" size={20} color="lightgreen" />
        <Text
          style={{
            fontFamily: "LatoBold",
            fontSize: 16,
            color: "lightgreen",
            paddingLeft: 10,
            paddingVertical: 8,
          }}
        >
          Add Task
        </Text>
      </TouchableOpacity>
    </View>
  </View>;
}
const HorizentallLine = () => {
  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: AppColors.border,
        flex: 1,
        marginHorizontal: 15,
      }}
    />
  );
};
const CreateTask = ({
  index,
  onRemove,
  value,
  handleFollowerChange,
  tagArr,
  handleDropDownChange,
  handleDataChange,
  formValues,
  setFormValues,
  subModule,
}) => {
  // console.log("teh value is", value)

  const [switchText, setSwitchText] = useState("Close");
  const [image, setImage] = useState(null);
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [selectDate, setSelectDate] = useState(AppUtils.getTodayDateTime());
  const [dueDate, setDueDate] = useState("Due Date");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const handleDropdownToggle = (dropdownType) => {
    // If the clicked dropdown is already open, close it
    if (activeDropdown === dropdownType) {
      setActiveDropdown(null); // Close the dropdown
    } else {
      setActiveDropdown(dropdownType); // Open the clicked dropdown
    }
  };

  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };
  const handleTaskSelectData = (date) => {
    const dt = new Date(date);
    const formattedDate = dt.toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
    });
    const formattedTime = dt.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setSelectDate(`${formattedDate} ${formattedTime}`);
    hideDatePicker();
  };
  const handleTaskDueData = (date) => {
    const dt = new Date(date);
    const formattedDate = dt.toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
    });
    const formattedTime = dt.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
    setDueDate(`${formattedDate} ${formattedTime}`);
    hideDatePicker();
  };
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    console.log(result);

    if (!result.canceled) {
      const selectedImageUri = result.assets[0].uri;

      // Set image URI to attachment and document fields in form values
      const updatedFormValues = [...formValues];
      updatedFormValues[index] = {
        ...updatedFormValues[index],
        attachment: selectedImageUri,
        document: selectedImageUri,
      };

      setFormValues(updatedFormValues);

      // Optionally, set image in a separate state if needed for display
      setImage(selectedImageUri);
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

  const [dropDownMulti, setDropDownMulti] = useState({
    Employee: [],
  });

  return (
    // <KeyboardAwareScrollView
    //   showsVerticalScrollIndicator={false}
    //   contentContainerStyle={{
    //     flexGrow: 1,
    //   }}
    //   keyboardShouldPersistTaps="handled"
    // >

    <View>
      <View
        style={{
          flexDirection: "row",
          marginHorizontal: 18,
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontSize: 16,
            fontFamily: "LatoBold",
            color: AppColors.purple,
          }}
        >
          {`Task # ${index + 1} Start`}
        </Text>
        <HorizentallLine />
        <TouchableOpacity
          onPress={onRemove}
          style={{
            borderColor: "red",
            borderWidth: 1,
            borderStyle: "dotted",
            padding: 3,
          }}
        >
          <AntDesign name="close" size={24} color="red" />
        </TouchableOpacity>
      </View>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginHorizontal: 16,
          marginVertical: 20,
        }}
      >
        {/* <SwitchButton
            initialState={!value?.isClosed}
            onToggle={(type, isEnabled) => {
              setSwitchText(isEnabled ? "Open" : "Close");
            }}
            switchWidth={46}
            switchHeight={25.5}
            backgroundColor="#4285F4"
          /> */}

        {/* <Text
          style={{
            fontSize: 18,
            marginLeft: 15,
            fontFamily: "LatoBold",
            color: switchText === "Open" ? "#4285F4" : "gray",
          }}
        >
          {value?.isClosed === false ? "Open" : "Close"}
        </Text> */}
        {console.log(formValues[index]?.followers)}
      </View>
      <View style={styles.ListBox}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            position: "relative",
            zIndex: 10,
          }}
        >
          <CustomDateTimePicker
            label=""
            defaultDateString={formValues[index]?.taskStartDateTime} // Default date for start date
            onConfirm={(dateTime) => {
              handleDataChange(
                index,
                moment(dateTime).format("MM/DD/YYYY"),
                "taskStartDate"
              );
              handleDataChange(
                index,
                moment(dateTime).format("HH:mm"),
                "taskStartTime"
              );
            }}
          />
        </View>
      </View>
      <View style={[styles.ListBox, { marginTop: 10, zIndex: 10 }]}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <CustomDateTimePicker
            label=""
            defaultDateString={formValues[index]?.taskDueDateTime} // Default date for start date
            onConfirm={(dateTime) => {
              handleDataChange(
                index,
                moment(dateTime).format("MM/DD/YYYY"),
                "taskDueDate"
              );
              handleDataChange(
                index,
                moment(dateTime).format("HH:mm"),
                "taskDueTime"
              );
              // setStartDate(moment(dateTime).format("MM/DD/YYYY"));
              // setStartTime(moment(dateTime).format("HH:mm"));
            }}
          />
        </View>
      </View>

      <View style={appStyles.fieldBox}>
        <CustomTextArea
          label="Description"
          value={formValues[index]?.taskDescription}
          onChangeText={(value) =>
            handleDataChange(index, value, "taskDescription")
          }
        />
      </View>
      <View style={styles.dropDownInner}>
        <View style={styles.dropDownContainer}>
          <MultiSelectDropDown
            data={AppUtils.get(Constants.EmployeeBDC)}
            name={`Followers`}
            // onSelect={(item) => handleDropDownChangeMulti("Employee", item)}
            onSelect={(selectedItems) =>
              handleFollowerChange(
                formValues[index]?.id ? formValues[index]?.id : 0,
                selectedItems
              )
            }
            //  selectedValue={[67, 120]}
            selectedValue={
              formValues[index]?.followers ? formValues[index]?.followers : []
            }
          />
        </View>
      </View>
      <View style={{ flexWrap: "wrap", flexDirection: "row", width: "100%" }}>
        <View style={{ width: "50%" }}>
          <DropDownNew
            label="Store Name"
            type={"storeId"}
            defaultId={
              value?.storeId
                ? value.storeId
                : AppUtils.get(Constants.defualtStore)
            }
            onSelectionChange={(value) =>
              handleDataChange(index, value, "storeId")
            }
            data={AppUtils.get(Constants.getStores)}
          />
        </View>
        <View style={{ width: "50%" }}>
          <DropDownNew
            label="Department"
            type={"moduleTypeId"}
            defaultId={value?.moduleTypeId ? value?.moduleTypeId : 200}
            onSelectionChange={(value) =>
              handleDataChange(index, value, "moduleTypeId")
            }
            data={AppUtils.get(Constants.GetParentModules)}
          />
        </View>
      </View>
      <View style={{ flexWrap: "wrap", flexDirection: "row", width: "100%" }}>
        <View style={{ width: "50%" }}>
          <DropDownNew
            label="Function"
            type={"subModuleTypeId"}
            defaultId={value?.subModuleTypeId}
            onSelectionChange={(value) =>
              handleDataChange(index, value, "subModuleTypeId")
            }
            data={subModule}
            // data={AppUtils.get(Constants.GetSubModulesByParentModuleId)}
          />
        </View>
        <View style={{ width: "50%" }}>
          <DropDownNew
            label="Assign"
            type={"assignedTo"}
            defaultId={value?.assignedTo}
            onSelectionChange={(value) =>
              handleDataChange(index, value, "assignedTo")
            }
            data={AppUtils.get(Constants.EmployeeBDC)}
          />
        </View>
      </View>
      <View
        style={{
          flexWrap: "wrap",
          flexDirection: "row",
          width: "100%",
          alignItems: "center",
        }}
      >
        <View style={{ width: "50%" }}>
          <DropDownNew
            label="Tags"
            type={"tag"}
            defaultId={value?.tag}
            onSelectionChange={(value) => handleDataChange(index, value, "tag")}
            data={tagArr}
          />
        </View>
        <View>
          <SegmentedButtons
            value={formValues[index]?.isClosed ?? false}
            onValueChange={(newValue) => {
              console.log("Selected Value:", newValue); // Debugging
              // const updatedFormValues = [...formValues]; // Create a copy of the formValues
              // updatedFormValues[index].isClosed = newValue; // Update the value of isClosed at the specified index
              // setFormValues(updatedFormValues);
              handleDataChange(index, "isClosed", newValue);
              handleDataChange(index, "isTaskOpen", newValue);
            }}
            buttons={[
              {
                value: false,
                label: "Open",
                style:
                  (formValues[index]?.isClosed ?? false) === false
                    ? styles.buttonSelected
                    : styles.buttonDefault,
                labelStyle:
                  (formValues[index]?.isClosed ?? false) === false
                    ? styles.labelSelected
                    : styles.labelDefault,
              },
              {
                value: true,
                label: "Close",
                style:
                  formValues[index]?.isClosed === true
                    ? styles.buttonSelected
                    : styles.buttonDefault,
                labelStyle:
                  formValues[index]?.isClosed === true
                    ? styles.labelSelected
                    : styles.labelDefault,
              },
            ]}
            style={styles.segmentedButtons}
          />
        </View>
      </View>
      <View>
        {formValues[index]?.attachment ? (
          <TouchableOpacity onPress={handleImagePress} style={styles.browser}>
            <Image
              source={{ uri: formValues[index]?.attachment }}
              style={styles.image}
            />
          </TouchableOpacity>
        ) : (
          <View style={{ marginHorizontal: 16, marginBottom: 20 }}>
            <TouchableOpacity onPress={pickImage} style={styles.browser}>
              <Image
                style={{ width: 55, height: 46.67 }}
                source={require("../../assets/image.png")}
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
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
    // </KeyboardAwareScrollView>
  );
};
const styles = StyleSheet.create({
  ListBox: {
    borderWidth: 0.5,
    borderColor: "#ccc",
    borderRadius: 10,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 15,
    marginHorizontal: 16,
  },
  button: {
    justifyContent: "center",
    alignItems: "center",
  },
  btntext: {
    backgroundColor: AppColors.blue,
    color: "white",
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 15,
  },
  browser: {
    paddingHorizontal: 20,
    paddingVertical: 20,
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
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    width: 100,
  },
  dropdownItem: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  dropdownText: {
    fontSize: 16,
  },
  switchView: {
    flex: 1,
    alignItems: "center",
  },

  buttonSelected: {
    backgroundColor: "#4285F4", // Blue color for the selected button
    borderRadius: 20,
    zIndex: 1,
  },
  buttonDefault: {
    backgroundColor: "#fff", // Transparent for unselected buttons
    borderRadius: 20,
    zIndex: 0,
  },
  labelSelected: {
    color: "#FFFFFF", // White text for selected button
    fontWeight: "600",
  },
  labelDefault: {
    color: "#000000", // Black text for unselected button
    fontWeight: "600",
  },
  container: {
    backgroundColor: "#F4F7FF", // Matches the light background in the design
    borderRadius: 20,
    padding: 2,
  },
  segmentedButtons: {
    borderRadius: 16, // Customize the overall container's corner radius
    padding: 2,
    backgroundColor: "#F4F7FF", // Background of the segmented buttons container
    zIndex: 10, // Ensure buttons are above any overlapping views
  },
  dropDownInner: {
    marginVertical: 10,
    marginHorizontal: 16,
    justifyContent: "space-between",
    flexDirection: "row",
  },
  dropDownContainer: {
    flex: 1,
  },
  image: {
    width: 100, // or your preferred size
    height: 100,
    borderRadius: 10,
    resizeMode: "cover",
  },
});
export default AddProjects;
