import React, { useState, useEffect, useMemo } from "react";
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

const TitleAuditSearchModal = ({
  visible,
  onClose,
  responseData,
  screen,
  auditSummaryId,
  handleMakeAppraisal,
  handleMakeOrphan,
  navigation,
  setSearchModal,
  onAuditComplete,
  auditStoreId,
  updateCheckIn,
  preSaleAudit,
}) => {
  // console.log("Response data:", JSON.stringify(responseData.data, null, 2));
  const [invStatus, setInvStatus] = useState(
    responseData.data && responseData.data[0]?.invStatus
      ? responseData.data[0].invStatus
      : null
  );
  const [keyStatus, setKeyStatus] = useState(null);
  const [titleStatus, setTitleStatus] = useState(null);
  // useEffect(() => {
  //   if (updateCheckIn === true) {
  //     setKeyStatus("4");
  //   } else if (responseData?.data?.[0]?.keyStatus) {
  //     setKeyStatus(responseData.data[0].keyStatus);
  //   } else {
  //     setKeyStatus(null);
  //   }
  // }, [updateCheckIn, responseData]);
  const [keyCount, setKeyCount] = useState(1);
  const [showSegmentedControl, setShowSegmentedControl] = useState(false);
  const [dropDownValue, setDropDownValue] = useState(null);
  const [segmentIndex, setSegmentIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  const vehicleStatus = [
    { key: "1", value: "Never Checked In" },
    { key: "2", value: "Checked In" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Missing" },
  ];

  const titleStatusData = [
    { key: "2", value: "Missing" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Checked In" },
    { key: "5", value: "Floored" },
  ];

  const keyStatusData = [
    // { key: "1", value: "Never Checked In" },
    { key: "2", value: "Missing" },
    //  { key: "3", value: "Checked Out" },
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
      default:
        return { label: "Inventory Status", data: availabilityStatusData };
    }
  };
  const handleDropDownChange = (value, type) => {
    console.log("value.key", value.key);
    setTitleStatus((prevState) => ({ ...prevState, [type]: value.key }));
  };
  // const handleMakeAppraisalAndClose = () => {
  //   handleMakeAppraisal();
  //   onClose();
  // };
  const handleMakeOrphanAndClose = () => {
    handleMakeOrphan();
    onClose();
  };

  // Moved from DataCell
  const [updatekeyModal, setUpdatekeyModal] = useState(false);
  const [invId, setInvId] = useState(null);

  const handleOrphanDeleteCancel = () => {
    setUpdatekeyModal(false);
    setSearchModal(false);
    onClose(); // Close the modal and trigger fetchDataFromApi in parent
  };

  const handleOrphanDelete = () => {
    setUpdatekeyModal(false);
    setSearchModal(false);
    onClose(); // Close the modal and trigger fetchDataFromApi in parent
    // Use the invId state from KeyAuditSearchModal
    if (invId) {
      navigation.navigate("AddKey", { id: invId, isFromKeyAudit: true });
    }
  };

  // const handleAuditComplete = (completedInvId, success) => {
  //   console.log("handleAuditComplete", "call --------", success);
  //   if (success) {
  //     setInvId(completedInvId);
  //     // Rely on state changes to manage modal visibility and trigger parent reload
  //     setTimeout(() => {
  //       setUpdatekeyModal(true);
  //     }, 400);

  //     setSearchModal(false);
  //     onClose();
  //   } else {
  //     // Handle audit failure if needed
  //   }
  // };
  // console.log("------titleStatus", titleStatus?.status);

  return (
    <View style={styles.container}>
      {responseData.data?.length > 0 ? (
        <Modal
          animationType="slide"
          transparent={true}
          visible={visible}
          onRequestClose={onClose}
        >
          <View style={styles.centeredView}>
            <View style={styles.modalView}>
              <View style={styles.listContainer}>
                {responseData.data?.length > 0 ? (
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
                        vehicleStatus={vehicleStatus} // Pass vehicleStatus
                        keyStatusData={keyStatusData} // Pass keyStatusData
                        showSegmentedControl={showSegmentedControl}
                        setSegmentIndex={setSegmentIndex}
                        dropdownValue={dropDownValue}
                        setDropDownValue={setDropDownValue}
                        responseData={responseData.data}
                        auditSummaryId={auditSummaryId}
                        keyStatus={keyStatus}
                        titleStatus={titleStatus}
                        setTitleStatus={setTitleStatus}
                        keyCount={keyCount}
                        setLoading={setLoading}
                        navigation={navigation}
                        setSearchModal={setSearchModal}
                        onAuditComplete={onAuditComplete} // Pass the new handler
                        handleOrphanDelete={handleOrphanDelete}
                        handleOrphanDeleteCancel={handleOrphanDeleteCancel}
                        auditStoreId={auditStoreId}
                        updateCheckIn={updateCheckIn}
                        preSaleAudit={preSaleAudit}
                      />
                    )}
                    keyExtractor={(item, index) => index.toString()}
                    horizontal={false}
                    scrollEnabled={false}
                    showsVerticalScrollIndicator={false}
                    ItemSeparatorComponent={() => (
                      <View style={styles.separator} />
                    )}
                  />
                ) : (
                  <View style={appStyles.emptyListView}>
                    <Ionicons name="file-tray-outline" size={30} color="gray" />
                    <Text style={appStyles.emptyFlatlist}>No report found</Text>
                  </View>
                )}
              </View>
            </View>
          </View>
        </Modal>
      ) : (
        <Modal
          animationType="slide"
          transparent={true}
          visible={visible}
          onRequestClose={onClose}
        >
          <View style={{ flex: 1, backgroundColor: "rgba(0, 0, 0, 0.5)" }}>
            <View
              style={{
                backgroundColor: AppColors.lightBlue,
                marginHorizontal: 20,
                borderRadius: 15,
                padding: 20,
                marginTop: 250,
              }}
            >
              <View style={{ flexDirection: "row" }}>
                <AntDesign
                  name="exclamationcircle"
                  size={24}
                  color={AppColors.blue}
                />
                <Text
                  style={{
                    fontFamily: "LatoBold",
                    fontSize: 20,
                    color: AppColors.purple,
                    marginLeft: 10,
                  }}
                >
                  Not found
                </Text>
              </View>
              <Text
                style={{
                  marginVertical: 10,
                  color: AppColors.purple,
                  fontSize: 15,
                  fontFamily: "LatoSemibold",
                }}
              >
                Not found anywhere. What to do now?
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                }}
              >
                <TouchableOpacity
                  onPress={handleMakeOrphanAndClose}
                  style={styles.btn}
                >
                  <Text style={appStyles.btntext}>Make Orphan</Text>
                </TouchableOpacity>
                {/* <TouchableOpacity
                    onPress={handleMakeAppraisalAndClose}
                    style={styles.btn}
                  >
                    <Text style={appStyles.btntext}>Add To Appraisal</Text>
                  </TouchableOpacity> */}
                <TouchableOpacity
                  onPress={onClose}
                  style={[styles.btn, { backgroundColor: "gray" }]}
                >
                  <Text style={appStyles.btntext}>Skip</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
      <CustomAlert
        isVisible={updatekeyModal}
        onConfirm={handleOrphanDelete}
        onClose={handleOrphanDeleteCancel}
        title="Confirmation"
        message="Do you want to Add/Edit Key Details?"
        confirmText="YES"
        cancelText="NO"
        confirmColor={AppColors.blue}
        cancelColor={AppColors.red}
        isTextFieldShow={false}
      />
      {loading && <Indicator />}
    </View>
  );
};

