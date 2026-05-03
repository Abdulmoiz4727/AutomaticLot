import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Text,
  View,
  TextInput,
  Image,
  StyleSheet,
  TouchableOpacity,
  Animated,
  FlatList,
  ScrollView,
  StatusBar,
  Modal,
} from "react-native";
import {
  SafeAreaFrameContext,
  SafeAreaView,
} from "react-native-safe-area-context";
import appStyles from "../Styles/appStyles";
import InventoryDesign from "./InventoryDesign";
import searchStyles from "../Styles/searchStyles";
import AppColors from "../Designables/AppColors";
import CheckInDesign from "./CheckInDesign";
import TopHeader from "./TopHeader";
import AppUtils from "../Helpers/AppUtils";
import { Constants } from "./Constant";
import { fetchDataWithHeader } from "./Api";
import { API } from "./Constant";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Indicator from "../Helpers/Indicator";
import DropDownNew from "../Helpers/DropDownNew";
import CalendarPicker from "react-native-calendar-picker";
import CommonUtils from "../Helpers/CommonUtils";
import GetCommonApi from "../Helpers/GetCommonApi";
import { Ionicons } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";

const CheckIn = ({ navigation }) => {
  const token = AppUtils.get(Constants.token);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  //pagination hooks
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const isFocused = useIsFocused();

  const [dropDown, setDropDown] = useState({
    storeId: AppUtils.get(Constants.defualtStore),
    checkinby: "",
    checkinloc: "",
    Status: false,
  });
  const [dropdownChanged, setDropdownChanged] = useState(false);
  useEffect(() => {
    if (isFocused) {
      const fetchData = async () => {
        const token = await AppUtils.get(Constants.token);
        fetchDataFromApi(token, 1);
        fetchTitleLocationHeldList();
        getFuelTypesData();
      };
      fetchData();
    }
  }, [isFocused]);
  const fetchTitleLocationHeldList = async () => {
    const token = AppUtils.get(Constants.token);
    const data = await GetCommonApi(
      API.GetEmployeeByBDCPermission,
      { removeOptionAll: true, storeId: AppUtils.get(Constants.defualtStore) },
      token
    );
    if (data) {
      const response = data;

      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.EmployeeBDC, transformedModuleData);
    }
  };
  const getFuelTypesData = async () => {
    const token = AppUtils.get(Constants.token);
    const data = await GetCommonApi(API.GetTitleLocationHeldList, {}, token);
    if (data) {
      const response = data.data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.GetTitleLocationHeldList, transformedModuleData);
    }
  };
  const fetchDataFromApi = async (
    token,
    page,
    dropDownOverride = null,
    startDateOverride = null,
    endDateOverride = null
  ) => {
    const fromDate =
      startDateOverride ??
      startDate ??
      new Date(CommonUtils.getOneMonthOldDate()).toISOString();
    const today = new Date(AppUtils.getTodayDate());
    today.setHours(23, 59, 59, 999);
    const toDate = endDateOverride ?? endDate ?? today.toISOString();

    const activeDropDown = dropDownOverride ?? dropDown;
    try {
      const requestBody = {
        pageNumber: page,
        pageSize: 10,
        storeIds: activeDropDown.storeId ? [activeDropDown.storeId] : [],
        isScanned: true,
        startDate: fromDate,
        endDate: toDate,
        checkInLocation: activeDropDown.checkinloc || null,
        groupId: 1,
        checkInBy: activeDropDown.checkinby || null,
      };
      setLoading(true);
      console.log("ahgc", requestBody);
      const response = await fetchDataWithHeader(
        API.GetCheckInlist,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setResponseData(responseDataVal || null);
          if (page === 1) {
            setDataVal(responseDataVal?.items || []);
            // console.log("zxvcg", dataVal);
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
      } else if (response.status === 401) {
        setLoading(false);
        AppUtils.removeItemFromAsyncStore();
        navigation.replace("Auth");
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
      fetchDataFromApi(token, currentPage + 1).finally(() => {
        setLoading(false); // Reset loading state after fetch
      });
    }
  }, [loading, currentPage, totalPages]);

  const handleDropDownChange = (value, type) => {
    console.log(`${type} selected:`, JSON.stringify(value, null, 2));

    setDropDown((prevState) => {
      const updatedState = {
        ...prevState,
        // Use value.value for checkinloc, otherwise use value.key
        [type]: type === "checkinloc" ? value.value : value.key,
      };
      return updatedState;
    });

    setDropdownChanged(true);

    // If store is selected, update the lists based on store
    if (type === "storeId") {
      // Reset other dropdowns when store changes
      setDropDown((prevState) => ({
        ...prevState,
        checkinby: "",
        checkinloc: "",
      }));

      // Fetch data for the selected store
      fetchDataFromApi(token, 1);
    }
  };
  useEffect(() => {
    if (dropdownChanged) {
      // console.log("Triggering TaskFetch with updated dropdown:", dropDown);
      fetchDataFromApi(token, 1);
      setDropdownChanged(false); // Reset flag to avoid repeated API calls
    }
  }, [dropDown, dropdownChanged]);
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const selectedStartDateRef = useRef(null);
  const selectedEndDateRef = useRef(null);

  const handleDateChange = (start, end) => {
    var startConvert = null;
    if (start !== null) {
      setStartDate(AppUtils.formatDateServer(start));
    }
    if (end !== null) {
      setEndDate(AppUtils.formatDateServer(end));
    }

    // If both dates are selected, fetch data with the date range
    if (start && end) {
      fetchDataFromApi(token, 1);
    }
  };
  const handleResetFilters = () => {
    const resetDropDown = {
      storeId: AppUtils.get(Constants.defualtStore),
      checkinby: null,
      checkinloc: null,
    };

    setDropDown(resetDropDown);
    setStartDate(null);
    setEndDate(null);

    // Pass the reset state directly
    fetchDataFromApi(token, 1, resetDropDown, null, null);
  };

  return (
    // <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
    <View style={{ backgroundColor: AppColors.white, flex: 1 }}>
      <StatusBar barStyle="light-content" />
      <TopHeader navigation={navigation} />

      <Text
        style={{
          fontSize: 20,
          fontFamily: "LatoBold",
          marginHorizontal: 10,
          marginVertical: 5,
          color: AppColors.purple,
        }}
      >
        Check In List
      </Text>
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
            key={dropDown.checkinby}
            label="Check In By"
            type={"checkinby"}
            defaultId={dropDown.checkinby}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "checkinby")
            }
            data={AppUtils.get(Constants.EmployeeBDC)}
          />
        </View>
      </View>
      {/* <View
        style={{
          flexWrap: "wrap",
          flexDirection: "row",
          width: "100%",
          alignItems: "center",
        }}
      > */}

      <DatePickerView
        handleDropDownChange={handleDropDownChange}
        onDateChange={handleDateChange}
      />
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <View style={{ width: "70%" }}>
          <DropDownNew
            key={dropDown.checkinloc}
            label="Check In Loc"
            type={"checkinloc"}
            defaultId={dropDown.checkinloc}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "checkinloc")
            }
            data={AppUtils.get(Constants.GetTitleLocationHeldList)}
          />
        </View>
        <TouchableOpacity onPress={handleResetFilters}>
          <Text style={Styles.resetbtn}>Reset</Text>
        </TouchableOpacity>
      </View>
      {/* </View> */}
      <ScrollView style={appStyles.scroll}>
        {/* <SearchBar /> */}
        <View>
          <View testID="checkInView" style={Styles.dashboardTable}>
            {responseData &&
            responseData.items &&
            responseData.items.length > 0 ? (
              <FlatList
                data={dataVal}
                renderItem={({ item, index }) => (
                  <CheckInCell
                    key={index}
                    index={index}
                    value={item}
                    responseData={responseData}
                    dataVal={dataVal}
                    navigation={navigation}
                    loading={loading}
                  />
                )}
                keyExtractor={(item, index) => index.toString()}
                horizontal={false}
                scrollEnabled={false}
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
            ) : (
              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  width: 350,
                  paddingVertical: 50,
                }}
              >
                <Ionicons name="file-tray-outline" size={30} color="gray" />
                <Text style={appStyles.emptyFlatlist}>No data found</Text>
              </View>
            )}
          </View>
        </View>
        {loading && <Indicator />}
      </ScrollView>
    </View>
  );
};
const CheckInCell = ({ value, dataVal, index, loading }) => {
  if (!value) {
    return null;
  }
  return (
    <View style={{ marginHorizontal: 10, marginVertical: 5 }}>
      <View
        style={{
          flexDirection: "row",
          backgroundColor: AppColors.lightBlue,
          borderColor: AppColors.border,
          borderWidth: 1,
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 15,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
        }}
      >
        <View
          style={{
            marginVertical: 10,
            alignContent: "center",
            gap: 5,
          }}
        >
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 16, color: AppColors.blue },
            ]}
          >
            {value.Year} {""} {value.Make} {""} {value.Model}
          </Text>
          {/* <Text style={[appStyles.boldLato, { fontSize: 16 }]}>VIN</Text> */}
          <Text style={[appStyles.boldLato, { fontSize: 14, color: "gray" }]}>
            {value.VIN}
          </Text>
        </View>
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
            Store:
          </Text>
          <TouchableOpacity>
            <Text
              style={{
                fontFamily: "LatoMedium",
                color: AppColors.blue,
                height: 24,
                paddingLeft: 5,
              }}
            >
              {value.StoreCode}
            </Text>
          </TouchableOpacity>
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Check In: {AppUtils.convertDateMonth(value.CheckInDate)} || Check In
          By: {value.CheckInName}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Vehicle Info: {value.Year}-{value.Make}-{value.Model}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Check In Loc: {value.ActualLocation}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Trim: {value.Trim} || Miles: {value.MilesIn || 0}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Color: {value.ExteriorColorName} || Age: {value.VehicleAge} || CR %:{" "}
          {value.CRPercentage}
        </Text>
      </View>
    </View>
  );
};
const DatePickerView = ({ handleDropDownChange, onDateChange }) => {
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
      const startDate = new Date(selectedStartDateRef.current);
      const endDate = new Date(selectedEndDateRef.current);
      const formatDate = (date) => {
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const day = date.getDate().toString().padStart(2, "0");
        const year = date.getFullYear();
        return `${month}/${day}/${year}`;
      };
      return `${formatDate(startDate)} - ${formatDate(endDate)}`;
    } else if (selectedStartDateRef.current) {
      const startDate = new Date(selectedStartDateRef.current);
      const formatDate = (date) => {
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const day = date.getDate().toString().padStart(2, "0");
        const year = date.getFullYear();
        return `${month}/${day}/${year}`;
      };
      return `Start Date: ${formatDate(startDate)}`;
    } else {
      // Format default dates
      const oneMonthOld = new Date(AppUtils.getOneWeekOldDate());
      const today = new Date(AppUtils.getTodayDate());
      const formatDate = (date) => {
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const day = date.getDate().toString().padStart(2, "0");
        const year = date.getFullYear();
        return `${month}/${day}/${year}`;
      };
      return `${formatDate(oneMonthOld)} To ${formatDate(today)}`;
    }
  };
  return (
    <View>
      <TouchableOpacity
        onPress={handleDatePicker}
        style={Styles.datePickerButton}
      >
        <Text style={Styles.datePickerText}>{renderSelectedDateText()}</Text>
      </TouchableOpacity>

      {isDatePickerVisible && (
        <Modal
          transparent={true}
          animationType="slide"
          visible={isDatePickerVisible}
          onRequestClose={() => setDatePickerVisibility(false)}
        >
          <View style={Styles.modalContainer}>
            <View style={Styles.calendarContainer}>
              <CalendarPicker
                allowRangeSelection={true}
                selectedStartDate={selectedStartDateRef.current}
                selectedEndDate={selectedEndDateRef.current}
                onDateChange={(date, type) => handleDateChange(date, type)}
              />
              <TouchableOpacity
                style={Styles.closeButton}
                onPress={() => setDatePickerVisibility(false)}
              >
                <Text style={Styles.closeButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
};
const Styles = StyleSheet.create({
  textTableContainer: {
    flexDirection: "row",
    marginHorizontal: 11,
    justifyContent: "space-between",
    flex: 1,
    marginVertical: 23,
  },
  dashboardTable: {
    backgroundColor: AppColors.clear,
    height: "auto",
    //   padding: 8,
    borderWidth: 0,
    //    borderColor: "#4285F4",
    borderRadius: 0,
  },
  imageStyle: {
    width: 15,
    height: 17,
  },
  topContent: {
    backgroundColor: AppColors.lightBlue,
    height: 96,
    borderTopStartRadius: 16,
    borderTopEndRadius: 16,
  },
  tableBox: {
    //  flex: 0,
  },
  topBlueBox: {
    flexDirection: "row",
    height: 60,
    marginLeft: 11,
    alignItems: "center",

    //  justifyContent: "center",
  },
  bottomBlueBox: {
    flexDirection: "row",
    height: 36,
    marginLeft: 11,
    alignItems: "center",

    //  alignItems: "center",

    //    justifyContent: "space-between",
  },
  InnerButtonImg: {
    width: 20,
    height: 20,
    marginHorizontal: 18,
    marginVertical: 20,
    // justifyContent: "center",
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
    textAlign: "left",
  },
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
  resetbtn: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 17,
    marginHorizontal: 10,
    borderStyle: "dotted",
    borderColor: "orange",
    color: "orange",
  },
});

export default CheckIn;
