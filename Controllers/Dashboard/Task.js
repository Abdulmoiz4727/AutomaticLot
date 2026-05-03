import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import BackArrow from "../../Helpers/BackArrow";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../../Styles/appStyles";
import AppColors from "../../Designables/AppColors";
import AppUtils from "../../Helpers/AppUtils";
import { Constants, API } from "../Constant";
import { fetchDataWithHeader, fetchDataGetApi } from "../Api";
import Indicator from "../../Helpers/Indicator";
import DropDownNew from "../../Helpers/DropDownNew";
// import { Ionicons } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";
import GetCommonApi from "../../Helpers/GetCommonApi";
import EmptyListMessage from "../../Helpers/EmptyListMessage";
import AntDesign from "@expo/vector-icons/AntDesign";
const Task = ({ value, navigation }) => {
  const [token, setToken] = useState(null); // Store token in state
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  // const scrollViewRef = useRef(null);
  const [storeId, setStoreId] = useState(null);
  const [departmentId, setDepartmentId] = useState(200);
  const [functionId, setFunctionId] = useState(203);
  const [statusId, setStatusId] = useState(false);
  const isFocused = useIsFocused();
  //pagination hooks
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [dropdownChanged, setDropdownChanged] = useState(false);
  const [dropDown, setDropDown] = useState({
    storeId: AppUtils.get(Constants.defualtStore),
    Department: 200,
    Function: 203,
    Status: false,
  });
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token); // Retrieve token
      setToken(token);
      TaskFetch(token, 1);
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused]);
  useEffect(() => {
    getParentModeuleData();
    getSubModeuleData();
  }, []);
  const getParentModeuleData = async () => {
    const data = await GetCommonApi(
      API.GetParentModules,
      {},
      "GetParentModules"
    );
    if (data) {
      const response = data.data;

      const transformedModuleData =
        response.map((item) => ({
          key: item.Value,
          value: item.Name,
        })) || [];
      AppUtils.set(Constants.GetParentModules, transformedModuleData);
      // setVehicleData(data);
    }
  };
  const getSubModeuleData = async () => {
    const data = await GetCommonApi(
      API.GetSubModulesByParentModuleId,
      { parentModuleId: 200 },
      "GetSubModulesByParentModuleId"
    );
    if (data) {
      const response = data.data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.Value,
          value: item.Name,
        })) || [];
      AppUtils.set(
        Constants.GetSubModulesByParentModuleId,
        transformedModuleData
      );
    }
  };
  const TaskFetch = async (token, page) => {
    try {
      const currentUser = AppUtils.get(Constants.currentUser); // Assuming this returns the JSON object
      const employeeVendorId = currentUser.EmployeeVendorId;
      const requestBody = {
        isClosed: dropDown.Status || false, // Ensure a valid boolean
        itemId: null,
        module: dropDown.Department || 200, // Ensure valid fallback value
        pageNumber: page,
        pageSize: 10,
        storeId: dropDown.storeId || AppUtils.get(Constants.defualtStore), // Use dropDown.storeId or fallback
        subModule: dropDown.Function || 203, // Ensure valid fallback value
        userid: employeeVendorId,
        groupId: 1,
      };

      console.log("the list parms", requestBody);

      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await fetchDataWithHeader(
        API.GetTaskList,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setResponseData(responseDataVal || null);
          if (page === 1) {
            setDataVal(responseDataVal?.items || []); // Set dataVal if page is 1, ensure it's an array
          } else {
            setDataVal((prevData) => [
              ...prevData, // Spread the previous data
              ...(responseDataVal?.items || []), // Spread the new items from responseDataVal, ensure it's an array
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
        // removeItemFromAsyncStorage(Constants.token);
        // navigation.replace("Auth");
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
    // if (!dropdownChanged) {
    //   // Prevent load more from triggering if dropdown is not changed
    //   return;
    // }
    console.log("has more record", responseData?.hasNextPage);
    console.log("Callback", currentPage, totalPages);
    if (currentPage >= totalPages) {
      return;
    }
    if (!loading) {
      setLoading(true); // Set loading to true before making the API call
      TaskFetch(token, currentPage + 1).finally(() => {
        setLoading(false); // Reset loading state after fetch
      });
    }
  }, [loading, currentPage, totalPages]);

  const handleDropDownChange = (value, type) => {
    console.log(`${type} selected:`, JSON.stringify(value, null, 2));
    setDropDown((prevState) => {
      const updatedState = {
        ...prevState,
        [type]: value.key, // This ensures you're updating with the correct key value
      };
      return updatedState;
    });
    setDropdownChanged(true);
  };
  useEffect(() => {
    if (dropdownChanged) {
      console.log("Triggering TaskFetch with updated dropdown:", dropDown);
      TaskFetch(token, 1); // API call triggered
      setDropdownChanged(false); // Reset flag to avoid repeated API calls
    }
  }, [dropDown, dropdownChanged]);
  const Status = [
    { key: false, value: "Open" },
    { key: true, value: "Close" },
  ];
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Tasks</Text>
      </View>
      <View
        style={{
          flexWrap: "wrap",
          flexDirection: "row",
          width: "100%",
        }}
      >
        <View style={{ width: "50%" }}>
          <DropDownNew
            label="Store Name"
            type={"storeId"}
            defaultId={AppUtils.get(Constants.defualtStore)}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "storeId")
            }
            data={AppUtils.get(Constants.getStores)}
          />
        </View>
        <View style={{ width: "50%" }}>
          <DropDownNew
            label="Department"
            type={"Department"}
            defaultId={200}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "Department")
            }
            data={AppUtils.get(Constants.GetParentModules) || []}
          />
        </View>
      </View>
      <View style={{ flexWrap: "wrap", flexDirection: "row", width: "100%" }}>
        <View style={{ width: "50%" }}>
          <DropDownNew
            label="Function"
            type={"Function"}
            defaultId={203}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "Function")
            }
            data={AppUtils.get(Constants.GetSubModulesByParentModuleId)}
          />
        </View>
        <View style={{ width: "50%" }}>
          <DropDownNew
            label="Status"
            type={"Status"}
            defaultId={false}
            onSelectionChange={(value) => handleDropDownChange(value, "Status")}
            data={Status}
          />
        </View>
      </View>
      <View>
        <TouchableOpacity
          onPress={() => navigation.navigate("CreateTask")}
          style={styles.btn}
        >
          <Text style={styles.btntext}>NEW TASK</Text>
        </TouchableOpacity>
      </View>
      <View testID="checkInView" style={{ flex: 1, marginBottom: 10 }}>
        <FlatList
          data={dataVal}
          renderItem={({ item, index }) => (
            <TaskCell
              key={index}
              index={index}
              value={item}
              navigation={navigation}
              token={token}
              setDataVal={setDataVal}
              dataVal={dataVal}
              setLoading={setLoading}
            />
          )}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5} // Trigger load more when scrolled to half of the list
          ListEmptyComponent={EmptyListMessage}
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
      {loading && !loadingMore && <Indicator />}
    </SafeAreaView>
  );
};
const TaskCell = ({
  index,
  value,
  navigation,
  setLoading,
  dataVal,
  setDataVal,
}) => {
  const getModuleText = (moduleStatus) => {
    switch (moduleStatus) {
      case 100:
        return "HR";
      case 200:
        return "Inventory";
      case 300:
        return "Sales";
      case 400:
        return "CRM";
      case 500:
        return "Service";
      case 600:
        return "Finance";
      case 700:
        return "Parts";
      default:
        return "Unknown Status"; // Fallback for unknown status codes
    }
  };
  const statusText = (statustext) => {
    return statustext ? "Close" : "Open"; // Simplified to return directly
  };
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
  const handleDeleteConfirmation = (id) => {
    Alert.alert(
      "Delete task?",
      "Are you sure you want to delete this task?",
      [
        {
          text: "Cancel",
          onPress: () => console.log("Deletion canceled"),
          style: "cancel",
        },
        {
          text: "OK",
          onPress: () => DeleteTask({ id }),
        },
      ],
      { cancelable: false }
    );
  };
  const DeleteTask = async ({ id }) => {
    const token = AppUtils.get(Constants.token);
    const params = {
      taskId: id,
    };

    try {
      setLoading(true);
      const response = await fetchDataGetApi(API.DeleteTask, params, token);

      if (response?.success && response.status === 200) {
        const updatedDataVal = dataVal.filter((item) => item.id !== id);
        setDataVal(updatedDataVal);
        console.log("updatedataVal--------", updatedDataVal);
      } else {
        alert(response?.data?.message || "Failed to delete item.");
      }
    } catch (error) {
      console.log("Error deleting item:", error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <View style={{ marginHorizontal: 10, marginVertical: 5 }}>
      <TouchableOpacity
        key={index}
        onPress={() => HandleButtonClick({ index, value, navigation })}
        testID={`box${index}`}
      >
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
            <Text style={[appStyles.boldLato, { fontSize: 16 }]}>Store:</Text>
            <Text
              style={[
                appStyles.boldLato,
                { fontSize: 16, color: AppColors.blue, paddingLeft: 5 },
              ]}
            >
              {value.storeCode}
            </Text>
          </View>
          <TouchableOpacity onPress={() => handleDeleteConfirmation(value.id)}>
            <AntDesign name="delete" size={24} color="red" />
          </TouchableOpacity>
        </View>
        <View
          style={{
            borderColor: AppColors.border,
            borderWidth: 1,
            padding: 16,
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
              Assigned To :
            </Text>
            <Text
              style={{
                fontFamily: "LatoMedium",
                color: AppColors.blue,
                height: 24,
                paddingLeft: 5,
              }}
            >
              {value.assignedName}
            </Text>
          </View>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Status: {statusText(value.isClosed)} | Module:{" "}
            {AppUtils.findValueByKey(
              AppUtils.get(Constants.GetParentModules),
              value.moduleTypeId
            )}
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Due Date/Time: {convertDateTime(value.taskDueDateTime) || "null"}
          </Text>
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
              {value.taskDescription || "null"}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};
const HandleButtonClick = ({ value, index, navigation }) => {
  console.log(`Index ${index} clicked`);
  console.log(`Button ${value.id} clicked`);
  const id = value.id;
  navigation.navigate("CreateTask", {
    id: id,
    value: value,
    myVariable: "Hello, Testing!",
  });
};
const styles = StyleSheet.create({
  btn: {
    marginHorizontal: 20,
    marginVertical: 20,
  },
  btntext: {
    backgroundColor: "#4285F4",
    color: "white",
    fontSize: 14,
    fontFamily: "LatoSemibold",
    fontWeight: "600",
    paddingHorizontal: 15,
    paddingVertical: 10,
    alignSelf: "flex-end",
    borderRadius: 10,
  },
});
export default Task;
