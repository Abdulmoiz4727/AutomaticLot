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
  Modal,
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
import DropDownElement from "../../Helpers/DropDownElement";
import Indicator from "../../Helpers/Indicator";
import AuditInProgressModal from "./AuditInProgressModal";
import searchStyles from "../../Styles/searchStyles";
import AuditSearch from "./AuditSearch";
import { AlertConfirmation, showAlert } from "../../Helpers/AlertConfirmation";
import * as Clipboard from "expo-clipboard";
import CustomSegmentedControl from "../../Designables/CustomSegmentedControl";
import GetCommonApi from "../../Helpers/GetCommonApi";

const ProcessInventoryAudit = ({ navigation, route }) => {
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

  // useEffect(() => {
  //   if (route.params?.auditId) {
  //     fetchDataFromApi(route.params.auditId, 1);
  //   }
  // }, [filters]);

  useEffect(() => {
    console.log("The audit summar id ", route.params?.auditId);
    fetchDataFromApi(route.params?.auditId, 1);
    getInventoryCounter(route.params?.auditId);
  }, []);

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
            autoDdl: filters.autoDdl || null,
            allFilter: filters.allFilter || null,
            neverCheckInFilter: filters.neverCheckInFilter || null,
            checkedInFilter: filters.checkedInFilter || null,
            checkedOutFilter: filters.checkedOutFilter || null,
            missingFilter: filters.missingFilter || null,
            inventoryListDropDown: filters.inventoryListDropDown || null,
            inventoryListFilter: filters.inventoryListFilter || "",
          };
      // console.log("the parms are:", finalRequestBody);

      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await fetchDataWithHeader(
        API.GetInventoryAuditList,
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
  const getInventoryCounter = async (auditId) => {
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        auditSummaryId: auditId,
      };
      const response = await fetchDataGetApi(
        API.GetProcessAuditFilterCounts,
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
        API.CompleteInventoryAudit,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          showAlert("Alert", response.data.message);
          navigation.navigate("InventoryAuditSummary");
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

  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Inventory Audit List</Text>
      </View>
      {/* {isSearchViewShow && (
        <SearchBar
          getInventoryAudit={getInventoryAudit}
          setSearchText={setSearchText}
          searchText={searchText}
        />
      )}*/}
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
            defaultId="1"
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
          <InventoryCell
            key={index}
            index={index}
            value={item}
            auditId={route.params?.auditId}
            responseData={responseData}
            navigation={navigation}
          />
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

const InventoryCell = ({ index, value, auditId, responseData, navigation }) => {
  useEffect(() => {
    getParentModeuleData();
  }, []);
  const availabilityStatusData = [
    { key: "1", value: "Available / Not Ready" },
    { key: "2", value: "Available / Ready" },
    { key: "3", value: "Deposit Hold" },
    { key: "4", value: "Sold" },
  ];
  const vehicleStatus = [
    { key: "1", value: "Never Checked In" },
    { key: "2", value: "Checked In" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Missing" },
  ];
  const getStatusColor = (invStatus) => {
    switch (invStatus) {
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
    const status = vehicleStatus.find((item) => item.key === id.toString());
    return status ? status.value : "Unknown Status";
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
    if (value !== null && value !== undefined && value !== "") {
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
  const [selectedinvStatus, setSelectedinvStatus] = useState(value?.invStatus);
  const showbtn = selectedinvStatus && selectedinvStatus !== value?.invStatus;
  const [dropDown, setDropDown] = useState({
    invStatus: "",
    checkoutBy: "",
  });
  const [checkoutModal, setCheckoutModal] = useState(false);
  const dropDownData = [
    { key: "1", value: "Never Checked In" },
    { key: "2", value: "Checked In" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Missing" },
  ];
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value?.key || "", // store only the key
    }));
  };
  const invStatus = value?.invStatus;
  const handleDropDownStatus = (type, value) => {
    // If same value is selected, do nothing
    if (value.key === selectedinvStatus) {
      return;
    }

    setDropDown((prev) => ({ ...prev, [type]: value.key }));

    if (type === "invStatus") {
      setSelectedinvStatus(value.key);
    }

    if (value.key === "2") {
      navigation.navigate("AuditCheckInSurvay", {
        id: responseData[index].invId,
        fK_AuditId: responseData[index].id,
      });
    } else if (value.key === "3") {
      setCheckoutModal(true);
    }
  };
  const getFilteredVehicleStatus = (invStatus) => {
    switch (invStatus) {
      case 1:
        return dropDownData.filter(
          (status) =>
            status.key === "1" || status.key === "2" || status.key === "4"
        );
      case 2:
        return dropDownData.filter(
          (status) =>
            status.key === "2" || status.key === "3" || status.key === "4"
        );
      case 3:
        return dropDownData.filter(
          (status) =>
            status.key === "2" || status.key === "3" || status.key === "4"
        );
      case 4:
        return dropDownData.filter(
          (status) => status.key === "2" || status.key === "4"
        );
      default:
        return dropDownData;
    }
  };
  const CreateInventoryAudit = async (result) => {
    const token = AppUtils.get(Constants.token);
    try {
      const requestBody = {
        auditStoreId: AppUtils.get(Constants.defualtStore),
        checkoutType: dropDownType,
        checkoutBy: dropDown.checkoutBy || null,
        fK_AuditSummaryId: auditId,
        geolocation: "",
        id:
          responseData && responseData[index]?.id
            ? responseData[index]?.id
            : "0",
        invId:
          responseData && responseData[index]?.invId
            ? responseData[index]?.invId
            : "0",
        invStatus: dropDown.invStatus,
        invStoreId: AppUtils.get(Constants.defualtStore),
        isAppraisal: false,
        isEmpVehicle: false,
        isMobileScan: false,
        isService: false,
        latitude: "",
        longitude: "",
        make:
          responseData && responseData[index]?.make
            ? responseData[index]?.make
            : "",
        model:
          responseData && responseData[index]?.model
            ? responseData[index]?.model
            : "",
        orphan: false,
        vin:
          responseData && responseData[index]?.vin
            ? responseData[index].vin
            : "",
        year:
          responseData && responseData[index]?.year
            ? responseData[index]?.year
            : "",
      };

      // setLoading(true);
      console.log("zvchv", requestBody);
      // return;
      const response = await fetchDataWithHeader(
        API.CreateInventoryAudit,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          Alert.alert("Alert", "Save Sucessfully");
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
      // setLoading(false);
    }
  };
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [dropDownType, setDropDownType] = useState(null);
  const segmentValues = ["Employee", "Lead/Cust", "Vender", "Store"];
  const handleSelect = (index) => {
    setSelectedIndex(index);
    switch (index) {
      case 0:
        setDropDownType("1");
        break;
      case 1:
        setDropDownType("2");
        break;
      case 2:
        setDropDownType("3");
        break;
      case 3:
        setDropDownType("4");
        break;
      default:
        console.log("This is default");
    }
  };
  const getParentModeuleData = async () => {
    const data = await GetCommonApi(API.GetLeadsDdl, {}, "GetLeadsDdl");
    if (data) {
      const response = data.data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.GetLeadsDdl, transformedModuleData);
    }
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
          height: 50,
          // alignItems: "center",
          paddingHorizontal: 15,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          justifyContent: "center",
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
        {/* <View style={appStyles.textTableContainer}> */}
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
        </Text>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ marginHorizontal: -10, width: "70%" }}>
            <DropDownNew
              label="Inv Status"
              type={"invStatus"}
              defaultId={value?.invStatus}
              onSelectionChange={(value) =>
                handleDropDownStatus("invStatus", value)
              }
              data={getFilteredVehicleStatus(value?.invStatus)}
            />
          </View>
          {showbtn && (
            <TouchableOpacity onPress={CreateInventoryAudit}>
              <Text style={styles.updatebtn}>Update</Text>
            </TouchableOpacity>
          )}
        </View>
        <Modal
          animationType="slide"
          transparent={true}
          visible={checkoutModal}
          onRequestClose={() => setCheckoutModal(false)}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: "rgba(0, 0, 0, 0.5)",
            }}
          >
            <View
              style={{
                backgroundColor: AppColors.lightBlue,
                padding: 20,
                borderRadius: 20,
                width: "90%",
              }}
            >
              <View style={styles.segmentedControlContainer}>
                <CustomSegmentedControl
                  values={segmentValues}
                  onSelect={handleSelect}
                  selectedIndex={selectedIndex}
                />
              </View>
              {dropDownType === "1" && (
                <DropDownNew
                  label="Employee*"
                  type={"checkoutBy"}
                  onSelectionChange={(value) =>
                    handleDropDownChange(value, "checkoutBy")
                  }
                  data={AppUtils.get(Constants.EmployeeBDC)}
                />
              )}
              {dropDownType === "2" && (
                <DropDownElement
                  label="Lead*"
                  type={"checkoutBy"}
                  onSelectionChange={(value) =>
                    handleDropDownChange(value, "checkoutBy")
                  }
                  data={AppUtils.get(Constants.GetLeadsDdl)}
                />
              )}
              {dropDownType === "3" && (
                <DropDownNew
                  label="Vendor*"
                  type={"checkoutBy"}
                  onSelectionChange={(value) =>
                    handleDropDownChange(value, "checkoutBy")
                  }
                  data={AppUtils.get(Constants.vendor)}
                />
              )}
              {dropDownType === "4" && (
                <DropDownNew
                  label="Store*"
                  type={"checkoutBy"}
                  onSelectionChange={(value) =>
                    handleDropDownChange(value, "checkoutBy")
                  }
                  data={AppUtils.get(Constants.getStores)}
                />
              )}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  marginVertical: 10,
                }}
              >
                <TouchableOpacity onPress={() => setCheckoutModal(false)}>
                  <Text
                    style={{
                      borderWidth: 1,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      fontFamily: "LatoRegular",
                      borderRadius: 8,
                      fontSize: 17,
                    }}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setCheckoutModal(false)}>
                  <View
                    style={{
                      flexDirection: "row",
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 8,
                      marginLeft: 10,
                      backgroundColor: AppColors.blue,
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "LatoSemibold",
                        color: "white",
                        fontSize: 16,
                      }}
                    >
                      Continue
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </>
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
  // customDropDownStyle: {
  //   marginLeft: 0,
  //   flex: 1,
  // },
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
  updatebtn: {
    backgroundColor: AppColors.blue,
    color: "white",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
});

export default ProcessInventoryAudit;
