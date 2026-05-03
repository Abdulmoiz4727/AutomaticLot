import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Modal,
  FlatList,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import appStyles from "../../Styles/appStyles";
import AppColors from "../../Designables/AppColors";
import AppUtils from "../../Helpers/AppUtils";
import DropDownNew from "../../Helpers/DropDownNew";
import { Constants } from "../Constant";
import CustomSegmentedControl from "../../Designables/CustomSegmentedControl";
import { API } from "../Constant";
import { fetchDataWithHeader } from "../Api";
import Indicator from "../../Helpers/Indicator";
import AntDesign from "@expo/vector-icons/AntDesign";
import CustomAlert from "./CustomAlert";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import GetCommonApi from "../../Helpers/GetCommonApi";
import DropDownElement from "../../Helpers/DropDownElement";

const AuditSearch = ({
  visible,
  onClose,
  responseData,
  screen,
  auditSummaryId,
  handleMakeAppraisal,
  handleMakeOrphan,
  navigation,
  isAppraisal,
  response,
  auditStoreId,
  dropDownValue,
  setDropDownValue,
  updateCheckIn,
}) => {
  //  console.log("Response data:    ass", JSON.stringify(responseData, null, 2));
  // const [invStatus, setInvStatus] = useState(
  //   responseData.data && responseData.data[0]?.invStatus
  //     ? responseData.data[0].invStatus
  //     : null
  // );
  console.log("updateCheckInjhkg-----", updateCheckIn);
  const [invStatus, setInvStatus] = useState(
    responseData.data
      ? responseData.data.map((item) => item.invStatus || null)
      : []
  );

  // Add state to track if dropdown has been changed for each item
  const [dropdownChanged, setDropdownChanged] = useState(
    responseData?.data ? Array(responseData.data.length).fill(false) : []
  );

  // const [invStatus, setInvStatus] = useState(responseData.data[0].invStatus);
  // const [showSegmentedControl, setShowSegmentedControl] = useState(false);
  const [showSegmentedControl, setShowSegmentedControl] = useState(
    responseData?.data ? Array(responseData.data.length).fill(false) : []
  );
  // const [dropDownValue, setDropDownValue] = useState({});
  // const [dropDownValue, setDropDownValue] = useState();
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const token = AppUtils.get(Constants.token);
  const vehicleStatus = [
    // { key: "1", value: "Never Checked In" },
    { key: "2", value: "Checked In" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Missing" },
  ];
  const appraisalStatus = [{ key: "0", value: "Appraisal" }];

  const titleStatusData = [
    { key: "2", value: "Missing" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Checked In" },
    { key: "5", value: "Floored" },
  ];

  const keyStatusData = [
    { key: "2", value: "Missing" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Checked In" },
  ];
  const getDropdownProperties = (screen) => {
    switch (screen) {
      case "inventory":
        return { label: "Inventory Status", data: vehicleStatus };
      case "title":
        return { label: "Title Status", data: titleStatusData };
      case "key":
        return { label: "Key Status", data: keyStatusData };
      case "Appraisal":
        return { label: "Inv Status", data: appraisalStatus };
      default:
        return { label: "Inventory Status", data: availabilityStatusData };
    }
  };
  const handleDropDownChange = (value, type, index) => {
    console.log(
      `The field is ${value.key} & type is ${type} & index is ${index}`
    );

    if (type === "checkOut") {
      setDropDownValue((prevState) => ({
        ...prevState,
        [index]: value.key, // Store per index
      }));
    } else {
      // Update only the selected index in invStatus array
      setInvStatus((prevState) =>
        prevState.map((item, i) => (i === index ? value.key : item))
      );

      // Mark this dropdown as changed
      setDropdownChanged((prev) =>
        prev.map((item, i) => (i === index ? true : item))
      );

      if (type === "status" && value.key === "3") {
        console.log("Executing IF block");
        setShowSegmentedControl((prev) =>
          prev.map((item, i) => (i === index ? true : item))
        );
        console.log("Show Segmented Control for index:", index);
      } else {
        console.log("Executing ELSE block");
        console.log(
          `The inv status after store is ${invStatus} and value get ${value.key}`
        );
        setShowSegmentedControl((prev) =>
          prev.map((item, i) => (i === index ? false : item))
        );
      }
    }
  };

  // const handleDropDownChange = (value, type) => {
  //   console.log(`the field is ${value.key} & type is ${type} `);
  //   if (type === "checkOut") {
  //     setDropDownValue((prevState) => ({
  //       ...prevState,
  //       [segmentIndex]: value.key, // Ensure it's mapped correctly
  //     }));
  //   } else {
  //     setInvStatus(value.key);
  //     if (type === "status" && value.key === "3") {
  //       setShowSegmentedControl(true);
  //       console.log("Show Segmented Control upr wla:", showSegmentedControl);
  //     } else {
  //       setShowSegmentedControl(false);
  //       setInvStatus(value.key); // Update the invStatus as required
  //     }
  //   }
  // };
  const handleMakeAppraisalAndClose = () => {
    handleMakeAppraisal();
    onClose();
  };
  const handleMakeOrphanAndClose = () => {
    handleMakeOrphan();
    onClose();
  };

  let modalContent;

  if (responseData?.data && responseData.data?.length > 0 && isAppraisal) {
    // Appraisal Data Found Modal
    modalContent = (
      <View style={styles.modalView}>
        <View style={styles.listContainer}>
          <FlatList
            data={responseData.data}
            renderItem={({ item, index }) => (
              <DataCell
                key={index}
                value={item}
                dropDownValue={dropDownValue}
                onClose={onClose}
                getDropdownProperties={getDropdownProperties}
                screen={"Appraisal"}
                handleDropDownChange={handleDropDownChange}
                vehicleStatus={vehicleStatus}
                showSegmentedControl={showSegmentedControl}
                setSegmentIndex={setSegmentIndex}
                dropdownValue={dropDownValue}
                setDropDownValue={setDropDownValue}
                responseData={responseData.data}
                auditSummaryId={auditSummaryId}
                invStatus={invStatus}
                setLoading={setLoading}
                navigation={navigation}
                isAppraisal={isAppraisal}
                dropdownChanged={dropdownChanged}
                auditStoreId={auditStoreId}
                updateCheckIn={updateCheckIn}
              />
            )}
            keyExtractor={(item, index) => index.toString()}
            horizontal={false}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </View>
      </View>
    );
  } else if (
    responseData?.data &&
    responseData.data?.length > 0 &&
    !isAppraisal
  ) {
    // Default Data List Modal
    modalContent = (
      <View style={styles.modalView}>
        <View style={styles.listContainer}>
          <FlatList
            data={responseData.data}
            renderItem={({ item, index }) => (
              <DataCell
                key={index}
                index={index}
                value={item}
                onClose={onClose}
                getDropdownProperties={getDropdownProperties}
                screen={screen}
                handleDropDownChange={handleDropDownChange}
                vehicleStatus={vehicleStatus}
                showSegmentedControl={showSegmentedControl}
                setSegmentIndex={setSegmentIndex}
                dropdownValue={dropDownValue}
                setDropDownValue={setDropDownValue}
                responseData={responseData.data}
                auditSummaryId={auditSummaryId}
                invStatus={invStatus}
                setLoading={setLoading}
                navigation={navigation}
                response={response}
                dropdownChanged={dropdownChanged}
                updateCheckIn={updateCheckIn}
              />
            )}
            keyExtractor={(item, index) => index.toString()}
            horizontal={false}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </View>
      </View>
    );
  } else {
    // Not Found Modal
    modalContent = (
      <View style={styles.modalView}>
        <TouchableOpacity style={styles.closeButton} onPress={onClose}>
          <AntDesign name="close" size={24} color={AppColors.blue} />
        </TouchableOpacity>
        <View style={styles.modalHeader}>
          <AntDesign
            name="exclamationcircle"
            size={24}
            color={AppColors.blue}
          />
          <Text style={styles.modalTitle}>Not found</Text>
        </View>
        <Text style={styles.modalText}>
          Not found anywhere. What to do now?
        </Text>
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            onPress={handleMakeOrphanAndClose}
            style={styles.btn}
          >
            <Text style={appStyles.btntext}>Make Orphan</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleMakeAppraisalAndClose}
            style={styles.btn}
          >
            <Text style={appStyles.btntext}>Add To Appraisal</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Modal
        animationType="slide"
        transparent={true}
        visible={visible}
        onRequestClose={onClose}
      >
        <KeyboardAwareScrollView
          // style={{ marginVertical: 0 }}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          nestedScrollEnabled={true}
          onPress={() => Keyboard.dismiss()}
        >
          <View style={styles.centeredView}>{modalContent}</View>
        </KeyboardAwareScrollView>
        {loading && <Indicator />}
      </Modal>
    </View>
  );
};

const DataCell = ({
  value,
  index,
  onClose,
  dropDownValue,
  getDropdownProperties,
  screen,
  handleDropDownChange,
  vehicleStatus,
  showSegmentedControl,
  setSegmentIndex,
  dropdownValue,
  setDropDownValue,
  responseData,
  auditSummaryId,
  invStatus,
  setLoading,
  navigation,
  isAppraisal,
  response,
  dropdownChanged,
  auditStoreId,
  updateCheckIn,
}) => {
  const [dropDownData, setDropDownData] = useState(
    AppUtils.get(Constants.getStores)
  );
  const [selectedIndex, setSelectedIndex] = useState({});
  const { label, data } = getDropdownProperties(screen);
  const [label2, setLabel2] = useState("Store");
  const [checkOutType, setCheckOutType] = useState(
    responseData[index]?.checkOutType ? responseData[index]?.checkOutType : "4"
  );
  const [responseDataAudit, setResponseDataAudit] = useState(null);
  const getFilteredVehicleStatus = (invStatus) => {
    switch (invStatus) {
      case 1:
        return vehicleStatus.filter((status) => status.key !== "1"); // All options for 'Never Checked In'
      case 2:
        return vehicleStatus.filter((status) => status.key !== "1"); // Exclude 'Never Checked In'
      case 3:
        return vehicleStatus.filter(
          (status) =>
            status.key === "2" || status.key === "3" || status.key === "4"
        );
      case 4:
        return vehicleStatus.filter(
          (status) =>
            status.key === "2" || status.key === "3" || status.key === "4"
        ); // 'Checked In' and 'Missing' only
      default:
        return vehicleStatus; // Fallback to show all options
    }
  };
  useEffect(() => {
    if (invStatus.includes(2)) {
      setDropDownValue(2);
    }
    getParentModeuleData();
  }, []);
  const filteredVehicleStatus = getFilteredVehicleStatus(value.invStatus);
  const segmentValues = ["Store", "Employee", "Vendor", "Lead"];

  // Add function to find Check In option
  const findCheckInOption = () => {
    return filteredVehicleStatus.find((item) => item.value === "Checked In");
  };

  // Update defValue to use Check In if available
  const defValue = (() => {
    const checkInOption = findCheckInOption();
    return checkInOption ? checkInOption.key : invStatus;
  })();

  const auditAct = () => {
    console.log("in status is ", invStatus);
    if (invStatus === "" || invStatus === null) {
      Alert.alert("Alert", "Inventory status cannot be empty.", [
        { text: "OK" },
      ]);
    } else if (invStatus === 3 && dropdownValue === null) {
      Alert.alert("Alert", "Chcekout value cannot be empty.", [{ text: "OK" }]);
    } else {
      startAuditApi();
    }
  };
  console.log("whatis tis ssssssss", invStatus[index]);
  const startAuditApi = async () => {
    const responseObj = responseData[index];
    console.log("bojaect------", responseObj);
    console.log("updateCheckIngfbn,------", updateCheckIn);
    const token = await AppUtils.get(Constants.token);
    try {
      // Find the Check In option in the vehicleStatus array
      const checkInOption = vehicleStatus.find(
        (status) => status.value === "Checked In"
      );
      const defaultStatus = checkInOption ? checkInOption.key : null;
      let newStatus =
        updateCheckIn === true && dropdownChanged.includes(false)
          ? "2"
          : invStatus[index] || responseObj.invStatus;
      console.log("-------------------------&&&&&&&&&&&&&&& ", newStatus);
      const requestBody = {
        id: 0,
        latitude: "",
        longitude: "",
        geolocation: "",
        invId: responseObj.invId,
        fK_AuditSummaryId: auditSummaryId,
        invStoreId: responseObj.storeId || AppUtils.get(Constants.defualtStore),
        auditStoreId: auditStoreId || AppUtils.get(Constants.defualtStore),
        availabilityId: responseObj.availabilityid,
        isAppraisal: responseObj.isAppraisal,
        invStatus: newStatus,
        orphan: responseObj.isOrphan,
        isTrade: responseObj.isTrade,
        isNewInv: responseObj.isInventoryExist,
        isService: responseObj.isService,
        isEmpVehicle: responseObj.isEmpVehicle,
        isMobileScan: false,
        checkoutType: checkOutType,
        checkoutby: responseObj.checkOutBy || dropdownValue[index] || null,
        vin: responseObj.vin,
        year: responseObj.year,
        make: responseObj.make,
        model: responseObj.model,
      };
      console.log("Audit params ------------", requestBody);

      setLoading(true);
      const response = await fetchDataWithHeader(
        API.CreateInventoryAudit,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data.data;
          setResponseDataAudit(responseDataVal);
          console.log("responseDataAudit-------", responseDataVal);
          Alert.alert("Alert", "Audit Successfully", [
            {
              text: "OK",
              onPress: () => {
                console.log("invStatus[index]", responseObj.availabilityid);
                if (
                  responseObj.availabilityid !== 4 &&
                  (invStatus[index] === "2" ||
                    invStatus[index] === 2 ||
                    (updateCheckIn === true && dropdownChanged.includes(false)))
                ) {
                  onClose();
                  navigation.navigate("AuditCheckInSurvay", {
                    id: responseDataVal[0].invId,
                    fK_AuditId: responseDataVal[0]?.currentAuditId,
                  });
                } else {
                  onClose();
                }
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
  const getParentModeuleData = async () => {
    setLoading(true);
    const data = await GetCommonApi(API.GetLeadsDdl, {}, "GetLeadsDdl");
    setLoading(false);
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
  const handleSelect = (segIndex, flatListIndex) => {
    console.log(
      `Segment Selected: ${segIndex}, for FlatList Index: ${flatListIndex}`
    );

    setSelectedIndex((prev) => ({
      ...prev,
      [flatListIndex]: segIndex,
    }));

    let updatedData = [];
    let newLabel2 = "Store";

    switch (segIndex) {
      case 0:
        updatedData = AppUtils.get(Constants.getStores);
        newLabel2 = "Store";
        setCheckOutType("4");
        break;
      case 1:
        updatedData = AppUtils.get(Constants.Employee);
        newLabel2 = "Employee";
        setCheckOutType("1");
        break;
      case 2:
        updatedData = AppUtils.get(Constants.vendor);
        newLabel2 = "Vendor";
        setCheckOutType("3");
        break;
      case 3:
        updatedData = AppUtils.get(Constants.GetLeadsDdl);
        newLabel2 = "Lead";
        setCheckOutType("2");
        break;
      default:
        updatedData = AppUtils.get(Constants.getStores);
        newLabel2 = "Store";
        setCheckOutType("4");
    }

    console.log("Before DropDown Reset:", dropDownValue); // 🔹 Check current state

    // ✅ Reset dropdown value for that row
    setDropDownValue((prev) => {
      const newValues = { ...prev, [flatListIndex]: null };
      console.log("After DropDown Reset:", newValues); // 🔹 Confirm update
      return newValues;
    });

    setDropDownData(updatedData);
    setLabel2(newLabel2);
  };

  // const handleSelect = (index) => {
  //   console.log("Selected Index:", index);

  //   setSelectedIndex(index);
  //   setSegmentIndex(index);
  //   let updatedData;
  //   let newLabel2;
  //   switch (index) {
  //     case 0:
  //       updatedData =  AppUtils.get(Constants.getStores).slice(1);
  //       newLabel2 = "Store";
  //       setCheckOutType("4");
  //       setDropDownValue(null);
  //       break;
  //     case 1:
  //       updatedData = AppUtils.get(Constants.Employee);
  //       newLabel2 = "Employee";
  //       console.log(updatedData);
  //       setDropDownValue(null);
  //       setCheckOutType("1");
  //       break;
  //     case 2:
  //       updatedData = AppUtils.get(Constants.vendor);

  //       newLabel2 = "Vendor";
  //       setDropDownValue(null);
  //       setCheckOutType("3");
  //       break;
  //     default:
  //       updatedData =  AppUtils.get(Constants.getStores).slice(1); // Fallback
  //       newLabel2 = "Store";
  //       setDropDownValue(null);
  //   }

  //   // console.log('Updated Data:', updatedData);
  //   setDropDownData(updatedData);
  //   setLabel2(newLabel2);
  // };
  // console.log("Show Segmented Control:", value.availabilityid);
  return (
    <View style={{ width: "100%" }}>
      <View style={styles.dataCellMain}>
        <Text style={[appStyles.boldLato, { fontSize: 16, marginLeft: 16 }]}>
          {value.vin} ({value.storeCode})
        </Text>
      </View>
      <View
        style={{
          borderColor: AppColors.border,
          borderWidth: 1,
          borderBottomLeftRadius: 10,
          borderBottomRightRadius: 10,
        }}
      >
        <View style={{ paddingVertical: 16, paddingHorizontal: 16 }}>
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 0.8,
                fontFamily: "LatoMedium",
                lineHeight: 20,
                fontSize: 14,
              },
            ]}
          >
            Year: <Text style={styles.valueText}>{value.year}</Text> | Make:{" "}
            <Text style={styles.valueText}>{value.make}</Text>
            {value.sold} | Model:{" "}
            <Text style={styles.valueText}>{value.model}</Text>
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
        {value.availabilityid === 4 ? (
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 0.8,
                fontFamily: "LatoMedium",
                lineHeight: 20,
                fontSize: 14,
                marginVertical: 10,
                paddingLeft: 20,
              },
            ]}
          >
            Inv Status: <Text style={styles.valueText}>Sold</Text>
          </Text>
        ) : value.isAppraisal === true ? (
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 0.8,
                fontFamily: "LatoMedium",
                lineHeight: 20,
                fontSize: 14,
                marginVertical: 10,
                paddingLeft: 20,
              },
            ]}
          >
            Inv Status: <Text style={styles.valueText}>Appraisal</Text>
          </Text>
        ) : value.isOrphan === true ? (
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 0.8,
                fontFamily: "LatoMedium",
                lineHeight: 20,
                fontSize: 14,
                marginVertical: 10,
                paddingLeft: 20,
              },
            ]}
          >
            Inv Status: <Text style={styles.valueText}>Orphan</Text>
          </Text>
        ) : value.isEmpVehicle === true ? (
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 0.8,
                fontFamily: "LatoMedium",
                lineHeight: 20,
                fontSize: 14,
                marginVertical: 10,
                paddingLeft: 20,
              },
            ]}
          >
            Inv Status: <Text style={styles.valueText}>Employee</Text>
          </Text>
        ) : value.isService === true ? (
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 0.8,
                fontFamily: "LatoMedium",
                lineHeight: 20,
                fontSize: 14,
                marginVertical: 10,
                paddingLeft: 20,
              },
            ]}
          >
            Inv Status: <Text style={styles.valueText}>Service</Text>
          </Text>
        ) : (
          <DropDownNew
            label={label}
            type={"status"}
            defaultId={dropdownValue}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "status", index)
            }
            data={screen === "inventory" ? filteredVehicleStatus : data}
            containerStyle={styles.customDropDownStyle}
          />
        )}
        {showSegmentedControl[index] && (
          <>
            <View style={styles.segmentedControlContainer}>
              <CustomSegmentedControl
                values={segmentValues}
                // onSelect={handleSelect}
                onSelect={(segIndex) => handleSelect(segIndex, index)}
                selectedIndex={selectedIndex[index] ?? 0}
                radius={10}
              />
            </View>
            <DropDownElement
              key={`${index}-${dropDownValue?.[index] ?? "default"}`}
              label={label2}
              type={"checkOut"}
              defaultId={dropDownValue?.[index] ?? null}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "checkOut", index)
              }
              data={dropDownData}
              containerStyle={styles.customDropDownStyle}
            />
          </>
        )}

        <View
          style={{
            flexDirection: "row",
            margin: 16,
            gap: 16,
            flex: 1,
            marginTop: 8,
          }}
        >
          <TouchableOpacity style={styles.buttonClose} onPress={onClose}>
            <Text style={styles.btntext}>CLOSE</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.button,
              isAppraisal && { backgroundColor: "gray", opacity: 0.5 },
            ]}
            onPress={isAppraisal ? null : auditAct}
            disabled={isAppraisal}
          >
            <Text style={styles.btntext}>AUDIT</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    // marginBottom: 0,
  },
  segmentedControlContainer: {
    //   flexDirection: "row",
    justifyContent: "center",
    // alignItems: "center",

    // borderRadius: 8,
    marginTop: 8,
    marginHorizontal: 2,
  },
  dataCellMain: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: AppColors.lightBlue,
    borderColor: AppColors.border,
    borderWidth: 1,
    height: 50,
    alignItems: "center",
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  customDropDownStyle: {
    marginTop: 16,
    width: "90%",
    flex: 1,
  },
  valueText: {
    fontFamily: "LatoBold",
    opacity: 1.0,
    fontSize: 14.5,
  },
  modalView: {
    width: "90%",
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    position: "relative",
  },
  listContainer: {
    width: "100%",
    // marginBottom: 18,
    // alignItems: "center", // Center FlatList horizontally
  },
  separator: {
    height: 12,
  },
  dataCell: {
    width: "100%",
    alignItems: "center", // Center content horizontally
    backgroundColor: AppColors.lightBlue,
    borderColor: AppColors.border,
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 12, // Space between cells
  },
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "white",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    height: 50,
    paddingHorizontal: 15,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    backgroundColor: AppColors.headerBackground, // Optional: Define a header background color if needed
  },
  headerText: {
    fontSize: 16,
    fontWeight: "bold",
    color: AppColors.headerTextColor, // Optional: Define a text color for the header
  },
  body: {
    paddingVertical: 10,
    width: "100%",
    paddingHorizontal: 10,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  bodyText: {
    opacity: 0.6,
    fontFamily: "LatoMedium",
    lineHeight: 20,
    color: AppColors.bodyTextColor, // Optional: Define a text color for the body
  },
  footer: {
    flexDirection: "row",
    height: 45,
    alignItems: "center",
    justifyContent: "space-around",
    paddingHorizontal: 20,
  },
  footerText: {
    fontSize: 14,
    color: AppColors.footerTextColor, // Optional: Define a text color for the footer
  },
  divider: {
    borderWidth: 0.5,
    height: 35,
    borderColor: AppColors.border,
    marginHorizontal: 10,
  },
  button: {
    height: 50,
    flex: 1,
    backgroundColor: AppColors.blue,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    borderRadius: 15,
  },
  buttonDisabled: {
    backgroundColor: AppColors.gray, // Change color for disabled state
  },
  buttonClose: {
    height: 50,
    flex: 1,
    backgroundColor: AppColors.red,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    borderRadius: 15,
  },
  btntext: {
    color: "white",
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    paddingHorizontal: 10,
    marginTop: 10,
    gap: 15,
  },
  btn: {
    flex: 1,
    backgroundColor: AppColors.blue,
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    borderRadius: 8,
    paddingVertical: 12,
    minWidth: "auto",
  },
  closeButton: {
    position: "absolute",
    right: 15,
    top: 15,
    zIndex: 1,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 10,
    gap: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: "LatoBold",
    color: AppColors.blue,
    marginLeft: 8,
  },
  modalText: {
    fontSize: 16,
    fontFamily: "LatoRegular",
    color: AppColors.textGray,
    textAlign: "center",
    marginBottom: 20,
  },
});

export default AuditSearch;
