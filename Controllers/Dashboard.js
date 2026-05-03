import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Text,
  View,
  Modal,
  Image,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ScrollView,
  StatusBar,
  PanResponder,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../Styles/appStyles";
import AppColors from "../Designables/AppColors";
import searchStyles from "../Styles/searchStyles";
import TopHeader from "./TopHeader";
import Filters from "./Filters";
import { AntDesign } from "@expo/vector-icons";
import AppUtils from "../Helpers/AppUtils";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Constants } from "./Constant";
import { fetchDataWithHeader } from "./Api";
import { API } from "./Constant";
import { useIsFocused } from "@react-navigation/native";
import Indicator from "../Helpers/Indicator";
import InventoryDesign from "./InventoryDesign";
import DropDownNew from "../Helpers/DropDownNew";
import CalendarPicker from "react-native-calendar-picker";
import { Ionicons } from "@expo/vector-icons";
import CommonUtils from "../Helpers/CommonUtils";

const Dashboard = ({ navigation }) => {
  const [token, setToken] = useState(null); // Store token in state
  const [loading, setLoading] = useState(false);
  const [tags, setTags] = useState([]);
  const [responseData, setResponseData] = useState();
  const [inventoryData, setInventoryData] = useState([]);
  const [auditsData, setAuditsData] = useState([]);
  const [titleData, setTitlesData] = useState([]);
  const [dataVal, setDataVal] = useState([]);
  const [taskData, setTaskData] = useState([]);
  const [projectData, setProjectData] = useState([]);
  const scrollViewRef = useRef(null);
  const isFocused = useIsFocused();
  const [combinedData, setCombinedData] = useState([]);
  const [crSummaryData, setCrSummaryData] = useState(null);
  const [inventoryDashboardData, setInventoryDashboardData] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [storeId, setStoreId] = useState(AppUtils.get(Constants.defualtStore));
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [tasklist, setTaskList] = useState(null);
  const [projectlist, setProjectList] = useState(null);

  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      await fetchPermissions();
      await fetchDataFromApi(token);
      //   await fetchInventoryData(currentPage, token);
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused, storeId, endDate]);
  const handleDropDownChange = (value, type) => {
    setStoreId(value.key);
    fetchDataFromApi(token);
  };
  const handleDateChange = (start, end) => {
    if (start !== null) {
      const startUtc = new Date(start).toISOString(); // Converts to UTC format
      setStartDate(startUtc);
    }
    if (end !== null) {
      const endUtc = new Date(end).toISOString();
      setEndDate(endUtc);
    }
  };
  const fetchPermissions = async () => {
    const token = AppUtils.get(Constants.token);
    setLoading(true);

    try {
      const response = await fetchDataWithHeader(
        API.GetUserPermissionByUserID,
        {},
        token
      );

      if (response?.success && response.status === 200) {
        const responseDataVal = response.data.data;

        AppUtils.set(Constants.Permissions, responseDataVal);
        await AsyncStorage.setItem(
          Constants.Permissions,
          JSON.stringify(responseDataVal) // 👈 MUST stringify
        );

        // await AsyncStorage.setItem(Constants.Permissions, responseDataVal);
      } else {
        console.log(response?.data?.message || "Failed to fetch permissions");
      }
    } catch (error) {
      console.log("Error fetching permissions:", error);
    } finally {
      setLoading(false);
    }
  };
  const fetchDataFromApi = async (token) => {
    try {
      setLoading(true);

      const defaultStartDate = new Date(
        CommonUtils.getOneMonthOldDate()
      ).toISOString();
      const defaultEndDate = new Date(AppUtils.getTodayDate()).toISOString();

      const fromDate = startDate
        ? new Date(startDate).toISOString()
        : defaultStartDate;

      const toDate = endDate ? new Date(endDate).toISOString() : defaultEndDate;

      const requestBody = {
        pageNumber: 1,
        pageSize: 10,
        storeId: storeId,
        from: fromDate,
        to: toDate,
        groupId: 1,
      };
      // console.log("Request bodies:", requestBody);

      const [
        //  inventoryResponse,
        //  response1,
        //  crSummaryResponse,
        response2,
        response3,
        response4,
        response5,
        response6,
      ] = await Promise.all([
        // fetchDataWithHeader(
        //   API.GetLatestInventoryDashboard,
        //   inventoryBody,
        //   token
        // ),
        // fetchDataWithHeader(API.GetLatestTitleDashboard, requestBody1, token),
        // fetchDataWithHeader(
        //   API.GetCRSummaryInventoryDashboard,
        //   crRequestBody,
        //   token
        // ),
        fetchDataWithHeader(API.GetInventoryDashboardCount, requestBody, token),
        fetchDataWithHeader(API.GetTitleDashboardCount, requestBody, token),
        fetchDataWithHeader(API.GetAuditDashboardCount, requestBody, token),
        fetchDataWithHeader(API.GetProjectTasksCount, requestBody, token),
        fetchDataWithHeader(API.GetTasksCount, requestBody, token),
      ]);

      if (
        // response1?.success &&
        response2?.success &&
        response3?.success &&
        response4?.success &&
        response5?.success &&
        response6?.success &&
        //   response1.status === 200 &&
        response2.status === 200 &&
        response3.status === 200 &&
        response4.status === 200 &&
        response5.status === 200 &&
        response6.status === 200
      ) {
        // Safely access and filter response5.data.data
        const combinedData1 = [
          { data: response2.data.data || [], type: "Inventory" }, // Inventory Data
          { data: response4.data.data || [], type: "Audits" }, // Audits Data
          { data: response3.data.data || [], type: "Titles" }, // Titles Data
          {
            data: response5.data.data.filter((item) => item.status !== "Total"), // Filter out "Total" for Projects
            type: "Project",
          },
          {
            data: response6.data.data.filter((item) => item.status !== "Total"), // Filter out "Total" for Projects
            type: "Task",
          }, // Task Data
        ];
        setCombinedData(combinedData1);
        // setResponseData(response1.data.items);
        //  setCrSummaryData(crSummaryResponse.data.items);

        // if (inventoryResponse?.status === 200) {
        //   const responseDataVal = inventoryResponse.data;
        //   setInventoryDashboardData(responseDataVal);
        // } else {
        //   alert(
        //     inventoryResponse?.data?.message ||
        //       "Inventory data could not be fetched"
        //   );
        // }

        // setTimeout(() => {
        //   console.log("-------------- Combined Data:", JSON.stringify(combinedData1, null, 2));
        // }, 100);
      } else {
        /*  else if (response1.status === 401) {
        setLoading(false);
        AppUtils.removeItemFromAsyncStore();
        navigation.replace("Auth");
      }*/
        alert(
          // response1.data.message ||
          response2.data.message ||
            response3.data.message ||
            response4.data.message ||
            response5.data.message ||
            response6.data.message
        );
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  //Fetch Dashboard inventory
  const fetchInventoryData = async (page, token) => {
    try {
      const requestBody1 = {
        pageNumber: 1,
        pageSize: 20,
        storeIds: storeId,
        from: startDate ? startDate : CommonUtils.getOneMonthOldDate(),
        to: endDate ? endDate : AppUtils.getTodayDate(),
      };

      setLoading(true);

      const response = await fetchDataWithHeader(
        API.GetLatestInventoryDashboard,
        requestBody1,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          if (page === 1) {
            setInventoryDashboardData(responseDataVal);
          } else {
            setInventoryDashboardData((prevData) => ({
              ...prevData,
              items: [...prevData.items, ...responseDataVal.items],
            }));
          }

          setCurrentPage(responseDataVal.pageIndex);
          setTotalPages(responseDataVal.totalPages);
        } else {
          //   alert(response.data.message);
          setLoading(false);
        }
      } else {
        setLoading(false);
        console.log("the inventory dashboard error", response);
        // AppUtils.removeItemFromAsyncStore();
        // navigation.replace("Auth");
      }
    } catch (error) {
      setLoading(false);
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleLoadMore = useCallback(() => {
    if (
      !loading &&
      currentPage < totalPages &&
      inventoryDashboardData?.length > 0
    ) {
      //   fetchInventoryData(currentPage + 1, token);
    }
  }, [loading, currentPage, totalPages, token]);
  const addTag = () => {
    const newTag = `Tag ${tags.length + 1}`;
    setTags([...tags, newTag]);
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };
  const handleSwipeLeft = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ x: 300, animated: true });
    }
  };

  const handleSwipeRight = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ x: 0, animated: true });
    }
  };

  // Create a PanResponder for swipe gestures
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Return true if horizontal movement is detected
        return Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
      },
      onPanResponderMove: (evt, gestureState) => {
        // Handle movement for horizontal swipe
        if (gestureState.dx > 50) {
          // Swipe right
          handleSwipeRight();
        } else if (gestureState.dx < -50) {
          // Swipe left
          handleSwipeLeft();
        }
      },
    })
  ).current;

  return (
    <View style={{ backgroundColor: AppColors.white, flex: 1 }}>
      <StatusBar barStyle="light-content" />
      <TopHeader navigation={navigation} />
      <FlatList
        data={[
          { key: "searchBar" },
          { key: "tags" },
          { key: "collections" },
          { key: "footer" },
          { key: "due task" },
          { key: "Project list" },
          { key: "inventoryDesign" },
        ]}
        renderItem={({ item }) => {
          switch (item.key) {
            case "searchBar":
              return (
                <SearchBar
                  handleDropDownChange={handleDropDownChange}
                  onDateChange={handleDateChange}
                />
              );
            case "tags":
              return (
                <>
                  <FlatList
                    data={tags}
                    renderItem={({ item }) => (
                      <TagItem tag={item} onClose={() => removeTag(item)} />
                    )}
                    keyExtractor={(item, index) => index.toString()}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: 10 }}
                  />
                </>
              );
            case "collections":
              return (
                <View style={{ paddingVertical: 24, marginLeft: 16 }}>
                  {combinedData?.length > 0 && (
                    <FlatList
                      data={combinedData}
                      renderItem={({ item }) => (
                        <CollectionView
                          item={item}
                          navigation={navigation}
                          storeId={storeId}
                          startDate={startDate}
                          endDate={endDate}
                        />
                      )}
                      keyExtractor={(item, index) => index.toString()}
                      showsVerticalScrollIndicator={false}
                    />
                  )}
                </View>
              );
            case "footer":
              return (
                <View style={{ marginHorizontal: 20 }}>
                  {/* <Text
                    style={{
                      fontSize: 15,
                      fontFamily: "LatoSemibold",
                      color: AppColors.purple,
                    }}
                  >
                    © Copyrights Dealer360i 2030
                  </Text> */}
                </View>
              );
          }
        }}
        keyExtractor={(item) => item.key}
        ListFooterComponent={loading ? <Indicator /> : null}
      />
      {loading && <Indicator />}
    </View>
  );
};
const SearchBar = ({ handleDropDownChange, onDateChange }) => {
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const selectedStartDateRef = useRef(null);
  const selectedEndDateRef = useRef(null);

  const handleDatePicker = () => {
    setDatePickerVisibility(!isDatePickerVisible);
  };

  const handleDateChange = (date, type) => {
    if (type === "START_DATE") {
      selectedStartDateRef.current = date; // Update ref immediately

      selectedEndDateRef.current = null; // Reset selectedEndDate when selecting a new start date
    } else if (type === "END_DATE") {
      selectedEndDateRef.current = date; // Update ref immediately
    }
    onDateChange(selectedStartDateRef.current, selectedEndDateRef.current);
    // Check if both start and end dates are selected
    if (selectedStartDateRef.current && selectedEndDateRef.current) {
      setDatePickerVisibility(false); // Hide the calendar picker
      // Perform any action with selected dates here
    } else {
      setDatePickerVisibility(true); // Keep the picker visible if only one date is selected
    }
  };
  const renderSelectedDateText = () => {
    if (selectedStartDateRef.current && selectedEndDateRef.current) {
      return `${AppUtils.formatDate(
        selectedStartDateRef.current
      )} - ${AppUtils.formatDate(selectedEndDateRef.current)}`;
    } else if (selectedStartDateRef.current) {
      return `Start Date: ${AppUtils.formatDate(selectedStartDateRef.current)}`;
    } else {
      // Handle default dates
      const defaultStartDate = CommonUtils.getOneMonthOldDate().split("-");
      const defaultEndDate = AppUtils.getTodayDate().split("-");
      return `${defaultStartDate[1]}/${defaultStartDate[2]}/${defaultStartDate[0]} - ${defaultEndDate[1]}/${defaultEndDate[2]}/${defaultEndDate[0]}`;
    }
  };
  return (
    <View testID="Search" style={styles.container}>
      <View style={{ width: "37%" }}>
        <DropDownNew
          label="Store Name"
          type={"storeId"}
          defaultId={AppUtils.get(Constants.defualtStore)}
          onSelectionChange={(value) => handleDropDownChange(value, "storeId")}
          data={[
            { key: "0", value: "All stores" },
            ...(AppUtils.get(Constants.getStores) || []),
          ]}
          containerStyle={styles.customDropDownStyle}
          style={{ flex: 1 }}
        />
      </View>
      <TouchableOpacity
        onPress={handleDatePicker}
        style={styles.datePickerButton}
      >
        <Text style={styles.datePickerText}>{renderSelectedDateText()}</Text>
      </TouchableOpacity>

      {isDatePickerVisible && (
        <Modal
          transparent={true}
          animationType="slide"
          visible={isDatePickerVisible}
          onRequestClose={() => setDatePickerVisibility(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.calendarContainer}>
              <CalendarPicker
                allowRangeSelection={true}
                selectedStartDate={selectedStartDateRef.current}
                selectedEndDate={selectedEndDateRef.current}
                onDateChange={(date, type) => handleDateChange(date, type)}
              />
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setDatePickerVisibility(false)}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};
const TagItem = ({ tag, onClose }) => {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        borderColor: AppColors.border,
        borderWidth: 1,
        borderRadius: 15,
        padding: 5,
        marginHorizontal: 5,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          color: "gray",
          fontFamily: "LatoRegular",
          paddingRight: 5,
        }}
      >
        {tag}
      </Text>
      <TouchableOpacity onPress={onClose}>
        <AntDesign name="close" size={15} color="gray" />
      </TouchableOpacity>
    </View>
  );
};

