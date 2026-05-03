import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Modal,
} from "react-native";
import React, { useState, useRef, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import BackArrow from "../../Helpers/BackArrow";
import appStyles from "../../Styles/appStyles";
import DropDownNew from "../../Helpers/DropDownNew";
import CalendarPicker from "react-native-calendar-picker";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import { useIsFocused } from "@react-navigation/native";
import { API } from "../Constant";
import Indicator from "../../Helpers/Indicator";
import { fetchDataWithHeader } from "../Api";
import AppColors from "../../Designables/AppColors";
import { Ionicons } from "@expo/vector-icons";
import CommonUtils from "../../Helpers/CommonUtils";

const TitleSummary = ({ value }) => {
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const isFocused = useIsFocused();
  const [storeId, setStoreId] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  useEffect(() => {
    const fetchTokenAndData = async () => {
      fetchDataFromApi();
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused, storeId, endDate, startDate]);

  const handleDropDownChange = (value, type) => {
    console.log(`the field is ${value.key} & type is ${type} `);
    setStoreId(value.key);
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

  const fetchDataFromApi = async () => {
    const token = await AppUtils.get(Constants.token);
    const defaultStartDate = new Date(
      CommonUtils.getOneMonthOldDate()
    ).toISOString();
    const defaultEndDate = new Date(AppUtils.getTodayDate()).toISOString();

    const fromDate = startDate
      ? new Date(startDate).toISOString()
      : defaultStartDate;

    const toDate = endDate ? new Date(endDate).toISOString() : defaultEndDate;
    try {
      const requestBody = {
        pageNumber: 1,
        pageSize: 50,
        storeId: storeId,
        from: fromDate,
        to: toDate,
      };

      // console.log("the params", requestBody);
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.GetAllTitleAuditSummary,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          // console.log("the response", responseDataVal);
          setResponseData(responseDataVal.items);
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
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Title Audit Summary</Text>
      </View>
      <SearchBar
        handleDropDownChange={handleDropDownChange}
        onDateChange={handleDateChange}
      />

      <ScrollView showsVerticalScrollIndicator={false}>
        <View testID="mainBox" style={{ marginHorizontal: 10 }}>
          <View testID="InventoryView" style={appStyles.dashboardTable}>
            {responseData?.length > 0 ? (
              <FlatList
                data={responseData}
                renderItem={({ item, index }) => (
                  <InventoryCell key={index} index={index} value={item} />
                )}
                keyExtractor={(item, index) => index.toString()}
                horizontal={false}
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
                ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
              />
            ) : (
              <View style={appStyles.emptyListView}>
                <Ionicons name="file-tray-outline" size={30} color="gray" />
                <Text style={appStyles.emptyFlatlist}>No report found</Text>
              </View>
            )}
          </View>
          {loading && <Indicator />}
        </View>
      </ScrollView>
    </SafeAreaView>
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
      <DropDownNew
        label="Store Name"
        type={"storeId"}
        defaultId={AppUtils.get(Constants.defualtStore)}
        onSelectionChange={(value) => handleDropDownChange(value, "storeId")}
        data={AppUtils.get(Constants.getStores)}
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

const InventoryCell = ({ index, value }) => {
  const getBool = (value) => {
    // console.log({ value })
    if (value === null || value === "") {
      return null;
    } else {
      return value ? "Yes" : "No";
    }
  };
  return (
    <>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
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
        <Text style={[appStyles.boldLato, { fontSize: 16 }]}>
          {value.auditByStr} ({value.storeCode})
        </Text>
        {/* <View style={{ flexDirection: 'row', width: 90, justifyContent: 'space-between' }}>
                    <Text style={{ color: AppColors.purple, fontSize: 12, fontFamily: 'LatoRegular', opacity: 0.6 }}>10/18/2023</Text>
                    <Image source={require('../../assets/dotMenu.png')} style={{ width: 3.5, height: 15, }} />
                </View> */}
      </View>
      <View
        style={{
          borderColor: AppColors.border,
          borderWidth: 1,
          borderBottomLeftRadius: 10,
          borderBottomRightRadius: 10,
        }}
      >
        <View style={{ paddingVertical: 10, paddingHorizontal: 10 }}>
          <Text style={styles.textStyles}>
            Inventory Size: {value.total} | Scanned: {value.scannedTitles} |
            Sold: {value.sold} | Checked Out: {value.checkedOut}
          </Text>
          <Text style={styles.textStyles}>
            Never Checked In: {value.neverCheckIn} | Checked In: {value.checkIn}{" "}
          </Text>
          <Text style={styles.textStyles}>
            Veh Miss/Titile Miss: {value.vehMiss_TitleMiss} | Veh pre / Title
            Miss: {value.vehPre_TitleMiss} | Veh Sold / Title Miss:{" "}
            {value.vehsold_TitleMiss}
          </Text>
          <Text style={styles.textStyles}>
            Veh Sold / Title NotCheck: {value.vehsold_TitleNoCheck} | Veh Sold /
            Title floor:{value.vehsold_TitleFloor}
          </Text>
          <Text style={styles.textStyles}>
            Veh Sold / Title checkout: {value.vehsold_TitleCheckOut}
          </Text>
          <Text style={styles.textStyles}>
            Missing Count: {value.missing} | Floor Count: {value.floorCount} |
            Displaced Titles: {value.displaced}
          </Text>
          <Text style={styles.textStyles}>
            Orphans: {value.orphans} | Appraisal: {value.appraisals} | Trades:{" "}
            {value.trades} | Completed: {getBool(value.isComplete)}
          </Text>
        </View>
        <View
          style={{
            width: "100%",
            borderColor: AppColors.border,
            borderBottomWidth: 1,
            marginTop: 0,
          }}
        />
        <View
          style={{
            flexDirection: "row",
            height: 45,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={styles.text}>
            Started On: {AppUtils.convertDate(value.startedOn)}
          </Text>
          <View
            style={{
              borderWidth: 0.5,
              height: 35,
              borderColor: AppColors.border,
              marginHorizontal: 5,
            }}
          />
          <Text style={styles.text}>
            Completed On: {AppUtils.convertDate(value.completedOn) || null}
          </Text>
        </View>
      </View>
    </>
  );
};
const styles = StyleSheet.create({
  textStyles: {
    opacity: 0.6,
    fontFamily: "LatoMedium",
    lineHeight: 20,
    color: "#28043D",
    fontSize: 13,
    fontFamily: "LatoRegular",
  },
  text: {
    fontSize: 13,
    fontFamily: "LatoSemibold",
    lineHeight: 19,
    color: AppColors.purple,
    opacity: 0.6,
  },
  container: {
    flexDirection: "row",
    marginHorizontal: 0,
    alignItems: "center",
    justifyContent: "space-between",
    padding: 0,
  },
  customDropDownStyle: {
    marginLeft: 10,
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
    marginLeft: 12,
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
  textTableContainer: {
    flexDirection: "column",
    marginHorizontal: 8,
    marginTop: 4,
    flex: 1,
    gap: 5,
  },
});
export default TitleSummary;
