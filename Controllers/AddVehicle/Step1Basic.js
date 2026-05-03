import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Text,
  View,
  StyleSheet,
  Image,
  Alert,
  FlatList,
  Modal,
  Switch,
  ScrollView,
  TouchableWithoutFeedback,
  Platform,
  PermissionsAndroid,
} from "react-native";
import appStyles from "../../Styles/appStyles";
import AppColors from "../../Designables/AppColors";
import RadioButton from "../../Designables/RadioButton";
import SwitchButton from "../../Designables/SwitchButton";
import SwitchButtonWithText from "../../Designables/SwitchButtonWithText";
import AppUtils from "../../Helpers/AppUtils";
import { Constants, API } from "../Constant";
import DropDownNew from "../../Helpers/DropDownNew";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import Indicator from "../../Helpers/Indicator";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { TouchableOpacity } from "react-native";
import Entypo from "@expo/vector-icons/Entypo";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import CustomModal from "../../Designables/CustomModal";
import { fetchDataGetApi, fetchDataWithHeader } from "../Api";
import AntDesign from "@expo/vector-icons/AntDesign";
import Checkbox from "expo-checkbox";
import { useIsFocused } from "@react-navigation/native";
import { Modalize } from "react-native-modalize";
import BottomSlider from "../BasicScreens/BottomSlider";
import Geolocation from "react-native-geolocation-service";
import CustomDatePicker from "../../Helpers/CustomDatePicker";