const CollectionView = ({ item, navigation, storeId, startDate, endDate }) => {
  const [showBottomBox, setShowBottomBox] = useState(false);

  const hideAndShowView = () => {
    setShowBottomBox(!showBottomBox);
  };

  // Safe check to ensure item and item.data are defined
  // if (!item || !item.data || !item.data.data) {
  if (!item || !item.data || !Array.isArray(item.data)) {
    return <Text>Error: Invalid data</Text>;
  }
  return (
    <View testID="CollectionView" style={appStyles.dashboardCollection}>
      <TopCollectionView
        showBottomBox={showBottomBox}
        data={item.data}
        type={item.type}
        navigation={navigation}
        storeId={storeId}
        startDate={startDate}
        endDate={endDate}
      />
      <View style={[styles.buttonContainer, { marginLeft: -3 }]}>
        <TouchableOpacity style={styles.button} onPress={hideAndShowView}>
          <Image
            source={require("../assets/filterDown.png")}
            style={styles.buttonIcon}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const TopCollectionView = ({
  data,
  type,
  showBottomBox,
  navigation,
  storeId,
  startDate,
  endDate,
}) => {
  let title;
  switch (type) {
    case "Inventory":
      title = "Inventory";
      break;
    case "Audits":
      title = "Audits";
      break;
    case "Titles":
      title = "Titles";
      break;
    case "Project":
      title = "Project";
      break;
    case "Task":
      title = "Task";
      break;
    default:
      title = "Unknown";
  }
  const handleViewAllPress = () => {
    switch (type) {
      case "Inventory":
        navigation.navigate("Inventory");
        break;
      case "Audits":
        navigation.navigate("InventoryAudit");
        break;
      case "Titles":
        navigation.navigate("TitlesScreen");
        break;
      case "Project":
        navigation.navigate("Project");
        break;
      case "Task":
        navigation.navigate("Task");
        break;
      default:
        console.log("Unknown type for navigation");
    }
  };
  return (
    <>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <Text style={appStyles.boldLato}>{title}</Text>
        <TouchableOpacity
          style={{ marginLeft: 15 }}
          onPress={handleViewAllPress}
        >
          <Text
            style={{
              fontSize: 15,
              fontFamily: "LatoSemibold",
              color: AppColors.blue,
            }}
          >
            View All
          </Text>
        </TouchableOpacity>
      </View>
      <View testID="mainBox" style={{ marginTop: 16, marginBottom: 8 }}>
        <View testID="topBox" style={appStyles.topBox}>
          {data &&
            data.map((item, index) => {
              if (index < 4 || showBottomBox) {
                return (
                  <BoxHandle
                    key={index}
                    index={index}
                    title={title}
                    value={item.count}
                    label={item.status}
                    navigation={navigation}
                    storeId={storeId}
                    startDate={startDate}
                    endDate={endDate}
                  />
                );
              }
              return null;
            })}
        </View>
      </View>
    </>
  );
};

const BoxHandle = ({
  value = 0,
  label,
  index,
  navigation,
  title,
  storeId,
  startDate,
  endDate,
}) => {
  const handleButtonClick = () => {
    // Inventory VAlues
    let dashboardStatusInventory = 0;
    switch (label) {
      case "Total":
        dashboardStatusInventory = 1;
        break;
      case "Latest":
        dashboardStatusInventory = 2;
        break;
      case "Sold":
        dashboardStatusInventory = 3;
        break;
      case "Available":
        dashboardStatusInventory = 4;
        break;
      default:
        console.log("Unknown label type");
    }
    // Audit Values
    let dashboardStatusAudit = 0;
    switch (label) {
      case "InProgress":
        dashboardStatusAudit = 2;
        break;
      case "Completed":
        dashboardStatusAudit = 3;
        break;
      case "Voided":
        dashboardStatusAudit = 4;
        break;
      default:
        console.log("Unknown label type");
    }
    // Title Values
    let dashboardStatusTitle = 0;
    switch (label) {
      case "Pending":
        dashboardStatusTitle = 1;
        break;
      case "Delayed":
        dashboardStatusTitle = 2;
        break;
      case "Completed":
        dashboardStatusTitle = 3;
        break;
      case "Voided":
        dashboardStatusTitle = 4;
        break;
      case "NeverCheckedIn":
        dashboardStatusTitle = 5;
        break;
      case "CheckIn":
        dashboardStatusTitle = 6;
        break;
      case "CheckOut":
        dashboardStatusTitle = 7;
        break;
      case "Missing":
        dashboardStatusTitle = 8;
        break;
      case "NeverCheckedIn/Sold":
        dashboardStatusTitle = 9;
        break;
      case "CheckIn/Sold":
        dashboardStatusTitle = 10;
        break;
      case "CheckOut/Sold":
        dashboardStatusTitle = 11;
        break;
      case "Missing/Sold":
        dashboardStatusTitle = 12;
        break;
      default:
        console.log("Unknown label type");
    }
    // Project value
    let dashboardStatusProject = 0;
    switch (label) {
      case "Open":
        dashboardStatusProject = 1;
        break;
      case "Closed":
        dashboardStatusProject = 2;
        break;
      default:
        console.log("Unknown label type");
    }
    // Task Value
    let dashboardStatusTask = 0;
    switch (label) {
      case "Open":
        dashboardStatusTask = false;
        break;
      case "Closed":
        dashboardStatusTask = true;
        break;
      default:
        console.log("Unknown label type");
    }
    switch (title) {
      case "Inventory":
        navigation.navigate("InventoryListDashboard", {
          dashboardStatusInventory,
          storeId,
          startDate,
          endDate,
        });
        break;
      case "Audits":
        navigation.navigate("AuditListDashboard", {
          dashboardStatusAudit,
          storeId,
          startDate,
          endDate,
        });
        break;
      case "Titles":
        navigation.navigate("TitleListDashboard", {
          dashboardStatusTitle,
          storeId,
          startDate,
          endDate,
        });
        break;
      case "Project":
        navigation.navigate("ProjectListDashboard", {
          dashboardStatusProject,
          storeId,
          startDate,
          endDate,
        });
        break;
      case "Task":
        navigation.navigate("TaskListDashboard", {
          dashboardStatusTask,
          storeId,
          startDate,
          endDate,
        });
        break;
      default:
        console.log("Unknown type for navigation");
    }
  };
  return (
    <View style={appStyles.collectionBox}>
      <TouchableOpacity onPress={handleButtonClick}>
        <View>
          <View style={styles.contentContainer}>
            <View style={styles.textContainer}>
              <Text style={appStyles.boxValue}>{value}</Text>
              <Text style={appStyles.boxLabel}>{label}</Text>
            </View>
            <AntDesign name="right" size={13} color={AppColors.blue} />
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  datePickerButton: {
    borderColor: "#ccc",
    borderWidth: 1,
    height: 56,
    justifyContent: "center",
    marginVertical: 15,
    borderRadius: 8,
    marginHorizontal: 10,
  },
  datePickerText: {
    color: "#000",
    fontFamily: "LatoRegular",
    fontSize: 16,
    marginHorizontal: 10,
    textAlignVertical: "center",
  },
  container: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginRight: 10,
  },
  searchContainer: {
    flexDirection: "row",
    backgroundColor: "#E9F0FE",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#BAD2FB",
    height: 57,
    paddingHorizontal: 16,
  },
  contentContainer: {
    flexDirection: "row",

    // alignItems: 'center', // Aligns items vertically
    justifyContent: "space-between", // Distributes space evenly between items
    //  paddingHorizontal: 8, // Adjust as needed
  },
  inventoryDesignWrapper: {
    marginHorizontal: 16,
    marginTop: 16,
  },

  textContainer: {
    flexDirection: "column",
  },

  rightIcon: {
    width: 20,
    height: 20,
    // resizeMode: 'contain', // Adjusts the image size to fit the container
    // marginLeft: 8,
    // Adjust as needed
  },
  tableIcon: {
    width: 80,
    height: 109,
    borderRadius: 8,
  },

  input: {
    flex: 1,
    height: "100%", // Take full height of the search container
    fontSize: 16,
    fontFamily: "LatoRegular",
    color: "#000000",
  },
  buttonContainer: {
    //  position: 'absolute',
    alignItems: "center",
    justifyContent: "center",
    marginBottom: -20,
    //  left: '50%', // Center the button horizontally
    //  transform: [{ translateY: 15 }], // Adjust to center the button icon
  },
  button: {
    width: 24,
    height: 24,
  },
  buttonIcon: {
    width: "100%",
    height: "100%",
    //  resizeMode: 'contain',
  },
  textTableContainer: {
    flexDirection: "row",
    marginHorizontal: 11,
    flex: 1,
    // justifyContent: "center",
    paddingVertical: 20,
  },
  dashboardTable: {
    backgroundColor: AppColors.clear,
    height: "auto",
    borderWidth: 0,
    borderRadius: 0,
  },
  imageStyle: {
    width: 15,
    height: 17,
  },
  topContent: {
    backgroundColor: AppColors.lightBlue,
    height: 60,
    borderTopStartRadius: 16,
    borderTopEndRadius: 16,
  },
  topBlueBox: {
    flexDirection: "row",
    height: 60,
    marginLeft: 11,
    alignItems: "center",
  },
  bottomBlueBox: {
    flexDirection: "row",
    height: 36,
    marginLeft: 11,
    alignItems: "center",
  },
  InnerButtonImg: {
    width: 20,
    height: 20,
    marginHorizontal: 18,
    marginVertical: 20,
  },
  buttonBoxMain: {
    flexDirection: "row",
    justifyContent: "flex-end",
    flex: 1,
  },
  buttonBox: {
    flexDirection: "row",
  },
  lightLbl: {
    color: "rgba(40, 4, 61, 1)",
    fontFamily: "LatoLight",
    fontSize: 15,
    opacity: 0.6,
    textAlign: "center",
  },
  emptyFlatlist: {
    marginTop: 5,
    fontFamily: "LatoRegular",
    fontSize: 14,
    color: AppColors.purple,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  calendarContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    width: "95%", // Adjusted width
  },
  closeButton: {
    marginTop: 20,
    backgroundColor: AppColors.blue,
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: "center",
  },
  closeButtonText: {
    color: "#fff",
    fontFamily: "LatoBold",
    fontSize: 16,
  },
});
export default Dashboard;