const DataCell = ({
  index,
  value,
  onClose,
  getDropdownProperties,
  screen,
  handleDropDownChange,
  vehicleStatus,
  keyStatusData,
  showSegmentedControl,
  setSegmentIndex,
  dropdownValue,
  setDropDownValue,
  responseData,
  auditSummaryId,
  keyStatus,
  keyCount,
  setLoading,
  navigation,
  setSearchModal,
  onAuditComplete,
  auditStoreId,
  updateCheckIn,
  preSaleAudit,
  titleStatus,
  setTitleStatus,
}) => {
  // console.log("------update", updateCheckIn);
  const [dropDownData, setDropDownData] = useState(
    AppUtils.get(Constants.getStores)
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { label, data } = getDropdownProperties(screen);
  const [label2, setLabel2] = useState("Store");
  const [checkOutType, setCheckOutType] = useState(
    responseData.checkOutType ? responseData.checkOutType : null
  );

  // const segmentValues = ["Store", "Employee", "Vendor"];

  const auditAct = () => {
    console.log("key status value", titleStatus);
    // if (titleStatus === "" || titleStatus === null) {
    //   Alert.alert("Alert", "Key status cannot be empty.", [{ text: "OK" }]);
    // } else {
    startAuditApi();
    // }
  };

  const startAuditApi = async () => {
    const responseObj = responseData[index];
    // const titleState = preSaleAudit;
    // console.log("==---", responseObj);
    // setSearchModal(false);
    const token = await AppUtils.get(Constants.token);
    try {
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
        invStatus: updateCheckIn === true ? "2" : responseObj.invStatus,
        // orphan: responseData.isOrphan,
        // isTrade: false,
        // isNewInv: false,
        // isService: responseData.isService,
        // isEmpVehicle: responseData.isEmpVehicle,
        isScanned: false,
        // checkoutType: checkOutType,
        // checkoutby: responseObj.checkOutBy || dropdownValue[index] || null,
        vin: responseObj.vin,
        year: responseObj.year,
        make: responseObj.make,
        model: responseObj.model,
        isMobileScan: false,
        reason: "",
        titleAuditStatus: responseObj.isOrphan ? 7 : 1,
        titleStatus:
          titleStatus?.status ?? // 1️⃣ use the value the user just picked
          (updateCheckIn ? "4" : responseObj.titleStatus),
      };
      console.log({ requestBody });
      setLoading(true);
      // return;
      const response = await fetchDataWithHeader(
        API.CreateTitleAudit,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          console.log("createkeyresponse-------", responseDataVal);
          Alert.alert("Alert", "Audit Successfully", [
            {
              text: "OK",
              onPress: () => {
                onClose();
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

  // const handleSelect = (index) => {
  //   console.log("Selected Index:", index);

  //   setSelectedIndex(index);
  //   setSegmentIndex(index);
  //   let updatedData;
  //   let newLabel2;
  //   switch (index) {
  //     case 0:
  //       updatedData = AppUtils.get(Constants.getStores);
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
  //       updatedData = AppUtils.get(Constants.getStores);
  //       newLabel2 = "Store";
  //       setDropDownValue(null);
  //   }

  //   setDropDownData(updatedData);
  //   setLabel2(newLabel2);
  // };

  const titleStatusData = [
    // { key: "0", value: "Missing" },
    { key: "2", value: "Missing" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Checked In" },
    { key: "5", value: "Floored" },
  ];
  const availabilityStatusData = [
    { key: "1", value: "Available / Not Ready" },
    { key: "2", value: "Available / Ready" },
    { key: "3", value: "Deposit Hold" },
    { key: "4", value: "Sold" },
  ];

  // const availabilityStatus = availabilityStatusData.find(
  //   (status) => parseInt(status.key) === value.availabilityid
  // )?.value;

  const invStatusVal = vehicleStatus.find(
    (status) => parseInt(status.key) === value.invStatus
  )?.value;

  // console.log("Show Segmented Control:", showSegmentedControl);
  // console.log("preSaleAudit-------", preSaleAudit);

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
            style={{
              fontFamily: "LatoBold",
              paddingBottom: 10,
              fontSize: 16,
              marginLeft: -6,
            }}
          >
            Inventory Detail
          </Text>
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
          {/* <Text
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
            Availability:{" "}
            <Text style={styles.valueText}>{availabilityStatus}</Text>
          </Text> */}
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
            Inv Status:{" "}
            <Text style={styles.statusText}>
              {value.isOrphan
                ? "Orphan"
                : updateCheckIn === true
                ? "Checked In"
                : invStatusVal}
            </Text>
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
        {preSaleAudit === null ? (
          <View
            style={{
              justifyContent: "center",
              alignItems: "center",
              marginVertical: 10,
            }}
          >
            <TouchableOpacity
              onPress={() => {
                onClose();
                navigation.navigate("AddTitle", {
                  id: value.invId,
                  vin: value.vin,
                });
              }}
            >
              <Text
                style={{
                  color: AppColors.blue,
                  fontFamily: "LatoBold",
                  textDecorationLine: "underline",
                  fontSize: 16,
                }}
              >
                Add title
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <Text
              style={{
                fontFamily: "LatoBold",
                paddingBottom: 10,
                fontSize: 16,
                marginHorizontal: 10,
                marginTop: 10,
              }}
            >
              Title Detail
            </Text>
            <Text
              style={[
                appStyles.purpleLato,
                {
                  opacity: 0.8,
                  fontFamily: "LatoMedium",
                  lineHeight: 20,
                  fontSize: 14,
                  marginHorizontal: 16,
                },
              ]}
            >
              Number:{" "}
              <Text style={styles.valueText}>{preSaleAudit?.number}</Text> |
              State: <Text style={styles.valueText}>{preSaleAudit?.state}</Text>
              {value.sold} | Type:{" "}
              <Text style={styles.valueText}>{preSaleAudit?.status}</Text>
            </Text>
            <Text
              style={[
                appStyles.purpleLato,
                {
                  opacity: 0.8,
                  fontFamily: "LatoMedium",
                  lineHeight: 20,
                  fontSize: 14,
                  marginHorizontal: 16,
                },
              ]}
            >
              {value.isOrphan && (
                <>
                  Key Status:{" "}
                  <Text style={styles.statusText}>
                    {value.isOrphan ? "Orphan" : invStatusVal}
                  </Text>
                </>
              )}
            </Text>

            {!value.isOrphan && (
              <>
                <DropDownNew
                  label={label}
                  type={"status"}
                  defaultId={updateCheckIn ? "4" : preSaleAudit?.titleStatus}
                  onSelectionChange={(value) =>
                    handleDropDownChange(value, "status")
                  }
                  data={titleStatusData}
                  containerStyle={styles.customDropDownStyle}
                />
              </>
            )}
          </>
        )}
        {/* {showSegmentedControl && (
          <>
            <View style={styles.segmentedControlContainer}>
              <CustomSegmentedControl
                values={segmentValues}
                onSelect={handleSelect}
                selectedIndex={selectedIndex}
                radius={10}
              />
            </View>
            <DropDownNew
              label={label2}
              type={"checkOut"}
              defaultId={0}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "checkOut")
              }
              data={dropDownData}
              containerStyle={styles.customDropDownStyle}
            />
          </>
        )} */}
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
          {preSaleAudit ? (
            <TouchableOpacity style={styles.button} onPress={auditAct}>
              <Text style={styles.btntext}>AUDIT</Text>
            </TouchableOpacity>
          ) : null}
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
    // marginHorizontal: 10,
  },
  segmentedControlContainer: {
    //   flexDirection: "row",
    justifyContent: "center",
    // alignItems: "center",

    borderRadius: 8,
    marginTop: 8,
    marginHorizontal: 16,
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
  statusText: {
    fontFamily: "LatoBold",
    opacity: 1.0,
    fontSize: 14.5,
    color: AppColors.blue,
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
  btn: {
    backgroundColor: AppColors.blue,
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginRight: 5,
    paddingVertical: 5,
  },
  blueBullet: {
    height: 24,
    backgroundColor: AppColors.lightBlue,
    borderRadius: 12,
    borderColor: AppColors.blue,
    borderWidth: 0.5,
    flexDirection: "row",
    alignItems: "center",
  },
});
export default TitleAuditSearchModal;