const Step1Basic = ({
  response,
  setTextField,
  setDropDown,
  setAvailability,
  setCategory,
  textField,
  dropDown,
  radiobtn,
  setRadioBtn,
  switchbtn,
  setSwitchBtn,
  id,
  navigation,
  selectedMilesIn,
  setSelectedMilesIn,
  selectedMilesOut,
  setSelectedMilesOut,
  signChecked,
  setSignCheck,
  setSelectDateCertified,
  onChangeReload,
}) => {
  const result = response;
  const soldCheck = result.availablityId;
  const [selectedValue, setSelectedValue] = useState(null);
  const [isMilesInEditable, setIsMilesInEditable] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisibleMiles, setModalVisibleMiles] = useState(false);
  const token = AppUtils.get(Constants.token);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const [mileData, setMileData] = useState([]);
  const [switchText, setSwitchText] = useState();
  // const [signChecked, setSignCheck] = useState(false);
  const [pickerEnabled, setPickerEnabled] = useState();
  const [showActions, setShowActions] = useState();
  const isFocused = useIsFocused();
  const [storedetail, setStoreDetail] = useState([]);
  const [currentLocation, setCurrentLocation] = useState(null);
  //pagination hooks
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [status, setStatus] = useState(result.status);
  const doordata = [
    { key: "1", value: "1" },
    { key: "2", value: "2" },
    { key: "3", value: "3" },
    { key: "4", value: "4" },
    { key: "5", value: "5" },
    { key: "6", value: "6" },
    { key: "7", value: "7" },
  ];

  const handleInputChange = (field, value) => {
    setTextField((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };
  const handleCheckboxChange = (value) => {
    if (value) {
      Alert.alert(
        "Confirmation",
        "Do you want to change the Exempt status?",
        [
          {
            text: "NO",
            style: "cancel",
            onPress: () => {
              setSignCheck(false);
            },
          },
          {
            text: "YES",
            onPress: () => {
              setSignCheck(true);
              setIsMilesInEditable(false);
              // setPickerEnabled(false);
            },
          },
        ],
        { cancelable: false }
      );
    } else {
      setSignCheck(false);
      setIsMilesInEditable(true);
      // setPickerEnabled(true);
    }
  };
  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };
  const handleMilesText = (field, value) => {
    if (!isNaN(value) && value.includes(".")) {
      value = Math.ceil(parseFloat(value)).toString(); // Round up and remove decimal part
    }
    setTextField((prev) => ({ ...prev, [field]: value }));
  };
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
    AppUtils[type] = value.key;
  };
  const handleSwitchBtnChange = (value, type) => {
    // console.log("type", value);
    setSwitchBtn((prev) => ({ ...prev, [type]: value }));
  };
  const isEditable =
    result?.milesIn < 5000 &&
    (result.year === new Date().getFullYear() ||
      result.year === new Date().getFullYear() - 2);

  const handleNonEditablePress = () => {
    Alert.alert(
      "Notice",
      "A vehicle is classified as used if it has been driven more than 5,000 miles or is over two years old."
    );
  };
  const handleChange = (value, id, type) => {
    setRadioBtn((prev) => ({ ...prev, [type]: id }));
  };
  useEffect(() => {
    fetchMilesHistory(token, 1, id);
    // fetchStoreDetail();
    AppUtils.set(Constants.storeId, "");
  }, []);
  useEffect(() => {
    if (isFocused) {
      setStatus(result.status);
    }
  }, [result.status]);
  useEffect(() => {
    if (result?.vin) {
      setTextField((prev) => ({
        ...prev,
        vinField: result.vin,
      }));
    }

    // Auto-set buy category based on miles and year
    const currentYear = new Date().getFullYear();
    const isNew =
      result?.milesIn < 5000 &&
      (result?.year === currentYear || result?.year === currentYear - 1);

    if (isNew) {
      handleSwitchBtnChange("New", "buyCategory");
    } else {
      handleSwitchBtnChange("Used", "buyCategory");
    }
  }, [result]);
  const requestLocationPermission = async () => {
    if (Platform.OS === "ios") {
      const auth = await Geolocation.requestAuthorization("whenInUse");
      return auth === "granted";
    }

    if (Platform.OS === "android") {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: "Location Permission",
          message: "This app needs access to your location",
          buttonPositive: "OK",
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }

    return false;
  };
  useEffect(() => {
    const getLocation = async () => {
      try {
        const hasPermission = await requestLocationPermission();
        if (!hasPermission) return;

        Geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;

            try {
              const storeResponse = await fetch(
                `https://localhost:63053/api/Inventory/GetNearStoreByCoordinates?latitude=${latitude}&longitude=${longitude}&distance=100`
              );

              const storeData = await storeResponse.json();

              if (storeData?.message === "No nearby store found") {
                const address = await getAddressFromLatLong(
                  latitude,
                  longitude
                );
                setCurrentLocation(address);
              } else {
                setCurrentLocation(storeData);
              }
            } catch (apiError) {
              console.log("API error:", apiError);
            }
          },
          (error) => {
            console.log("Location error:", error);
          },
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 10000,
          }
        );
      } catch (error) {
        console.log("Location permission error:", error);
      }
    };

    onChangeReload();
    getLocation();
  }, []);

  async function getAddressFromLatLong(lat, lng) {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,

        {
          headers: {
            "User-Agent": "AutomaticLot/1.0",
          },
        }
      );
      const data = await response.json();
      if (!data || !data.address) return null;
      const a = data.address;
      const street = [a.house_number, a.road].filter(Boolean).join(" ") || "";
      const city = a.city || a.town || a.village || a.hamlet || "";
      const state = a.state || "";
      const zip = a.postcode || "";
      return `${street}, ${city}, ${state} ${zip}`.trim();
    } catch (e) {
      console.log("Geocoding error:", e);
      return null;
    }
  }

  const fetchMilesHistory = async (token, page, id) => {
    try {
      const requestBody = {
        pageNumber: page,
        inventoryId: id,
        pageSize: 5,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryMilesHistory,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setResponseData(responseDataVal || null);
          if (page === 1) {
            setMileData(responseDataVal?.items || []);
          } else {
            setMileData((prevData) => [
              ...prevData, // Spread the previous data
              ...(responseDataVal?.items || []),
            ]);
          }
          var currentPage;
          currentPage = responseDataVal.pageIndex;
          setCurrentPage(currentPage);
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
    // console.log("has more record", responseData?.hasNextPage);
    // console.log("Callback", currentPage, totalPages);
    if (currentPage >= totalPages) {
      return;
    }
    if (!loading) {
      setLoading(true); // Set loading to true before making the API call
      fetchLocationHistory(token, currentPage + 1).finally(() => {
        setLoading(false); // Reset loading state after fetch
      });
    }
  }, [loading, currentPage, totalPages]);
  const [selected, setSelected] = useState(1);
  const [isMissingModalVisible, setMissingModalVisible] = useState(false);
  const [isFoundModalVisible, setFoundModalVisible] = useState(false);
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  // const status = result.status;
  const missing = result.isMissing;
  const getStatusText = (titleStatus) => {
    // console.log("status", titleStatus);
    // console.log("missngupper", missing);
    if (missing === true) {
      console.log("missing", missing);
      return "Missing";
    } else {
      switch (titleStatus) {
        case 1:
          return "Never checked in";
        case 2:
          return "Checked In";
        case 3:
          return "Checked Out";
        default:
          return "Unknown Status"; // Fallback for unknown status codes
      }
    }
  };
  const getStatuscolor = (titleStatus) => {
    if (missing === true) {
      return "red";
    } else {
      switch (titleStatus) {
        case 0:
          return AppColors.purple;
        case 1:
          return AppColors.purple;
        case 2:
          return "#008ECC";
        case 3:
          return "#F38701";
        default:
          return "Unknown Status"; // Fallback for unknown status codes
      }
    }
  };
  const getStatusbackgroundcolor = (titleStatus) => {
    if (missing === true) {
      return "#ECECEC";
    } else {
      switch (titleStatus) {
        case 0:
          return "#ECECEC";
        case 1:
          return "#ECECEC";
        case 2:
          return "#ECECEC";
        case 3:
          return "#ECECEC";
        default:
          return "Unknown Status"; // Fallback for unknown status codes
      }
    }
  };
  const handleDropDown = () => {
    setShowActions(!showActions);
  };
  const saveMissing = async () => {
    saveDataMissing(token);
  };
  const saveDataMissing = async (token) => {
    try {
      const requestBody = {
        invId: id,
        storeId: AppUtils.get(Constants.defualtStore),
      };
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.InventoryMissing,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          console.log("calllmissing", responseDataVal);
          setMissingModalVisible(false);
          onChangeReload();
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
  const DeleteInventory = async () => {
    const token = AppUtils.get(Constants.token);
    const params = { id: id };
    console.log("uukh", params);
    try {
      setLoading(true);
      const response = await fetchDataGetApi(
        API.DeleteInventory,
        params,
        token
      );
      if (response?.success && response.status === 200) {
        setDeleteModalVisible(false);
        if (
          response?.data?.message ===
          "Can not delete vehicle if Cost records are present."
        ) {
          alert(response.data.message);
        } else if (
          response?.data?.message !== "Inventory delete successfully"
        ) {
          navigation.goBack();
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
  // const fetchStoreDetail = async () => {
  //   const token = AppUtils.get(Constants.token);
  //   const params = { storeId: AppUtils.get(Constants.defualtStore) };
  //   console.log("uukh", params);
  //   try {
  //     setLoading(true);
  //     const response = await fetchDataGetApi(API.GetStoreDetail, params, token);
  //     if (response?.success && response.status === 200) {
  //       const responseDataVal = response.data.data;
  //       setStoreDetail(responseDataVal);
  //       console.log("sbhga", responseDataVal);
  //       if (
  //         response?.data?.message ===
  //         "Can not delete vehicle if Cost records are present."
  //       ) {
  //         alert(response.data.message);
  //       } else if (
  //         response?.data?.message !== "Inventory delete successfully"
  //       ) {
  //       }
  //     } else {
  //       alert(response?.data?.message || "Failed to fetch data.");
  //     }
  //   } catch (error) {
  //     console.log("Error deleting item:", error);
  //   } finally {
  //     setLoading(false);
  //   }
  // };
  const modalizeRef = useRef(null);
  const truncateText = (text, wordLimit) => {
    const words = text.split(" ");
    if (words.length > wordLimit) {
      return words.slice(0, wordLimit).join(" ") + "...";
    }
    return text;
  };

  const data = AppUtils.get(Constants.currentUser);
  const userType = data;
  return (
    <View>
      <View style={appStyles.whiteBG}>
        <KeyboardAwareScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
          }}
          keyboardShouldPersistTaps="handled"
        >
          <DropDownNew
            label="Store Name"
            type={"storeId"}
            defaultId={AppUtils?.storeId}
            onSelectionChange={(value) => {
              handleDropDownChange(value, "storeId");
              AppUtils.set(Constants.storeId, value.key);
              console.log("Saved storeId:", value.key);
            }}
            data={AppUtils.get(Constants.getStores)}
            disabled={soldCheck === 4 ? true : false}
          />
          <View testID="Availability" style={{ marginTop: 10 }}>
            <Text style={styles.textStyleNormal}>Availability</Text>
            <View style={styles.radioMain}>
              <RadioButton
                values={[
                  {
                    id: 1,
                    label: "Available/Not Ready",
                    disabled: soldCheck === 4 ? true : false,
                  },
                  {
                    id: 2,
                    label: "Available/Ready",
                    disabled: soldCheck === 4 ? true : false,
                  },
                  {
                    id: 3,
                    label: "Deposit Hold",
                    disabled: soldCheck === 4 ? true : false,
                  },
                  {
                    id: 4,
                    label: "Sold",
                    disabled: soldCheck !== 4 ? true : false,
                  },
                ]}
                defaultId={result?.availablityId}
                onChange={handleChange}
                type={"availability"}
              />
            </View>
          </View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            <Text style={[styles.textStyleNormal]}>Actual Location: </Text>
            <Text
              style={{
                marginRight: 10,
                fontFamily: "LatoRegular",
                color: AppColors.purple,
              }}
            >
              {truncateText(result?.actualLocation, 3)}
            </Text>
            {result.status !== 1 && (
              <TouchableOpacity onPress={() => setModalVisible(true)}>
                <Entypo name="back-in-time" size={24} color="black" />
              </TouchableOpacity>
            )}
          </View>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              marginVertical: 10,
            }}
          >
            <Text style={styles.textStyleNormal}>Current Location: </Text>
            <Text
              style={{
                flex: 1,
                fontFamily: "LatoRegular",
                color: AppColors.purple,
                // Left indent for wrapped lines
                textAlignVertical: "top",
              }}
            >
              {currentLocation}
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              marginHorizontal: 10,
              marginVertical: 5,
            }}
          >
            <TouchableOpacity
              style={{
                backgroundColor: "#F5F5F5",
                flexDirection: "row",
                paddingHorizontal: 15,
                paddingVertical: 8,
                borderRadius: 15,
                alignItems: "center",
                elevation: 1,
              }}
              onPress={handleDropDown}
            >
              <Image
                style={{
                  width: 21,
                  height: 20,
                  tintColor: getStatuscolor(status),
                }}
                source={require("../../assets/tabBar/tab2.png")}
              />
              <Text
                style={{
                  fontFamily: "LatoRegular",
                  paddingLeft: 8,
                  color: getStatuscolor(status),
                }}
              >
                {getStatusText(status)}
              </Text>
            </TouchableOpacity>
          </View>
          {showActions && (
            <View
              style={{
                backgroundColor: "#F5F5F5",
                padding: 10,
                width: 130,
                borderRadius: 10,
                marginHorizontal: 10,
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
                <>
                  <TouchableOpacity
                    onPress={() => {
                      setFoundModalVisible(true);
                      setShowActions(false);
                    }}
                  >
                    <Text style={styles.dropDowntext}>Found</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setDeleteModalVisible(true);
                      setShowActions(false);
                    }}
                  >
                    <Text style={[styles.dropDowntext, { color: "red" }]}>
                      Delete
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  {status === 1 && (
                    <>
                      <TouchableOpacity
                        onPress={() => {
                          navigation.navigate("CheckinBasic", {
                            type: "checkin",
                            id: id,
                          });
                          setShowActions(false);
                        }}
                      >
                        <Text style={styles.dropDowntext}>Check In Now</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          setMissingModalVisible(true);
                          setShowActions(false);
                        }}
                      >
                        <Text style={[styles.dropDowntext, { color: "red" }]}>
                          Missing
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          setDeleteModalVisible(true);
                          setShowActions(false);
                        }}
                      >
                        <Text style={[styles.dropDowntext, { color: "red" }]}>
                          Delete
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}
                  {status === 3 && (
                    <>
                      <TouchableOpacity
                        onPress={() => {
                          navigation.navigate("CheckinBasic", {
                            type: "checkin",
                            id: id,
                          });
                          setShowActions(false);
                        }}
                      >
                        <Text style={styles.dropDowntext}>Check In Now</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          setMissingModalVisible(true);
                          setShowActions(false);
                        }}
                      >
                        <Text style={[styles.dropDowntext, { color: "red" }]}>
                          Missing
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => {
                          setDeleteModalVisible(true);
                          setShowActions(false);
                        }}
                      >
                        <Text style={[styles.dropDowntext, { color: "red" }]}>
                          Delete
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}
                  {status === 2 && (
                    <>
                      <TouchableOpacity
                        onPress={() => {
                          navigation.navigate("CheckinBasic", {
                            type: "checkout",
                            id: id,
                          });
                          setShowActions(false);
                        }}
                      >
                        <Text style={styles.dropDowntext}>Check Out Now</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => {
                          setMissingModalVisible(true);
                          setShowActions(false);
                        }}
                      >
                        <Text style={[styles.dropDowntext, { color: "red" }]}>
                          Missing
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => {
                          setDeleteModalVisible(true);
                          setShowActions(false);
                        }}
                      >
                        <Text style={[styles.dropDowntext, { color: "red" }]}>
                          Delete
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}
                </>
              )}
            </View>
          )}
          {/* Missing Modal */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={isMissingModalVisible}
            onRequestClose={() => setMissingModalVisible(false)}
          >
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                marginHorizontal: 16,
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
                  <AntDesign
                    name="exclamationcircle"
                    size={22}
                    color="orange"
                  />
                  <Text style={appStyles.headingtext}>Missing Inventory</Text>
                </View>
                <Text
                  style={{
                    fontFamily: "LatoRegular",
                    color: AppColors.purple,
                    marginTop: 10,
                  }}
                >
                  Are you sure you want to Mark as Missing Inventory?
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    marginVertical: 10,
                  }}
                >
                  <TouchableOpacity
                    onPress={() => setMissingModalVisible(false)}
                  >
                    <Text
                      style={{
                        borderWidth: 1,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        fontFamily: "LatoRegular",
                        borderRadius: 5,
                      }}
                    >
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={saveMissing}>
                    <Text
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        fontFamily: "LatoSemibold",
                        borderRadius: 5,
                        marginLeft: 10,
                        backgroundColor: "red",
                        color: "white",
                      }}
                    >
                      Missing Inventory
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
          {/* Found Modal */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={isFoundModalVisible}
            onRequestClose={() => setFoundModalVisible(false)}
          >
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                marginHorizontal: 16,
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
                <Text
                  style={{
                    fontFamily: "LatoRegular",
                    color: AppColors.purple,
                    marginTop: 10,
                  }}
                >
                  What is the found location?
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    marginVertical: 10,
                  }}
                >
                  <TouchableOpacity onPress={() => setFoundModalVisible(false)}>
                    <Text
                      style={{
                        borderWidth: 1,
                        paddingHorizontal: 10,
                        paddingVertical: 5,
                        fontFamily: "LatoRegular",
                        borderRadius: 8,
                      }}
                    >
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  {status === 2 ? (
                    <TouchableOpacity
                      onPress={() =>
                        navigation.navigate("CheckinBasic", {
                          type: "checkin",
                          id: id,
                        })
                      }
                    >
                      <Text
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          fontFamily: "LatoSemibold",
                          borderRadius: 8,
                          marginLeft: 10,
                          backgroundColor: AppColors.blue,
                          color: "white",
                        }}
                      >
                        Check in Again
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      onPress={() =>
                        navigation.navigate("CheckinBasic", {
                          type: "checkout",
                          id: id,
                        })
                      }
                    >
                      <Text
                        style={{
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                          fontFamily: "LatoSemibold",
                          borderRadius: 8,
                          marginLeft: 10,
                          backgroundColor: AppColors.blue,
                          color: "white",
                        }}
                      >
                        Check out Again
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          </Modal>
          {/* Delete Modal */}
          <Modal
            animationType="slide"
            transparent={true}
            visible={isDeleteModalVisible}
            onRequestClose={() => setDeleteModalVisible(false)}
          >
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
                marginHorizontal: 16,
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
                  <AntDesign
                    name="exclamationcircle"
                    size={22}
                    color="orange"
                  />
                  <Text style={appStyles.headingtext}>Delete Inventory</Text>
                </View>
                <Text
                  style={{
                    fontFamily: "LatoRegular",
                    color: AppColors.purple,
                    marginTop: 10,
                  }}
                >
                  Are you sure you want to delete this Inventory?
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    marginVertical: 10,
                  }}
                >
                  <TouchableOpacity
                    onPress={() => setDeleteModalVisible(false)}
                  >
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
                  <TouchableOpacity onPress={DeleteInventory}>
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
                      <MaterialIcons
                        name="delete-outline"
                        size={20}
                        color="white"
                      />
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
          {/* Location modal */}
          <Modal
            visible={modalVisible}
            onClose={() => setModalVisible(false)}
            transparent={true}
          >
            <View
              style={{
                flex: 1,
                backgroundColor: "rgba(0, 0, 0, 0.5)",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <View
                style={{
                  backgroundColor: AppColors.lightBlue,
                  padding: 20,
                  borderRadius: 20,
                  width: "50%",
                }}
              >
                <TouchableOpacity
                  style={{ alignSelf: "flex-end" }}
                  onPress={() => setModalVisible(false)}
                >
                  <Entypo name="cross" size={24} color="black" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    flexDirection: "row",
                    gap: 8,
                    marginVertical: 10,
                    alignItems: "center",
                  }}
                  onPress={() => {
                    navigation.navigate("BasicLocation", { id: id });
                    setModalVisible(false);
                  }}
                >
                  <Entypo name="back-in-time" size={24} color="black" />
                  <Text
                    style={{
                      fontFamily: "LatoBold",
                      color: AppColors.purple,
                      fontSize: 16,
                    }}
                  >
                    Location History
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    flexDirection: "row",
                    gap: 8,
                    marginVertical: 10,
                    alignItems: "center",
                  }}
                  onPress={() => {
                    navigation.navigate("ScanLocation", { id: id });
                    setModalVisible(false);
                  }}
                >
                  <Entypo name="back-in-time" size={24} color="black" />
                  <Text
                    style={{
                      fontFamily: "LatoBold",
                      color: AppColors.purple,
                      fontSize: 16,
                    }}
                  >
                    Scan History
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
          <View
            style={{
              width: "100%",
              borderColor: "#ECECEC",
              borderBottomWidth: 1,
              marginVertical: 30,
            }}
          />
          <View testID="Category" style={styles.availablityMain}>
            <Text style={styles.textStyleNormal}>Category:</Text>
            <TouchableWithoutFeedback
              onPress={isEditable ? "null" : handleNonEditablePress}
            >
              <View style={styles.switchView}>
                <SwitchButtonWithText
                  initialState={result?.buyCategory}
                  ON="New"
                  OFF="Used"
                  onToggle={handleSwitchBtnChange}
                  ButtonWidth="33%"
                  left="62%"
                  switchWidth={70}
                  switchHeight={25.5}
                  backgroundColor="#4285F4"
                  editable={isEditable}
                />
              </View>
            </TouchableWithoutFeedback>
          </View>
          <View style={{ flexDirection: "row" }}>
            <View testID="Key Switch" style={{ width: "45%" }}>
              <Text style={styles.textStyleNormal}>Key Present:</Text>
              <View style={styles.switchView}>
                <SwitchButton
                  initialState={result.keyAvailable}
                  onToggle={handleSwitchBtnChange}
                  type={"keyAvailable"}
                  switchWidth={46}
                  switchHeight={25.5}
                />
              </View>
            </View>
            {/* <View testID="isCPO" style={{ width: "45%" }}>
              <Text style={styles.textStyleNormal}>isCPO:</Text>
              <View style={styles.switchView}>
                <SwitchButton
                  initialState={result.isCPO}
                  onToggle={handleSwitchBtnChange}
                  type={"isCPO"}
                  switchWidth={46}
                  switchHeight={25.5}
                />
              </View>
            </View> */}
          </View>
          <View style={{ flexDirection: "row" }}>
            <View testID="" style={{ width: "45%" }}>
              <Text style={styles.textStyleNormal}>Third Party Certified:</Text>
              <View style={styles.switchView}>
                <SwitchButton
                  initialState={result.isTPCertified}
                  onToggle={handleSwitchBtnChange}
                  type={"isTPCertified"}
                  switchWidth={46}
                  switchHeight={25.5}
                />
              </View>
            </View>

            <View testID="in-OP">
              <Text style={styles.textStyleNormal}>in-OP:</Text>
              <View style={styles.switchView}>
                <SwitchButton
                  initialState={result.driveable}
                  onToggle={handleSwitchBtnChange}
                  type={"driveable"}
                  switchWidth={46}
                  switchHeight={25.5}
                  backgroundColor="red"
                />
              </View>
            </View>
          </View>
          {switchbtn.isTPCertified && (
            <>
              <DropDownNew
                label="Certified By"
                type={"CertifiedBy"}
                defaultId={result.certifiedBy}
                onSelectionChange={(value) =>
                  handleDropDownChange(value, "certifiedBy")
                }
                data={AppUtils.get(Constants.EmployeeBDC)}
              />
              <View style={appStyles.fieldBox}>
                <CustomOutlinedTextField
                  label="Company Name"
                  value={AppUtils.getTextFieldValue(
                    textField.certifying_Company_Name
                  )}
                  onChangeText={(value) =>
                    handleInputChange("certifying_Company_Name", value)
                  }
                />
              </View>
              <View style={appStyles.fieldBox}>
                <CustomOutlinedTextField
                  label="Certified Miles"
                  value={AppUtils.getTextFieldValue(textField.certified_Miles)}
                  onChangeText={(value) =>
                    handleInputChange("certified_Miles", value)
                  }
                  keyboardType="numeric"
                />
              </View>
              <View style={appStyles.fieldBox}>
                <CustomOutlinedTextField
                  label="certifiedTerm"
                  value={AppUtils.getTextFieldValue(textField.certified_Term)}
                  onChangeText={(value) =>
                    handleInputChange("certified_Term", value)
                  }
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.ListBox}>
                <CustomDatePicker
                  label="Certified On"
                  defaultDateString={result?.emissionDate}
                  onConfirm={(dateTime) => {
                    setSelectDateCertified(
                      moment(dateTime).format("MM/DD/YYYY")
                    );
                  }}
                />
              </View>
            </>
          )}

          {/* miles exempt */}
          <View
            style={{
              width: "100%",
              borderColor: "#ECECEC",
              borderBottomWidth: 1,
              marginVertical: 30,
            }}
          />
          <View style={styles.milesContainer}>
            <View style={styles.milesInputField}>
              <CustomOutlinedTextField
                label="miles In"
                value={AppUtils.getTextFieldValue(textField.milesInField)}
                onChangeText={(value) => handleMilesText("milesInField", value)}
                editable={!signChecked && soldCheck !== 4}
                backgroundColor={
                  signChecked || soldCheck === 4 ? "#ECECEC" : "white"
                }
                keyboardType="numeric"
              />
              <TouchableOpacity
                style={styles.milesUnitField}
                onPress={(e) => {
                  e.preventDefault(); // Prevent scroll
                  if (!signChecked) {
                    Alert.alert("Select Unit", "Choose a unit for miles", [
                      {
                        text: "MI",
                        onPress: () => setSelectedMilesIn("2"),
                      },
                      {
                        text: "KM",
                        onPress: () => setSelectedMilesIn("1"),
                      },
                    ]);
                  }
                }}
              >
                <Text style={styles.milesUnitText}>
                  {selectedMilesIn === "1" ? "KM" : "MI"}
                </Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={styles.historyButton}
              onPress={() => setModalVisibleMiles(true)}
            >
              <Entypo name="back-in-time" size={24} color="black" />
            </TouchableOpacity>
          </View>
          <CustomModal
            visible={modalVisibleMiles}
            onClose={() => setModalVisibleMiles(false)}
            title="miles History"
          >
            <View testID="checkInView" style={styles.dashboardTable}>
              {response && (
                <FlatList
                  data={mileData}
                  renderItem={({ item, index }) => (
                    <MilesHistory key={index} index={index} value={item} />
                  )}
                  keyExtractor={(item, index) => index.toString()}
                  showsVerticalScrollIndicator={false}
                  onEndReached={handleLoadMore}
                  onEndReachedThreshold={0.5}
                  ListFooterComponent={
                    loadingMore ? (
                      <View
                        style={{ alignItems: "center", marginVertical: 10 }}
                      >
                        <ActivityIndicator size="small" color="#0000ff" />
                        <Text>Loading more...</Text>
                      </View>
                    ) : null
                  }
                />
              )}
            </View>
          </CustomModal>
          <View
            style={{
              flexDirection: "row",
              marginHorizontal: 16,
              marginVertical: 10,
            }}
          >
            <Checkbox
              value={signChecked}
              onValueChange={(value) => handleCheckboxChange(value)}
              color={signChecked ? AppColors.blue : "gray"}
              style={{ borderRadius: 5, marginRight: 10 }}
            />
            <Text style={styles.text}>Miles Exempt:</Text>
          </View>
          <View style={styles.milesContainer}>
            <View style={styles.milesInputField}>
              <CustomOutlinedTextField
                label="miles Out"
                value={AppUtils.getTextFieldValue(textField.milesOutField)}
                onChangeText={(value) =>
                  handleChangeText("milesOutField", value)
                }
                editable={false}
                backgroundColor="#ECECEC"
              />
              <View style={styles.milesUnitField}>
                <Text style={styles.milesUnitText}>
                  {selectedMilesOut === "1" ? "KM" : "MI"}
                </Text>
              </View>
            </View>
          </View>
          <View
            style={{
              width: "100%",
              borderColor: "#ECECEC",
              borderBottomWidth: 1,
              marginVertical: 30,
            }}
          />
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Trim"
              value={AppUtils.getTextFieldValue(textField.trimField)}
              onChangeText={(value) => handleChangeText("trimField", value)}
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Series"
              value={AppUtils.getTextFieldValue(textField.seriesField)}
              onChangeText={(value) => handleChangeText("seriesField", value)}
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="Custom Trim"
              value={AppUtils.getTextFieldValue(textField.customTrimField)}
              onChangeText={(value) =>
                handleChangeText("customTrimField", value)
              }
            />
          </View>
          <DropDownNew
            label="Body Type"
            type={"bodytype"}
            defaultId={AppUtils.bodyTypeId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "bodyTypeId")
            }
            data={AppUtils.get(Constants.bodyType)}
          />
          <DropDownNew
            label="Additional Body Type"
            type={"bodyTypeId_2"}
            defaultId={result?.bodyTypeId_2}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "bodyTypeId_2")
            }
            data={AppUtils.get(Constants.bodyType)}
          />
          <DropDownNew
            label="Body Size"
            type={"vehicleFamilyId"}
            defaultId={result?.vehicleFamilyId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "vehicleFamilyId")
            }
            data={AppUtils.get(Constants.VehicleFamily)}
          />
          <DropDownNew
            label="Doors"
            type={"doors"}
            defaultId={AppUtils.doors}
            onSelectionChange={(value) => handleDropDownChange(value, "doors")}
            data={doordata}
          />
          <View
            style={{
              width: "100%",
              borderColor: "#ECECEC",
              borderBottomWidth: 1,
              marginVertical: 30,
            }}
          />

          <DropDownNew
            label="Exterior Color"
            type={"extColorId"}
            defaultId={AppUtils.extColorId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "extColorId")
            }
            data={AppUtils.get(Constants.exteriorColors)}
          />
          <DropDownNew
            label="Interior Color"
            type={"intColorId"}
            defaultId={AppUtils.intColorId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "intColorId")
            }
            data={AppUtils.get(Constants.interiorColors)}
          />
          <DropDownNew
            label="Interior Type"
            type={"interiorTypeId"}
            defaultId={AppUtils.interiorTypeId}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "interiorTypeId")
            }
            data={AppUtils.get(Constants.interiorTypes)}
          />
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="OEM Exterior"
              value={AppUtils.getTextFieldValue(textField.oemExterior)}
              onChangeText={(value) => handleInputChange("oemExterior", value)}
            />
          </View>
          <View style={appStyles.fieldBox}>
            <CustomOutlinedTextField
              label="OEM Interior"
              value={AppUtils.getTextFieldValue(textField.oemInterior)}
              onChangeText={(value) => handleInputChange("oemInterior", value)}
            />
          </View>
        </KeyboardAwareScrollView>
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
      <Text style={[appStyles.lightLbl, { width: 100 }]}>Added On</Text>
      <Text style={[appStyles.lightLbl, { width: 100 }]}>Added By </Text>
      <Text style={[appStyles.lightLbl, { width: 100 }]}>Inventory Status</Text>
    </View>
  );
};
const LocationHistory = ({ index, value }) => {
  return (
    <View>
      <View style={styles.textTableContainer}>
        <Text style={[appStyles.mediumLato, { opacity: 0.6, fontSize: 14 }]}>
          {AppUtils.convertDateMonth(value.AddedOn)}
        </Text>
        <Text
          style={[
            appStyles.mediumLato,
            { opacity: 0.6, fontFamily: "LatoMedium" },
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
  const getmilesUnit = (units) => {
    switch (units) {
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
          Miles In:{value.MilesIn} {getmilesUnit(value.MilesInUnit)}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Miles Out: {value.MilesOut} {getmilesUnit(value.MilesOutUnit)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  dropDowntext: {
    color: AppColors.purple,
    marginVertical: 2,
    fontFamily: "LatoRegular",
    fontSize: 15,
  },
  container: {
    flex: 1,
    backgroundColor: "white",
    paddingHorizontal: 16,
  },
  categoryContainer: {
    marginTop: 20,
  },
  categoryLabel: {
    fontSize: 16,
    color: AppColors.textGray,
    marginBottom: 8,
  },
  switchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },
  milesContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 10,
  },
  milesUnitField: {
    position: "absolute",
    right: 0,
    width: "25%",
    height: "100%",
    borderColor: "#ccc",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderRightColor: "gray",
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  milesUnitText: {
    fontSize: 16,
    color: "#666",
    fontFamily: "LatoRegular",
  },
  historyButton: {
    marginLeft: 12,
    padding: 4,
  },
  trimContainer: {
    marginTop: 20,
    backgroundColor: "#F5F5F5",
    borderRadius: 8,
    padding: 12,
  },
  trimText: {
    fontSize: 16,
    color: AppColors.textDark,
  },
  progressView: {
    marginLeft: 16,
    marginTop: 24,
    height: 53,
    padding: 0,
  },
  progressImg: {
    flex: 1,
    width: "100%",
    height: 53,
  },
  basicHeader: {
    height: 50,
    marginVertical: 24,
    backgroundColor: AppColors.blue,
    alignItems: "center",
    flexDirection: "row",
  },
  textStyle: {
    fontFamily: "LatoSemibold",
    fontSize: 16,
    color: AppColors.white,
    opacity: 1,
    marginLeft: 16,
    flex: 1,
  },
  textStyleNormal: {
    fontFamily: "LatoRegular",
    fontSize: 16,
    color: AppColors.purple,
    opacity: 0.5,
    marginLeft: 16,
  },
  switchView: {
    marginVertical: 16,
    marginHorizontal: 16,
  },
  arrow: {
    width: 18,
    height: 9,
    marginRight: 16,
  },
  radioMain: {
    paddingTop: 16,
  },
  dropDownMain: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 0,
  },
  dropDownFull: {
    marginVertical: 4,
  },
  fieldBox: {
    marginVertical: 10,
    height: 50,
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  text: {
    fontSize: 18,
    color: "red",
    opacity: 0.5,
    fontFamily: "LatoRegular",
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 16,
  },
  bottomBlueBox: {
    flexDirection: "row",
    height: 36,
    marginLeft: 11,
    alignItems: "center",
  },
  textTableContainer: {
    flexDirection: "row",
    marginHorizontal: 11,
    justifyContent: "space-between",
    flex: 1,
    marginVertical: 23,
  },
  milesInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  milesInputField: {
    flex: 1,
    height: 58,
    borderRightWidth: 0,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  milesUnitContainer: {
    width: 80,
    height: 58,
    borderWidth: 1,
    borderColor: "#ECECEC",
    borderLeftWidth: 0,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
    backgroundColor: "#ECECEC",
    justifyContent: "center",
  },
  milesPickerStyle: {
    height: 58,
    width: "100%",
    backgroundColor: "transparent",
  },
  historyIconContainer: {
    marginLeft: 12,
    justifyContent: "center",
  },
  ListBox: {
    borderWidth: 0.5,
    borderColor: "gray",
    borderRadius: 10,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 15,
    marginVertical: 10,
    marginHorizontal: 10,
  },
});

export default Step1Basic;
