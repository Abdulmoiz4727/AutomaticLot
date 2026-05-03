import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  ActivityIndicator,
} from "react-native";
import React, { useState, useEffect, useCallback, useRef } from "react";
import BackArrow from "../../Helpers/BackArrow";
import { SafeAreaView } from "react-native-safe-area-context";
import { SelectList } from "react-native-dropdown-select-list";
import AppColors from "../../Designables/AppColors";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import appStyles from "../../Styles/appStyles";
import { useIsFocused } from "@react-navigation/native";
import { API } from "../Constant";
import { fetchDataWithHeader, fetchDataGetApi } from "../Api";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import { Alert } from "react-native";
import DropDownNew from "../../Helpers/DropDownNew";
import Indicator from "../../Helpers/Indicator";
import AuditInProgressModal from "./AuditInProgressModal";
import searchStyles from "../../Styles/searchStyles";
import AuditSearch from "./AuditSearch";
import { AlertConfirmation, showAlert } from "../../Helpers/AlertConfirmation";
import * as Clipboard from "expo-clipboard";

const ProcessKeyAudit = ({ navigation, route }) => {
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [responseData, setResponseData] = useState([]);
  const [startAuditData, setStartAuditData] = useState(null);
  const [getInventoryData, setGetInventoryData] = useState(null);

  const isFocused = useIsFocused();
  const [storeId, setStoreId] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [searchModal, setSearchModal] = useState(false);
  const [initialRender, setInitialRender] = useState(true);
  const [isSearchViewShow, setIsSearchViewShow] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [auditSummaryId, setAuditSummaryId] = useState();
  const [reloadDataTrigger, setReloadDataTrigger] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const flatListRef = useRef(null);
  const [counterList, setCounterList] = useState();
  const [dropDown, setDropDown] = useState({
    status: "",
    status2: "",
  });
  const [filters, setFilters] = useState({
    neverCheckInFilter: null,
    checkedInFilter: null,
    checkedOutFilter: null,
    missingFilter: null,
    inventoryListFilter: "",
  });
  useEffect(() => {
    console.log("The audit summar id ", route.params?.auditId);
    fetchDataFromApi(route.params?.auditId, 1);
    getKeyAuditCounter(route.params?.auditId);
  }, []);

  const fetchDataFromApi = async (auditId, page, requestBody = null) => {
    const token = await AppUtils.get(Constants.token);
    try {
      const finalRequestBody = requestBody
        ? {
            ...requestBody,
            pageNumber: page,
            pageSize: 10,
            auditSummaryId: auditId,
          }
        : {
            pageNumber: page,
            pageSize: 10,
            auditSummaryId: route.params?.auditId,
            autoDdl: filters.autoDdl,
            allFilter: filters.allFilter || null,
            neverCheckInFilter: filters.neverCheckInFilter || null,
            checkedInFilter: filters.checkedInFilter || null,
            checkedOutFilter: filters.checkedOutFilter || null,
            missingFilter: filters.missingFilter || null,
            inventoryListDropDown: filters.inventoryListDropDown || null,
            inventoryListFilter: filters.inventoryListFilter || "",
          };
      console.log("the parms are:", finalRequestBody);

      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await fetchDataWithHeader(
        API.GetKeyAuditList,
        finalRequestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;

          // setResponseData(responseDataVal.items)

          if (page === 1) {
            setResponseData(responseDataVal.items || []); // Ensure it's an array
          } else {
            setResponseData((prevData) => [
              ...prevData,
              ...(responseDataVal.items || []), // Ensure it's an array
            ]);
          }
          setCurrentPage(responseDataVal.pageIndex);
          var pages;
          pages = responseDataVal.totalPages;
          setTotalPages(pages || 1);
          console.log("total page are:", pages);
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
      if (page === 1) {
        setLoading(false);
      } else {
        setLoadingMore(false);
      }
    }
  };
  const getInventoryAudit = async () => {
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        VIN: searchText,
        isNotDecoded: false,
      };

      const response = await fetchDataGetApi(
        API.GetInventoryForKeyAudit,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          //  console.log("Response data:", JSON.stringify(response.data, null, 2));
          setGetInventoryData(response.data);
          setSearchModal(true);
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
    }
  };
  const getKeyAuditCounter = async (auditId) => {
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        auditSummaryId: auditId,
      };
      const response = await fetchDataGetApi(
        API.GetProcessKeyAuditFilterCounts,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data.data;
          setCounterList(responseDataVal);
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
    }
  };
  const cancelAuditAct = async () => {
    navigation.goBack();
  };
  const processAuditAct = async () => {
    AlertConfirmation(
      "Confirmation",
      "This will audit all inventory. Continue?",
      () => handleConfirm("complete") // Pass the function that calls handleConfirm with 'restart'
    );
  };

  const handleConfirm = (alertType) => {
    if (alertType === "complete") {
      completeAuditApi(); // Call function to restart the audit
    }
  };

  const completeAuditApi = async () => {
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        auditSummaryId: route.params?.auditId,
        storeId: route.params?.storeId,
      };
      console.log("complte", requestBody);

      setLoading(true);
      const response = await fetchDataGetApi(
        API.CompleteKeyAudit,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          showAlert("Alert", response.data.message);
          // navigation.goBack();
          navigation.navigate("KeySummary");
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

  const handleLoadMore = useCallback(() => {
    if (!loading && currentPage < totalPages) {
      fetchDataFromApi(auditSummaryId, currentPage + 1);
    }
  }, [loading, currentPage, totalPages, auditSummaryId]);
  const data = [
    { key: "1", value: "All" },
    { key: "2", value: "Never Checked In" },
    { key: "3", value: "Checked In" },
    { key: "4", value: "Checked Out" },
    { key: "5", value: "Missing" },
  ];
  const dataWithCounts = data.map((item) => {
    let count = 0;
    switch (item.value) {
      case "All":
        count = counterList?.TotalCount;
        break;
      case "Never Checked In":
        count = counterList?.NeverCheckInCount;
        break;
      case "Checked In":
        count = counterList?.CheckedInCount;
        break;
      case "Checked Out":
        count = counterList?.CheckedOutCount;
        break;
      case "Missing":
        count = counterList?.MissingCount;
        break;
      default:
        count = 0;
    }
    return {
      ...item,
      value: `${item.value} (${count})`,
    };
  });
  const data2 = [
    { key: "1", value: "All" },
    { key: "2", value: "Auto" },
    { key: "3", value: "Audited" },
  ];
  const handleDropDownChange = (value, type) => {
    setDropDown((prev) => ({ ...prev, [type]: value.key }));

    // Create new filters while preserving existing values
    const newFilters = {
      ...filters, // Preserve existing filter values
      neverCheckInFilter: null,
      checkedInFilter: null,
      checkedOutFilter: null,
      missingFilter: null,
      inventoryListFilter: "",
      // Preserve autoDdl and inventoryListDropDown values
    };

    // Set the appropriate filter based on selection
    if (type === "status2") {
      switch (value.key) {
        case "1": // All
          newFilters.allFilter = 1;
          newFilters.inventoryListFilter = "allFilter";
          break;
        case "2": // Never Checked In
          newFilters.neverCheckInFilter = 1;
          newFilters.inventoryListFilter = "neverCheckInFilter";
          break;
        case "3": // Checked In
          newFilters.checkedInFilter = 1;
          newFilters.inventoryListFilter = "checkedInFilter";
          break;
        case "4": // Checked Out
          newFilters.checkedOutFilter = 1;
          newFilters.inventoryListFilter = "checkedOutFilter";
          break;
        case "5": // Missing
          newFilters.missingFilter = 1;
          newFilters.inventoryListFilter = "missingFilter";
          break;
        default:
          // For "All" or other cases, keep filters as null
          break;
      }
    }
    // Update filters in state
    setFilters(newFilters);

    if (flatListRef.current) {
      flatListRef.current.scrollToOffset({ offset: 0, animated: true });
    }

    // Use newFilters directly in the API call instead of waiting for state update
    const requestBody = {
      pageNumber: 1,
      pageSize: 10,
      auditSummaryId: route.params?.auditId,
      autoDdl: newFilters.autoDdl,
      allFilter: newFilters.allFilter || null,
      neverCheckInFilter: newFilters.neverCheckInFilter || null,
      checkedInFilter: newFilters.checkedInFilter || null,
      checkedOutFilter: newFilters.checkedOutFilter || null,
      missingFilter: newFilters.missingFilter || null,
      inventoryListDropDown: newFilters.inventoryListDropDown,
      inventoryListFilter: newFilters.inventoryListFilter || "",
    };

    // Call API with the new filters directly
    fetchDataFromApi(route.params?.auditId, 1, requestBody);
  };

  const handleDropDown = (value, type) => {
    setDropDown((prev) => ({ ...prev, [type]: value.key }));

    // Create new filters while preserving existing values
    const newFilters = {
      ...filters, // Preserve existing filter values
    };

    // Set the appropriate filter based on selection
    if (type === "status") {
      switch (value.key) {
        case "1": // All
          newFilters.autoDdl = null;
          newFilters.inventoryListDropDown = null;
          break;
        case "2": // Auto
          newFilters.autoDdl = 0;
          newFilters.inventoryListDropDown = 0;
          break;
        case "3": // Audited
          newFilters.autoDdl = 1;
          newFilters.inventoryListDropDown = 1;
          break;
        default:
          // For "All" or other cases, keep filters as null
          break;
      }
    }
    // Update filters in state
    setFilters(newFilters);
    if (flatListRef.current) {
      flatListRef.current.scrollToOffset({ offset: 0, animated: true });
    }

    // Use newFilters directly in the API call instead of waiting for state update
    const requestBody = {
      pageNumber: 1,
      pageSize: 10,
      auditSummaryId: route.params?.auditId,
      autoDdl: newFilters.autoDdl,
      allFilter: newFilters.allFilter || null,
      neverCheckInFilter: newFilters.neverCheckInFilter || null,
      checkedInFilter: newFilters.checkedInFilter || null,
      checkedOutFilter: newFilters.checkedOutFilter || null,
      missingFilter: newFilters.missingFilter || null,
      inventoryListDropDown: newFilters.inventoryListDropDown,
      inventoryListFilter: newFilters.inventoryListFilter || "",
    };

    // Call API with the new filters directly
    fetchDataFromApi(route.params?.auditId, 1, requestBody);
  };
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Complete Key Audit</Text>
      </View>
      {/* {isSearchViewShow && (
        <SearchBar
          getInventoryAudit={getInventoryAudit}
          setSearchText={setSearchText}
          searchText={searchText}
        />
      )}
      <View style={{ marginHorizontal: 15, flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
        <DropDownNew
          label="Store Name"
          type={"storeId"}
          defaultId={0}
          onSelectionChange={(value) => handleDropDownChange(value, "storeId")}
          data={AppUtils.get(Constants.getStores)}
          containerStyle={styles.customDropDownStyle}
        />
      </View> */}
      <View
        style={{
          marginHorizontal: 15,
          flexDirection: "row",
          justifyContent: "space-between",
          marginTop: 10,
        }}
      >
        <View style={{ width: "40%" }}>
          <DropDownNew
            label=""
            type={"status"}
            defaultId={1}
            onSelectionChange={(value) => handleDropDown(value, "status")}
            data={data2}
          />
        </View>
        <View style={{ width: "62%" }}>
          <DropDownNew
            label="Sort By"
            type={"status2"}
            defaultId={1}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "status2")
            }
            data={dataWithCounts}
          />
        </View>
      </View>
      <FlatList
        style={{ marginHorizontal: 16 }}
        ref={flatListRef}
        data={responseData}
        renderItem={({ item, index }) => (
          <InventoryCell key={index} index={index} value={item} />
        )}
        keyExtractor={(item, index) => index.toString()}
        horizontal={false}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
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
      <View
        style={{
          marginHorizontal: 15,
          flexDirection: "row",
          justifyContent: "space-between",
          marginVertical: 10,
          alignItems: "center",
        }}
      >
        <TouchableOpacity onPress={cancelAuditAct} style={styles.cancelBtn}>
          <Text style={appStyles.btntext}>CANCEL</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={processAuditAct} style={styles.processBtn}>
          <Text style={appStyles.btntext}>COMPLETE AUDIT</Text>
        </TouchableOpacity>
      </View>

      {loading && <Indicator />}
    </SafeAreaView>
  );
};
const SearchBar = ({ getInventoryAudit, searchText, setSearchText }) => {
  return (
    <>
      <View style={{ flexDirection: "row" }}>
        <View
          testID="Search"
          style={[
            searchStyles.searchContainer,
            { justifyContent: "space-between", flex: 1 },
          ]}
        >
          <TextInput
            style={searchStyles.input}
            placeholder="Search VIN..."
            placeholderTextColor="#A0A0A0"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
        <View style={styles.searchView}>
          <TouchableOpacity onPress={getInventoryAudit}>
            <Image
              source={require("../../assets/search.png")}
              style={searchStyles.icon}
            />
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
};

const InventoryCell = ({ index, value }) => {
  const availabilityStatusData = [
    { key: "1", value: "Available / Not Ready" },
    { key: "2", value: "Available / Ready" },
    { key: "3", value: "Deposit Hold" },
    { key: "4", value: "Sold" },
  ];
  const InvStatus = [
    { key: "1", value: "Never Checked In" },
    { key: "2", value: "Checked In" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Missing" },
  ];
  const keyStatus = [
    { key: "1", value: "Never Checked In" },
    { key: "2", value: "Missing" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Checked In" },
  ];
  const getStatusColor = (InvStatus) => {
    switch (InvStatus) {
      case 1: // Never Checked In
        return AppColors.orange;
      case 2: // Checked In
        return AppColors.blue;
      case 3: // Checked Out
        return AppColors.green;
      case 4: // Missing
        return AppColors.red;
      default:
        return "gray"; // Default color
    }
  };
  const getAvailabilityStatus = (id) => {
    if (id == null) {
      // Check for null or undefined

      return "Unknown Status"; // Or handle as per your requirement
    }
    const status = availabilityStatusData.find(
      (item) => item.key === id.toString()
    );
    return status ? status.value : "Unknown Status";
  };
  const getInvStatus = (id) => {
    const status = InvStatus.find((item) => item.key === id.toString());
    return status ? status.value : "-";
  };
  const getKeyStatus = (id) => {
    const status = keyStatus.find((item) => item.key === id.toString());
    return status ? status.value : "-";
  };
  const getBool = (value) => {
    // console.log({ value })
    if (value === null || value === "") {
      return null;
    } else {
      return value ? "Yes" : "No";
    }
  };
  const renderIfNotNull = (label, value, callback) => {
    if (
      value !== null &&
      value !== undefined &&
      value !== "" &&
      value !== " " &&
      value !== "-"
    ) {
      return (
        <>
          {" "}
          | {label}:{" "}
          <Text style={{ fontFamily: "LatoBold" }}>{callback(value)}</Text>
        </>
      );
    }
    return null;
  };
  const copyToBoard = () => {
    Clipboard.setStringAsync(value.vin);
    Alert.alert(
      "Copied to Clipboard",
      `VIN: ${value.vin} has been copied to clipboard.`
    );
  };
  return (
    // <TouchableOpacity key={index} onPress={() => handleButtonClick({ index, value })} testID={`box${index}`} style={appStyles.tableBox}>
    // <View>
    <>
      <View
        style={{
          // flexDirection: "row",
          backgroundColor: AppColors.lightBlue,
          borderColor: AppColors.border,
          borderWidth: 1,
          // alignItems: "center",
          paddingHorizontal: 15,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          justifyContent: "center",
          gap: 10,
          paddingVertical: 10,
        }}
      >
        <Text style={[appStyles.boldLato, { fontSize: 16 }]}>
          {value.year} {""} {value.make} {""} {value.model}
        </Text>
        <View style={{ flexDirection: "row" }}>
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 13, marginRight: 5, color: "gray" },
            ]}
          >
            {value.vin}
          </Text>
          <TouchableOpacity onPress={copyToBoard}>
            <Image
              source={require("../../assets/document.png")}
              style={styles.documnetIcon}
            />
          </TouchableOpacity>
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
            alignItems: "center",
          }}
        >
          <Text>Availability: </Text>
          <Text style={{ fontFamily: "LatoBold" }}>
            {getAvailabilityStatus(value.availabilityId)}
          </Text>
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium" },
          ]}
        >
          {renderIfNotNull("BG", value.isMissingBG, getBool)}
          {renderIfNotNull("In Opp", value.inOp, getBool)}
          {renderIfNotNull("Det", value.isdetailing, getBool)}
          {renderIfNotNull("Mech", value.isMechBad, getBool)}
          {renderIfNotNull("Body", value.isBodyBad, getBool)}
          {renderIfNotNull("Int", value.isInteriorBad, getBool)}
          {renderIfNotNull("Glass", value.isGlassBad, getBool)}
          {renderIfNotNull("Tire", value.isTireWheelBad, getBool)}
          {renderIfNotNull("GasLvl", value.gaslevel, (gaslevel) => gaslevel)}
          {renderIfNotNull(
            "CheckOutBy",
            value.checkoutby,
            (checkoutby) => checkoutby
          )}
          {renderIfNotNull("Stock #", value.stockNo, (stockNo) => stockNo)}
          {renderIfNotNull(
            "key Status",
            getKeyStatus(value.keyStatus),
            (keyStatus) => keyStatus
          )}
          {renderIfNotNull("Key Count", value.keyCount, (keyCount) => keyCount)}
          {renderIfNotNull("Damage", value.keyDamage, getBool)}
          {renderIfNotNull(
            "Audited on",
            AppUtils.convertDate(value.addedOn),
            (addedOn) => addedOn
          )}
        </Text>
        <View
          style={{ flexDirection: "row", marginTop: 4, alignItems: "center" }}
        >
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Inv Status:
          </Text>
          <View
            style={{
              backgroundColor: getStatusColor(value.invStatus),
              borderRadius: 12,
              marginLeft: 8, // Adjust margin as needed
              paddingHorizontal: 12,
              paddingVertical: 3,
            }}
          >
            <Text
              style={{
                fontFamily: "LatoMedium",
                color: "white",
                textAlign: "center",
              }}
            >
              {getInvStatus(value.invStatus)}
            </Text>
          </View>
        </View>
        {/* <View testID='forRowDirection' style={appStyles.tableInnerContainer}>
                            <View style={appStyles.blueBullet}>
                                <Image source={require('../../assets/document.png')} style={appStyles.documnetIcon} />
                                <Text style={[appStyles.purpleLato, { opacity: 0.6, fontFamily: "LatoRegular", marginLeft: 4, marginRight: 15 }]}>(ROS) lj324792</Text>
                            </View>
                            <View style={appStyles.darkBlueBullet}>
                                <Text style={{ fontFamily: "LatoRegular", fontSize: 14, marginHorizontal: 15, color: "#fff" }}>CR: 0%</Text>
                            </View>
                            <View >
                                <Text style={{ fontFamily: "LatoRegular", fontSize: 14, marginHorizontal: 0, color: AppColors.purple }}>No</Text>
                            </View>
                        </View> */}
        {/* </View> */}
        {/* <View >
                        <Image source={require('../../assets/dotMenu.png')} style={{ width: 3.5, height: 15, marginTop: 8, marginRight: 8 }} />
                    </View> */}
      </View>
    </>
    //     </View>
    // </TouchableOpacity>
  );
};
const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    backgroundColor: "#f5f5f5",
    borderRadius: 5,
  },
  btn: {
    width: 135,
    height: 56,
    backgroundColor: AppColors.blue,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    marginVertical: 5,
  },
  processBtn: {
    flex: 1, // Makes each button take up equal width
    height: 56,
    backgroundColor: AppColors.blue,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    marginHorizontal: 10,
  },
  cancelBtn: {
    flex: 1, // Makes each button take up equal width
    height: 56,
    backgroundColor: AppColors.red,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    marginRight: 5,
  },
  customDropDownStyle: {
    marginLeft: 0,
    marginRight: 16,
    flex: 1,
    top: -2,
  },
  searchView: {
    backgroundColor: "white",
    marginVertical: 0,
    borderBottomWidth: 1,
    borderBottomColor: "#BAD2FB",
    width: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  documnetIcon: {
    width: 15,
    height: 15,
    marginRight: 8,
  },
});

export default ProcessKeyAudit;
