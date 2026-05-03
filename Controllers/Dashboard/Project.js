import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Modal,
} from "react-native";
import React, { useState, useEffect, useCallback, useRef } from "react";
import BackArrow from "../../Helpers/BackArrow";
import appStyles from "../../Styles/appStyles";
import AppColors from "../../Designables/AppColors";
import AppUtils from "../../Helpers/AppUtils";
import { Constants, API } from "../Constant";
import { fetchDataGetApi, fetchDataWithHeader } from "../Api";
import Indicator from "../../Helpers/Indicator";
import { SafeAreaView } from "react-native-safe-area-context";
import { useIsFocused } from "@react-navigation/native";
import DropDownNew from "../../Helpers/DropDownNew";
import CalendarPicker from "react-native-calendar-picker";
import GetCommonApi from "../../Helpers/GetCommonApi";
import CommonUtils from "../../Helpers/CommonUtils";
const Project = ({ value, navigation }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const isFocused = useIsFocused();
  //pagination hooks
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [status, setStatus] = useState(0);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [searchField, setSearchField] = useState("");
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      ProjectFetch(token, 1);
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused, , endDate, status, searchField]);
  useEffect(() => {
    getParentModeuleData();
    // getSubModeuleData();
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

  const handleDateChange = (start, end) => {
    var startConvert = null;
    if (start !== null) {
      setStartDate(AppUtils.formatDateServer(start));
    }
    if (end !== null) {
      setEndDate(AppUtils.formatDateServer(end));
    }
  };
  const handleDropDownChange = (value, type) => {
    setStatus(value.key);
    // ProjectFetch(token,1);
  };

  const ProjectFetch = async (token, page) => {
    const defaultStartDate = new Date(
      CommonUtils.getOneMonthOldDate()
    ).toISOString();
    const defaultEndDate = new Date(AppUtils.getTodayDate()).toISOString();

    const fromDate = startDate ? startDate : defaultStartDate;
    const toDate = endDate ? endDate : defaultEndDate;
    try {
      const requestBody = {
        pageNumber: page,
        pageSize: 10,
        status: status,
        from: fromDate,
        to: toDate,
        rawSearch: searchField ? searchField : "",
      };
      //  console.log("params",requestBody)
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await fetchDataWithHeader(
        API.GetTaskProjectList,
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
          // console.log("current page:", currentPage);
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
    //  console.log("has more record", responseData?.hasNextPage);
    //  console.log("Callback", currentPage, totalPages);
    if (currentPage >= totalPages) {
      return;
    }
    if (!loading) {
      setLoading(true);
      ProjectFetch(token, currentPage + 1).finally(() => {
        setLoading(false);
      });
    }
  }, [loading, currentPage, totalPages]);
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Projects</Text>
      </View>
      <SearchBar setSearchField={setSearchField} />
      <DatePickerView
        handleDropDownChange={handleDropDownChange}
        onDateChange={handleDateChange}
      />
      <View>
        <TouchableOpacity
          onPress={() => navigation.navigate("AddProjects")}
          style={styles.btn}
        >
          <Text style={styles.btntext}>NEW PROJECT</Text>
        </TouchableOpacity>
      </View>
      <View testID="checkInView" style={{ flex: 1, marginBottom: 20 }}>
        <FlatList
          data={dataVal}
          renderItem={({ item, index }) => (
            <ProjectCell
              key={index}
              index={index}
              value={item}
              navigation={navigation}
              token={token}
              setDataVal={setDataVal}
            />
          )}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={
            loadingMore && !Indicator ? (
              <View style={{ alignItems: "center", marginVertical: 10 }}>
                <ActivityIndicator size="small" color="#0000ff" />
                <Text>Loading more...</Text>
              </View>
            ) : null
          }
        />
      </View>

      {loading && <Indicator />}
    </SafeAreaView>
  );
};
const SearchBar = ({ setSearchField }) => {
  return (
    <>
      <View testID="Search" style={searchStyles.searchContainer}>
        <Image
          source={require("../../assets/search.png")}
          style={searchStyles.icon}
        />
        <TextInput
          style={searchStyles.input}
          placeholder="Search..."
          placeholderTextColor="#A0A0A0"
          onChangeText={(text) => {
            var newText;
            newText = text;
            setSearchField(newText);
            // Trigger search immediately when text changes

            //  fetchDataFromApi(1, { searchField: newText, ...filterData });
          }}
        />
      </View>
    </>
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
      const oneMonthOld = new Date(CommonUtils.getOneMonthOldDate());
      const today = new Date(AppUtils.getTodayDate());
      const formatDate = (date) => {
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const day = date.getDate().toString().padStart(2, "0");
        const year = date.getFullYear();
        return `${month}/${day}/${year}`;
      };
      return `${formatDate(oneMonthOld)} - ${formatDate(today)}`;
    }
  };
  const Status = [
    { key: 1, value: "Open" },
    { key: 0, value: "Close" },
  ];

  return (
    <View testID="Search" style={styles.container}>
      <DropDownNew
        label="Status"
        type={"status"}
        defaultId={0}
        onSelectionChange={(value) => handleDropDownChange(value, "status")}
        data={Status}
        containerStyle={styles.customDropDownStyle}
      />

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
const ProjectCell = ({ index, value, navigation }) => {
  const statusText = (statustext) => {
    switch (statustext) {
      case 1:
        return "Open";
      case 2:
        return "Close";
      default:
        return "Unknown";
    }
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

    return `${formattedDate} ${formattedTime}`;
  };
  const convertDate = (date) => {
    if (!date || isInvalidDate(date)) return null; // Check for invalid or null

    const optionsDate = {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
    };

    const formattedDate = new Date(date).toLocaleDateString(
      "en-US",
      optionsDate
    ); // Use "en-US" for month/day/year format
    return `${formattedDate}`;
  };
  const truncateText = (text, wordLimit) => {
    const words = text.split(" ");
    if (words.length > wordLimit) {
      return words.slice(0, wordLimit).join(" ") + "...";
    }
    return text;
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
            <Text style={[appStyles.boldLato, { fontSize: 16 }]}>Name:</Text>
            <Text
              style={[
                appStyles.boldLato,
                { fontSize: 16, color: AppColors.blue, paddingLeft: 5 },
              ]}
            >
              {value.Name}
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
              CreatedBy:
            </Text>
            <Text
              style={{
                fontFamily: "LatoMedium",
                color: AppColors.blue,
                height: 24,
                paddingLeft: 5,
              }}
            >
              {value.AddedName}
            </Text>
          </View>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Status: {statusText(value.Status)} | UpdatedBy: {""}
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Start: {convertDate(value.StartTime) || "null"} | End:
            {convertDate(value.EndTime) || "null"}
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Viewed On : {convertDateTime(value.ViewedOn) || "null"}
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Modified On: {convertDateTime(value.ModifiedOn) || "null"}
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Created On: {convertDateTime(value.CreatedOn) || "null"}
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Description: {truncateText(value.Description, 5)}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};
const HandleButtonClick = ({ value, index, navigation }) => {
  const id = value.Id;
  navigation.navigate("AddProjects", {
    id: id,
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
  container: {
    // flex: 1,
    flexDirection: "row",
    marginHorizontal: 0,
    alignItems: "center",
    justifyContent: "space-between",
    padding: 0,
  },
  customDropDownStyle: {
    marginLeft: 16,
    marginRight: 0,
    flex: 1,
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
  searchContainer: {
    flexDirection: "row",
    backgroundColor: "#E9F0FE",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#BAD2FB",
    height: 57,
    paddingHorizontal: 16,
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
export default Project;
