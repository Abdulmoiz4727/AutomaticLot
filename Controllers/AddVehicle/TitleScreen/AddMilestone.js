import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  FlatList,
  ActivityIndicator,
  Alert,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import CustomOutlinedTextField from "../../../Designables/CustomOutlinedTextField";
import AppUtils from "../../../Helpers/AppUtils";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { useIsFocused } from "@react-navigation/native";
import { Constants, API } from "../../Constant";
import {
  fetchDataWithHeader,
  fetchDataGetApi,
  fetchDataPostApi,
} from "../../Api";
import appStyles from "../../../Styles/appStyles";
import AppColors from "../../../Designables/AppColors";
import AntDesign from "@expo/vector-icons/AntDesign";
import Indicator from "../../../Helpers/Indicator";
import CustomDateTimePicker from "../../../Helpers/CustomDateTimePicker";
import moment from "moment";
const AddMilestone = ({
  handleChangeText,
  value,
  id,
  textField,
  startDate,
  setStartDate,
  startTime,
  setStartTime,
}) => {
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [isTimePickerVisible, setTimePickerVisibility] = useState(false);
  const [token, setToken] = useState(null); // Store token in state
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const isFocused = useIsFocused();
  //pagination hooks
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      TaskMilesFetch(token, 1);
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused, value]);

  const TaskMilesFetch = async (token, page) => {
    try {
      const requestBody = {
        taskid: id,
        pageNumber: page,
        pageSize: 10,
      };

      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await fetchDataGetApi(
        API.GetTaskMilestone,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setResponseData(responseDataVal || null);
          if (page === 1) {
            setDataVal(responseDataVal?.items || []);
          } else {
            setDataVal((prevData) => [
              ...prevData,
              ...(responseDataVal?.items || []),
            ]);
          }
          var currentPage;
          currentPage = responseDataVal.pageIndex;
          setCurrentPage(currentPage);
          console.log("current page:", currentPage);
          var pages;
          pages = responseDataVal.totalPages;
          setTotalPages(pages || 1);
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          alert(response.data.message);
          setLoading(false);
        }
      } else {
        console.log("Response error:", response?.error);
        alert(response?.error);
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.log("Error fetching data:", error);
    } finally {
      if (page === 1) {
        setLoading(false);
      } else {
        setLoadingMore(false);
      }
    }
  };
  const handleLoadMore = useCallback(() => {
    console.log("has more record", responseData?.hasNextPage);
    console.log("Callback", currentPage, totalPages);

    if (currentPage >= totalPages) {
      return;
    }
    if (!loading) {
      setLoading(true); // Set loading to true before making the API call
      TaskMilesFetch(token, currentPage + 1).finally(() => {
        setLoading(false); // Reset loading state after fetch
      });
    }
  }, [loading, currentPage, totalPages]);
  const showDatePicker = () => {
    setDatePickerVisibility(true);
  };

  const hideDatePicker = () => {
    setDatePickerVisibility(false);
  };
  const showTimePicker = () => {
    setTimePickerVisibility(true);
  };
  const hideTimePicker = () => {
    setTimePickerVisibility(false);
  };
  const handleSelectDate = (date) => {
    const formattedDate = new Date(date).toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
    });
    setStartDate(formattedDate);
    hideDatePicker();
    showTimePicker();
  };

  const handleSelectTime = (time) => {
    const formattedTime = new Date(time).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    setStartTime(formattedTime);
    hideTimePicker();
  };
  const AddMilestones = async () => {
    if (!startDate || !startTime) {
      Alert.alert("Alert", " (*) Start Date and Start Time cannot be empty.");
      return;
    }

    await Adddata(token);
  };

  const Adddata = async (token) => {
    try {
      const startDateTime = `${startDate} ${startTime}`;
      const requestBody = {
        description: textField.TaskDescription,
        endDate: null,
        endTime: null,
        milestoneName: textField.milestone,
        startDate: startDate,
        startDateTIme: startDateTime,
        startTime: startTime,
        taskId: id,
      };
      console.log("vcjhsd", requestBody);

      setLoading(true);
      const response = await fetchDataWithHeader(
        API.AddTaskMilestone,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataMiles = response.data;
          console.log("Milestone added successfully:", responseDataMiles);
          TaskMilesFetch(token, 1);
          handleChangeText("milestone", "");
          handleChangeText("TaskDescription", "");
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
  return (
    <View style={{ marginBottom: 20 }}>
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="Milestone"
          value={AppUtils.getTextFieldValue(textField.milestone)}
          onChangeText={(value) => handleChangeText("milestone", value)}
        />
      </View>
      <View style={[styles.ListBox, { marginHorizontal: 10 }]}>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <CustomDateTimePicker
            label=""
            defaultDateString={null} // Default date for start date
            onConfirm={(dateTime) => {
              setStartDate(moment(dateTime).format("MM/DD/YYYY"));
              setStartTime(moment(dateTime).format("HH:mm:ss"));
            }}
          />
        </View>
      </View>
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="Task Description"
          value={textField.TaskDescription}
          onChangeText={(value) => handleChangeText("TaskDescription", value)}
        />
      </View>
      <TouchableOpacity style={styles.button} onPress={AddMilestones}>
        <Text style={styles.btntext}>ADD</Text>
      </TouchableOpacity>
      <View testID="checkInView" style={{ flex: 1, marginBottom: 10 }}>
        <FlatList
          data={dataVal}
          renderItem={({ item, index }) => (
            <TaskMilesCell
              key={index}
              index={index}
              value={item}
              loading={loading}
              setLoading={setLoading}
              dataVal={dataVal}
              setDataVal={setDataVal}
            />
          )}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5} // Trigger load more when scrolled to half of the list
          ListFooterComponent={
            loadingMore ? (
              <View style={{ alignItems: "center", marginVertical: 10 }}>
                <ActivityIndicator size="small" color="#0000ff" />
                <Text>Loading more...</Text>
              </View>
            ) : null
          }
        />
      </View>
      {loading && <Indicator />}
    </View>
  );
};
const TaskMilesCell = React.memo(
  ({ value, setLoading, dataVal, setDataVal }) => {
    const id = value.id;
    const isComplete = value?.isCompleted || false;
    console.log("milestone detail", value);

    const isInvalidDate = (date) => {
      const invalidDate = new Date(0); // Represents 31/12/1969 17:00 UTC-7
      return new Date(date).getTime() === invalidDate.getTime();
    };
    const convertDateTime = (date) => {
      if (!date || isInvalidDate(date)) return null; // Check for invalid or null

      const optionsDate = {
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
      };

      const optionsTime = {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false, // Use 24-hour format
      };

      const formattedDate = new Date(date).toLocaleDateString(
        "en-US",
        optionsDate
      ); // YYYY-MM-DD
      const formattedTime = new Date(date).toLocaleTimeString(
        "en-US",
        optionsTime
      ); // HH:mm

      return `${formattedDate}/ ${formattedTime}`;
    };
    const DeleteTaskMiles = async () => {
      const params = {
        id: id,
      };

      const token = AppUtils.get(Constants.token);

      try {
        setLoading(true);
        const response = await fetchDataGetApi(
          API.DeleteTaskMilestone,
          params,
          token
        );

        if (response?.success && response.status === 200) {
          const updatedDataVal = dataVal.filter((item) => item.id !== id);
          setDataVal(updatedDataVal);
        } else {
          alert(response?.data?.message || "Failed to delete item.");
        }
      } catch (error) {
        console.log("Error deleting item:", error);
      } finally {
        setLoading(false);
      }
    };
    const markAsComplete = async () => {
      const currentTime = new Date().toISOString(); // Get current date and time

      // Update the local state optimistically
      const updatedData = dataVal.map((item) => {
        if (item.id === id) {
          return {
            ...item,
            endDateTime: currentTime,
            isComplete: true,
          };
        }
        return item;
      });

      setDataVal(updatedData);
      const params = {
        id: id,
        // endDateTime: currentTime,
        // isComplete: true,
      };

      const token = AppUtils.get(Constants.token);
      console.log({ params });
      try {
        setLoading(true);
        const response = await fetchDataGetApi(
          API.UpdateMilestone,
          params,
          token
        );

        if (response?.success && response.status === 200) {
          TaskMilesFetch(token, 1);
          console.log("Milestone successfully updated!");
        } else {
          alert(response?.data?.message || "Failed to update milestone.");
        }
      } catch (error) {
        console.log("Error updating milestone:", error);

        // Revert local state in case of an error
        const revertedData = dataVal.map((item) => {
          if (item.id === id) {
            return {
              ...item,
              endDateTime: null,
              isComplete: false,
            };
          }
          return item;
        });
        setDataVal(revertedData);
        console.log("bcvhb", dataVal);
      } finally {
        setLoading(false);
      }
    };
    return (
      <View style={{ marginHorizontal: 10, marginVertical: 5 }}>
        <View
          style={{
            flexDirection: "row",
            backgroundColor: AppColors.lightBlue,
            borderColor: AppColors.border,
            borderWidth: 1,
            height: 50,
            alignItems: "center",
            paddingHorizontal: 15,
            borderTopLeftRadius: 10,
            borderTopRightRadius: 10,
            justifyContent: "space-between",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              marginTop: 4,
              alignItems: "center",
              alignContent: "center",
            }}
          >
            <Text style={[appStyles.boldLato, { fontSize: 16 }]}>
              Start Date Time:
            </Text>
            <Text
              style={[
                appStyles.boldLato,
                { fontSize: 16, color: AppColors.blue, paddingLeft: 5 },
              ]}
            >
              {convertDateTime(value.startDateTime)}
            </Text>
          </View>
          {!isComplete && (
            <TouchableOpacity onPress={() => DeleteTaskMiles(id)}>
              <AntDesign name="delete" size={24} color="red" />
            </TouchableOpacity>
          )}
        </View>
        <View
          style={{
            borderColor: AppColors.border,
            borderWidth: 1,
            padding: 10,
            borderBottomLeftRadius: 10,
            borderBottomRightRadius: 10,
          }}
        >
          {/* <View style={appStyles.textTableContainer}> */}
          <View
            style={{
              flexDirection: "row",
              marginTop: 4,
              alignItems: "center",
              alignContent: "center",
            }}
          >
            <Text
              style={[
                appStyles.purpleLato,
                { opacity: 1, fontFamily: "LatoMedium", height: 24 },
              ]}
            >
              Milestone:
            </Text>
            <Text
              style={{
                fontFamily: "LatoMedium",
                color: AppColors.blue,
                height: 24,
                paddingLeft: 5,
              }}
            >
              {value.milestoneName}
            </Text>
          </View>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <View style={{ flexDirection: "row" }}>
              <Text
                style={[
                  appStyles.purpleLato,
                  { opacity: 1, fontFamily: "LatoMedium", height: 24 },
                ]}
              >
                Completed:
              </Text>
              {isComplete && (
                <Text
                  style={[
                    appStyles.purpleLato,
                    { opacity: 1, fontFamily: "LatoMedium", height: 24 },
                  ]}
                >
                  {convertDateTime(value.endDateTime)}
                </Text>
              )}
            </View>
            {!isComplete ? (
              <TouchableOpacity onPress={markAsComplete}>
                <AntDesign name="checksquareo" size={20} color="blue" />
              </TouchableOpacity>
            ) : (
              <AntDesign name="checksquareo" size={20} color="green" />
            )}
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              alignContent: "center",
            }}
          >
            <Text
              style={[
                appStyles.purpleLato,
                { opacity: 1, fontFamily: "LatoMedium", height: 24 },
              ]}
            >
              Description:
            </Text>
            <Text
              style={{
                fontFamily: "LatoMedium",
                color: AppColors.blue,
                height: 24,
                paddingLeft: 5,
              }}
            >
              {value.description || "null"}
            </Text>
          </View>
        </View>
      </View>
    );
  }
);
const styles = StyleSheet.create({
  ListBox: {
    borderWidth: 0.5,
    borderColor: "gray",
    borderRadius: 10,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 15,
    marginVertical: 10,
    marginHorizontal: 15,
  },
  textBox: {
    fontSize: 16,
  },
  button: {
    marginVertical: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  btntext: {
    backgroundColor: "#4285F4",
    color: "white",
    fontSize: 14,
    lineHeight: 16,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 10,
  },
});
export default AddMilestone;
