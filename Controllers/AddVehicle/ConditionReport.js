import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  PanResponder,
  Modal,
  Alert,
} from "react-native";
import React, { useState, useEffect, useRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import AppColors from "../../Designables/AppColors";
import appStyles from "../../Styles/appStyles";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import { fetchDataWithHeader } from "../Api";
import { API } from "../Constant";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Indicator from "../../Helpers/Indicator";
import { AntDesign } from "@expo/vector-icons";
import { fetchDataGetApi, fetchDataPostApi } from "../Api";
import { useIsFocused } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import Checkbox from "expo-checkbox";
import DropDownNew from "../../Helpers/DropDownNew";
import Entypo from "@expo/vector-icons/Entypo";
import GetCommonApi from "../../Helpers/GetCommonApi";
import CustomModal from "../../Designables/CustomModal";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

// import { set } from "mobx";
// import Ionicons from '@expo/vector-icons/Ionicons';

const ConditionReport = ({ navigation, value, response, route }) => {
  const [token, setToken] = useState(null); // Store token in state
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState();
  const [dataVal, setDataVal] = useState([]);
  const [keyCount, setKeyCount] = useState([]);
  const [keyData, setKeyData] = useState([]);
  const [inventoryData, setInventoryData] = useState();
  const scrollViewRef = useRef(null);
  const id = route.params?.id || "";
  const isFocused = useIsFocused();
  const [showHistory, setShowHistory] = useState();
  const [dropDown, setDropDown] = useState({
    serviceStatus: "",
  });
  const [mileageHistory, setMileageHistory] = useState(false);
  const [mileageHistoryData, setMileageHistoryData] = useState();
  const [locationHistory, setLocationHistory] = useState(false);
  const [locationHistoryData, setLocationHistoryData] = useState();
  const [fuelHistory, setFuelHistory] = useState(false);
  const [fuelHistoryData, setFuelHistoryData] = useState();
  const [serviceHistory, setServiceHistory] = useState(false);
  const [serviceHistoryData, setServiceHistoryData] = useState();

  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      fetchDataFromApi(token);
      getServiceStatusData();
    };
    if (isFocused) {
      fetchTokenAndData();
      // fetchDataFromApi(token);
    }
  }, [isFocused]);
  const getServiceStatusData = async () => {
    const data = await GetCommonApi(
      API.GetServiceStatusList,
      {},
      "GetServiceStatusList"
    );
    if (data) {
      const response = data.data;

      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.GetServiceStatusList, transformedModuleData);
    }
  };
  const fetchDataFromApi = async (token) => {
    try {
      const requestBody = {
        inventoryId: id,
        pageNumber: 1,
        pageSize: 10,
      };
      const keybody = {
        inventoryId: id,
        crCoreId: 0,
        pageNumber: 1,
        pageSize: 10,
      };
      const getInventory = {
        id: id,
      };
      const locationHistory = {
        pageNumber: 1,
        inventoryId: id,
        pageSize: 5,
      };
      const mileageHistory = {
        pageNumber: 1,
        inventoryId: id,
        pageSize: 5,
      };
      const fuelHistory = {
        pageNumber: 1,
        inventoryId: id,
        pageSize: 5,
      };
      const serviceHistory = {
        pageNumber: 1,
        inventoryId: id,
        pageSize: 5,
      };
      setLoading(true);
      // console.log("acva", keybody);
      const [
        response,
        response1,
        response2,
        response3,
        response4,
        response5,
        response6,
      ] = await Promise.all([
        fetchDataGetApi(
          API.GetConditionReportCatPerByInventoryId,
          requestBody,
          token
        ),
        fetchDataGetApi(API.GetInventoryKeysList, keybody, token),
        fetchDataGetApi(API.GetInventory, getInventory, token),
        fetchDataGetApi(
          API.GetInventoryLocationHistory,
          locationHistory,
          token
        ),
        fetchDataGetApi(API.GetInventoryMilesHistory, mileageHistory, token),
        fetchDataGetApi(API.GetInventoryFuelHistory, fuelHistory, token),
        fetchDataGetApi(API.GetInventoryServiceHistory, serviceHistory, token),
      ]);
      if (
        response?.success &&
        response1?.success &&
        response2?.success &&
        response3?.success &&
        response4?.success &&
        response5?.success &&
        response6?.success
      ) {
        if (
          response.status === 200 &&
          response1.status === 200 &&
          response2.status === 200 &&
          response3.status === 200 &&
          response4.status === 200 &&
          response5.status === 200 &&
          response6.status === 200
        ) {
          const responseDataVal = response.data;
          const responseKeyData = response1.data;
          const responseInventoryData = response2.data;
          const responseLocationHistory = response3.data;
          const responseMileageHitory = response4.data;
          const responseFuelHistory = response5.data;
          const responseServiceHistory = response6.data;
          setResponseData(responseDataVal);
          setDataVal(responseDataVal.items);
          setKeyCount(responseKeyData);
          setKeyData(responseKeyData.items);
          setInventoryData(responseInventoryData.data);
          setLocationHistoryData(responseLocationHistory.items);
          setMileageHistoryData(responseMileageHitory.items);
          setFuelHistoryData(responseFuelHistory.items);
          setServiceHistoryData(responseServiceHistory.items);
          // console.log("vaxg", inventoryData);
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          alert(response.data.message);
          setLoading(false);
        }
      } else {
        console.log(
          "Response error:",
          response?.error || response1?.error || response2?.error
        );
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    if (inventoryData?.isServiceRequired !== undefined) {
      setChecked(inventoryData.isServiceRequired);
    }
  }, [inventoryData?.isServiceRequired]);
  console.log("bHKCGks", inventoryData?.isServiceRequired);
  const handleServiceStatus = async (id, value) => {
    const token = AppUtils.get(Constants.token);
    const params = {
      invid: id,
      status: value.key ? value.key : inventoryData?.serviceStatusId || 1,
      isServiceRequired: checked ? false : true,
    };
    console.log("params", params);
    try {
      setLoading(true);
      const response = await fetchDataGetApi(
        API.AddServiceStatus,
        params,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setResponseData(responseDataVal);
          console.log("Response data:", responseData);
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          Alert.alert("Error", response.data.message);
        }
      } else {
        console.log("Response error:", response?.error);
        Alert.alert("Error", response?.error || "An error occurred");
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      Alert.alert(
        "Error",
        error?.response?.data?.message || "Failed to process request"
      );
    } finally {
      setLoading(false);
    }
  };
  const handleCheckboxChange = (value) => {
    setChecked(value);
    handleServiceStatus(id, value);
  };
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };
  const [selectedOption, setSelectedOption] = useState("Report");
  const handleSelect = (option) => {
    setSelectedOption(option);
  };
  const isReportSelected = selectedOption === "Report";
  const isKeySelected = selectedOption === "Key";
  const handleHistory = () => {
    setShowHistory(!showHistory);
  };
  // const handleDelete = async (id) => {
  //   const params = {
  //     id: id,
  //   };

  //   const token = AppUtils.get(Constants.token);

  //   try {
  //     setLoading(true);
  //     const response = await fetchDataGetApi(
  //       API.DeleteAppraisal,
  //       params,
  //       token
  //     );

  //     if (response?.success && response.status === 200) {
  //       const updatedDataVal = dataVal.filter((item) => item.id !== id);
  //       setDataVal(updatedDataVal);
  //       fetchDataFromApi(token);
  //     } else {
  //       alert(response?.data?.message || "Failed to delete item.");
  //     }
  //   } catch (error) {
  //     console.log("Error deleting item:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  return (
    <View style={styles.mainContainer}>
      <View testID="main" style={appStyles.whiteBG}>
        <View
          style={{
            borderWidth: 0.5,
            borderColor: AppColors.blue,
            marginTop: 10,
          }}
        />
        <View
          style={{
            flexDirection: "row",
            margin: 10,
            justifyContent: "flex-end",
            alignItems: "center",
          }}
        >
          <TouchableOpacity onPress={() => handleSelect("Report")}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text
                style={{
                  color: isReportSelected ? AppColors.blue : AppColors.purple,
                  fontWeight: isReportSelected ? "bold" : "normal",
                  textDecorationLine: isReportSelected ? "underline" : "normal",
                  fontFamily: "LatoBold",
                  fontSize: 15,
                }}
              >
                Report
              </Text>
              <Text
                style={{
                  marginHorizontal: 5,
                  backgroundColor: "gray",
                  color: "white",
                  paddingHorizontal: 5,
                  borderRadius: 18,
                }}
              >
                {responseData?.totalCount}
              </Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleSelect("Key")}>
            <View style={{ flexDirection: "row" }}>
              <Text
                style={{
                  color: isKeySelected ? AppColors.blue : AppColors.purple,
                  fontWeight: isKeySelected ? "bold" : "normal",
                  textDecorationLine: isKeySelected ? "underline" : "normal",
                  fontSize: 15,
                  fontFamily: "LatoBold",
                  paddingLeft: 10,
                }}
              >
                Key
              </Text>
              <Text
                style={{
                  marginHorizontal: 5,
                  backgroundColor: "gray",
                  color: "white",
                  paddingHorizontal: 5,
                  borderRadius: 18,
                }}
              >
                {keyCount?.totalCount}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: 10,
            alignItems: "center",
          }}
        >
          <Checkbox
            value={checked}
            initialValue={inventoryData?.isServiceRequired}
            onValueChange={handleCheckboxChange}
            color={checked ? AppColors.blue : "gray"}
            style={{ borderRadius: 5, marginRight: 5 }}
          />
          <Text style={{ fontFamily: "LatoRegular", color: AppColors.puple }}>
            Service Required
          </Text>
        </View>

        <DropDownNew
          label="Service Status"
          type={"serviceStatus"}
          defaultId={inventoryData?.serviceStatusId}
          onSelectionChange={(value) => {
            handleDropDownChange(value, "serviceStatus");
            handleServiceStatus(id, value);
          }}
          data={AppUtils.get(Constants.GetServiceStatusList)}
          disabled={!checked}
        />

        <View style={{ flexDirection: "row", margin: 10 }}>
          <TouchableOpacity>
            <Text
              style={{
                borderWidth: 1,
                borderColor: AppColors.blue,
                color: AppColors.blue,
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 5,
                marginRight: 10,
                borderStyle: "dashed",
              }}
              onPress={handleHistory}
            >
              History
            </Text>
          </TouchableOpacity>
          {isReportSelected && (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("AddConditionReport", {
                  id: route.params?.id,
                })
              }
            >
              <Text
                style={{
                  borderWidth: 1,
                  borderColor: AppColors.green,
                  color: AppColors.green,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 5,
                  borderStyle: "dashed",
                }}
              >
                New Report
              </Text>
            </TouchableOpacity>
          )}
          {isKeySelected && (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("AddKey", {
                  id: route.params?.id,
                  crCoreId: route.params?.crCoreId,
                  // handelNextstep: { handelNextstep },
                })
              }
            >
              <Text
                style={{
                  borderWidth: 1,
                  borderColor: AppColors.green,
                  color: AppColors.green,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 5,
                  borderStyle: "dashed",
                }}
              >
                New Key
              </Text>
            </TouchableOpacity>
          )}
        </View>
        {showHistory && (
          <View
            style={{
              backgroundColor: "#F5F5F5",
              padding: 10,
              width: 150,
              borderRadius: 10,
              marginVertical: 5,
              marginHorizontal: 10,
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 2,
              },
              shadowOpacity: 0.1,
              shadowRadius: 3.84,
              elevation: 5,
            }}
          >
            <TouchableOpacity
              onPress={() => {
                setMileageHistory(true);
                setShowHistory(false);
              }}
            >
              <Text style={styles.historybtn}>Mileage History</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setLocationHistory(true);
                setShowHistory(false);
              }}
            >
              <Text style={styles.historybtn}>Location History</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setFuelHistory(true);
                setShowHistory(false);
              }}
            >
              <Text style={styles.historybtn}>Fuel History</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setServiceHistory(true);
                setShowHistory(false);
              }}
            >
              <Text style={styles.historybtn}>Service History</Text>
            </TouchableOpacity>
          </View>
        )}
        {/* Location History */}
        <CustomModal
          visible={locationHistory}
          onClose={() => setLocationHistory(false)}
          title="Location History"
        >
          <View
            testID="mainBox"
            style={{
              marginTop: 10,
              borderWidth: 1,
              borderColor: AppColors.border,
              borderRadius: 16,
            }}
          >
            <View testID="topBlueBox" style={styles.topContent}>
              <BottomBlueBox />
              <HorizentallLine />
            </View>
            <View testID="checkInView" style={styles.dashboardTable}>
              {locationHistoryData ? (
                <FlatList
                  data={locationHistoryData}
                  renderItem={({ item, index }) => (
                    <LocationHistory key={index} index={index} value={item} />
                  )}
                  keyExtractor={(item, index) => index.toString()}
                  horizontal={false}
                  scrollEnabled={false}
                  showsVerticalScrollIndicator={false}
                  ItemSeparatorComponent={() => (
                    <View
                      style={{
                        borderColor: AppColors.border,
                        backgroundColor: AppColors.border,
                        borderWidth: 0.5,
                      }}
                    />
                  )}
                  // onEndReached={handleLoadMore}
                  // onEndReachedThreshold={0.5} // Trigger load more when scrolled to half of the list
                  // ListFooterComponent={
                  //   loadingMore ? (
                  //     <View
                  //       style={{ alignItems: "center", marginVertical: 10 }}
                  //     >
                  //       <ActivityIndicator size="small" color="#0000ff" />
                  //       <Text>Loading more...</Text>
                  //     </View>
                  //   ) : null
                  // }
                />
              ) : (
                <View
                  style={{
                    justifyContent: "center",
                    alignItems: "center",
                    marginVertical: 40,
                  }}
                >
                  <Ionicons name="file-tray-outline" size={24} color="gray" />
                  <Text
                    style={{
                      opacity: 0.5,
                      color: AppColors.purple,
                      fontFamily: "LatoRegular",
                      fontSize: 16,
                    }}
                  >
                    No data
                  </Text>
                </View>
              )}
            </View>
          </View>
        </CustomModal>
        {/* Mileage History */}
        <CustomModal
          visible={mileageHistory}
          onClose={() => setMileageHistory(false)}
          title="Mileage History "
        >
          <View testID="checkInView" style={styles.dashboardTable}>
            {mileageHistoryData && (
              <FlatList
                data={mileageHistoryData}
                renderItem={({ item, index }) => (
                  <MilesHistory key={index} index={index} value={item} />
                )}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
                // onEndReached={handleLoadMore}
                // onEndReachedThreshold={0.5}
                // ListFooterComponent={
                //   loadingMore ? (
                //     <View
                //       style={{ alignItems: "center", marginVertical: 10 }}
                //     >
                //       <ActivityIndicator size="small" color="#0000ff" />
                //       <Text>Loading more...</Text>
                //     </View>
                //   ) : null
                // }
              />
            )}
          </View>
        </CustomModal>
        {/* Fuel History */}
        <CustomModal
          visible={fuelHistory}
          onClose={() => setFuelHistory(false)}
          title="Fuel History "
        >
          <View testID="checkInView" style={styles.dashboardTable}>
            {fuelHistoryData ? (
              <FlatList
                data={fuelHistoryData}
                renderItem={({ item, index }) => (
                  <FuelHistory key={index} index={index} value={item} />
                )}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
                // onEndReached={handleLoadMore}
                // onEndReachedThreshold={0.5}
                // ListFooterComponent={
                //   loadingMore ? (
                //     <View
                //       style={{ alignItems: "center", marginVertical: 10 }}
                //     >
                //       <ActivityIndicator size="small" color="#0000ff" />
                //       <Text>Loading more...</Text>
                //     </View>
                //   ) : null
                // }
              />
            ) : (
              <View
                style={{
                  justifyContent: "center",
                  alignItems: "center",
                  marginVertical: 40,
                }}
              >
                <Ionicons name="file-tray-outline" size={24} color="gray" />
                <Text
                  style={{
                    opacity: 0.5,
                    color: AppColors.purple,
                    fontFamily: "LatoRegular",
                    fontSize: 16,
                  }}
                >
                  No data
                </Text>
              </View>
            )}
          </View>
        </CustomModal>
        {/* Service History */}
        <CustomModal
          visible={serviceHistory}
          onClose={() => setServiceHistory(false)}
          title="Service History "
        >
          <View testID="checkInView" style={styles.dashboardTable}>
            {serviceHistoryData && (
              <FlatList
                data={serviceHistoryData}
                renderItem={({ item, index }) => (
                  <SericeHistory key={index} index={index} value={item} />
                )}
                keyExtractor={(item, index) => index.toString()}
                showsVerticalScrollIndicator={false}
                // onEndReached={handleLoadMore}
                // onEndReachedThreshold={0.5}
                // ListFooterComponent={
                //   loadingMore ? (
                //     <View
                //       style={{ alignItems: "center", marginVertical: 10 }}
                //     >
                //       <ActivityIndicator size="small" color="#0000ff" />
                //       <Text>Loading more...</Text>
                //     </View>
                //   ) : null
                // }
              />
            )}
          </View>
        </CustomModal>
        <View style={{ marginHorizontal: 10 }}>
          {isReportSelected && (
            <FlatList
              data={dataVal}
              renderItem={({ item, index }) => (
                <ReportCell
                  key={index}
                  index={index}
                  value={item}
                  id={id}
                  navigation={navigation}
                />
              )}
              keyExtractor={(item, index) => index.toString()}
              horizontal={false}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
          {isKeySelected && (
            <FlatList
              data={keyData}
              renderItem={({ item, index }) => (
                <KeyCell
                  key={index}
                  index={index}
                  value={item}
                  responseData={responseData}
                  navigation={navigation}
                  token={token}
                  setDataVal={setDataVal}
                  id={id}
                  fetchDataFromApi={fetchDataFromApi}
                />
              )}
              keyExtractor={(item, index) => index.toString()}
              horizontal={false}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
          {/* </View> */}
        </View>
      </View>
      {loading && <Indicator />}
    </View>
  );
};
const HorizentallLine = () => {
  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: AppColors.border,
        flex: 1,
      }}
    />
  );
};
const BottomBlueBox = () => {
  return (
    <View style={styles.bottomBlueBox}>
      <Text style={[appStyles.lightLbl, { width: 90 }]}>Added On</Text>
      <Text style={[appStyles.lightLbl, { width: 80 }]}>Added By </Text>
      <Text style={[appStyles.lightLbl, { width: 100 }]}>Inventory Status</Text>
    </View>
  );
};
const LocationHistory = ({ index, value }) => {
  return (
    <View>
      <View style={styles.textTableContainer}>
        <Text
          style={[
            appStyles.mediumLato,
            { opacity: 0.6, fontSize: 14, width: 90 },
          ]}
        >
          {AppUtils.convertDateMonth(value.AddedOn)}
        </Text>
        <Text
          style={[
            appStyles.mediumLato,
            { opacity: 0.6, fontFamily: "LatoMedium", width: 80 },
          ]}
        >
          {value.AddedName}
        </Text>
        <View style={{ flexDirection: "row" }}>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium" },
            ]}
          >
            {value.InventoryStatus}
          </Text>
        </View>
      </View>
    </View>
  );
};
const MilesHistory = ({ index, value, navigation }) => {
  const milesin = (miles) => {
    switch (miles) {
      case 1:
        return "km";
      case 2:
        return "mi";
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
          <Text style={[appStyles.boldLato, { fontSize: 16 }]}>Added By:</Text>
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 16, color: AppColors.blue, paddingLeft: 5 },
            ]}
          >
            {value.AddedName}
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
            Added On :
          </Text>
          <Text
            style={{
              fontFamily: "LatoMedium",
              color: AppColors.blue,
              height: 24,
              paddingLeft: 5,
            }}
          >
            {AppUtils.convertDateMonth(value.CreatedOn)}
          </Text>
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Miles In:{value.MilesIn} {milesin(value.MilesInUnit)}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Miles Out: {value.MilesOut} {milesin(value.MilesOutUnit)}
        </Text>
      </View>
    </View>
  );
};
const FuelHistory = ({ index, value, navigation }) => {
  const milesin = (miles) => {
    switch (miles) {
      case 1:
        return "km";
      case 2:
        return "mi";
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
          <Text style={[appStyles.boldLato, { fontSize: 16 }]}>Added By:</Text>
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 16, color: AppColors.blue, paddingLeft: 5 },
            ]}
          >
            {value.AddedName}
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
            Added On :
          </Text>
          <Text
            style={{
              fontFamily: "LatoMedium",
              color: AppColors.blue,
              height: 24,
              paddingLeft: 5,
            }}
          >
            {AppUtils.convertDateMonth(value.CreatedOn)}
          </Text>
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Miles In:{value.MilesIn} {milesin(value.MilesInUnit)}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Miles Out: {value.MilesOut} {milesin(value.MilesOutUnit)}
        </Text>
      </View>
    </View>
  );
};
const SericeHistory = ({ index, value, navigation }) => {
  const milesin = (miles) => {
    switch (miles) {
      case 1:
        return "km";
      case 2:
        return "mi";
    }
  };
  return (
    <View style={{ marginHorizontal: 10, marginVertical: 5, marginBottom: 20 }}>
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
          <Text style={[appStyles.boldLato, { fontSize: 16 }]}>Status:</Text>
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 16, color: AppColors.blue, paddingLeft: 5 },
            ]}
          >
            {value.status}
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
            Added By :
          </Text>
          <Text
            style={{
              fontFamily: "LatoMedium",
              color: AppColors.blue,
              height: 24,
              paddingLeft: 5,
            }}
          >
            {value.addedName}
          </Text>
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Added On: {AppUtils.convertDateMonth(value.addedOn)}
        </Text>
      </View>
    </View>
  );
};
const ReportCell = ({ index, value, navigation, id }) => {
  return (
    <TouchableOpacity
      onPress={() => HandleButtonClick({ index, value, navigation, id })}
    >
      <View style={{ marginVertical: 5 }}>
        <View
          style={{
            flexDirection: "row",
            backgroundColor: AppColors.lightBlue,
            borderColor: AppColors.border,
            borderWidth: 1,
            height: 50,
            alignItems: "center",
            borderTopLeftRadius: 10,
            borderTopRightRadius: 10,
            justifyContent: "space-between",
            paddingHorizontal: 10,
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
            <Text style={[appStyles.boldLato, { fontSize: 16 }]}>Title:</Text>
            <Text
              style={[
                appStyles.boldLato,
                { fontSize: 16, color: AppColors.blue, paddingLeft: 5 },
              ]}
            >
              {value.name}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              marginTop: 4,
              alignItems: "center",
              alignContent: "center",
            }}
          >
            <Text style={[appStyles.boldLato, { fontSize: 14 }]}>ID:</Text>
            <Text
              style={[
                appStyles.boldLato,
                { fontSize: 14, color: AppColors.blue, paddingLeft: 5 },
              ]}
            >
              {value.crCoreId}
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
              height: 24,
              alignItems: "center",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                width: "50%",
              }}
            >
              <Text style={appStyles.purpleLato}>Tires(%): </Text>
              <Text style={[appStyles.purpleLato, { color: "red" }]}>
                {value.tireWheelPer}
              </Text>
            </View>
            <View style={{ flexDirection: "row" }}>
              <Text style={appStyles.purpleLato}> Ext(%): </Text>
              <Text style={[appStyles.purpleLato, { color: "red" }]}>
                {value.extPer}
              </Text>
            </View>
          </View>
          <View
            style={{
              flexDirection: "row",
              height: 24,
              alignItems: "center",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                width: "50%",
              }}
            >
              <Text style={appStyles.purpleLato}> Int(%): </Text>
              <Text
                style={[appStyles.purpleLato, { color: "red", width: "50%" }]}
              >
                {value.intPer}
              </Text>
            </View>
            <View style={{ flexDirection: "row" }}>
              <Text style={appStyles.purpleLato}> Mechanical(%): </Text>
              <Text
                style={[appStyles.purpleLato, { color: "red", width: "50%" }]}
              >
                {value.mechPer}
              </Text>
            </View>
          </View>
          <View
            style={{
              flexDirection: "row",
              height: 24,
              alignItems: "center",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                width: "50%",
              }}
            >
              <Text style={appStyles.purpleLato}>Glass(%): </Text>
              <Text
                style={[appStyles.purpleLato, { color: "red", width: "50%" }]}
              >
                {value.glassPer}
              </Text>
            </View>
            <View style={{ flexDirection: "row" }}>
              <Text style={appStyles.purpleLato}> Accessory(%): </Text>
              <Text
                style={[appStyles.purpleLato, { color: "red", width: "50%" }]}
              >
                {value.accessPer}
              </Text>
            </View>
          </View>
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 1,
                fontFamily: "LatoBold",
                height: 24,
                textAlign: "center",
                paddingTop: 5,
              },
            ]}
          >
            Total(%): {value.total}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};
const KeyCell = ({ value, navigation, id, fetchDataFromApi }) => {
  const damage = value.isDamaged;
  const missing = value.isMissing;
  const KeyId = value.id;
  const Status = value.status;
  const [loading, setLoading] = useState();
  const [showActions, setShowActions] = useState(false);
  const [checkInModal, setCheckInModal] = useState(false);
  const [checkOutModal, setCheckOutModal] = useState(false);
  const [missingModal, setMissingModal] = useState(false);
  const [foundModal, setFoundModal] = useState(false);
  const [damageModal, setDamageModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [fixModal, setFixModal] = useState(false);
  const [dropdown, setDropDown] = useState({
    transferType: null,
    transferVendorId: null,
    checkoutResion: "",
  });
  const handleDelete = async (id) => {
    const params = {
      id: KeyId,
    };

    const token = AppUtils.get(Constants.token);
    console.log("params", params);
    try {
      setLoading(true);
      const response = await fetchDataGetApi(
        API.DeleteInventoryKey,
        params,
        token
      );

      if (response?.success && response.status === 200) {
        // Close the delete modal
        setDeleteModal(false);
        // Refresh the data using the provided fetchDataFromApi function
        if (fetchDataFromApi) {
          fetchDataFromApi(token);
        }
      } else {
        alert(response?.data?.message || "Failed to delete item.");
      }
    } catch (error) {
      console.log("Error deleting item:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };
  const types = [
    { key: "1", value: "Employee" },
    { key: "2", value: "Vender" },
  ];
  const checkouttypes = [
    { key: "1", value: "Service" },
    { key: "2", value: "Detail" },
    { key: "3", value: "Delivery" },
    { key: "4", value: "Unassign" },
    { key: "5", value: "Transfer Lot" },
    { key: "6", value: "Other" },
  ];
  const getSecondDropdownData = () => {
    if (dropdown.transferType === "1") return AppUtils.get(Constants.Employee);
    if (dropdown.transferType === "2") return AppUtils.get(Constants.vendor);
    return [];
  };
  // useEffect(() => {
  //   if (value.status === 4) {
  //     console.log("Status updated to Checked In:", value);
  //   }
  // }, [value]);
  const handleDropDown = () => {
    setShowActions(!showActions);
  };

  const handleAction = (action) => {
    console.log(`${action} action triggered for ID: ${id}`);
    // Implement action-specific logic here
  };

  const getStatusText = (titleStatus) => {
    if (damage === true) {
      return "Damaged";
    } else if (missing === true) {
      return "Missing";
    } else {
      switch (titleStatus) {
        case 1:
          return "Never checked in";
        case 2:
          return "Missing";
        case 3:
          return "Checked Out";
        case 4:
          return "Checked In";
        case 5:
          return "Floored";
        default:
          return "Unknown Status"; // Fallback for unknown status codes
      }
    }
  };
  const getStatuscolor = (titleStatus) => {
    if (damage === true) {
      return "red";
    } else if (missing === true) {
      return "red";
    } else {
      switch (titleStatus) {
        case 0:
          return AppColors.purple;
        case 1:
          return AppColors.purple;
        case 2:
          return "#FFD300";
        case 3:
          return "#F7CF1D";
        case 4:
          return "#008ECC";
        case 5:
          return "#008ECC";
        case 6:
          return "#008ECC";
        default:
          return "Unknown Status"; // Fallback for unknown status codes
      }
    }
  };
  const getStatusbackgroundcolor = (titleStatus) => {
    if (damage === true) {
      return "#ECECEC";
    } else if (missing === true) {
      return "#ECECEC";
    } else {
      switch (titleStatus) {
        case 0:
          return "#ECECEC";
        case 1:
          return "#ECECEC";
        case 2:
          return "#FAFAD2";
        case 3:
          return "#FAFAD2";
        case 4:
          return "#ECECEC";
        case 5:
          return "#ECECEC";
        case 6:
          return "#ECECEC";
        default:
          return "Unknown Status"; // Fallback for unknown status codes
      }
    }
  };
  const isFocused = useIsFocused();
  useEffect(() => {
    if (isFocused) {
      // saveStatus();
    }
  }, [isFocused]);
  const saveStatus = async (
    isMissing = false,
    isDamaged = false,
    status = null
  ) => {
    await handleStatus({ missing: isMissing, damage: isDamaged, status });
  };
  const handleStatus = async ({ missing, damage, status }) => {
    const token = AppUtils.get(Constants.token);
    const params = {
      isDamaged: damage,
      isMissing: missing,
      keyId: KeyId,
      status: status,
    };
    try {
      setLoading(true);
      console.log("sdjhg", params);
      // return;
      const response = await fetchDataWithHeader(
        API.UpdateInventoryKeyStatus,
        params,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setCheckInModal(false);
          setCheckOutModal(false);
          setMissingModal(false);
          setFoundModal(false);
          setDamageModal(false);
          setFixModal(false);
          setDeleteModal(false);
          // Refresh the parent component's data after successful status update
          if (fetchDataFromApi) {
            fetchDataFromApi(token);
          }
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
  const handleCheckOutModals = async (id) => {
    const token = AppUtils.get(Constants.token);
    const params = {
      checkOutBy: dropdown.transferType,
      checkOutReason: "Unassign",
      checkOutType: dropdown.transferVendorId,
      isDamaged: false,
      isMissing: false,
      keyId: KeyId,
      status: 3,
    };
    try {
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.UpdateInventoryKeyStatus,
        params,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setCheckInModal(false);
          setCheckOutModal(false);

          // Refresh the parent component's data after successful status update
          if (fetchDataFromApi) {
            fetchDataFromApi(token);
          }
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
    <View style={{ marginVertical: 5 }}>
      <View
        style={{
          flexDirection: "row",
          backgroundColor: AppColors.lightBlue,
          borderColor: AppColors.border,
          borderWidth: 1,
          height: 50,
          alignItems: "center",
          justifyContent: "space-between",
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
          <Text style={[appStyles.boldLato, { fontSize: 16 }]}>
            Added By / On
          </Text>
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 16, color: AppColors.blue, paddingLeft: 5 },
            ]}
          >
            {value.addedByName}/{AppUtils.convertDateMonth(value.addedOn)}
          </Text>
        </View>
        <TouchableOpacity onPress={() => setDeleteModal(true)}>
          <MaterialIcons name="delete-outline" size={24} color="red" />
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
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Type / Status:
          </Text>
          <TouchableOpacity onPress={handleDropDown}>
            <Text
              style={[
                appStyles.mediumLato,
                {
                  fontFamily: "LatoMedium",
                  color: getStatuscolor(value.status),
                  backgroundColor: getStatusbackgroundcolor(value.status),
                  paddingHorizontal: 10,
                  marginHorizontal: 10,
                  paddingVertical: 3,
                  borderRadius: 10,
                },
              ]}
            >
              {getStatusText(value.status)}
            </Text>
          </TouchableOpacity>
        </View>
        {showActions && (
          <View
            style={{
              backgroundColor: AppColors.lightBlue,
              padding: 10,
              width: 120,
              borderRadius: 10,
              marginTop: 5,
              shadowColor: "#000",
              shadowOffset: {
                width: 0,
                height: 2,
              },
              shadowOpacity: 0.1,
              shadowRadius: 3.84,
              elevation: 5,
              position: "relative",
            }}
          >
            {missing === true ? (
              <TouchableOpacity
                onPress={() => {
                  setFoundModal(true);
                  setShowActions(false);
                }}
              >
                <Text style={{ color: AppColors.purple, marginVertical: 2 }}>
                  Found Key
                </Text>
              </TouchableOpacity>
            ) : damage === true ? (
              <TouchableOpacity
                onPress={() => {
                  setFixModal(true);
                  setShowActions(false);
                }}
              >
                <Text style={{ color: AppColors.purple, marginVertical: 2 }}>
                  Fix Key
                </Text>
              </TouchableOpacity>
            ) : (
              <>
                {value.status === 1 && (
                  <>
                    <TouchableOpacity
                      onPress={() => {
                        setCheckInModal(true);
                        setShowActions(false);
                      }}
                    >
                      <Text
                        style={{ color: AppColors.purple, marginVertical: 2 }}
                      >
                        Check In Now
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setMissingModal(true);
                        setShowActions(false);
                      }}
                    >
                      <Text style={{ color: "red", marginVertical: 2 }}>
                        Missing Key
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setDamageModal(true);
                        setShowActions(false);
                      }}
                    >
                      <Text style={{ color: "red", marginVertical: 2 }}>
                        Damaged Key
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setDeleteModal(true);
                        setShowActions(false);
                      }}
                    >
                      <Text style={{ color: "red", marginVertical: 2 }}>
                        Delete Key
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
                {value.status === 3 && (
                  <>
                    <TouchableOpacity
                      onPress={() => {
                        setCheckInModal(true); // Open the modal
                        setShowActions(false); // Close the dropdown
                      }}
                    >
                      <Text
                        style={{ color: AppColors.purple, marginVertical: 2 }}
                      >
                        Check In Now
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setMissingModal(true);
                        setShowActions(false);
                      }}
                    >
                      <Text style={{ color: "red", marginVertical: 2 }}>
                        Missing Key
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setDamageModal(true);
                        setShowActions(false);
                      }}
                    >
                      <Text style={{ color: "red", marginVertical: 2 }}>
                        Damaged Key
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setDeleteModal(true);
                        setShowActions(false);
                      }}
                    >
                      <Text style={{ color: "red", marginVertical: 2 }}>
                        Delete Key
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
                {value.status === 4 && (
                  <>
                    <TouchableOpacity
                      onPress={() => {
                        setCheckOutModal(true);
                        setShowActions(false);
                      }}
                    >
                      <Text
                        style={{ color: AppColors.purple, marginVertical: 2 }}
                      >
                        Check Out Now
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setMissingModal(true);
                        setShowActions(false);
                      }}
                    >
                      <Text style={{ color: "red", marginVertical: 2 }}>
                        Missing Key
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setDamageModal(true);
                        setShowActions(false);
                      }}
                    >
                      <Text style={{ color: "red", marginVertical: 2 }}>
                        Damaged Key
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => {
                        setDeleteModal(true);
                        setShowActions(false);
                      }}
                    >
                      <Text style={{ color: "red", marginVertical: 2 }}>
                        Delete Key
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
              </>
            )}
          </View>
        )}
        {/* Check IN Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={checkInModal}
          onRequestClose={() => setCheckInModal(false)}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              marginHorizontal: 10,
            }}
          >
            <View
              style={{
                backgroundColor: AppColors.lightBlue,
                padding: 20,
                borderRadius: 20,
                width: "100%",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <AntDesign name="exclamationcircle" size={22} color="orange" />
                <Text style={appStyles.headingtext}>Update Status</Text>
              </View>
              <Text
                style={{
                  fontFamily: "LatoRegular",
                  color: AppColors.purple,
                  marginTop: 10,
                }}
              >
                Are you sure you want to Check In key?
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  marginVertical: 10,
                }}
              >
                <TouchableOpacity onPress={() => setCheckInModal(false)}>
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
                <TouchableOpacity onPress={() => saveStatus(false, false, 4)}>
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
                      Check In Now
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        {/* Check Out Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={checkOutModal}
          onRequestClose={() => setCheckOutModal(false)}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              marginHorizontal: 10,
            }}
          >
            <View
              style={{
                backgroundColor: AppColors.lightBlue,
                padding: 20,
                borderRadius: 20,
                width: "100%",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <AntDesign name="exclamationcircle" size={22} color="orange" />
                <Text style={appStyles.headingtext}>Update Status</Text>
              </View>
              <DropDownNew
                label="Type"
                type={"transferType"}
                // defaultId={dataVal?.transferType}
                onSelectionChange={(value) =>
                  handleDropDownChange(value, "transferType")
                }
                data={types}
              />
              <DropDownNew
                label="*"
                type={"transferVendorId"}
                // defaultId={dataVal?.transferVendorId}
                onSelectionChange={(value) =>
                  handleDropDownChange(value, "transferVendorId")
                }
                data={getSecondDropdownData()}
              />
              <DropDownNew
                label=""
                type={"checkoutResion"}
                // defaultId={dataVal?.transferVendorId}
                onSelectionChange={(value) =>
                  handleDropDownChange(value, "checkoutResion")
                }
                data={checkouttypes}
              />
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  marginVertical: 10,
                }}
              >
                <TouchableOpacity onPress={() => setCheckOutModal(false)}>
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
                <TouchableOpacity onPress={handleCheckOutModals}>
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
                      Check Out Now
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        {/* MissingModal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={missingModal}
          onRequestClose={() => setMissingModal(false)}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              marginHorizontal: 10,
            }}
          >
            <View
              style={{
                backgroundColor: AppColors.lightBlue,
                padding: 20,
                borderRadius: 20,
                width: "100%",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <AntDesign name="exclamationcircle" size={22} color="orange" />
                <Text style={appStyles.headingtext}>Missing Key</Text>
              </View>
              <Text
                style={{
                  fontFamily: "LatoRegular",
                  color: AppColors.purple,
                  marginTop: 10,
                }}
              >
                Did you really want to mark as Missing?
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  marginVertical: 10,
                }}
              >
                <TouchableOpacity onPress={() => setMissingModal(false)}>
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
                <TouchableOpacity onPress={() => saveStatus(true, false)}>
                  <View
                    style={{
                      flexDirection: "row",
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 8,
                      marginLeft: 10,
                      backgroundColor: "red",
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
                      Yes, Missing
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        {/* Found Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={foundModal}
          onRequestClose={() => setFoundModal(false)}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              marginHorizontal: 10,
            }}
          >
            <View
              style={{
                backgroundColor: AppColors.lightBlue,
                padding: 20,
                borderRadius: 20,
                width: "100%",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <AntDesign name="exclamationcircle" size={22} color="orange" />
                <Text style={appStyles.headingtext}>Found Key</Text>
              </View>
              <Text
                style={{
                  fontFamily: "LatoRegular",
                  color: AppColors.purple,
                  marginTop: 10,
                }}
              >
                Did you find key?
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  marginVertical: 10,
                }}
              >
                <TouchableOpacity onPress={() => setFoundModal(false)}>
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
                <TouchableOpacity onPress={() => saveStatus(false, false)}>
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
                      Yes, Found
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        {/* Damage Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={damageModal}
          onRequestClose={() => setDamageModal(false)}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              marginHorizontal: 10,
            }}
          >
            <View
              style={{
                backgroundColor: AppColors.lightBlue,
                padding: 20,
                borderRadius: 20,
                width: "100%",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <AntDesign name="exclamationcircle" size={22} color="orange" />
                <Text style={appStyles.headingtext}>Damage Key</Text>
              </View>
              <Text
                style={{
                  fontFamily: "LatoRegular",
                  color: AppColors.purple,
                  marginTop: 10,
                }}
              >
                Did you really want to mark as Damage?
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  marginVertical: 10,
                }}
              >
                <TouchableOpacity onPress={() => setDamageModal(false)}>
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
                <TouchableOpacity onPress={() => saveStatus(false, true)}>
                  <View
                    style={{
                      flexDirection: "row",
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 8,
                      marginLeft: 10,
                      backgroundColor: "red",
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
                      Yes, Damage
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        {/* Fix Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={fixModal}
          onRequestClose={() => setFixModal(false)}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              marginHorizontal: 10,
            }}
          >
            <View
              style={{
                backgroundColor: AppColors.lightBlue,
                padding: 20,
                borderRadius: 20,
                width: "100%",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <AntDesign name="exclamationcircle" size={22} color="orange" />
                <Text style={appStyles.headingtext}>Found Key</Text>
              </View>
              <Text
                style={{
                  fontFamily: "LatoRegular",
                  color: AppColors.purple,
                  marginTop: 10,
                }}
              >
                Did you find key?
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  marginVertical: 10,
                }}
              >
                <TouchableOpacity onPress={() => setFixModal(false)}>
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
                <TouchableOpacity onPress={() => saveStatus(false, false)}>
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
                      Yes, Found
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        {/* Delete Modal */}
        <Modal
          animationType="slide"
          transparent={true}
          visible={deleteModal}
          onRequestClose={() => setDeleteModal(false)}
        >
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              marginHorizontal: 10,
            }}
          >
            <View
              style={{
                backgroundColor: AppColors.lightBlue,
                padding: 20,
                borderRadius: 20,
                width: "100%",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <AntDesign name="exclamationcircle" size={22} color="orange" />
                <Text style={appStyles.headingtext}>Delete Key</Text>
              </View>
              <Text
                style={{
                  fontFamily: "LatoRegular",
                  color: AppColors.purple,
                  marginTop: 10,
                }}
              >
                Are you really want to delete this key?
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  marginVertical: 10,
                }}
              >
                <TouchableOpacity onPress={() => setDeleteModal(false)}>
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
                <TouchableOpacity onPress={() => handleDelete()}>
                  <View
                    style={{
                      flexDirection: "row",
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      borderRadius: 8,
                      marginLeft: 10,
                      backgroundColor: "red",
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
                      Delete
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Count: {value.keyCount} | Key Ring: {value.keyRing}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Machine: {value.machineId} | Notes: {value.notes}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Image: {value.invoiceNo}
        </Text>
      </View>
    </View>
  );
};

const HandleButtonClick = ({ value, index, navigation, id }) => {
  const crCoreId = value.crCoreId;
  // const id = value.id;
  console.log("id", id);
  // return;
  navigation.navigate("UpdateConditionReports", {
    crCoreId: crCoreId,
    id: id,
  });
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  headingtext: {
    fontSize: 18,
    lineHeight: 27,
    color: "black",
    fontWeight: "700",
    fontFamily: "LatoRegular",
  },
  subtext: {
    fontSize: 16,
    color: "#4285F4",
    fontFamily: "LatoRegular",
    fontWeight: "500",
    paddingTop: 5,
    lineHeight: 19,
  },
  btn: {
    width: 154,
    height: 46,
    backgroundColor: AppColors.blue,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    marginVertical: 5,
  },
  btntext: {
    color: "white",
    fontSize: 14,
    fontFamily: "LatoSemibold",
    paddingBottom: 3,
  },
  textTableContainer: {
    flexDirection: "row",
    marginHorizontal: 11,
    flex: 1,
    marginVertical: 23,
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
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 20,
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
  addcostbtn: {
    backgroundColor: AppColors.blue,
    width: 114,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  historybtn: {
    height: 24,
    fontFamily: "LatoRegular",
    color: AppColors.purple,
  },
});

export default ConditionReport;
