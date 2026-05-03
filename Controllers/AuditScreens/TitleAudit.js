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
import React, { useState, useEffect, useCallback } from "react";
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
import AntDesign from "@expo/vector-icons/AntDesign";
import TitleAuditSearchModal from "./TitleAuditSearchModal";
import CustomAlert from "./CustomAlert";
import * as Clipboard from "expo-clipboard";
import { LogBox } from "react-native";
import TitleInProgressModal from "./TitleInProcessModal";
import { AlertConfirmation, showAlert } from "../../Helpers/AlertConfirmation";
import GetCommonApi from "../../Helpers/GetCommonApi";

const TitleAudit = ({ value, navigation, route }) => {
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [startAuditData, setStartAuditData] = useState(null);
  const [getInventoryData, setGetInventoryData] = useState(null);
  const [invId, setInvId] = useState(0);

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
  const [totalListing, setTotalListing] = useState(0);
  const [isAuditInProcess, setIsAuditInProcess] = useState(false);
  const [skipEffect, setSkipEffect] = useState(false);
  const [updateCheckIn, setUpdateCheckIn] = useState(false);
  const [isOrphanDelateAlert, setIsOrphanDelateAlert] = useState(false);
  const [isCustomAlert, setIsCustomAlert] = useState(false);
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [isAlertTextfield, setIsAlertTextfield] = useState(false);
  const [vinModal, setVinModal] = useState(false);
  const [dropDownValue, setDropDownValue] = useState({});
  const [isAppraisal, setIsAppraisal] = useState(false);
  const [preSaleAudit, setPreSaleAudit] = useState();
  LogBox.ignoreLogs([
    "Non-serializable values were found in the navigation state",
  ]);
  useEffect(() => {
    const fetchTokenAndData = async () => {
      if (initialRender) {
        startAuditApi(true);
        setInitialRender(false);
        // GetPreSale();
      } else {
        if (!route.params?.skipEffect) {
          await startAuditApi(true);
        }
      }
    };
    if (isFocused && !skipEffect) {
      fetchTokenAndData();
    }
    if (route.params?.skipEffect) {
      navigation.setParams({ skipEffect: undefined });
    }
  }, [isFocused, storeId]);

  useEffect(() => {
    if (isFocused && route.params?.refreshVin) {
      const vinToRefresh = route.params.refreshVin;
      setSearchText(vinToRefresh);
      getInventoryAudit(vinToRefresh);
      navigation.setParams({ refreshVin: undefined });
    }
  }, [isFocused, route.params?.refreshVin]);
  useEffect(() => {
    if (reloadDataTrigger) {
      setSearchText("");
      setCurrentPage(1); // Reset to first page
      fetchDataFromApi(auditSummaryId, 1);
      setReloadDataTrigger(false); // Reset the trigger
    }
  }, [reloadDataTrigger]);
  const handleDropDownChange = (value, type) => {
    console.log(`the field is ${value.key} & type is ${type} `);
    setStoreId(value.key);
  };
  const resetDataWhenDelete = async () => {
    await startAuditApi();
  };
  const startAuditApi = async (pageLoad) => {
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        storeId: storeId ? storeId : AppUtils.get(Constants.defualtStore),
        isPageLoad: pageLoad,
      };
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.StartTitleAudit,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setStartAuditData(responseDataVal.data);
          const isNewAudit = responseDataVal.data.isNewAudit;
          // if (isNewAudit === false) {
          //   setModalVisible(true);
          // }
          if (responseDataVal.data.auditSummaryId > 0) {
            console.log(
              "app util save",
              AppUtils.get("isSearchTitlemodalVisible")
            );
            if (AppUtils.get("isSearchTitlemodalVisible") === false) {
              AppUtils.set("isSearchTitlemodalVisible", true);
              setModalVisible(true);
              setIsSearchViewShow(true);
            }
          }
          // setIsSearchViewShow(true)
          fetchDataFromApi(responseDataVal.data.auditSummaryId, 1);
          setAuditSummaryId(responseDataVal.data.auditSummaryId);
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
  const fetchDataFromApi = async (auditId, page) => {
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        pageNumber: page,
        pageSize: 10, // Increased page size to load more records initially
        auditSummaryId: auditId,
        autoDdl: null,
        allFilter: null,
        neverCheckInFilter: null,
        checkedInFilter: null,
        checkedOutFilter: null,
        missingFilter: null,
      };

      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await fetchDataWithHeader(
        API.GetTitleAuditList,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;

          if (page === 1) {
            setResponseData(responseDataVal.items || []); // Ensure it's an array
            // If we have more pages and less than 20 items, load more automatically
            if (
              responseDataVal.totalPages > 1 &&
              (responseDataVal.items || []).length < 20
            ) {
              fetchDataFromApi(auditId, 2);
            }
          } else {
            setResponseData((prevData) => [
              ...prevData,
              ...(responseDataVal.items || []), // Ensure it's an array
            ]);
          }

          setCurrentPage(page); // Set current page immediately
          setTotalListing(responseDataVal.totalCount);
          setTotalPages(responseDataVal.totalPages || 1);

          console.log("Current page:", page);
          console.log("Total pages:", responseDataVal.totalPages);
          console.log("Items loaded:", (responseDataVal.items || []).length);
        } else {
          console.log("Response data is null or undefined.");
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
  const titlestatus = (value) => {
    switch (value) {
      case 0:
        return "Never Checked In";
      case 2:
        return "Missing";
      case 3:
        return "Checked Out";
      case 5:
        return "Floored";
      default:
        return "";
    }
  };
  const getInventoryAudit = async (vinOverride) => {
    const vinToSearch = vinOverride || searchText;
    // Validate search text length
    if (
      !vinToSearch ||
      typeof vinToSearch !== "string" ||
      vinToSearch.trim().length < 6
    ) {
      Alert.alert(
        "Invalid Input",
        "Please enter at least 6 characters to search."
      );
      return;
    }
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        VIN: vinToSearch.trim(),
        isNotDecoded: false,
      };

      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryForTitleAudit,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          setGetInventoryData(response.data);
          // GetPreSale();
          console.log("-----", getInventoryData);
          const data = response.data?.data || [];
          const currentInvId = data[0]?.invId;
          GetPreSale(currentInvId);
          if (data[0]?.titleStatus !== 4 && data[0]?.isOrphan === false) {
            Alert.alert(
              "Confirmation",
              `Title current status is ${titlestatus(
                data[0]?.titleStatus
              )}, change to Checked In?`,
              [
                {
                  text: "No",
                  style: "cancel",
                  onPress: () => {
                    // Add your logic here
                    console.log("User chose not to update status");
                    // Optional: reset some state
                    setSearchModal(true);
                    setUpdateCheckIn(false);
                  },
                },
                {
                  text: "Yes",
                  onPress: () => {
                    setSearchModal(true);
                    setUpdateCheckIn(true);
                  },
                },
              ],
              { cancelable: true }
            );
            return;
          }
          if (data.length > 0) {
            const isOrphan = data[0]?.isOrphan;
            const inventoryStoreId = data[0]?.storeId;

            if (isOrphan) {
              setIsOrphanDelateAlert(true);
              setInvId(data[0].invId);
            }
            const storeList = AppUtils.get(Constants.getStores);
            const defaultStore = AppUtils.get(Constants.defualtStore);
            let selectedKey = selectedStoreId?.key;
            if (!selectedKey) {
              const fallbackStore = storeList.find(
                (store) => store.key === defaultStore
              );
              if (fallbackStore) {
                setSelectedStoreId(fallbackStore);
                selectedKey = fallbackStore.key;
              } else {
                Alert.alert(
                  "Error",
                  "Store not selected or default store not found."
                );
                return;
              }
            }
            if (inventoryStoreId?.toString() === selectedKey?.toString()) {
              // console.log("dhbdb-------", inventoryStoreId, selectedKey);
              // Same store, show modal directly
              setSearchModal(true);
            } else if (isOrphan && isOrphan !== inventoryStoreId?.toString()) {
              // Orphan mismatch, show delete alert
              setIsOrphanDelateAlert(true);
              setSearchModal(false);
              setInvId(data[0].invId);
            } else {
              // Different store, show alert
              const storeList = AppUtils.get(Constants.getStores);
              const matchedStore = storeList?.find(
                (store) => store.key === inventoryStoreId?.toString()
              );
              const inventoryStoreName = matchedStore?.value || "another store";

              Alert.alert(
                "Displaced",
                `This vehicle belongs to ${inventoryStoreName} store, it will be added in Displaced list. Continue?`,
                [
                  {
                    text: "No",
                    style: "No",
                  },
                  {
                    text: "Yes",
                    onPress: () => {
                      setSearchModal(true);
                    },
                  },
                ],
                { cancelable: true }
              );
            }
          } else {
            // No inventory data, show modal anyway
            setSearchModal(true);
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
  const GetPreSale = async (invIdParam) => {
    const token = await AppUtils.get(Constants.token);
    // console.log("Using invId:", invIdParam);
    try {
      const requestBody = {
        invId: invIdParam,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetPreSaleTitleByInvId,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          setPreSaleAudit(response.data.data);
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          setLoading(false);
          alert(response.data.message);
        }
      } else {
        setLoading(false);
        console.log("Response error:", response?.error);
      }
    } catch (error) {
      setLoading(false);
      console.log("Error fetching data:", error);
    }
  };
  const processAuditApi = async () => {
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        auditSummaryId: auditSummaryId,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.ProcessTitleAudit,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          console.log({ response });
          //  console.log("Response data:", JSON.stringify(response.data, null, 2));
          navigation.navigate("ProcessTitleAudit", {
            auditId: auditSummaryId,
            storeId: storeId,
            //   navigation: navigation,
          });
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          setLoading(false);
          alert(response.data.message);
        }
      } else {
        setLoading(false);
        console.log("Response error:", response?.error);
      }
    } catch (error) {
      setLoading(false);
      console.log("Error fetching data:", error);
    }
  };
  const restartAuditAct = async () => {
    AlertConfirmation(
      "Alert",
      "Are you sure you want to restart the audit?",
      () => handleConfirm("restart"), // Pass the function that calls handleConfirm with 'restart'
      () => console.log("Cancel Pressed") // Optionally handle cancel
    );
  };
  const processAuditAct = async () => {
    AlertConfirmation(
      "Confirmation",
      "This will audit all inventory. Continue?",
      () => handleConfirm("process") // Pass the function that calls handleConfirm with 'restart'
    );
  };

  const handleConfirm = (alertType) => {
    console.log({ alertType });
    if (alertType === "process") {
      if (totalListing > 0) {
        processAuditApi();
      } else {
        showAlert("Alert", "There is no record to process");
      }
    } else if (alertType === "restart") {
      restartAuditApi(); // Call function to restart the audit
    }
  };

  const restartAuditApi = async () => {
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        auditSummaryId: auditSummaryId,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.RestartTitleAudit,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          showAlert("Alert", response.data.message);
          fetchDataFromApi(auditSummaryId, 1);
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
    if (!loadingMore && currentPage < totalPages) {
      console.log(
        "Loading more... Current page:",
        currentPage,
        "Total pages:",
        totalPages
      );
      fetchDataFromApi(auditSummaryId, currentPage + 1);
    }
  }, [loadingMore, currentPage, totalPages, auditSummaryId]);
  const handleScanResult = async (data) => {
    setSkipEffect(true);
    // Extract only the VIN number from the scanned data
    const vinNumber = data.trim().split(" ")[0]; // Take only the first part which should be the VIN
    setSearchText(vinNumber);

    // Use the scanned value directly instead of searchText state
    if (vinNumber.length >= 6) {
      // Set loading state before making the API call
      setLoading(true);
      try {
        const token = await AppUtils.get(Constants.token);
        const requestBody = {
          VIN: vinNumber.trim(),
          isNotDecoded: false,
        };

        const response = await fetchDataGetApi(
          API.GetInventoryForTitleAudit,
          requestBody,
          token
        );

        if (response?.success) {
          if (response.status === 200) {
            setGetInventoryData(response.data);
            // GetPreSale();
            console.log("-----", getInventoryData);
            const data = response.data?.data || [];
            const currentInvId = data[0]?.invId;
            GetPreSale(currentInvId);
            if (data[0]?.titleStatus !== 4 && data[0]?.isOrphan === false) {
              Alert.alert(
                "Confirmation",
                `Title current status is ${titlestatus(
                  data[0]?.titleStatus
                )}, change to Checked In?`,
                [
                  {
                    text: "No",
                    style: "cancel",
                    onPress: () => {
                      // Add your logic here
                      console.log("User chose not to update status");
                      // Optional: reset some state
                      setSearchModal(true);
                      setUpdateCheckIn(false);
                    },
                  },
                  {
                    text: "Yes",
                    onPress: () => {
                      setSearchModal(true);
                      setUpdateCheckIn(true);
                    },
                  },
                ],
                { cancelable: true }
              );
              return;
            }
            if (data.length > 0) {
              const isOrphan = data[0]?.isOrphan;
              const inventoryStoreId = data[0]?.storeId;

              if (isOrphan) {
                setIsOrphanDelateAlert(true);
                setInvId(data[0].invId);
              }
              const storeList = AppUtils.get(Constants.getStores);
              const defaultStore = AppUtils.get(Constants.defualtStore);
              let selectedKey = selectedStoreId?.key;
              if (!selectedKey) {
                const fallbackStore = storeList.find(
                  (store) => store.key === defaultStore
                );
                if (fallbackStore) {
                  setSelectedStoreId(fallbackStore);
                  selectedKey = fallbackStore.key;
                } else {
                  Alert.alert(
                    "Error",
                    "Store not selected or default store not found."
                  );
                  return;
                }
              }
              if (inventoryStoreId?.toString() === selectedKey?.toString()) {
                // console.log("dhbdb-------", inventoryStoreId, selectedKey);
                // Same store, show modal directly
                setSearchModal(true);
              } else if (
                isOrphan &&
                isOrphan !== inventoryStoreId?.toString()
              ) {
                // Orphan mismatch, show delete alert
                setIsOrphanDelateAlert(true);
                setSearchModal(false);
                setInvId(data[0].invId);
              } else {
                // Different store, show alert
                const storeList = AppUtils.get(Constants.getStores);
                const matchedStore = storeList?.find(
                  (store) => store.key === inventoryStoreId?.toString()
                );
                const inventoryStoreName =
                  matchedStore?.value || "another store";

                Alert.alert(
                  "Displaced",
                  `This vehicle belongs to ${inventoryStoreName} store, it will be added in Displaced list. Continue?`,
                  [
                    {
                      text: "No",
                      style: "No",
                    },
                    {
                      text: "Yes",
                      onPress: () => {
                        setSearchModal(true);
                      },
                    },
                  ],
                  { cancelable: true }
                );
              }
            } else {
              // No inventory data, show modal anyway
              setSearchModal(true);
            }
          } else {
            console.log("Response data is null or undefined.");
            Alert.alert(
              "Error",
              response.data.message || "Unknown error occurred"
            );
          }
        } else {
          console.log("Response error:", response?.error);
          Alert.alert("Error", "Failed to fetch inventory data");
        }
      } catch (error) {
        console.log("Error fetching data:", error);
        Alert.alert("Error", "An error occurred while fetching data");
      } finally {
        setLoading(false);
      }
    } else {
      Alert.alert(
        "Invalid Input",
        "Please enter at least 6 characters to search."
      );
    }
  };
  //   const handleOpenScanner = () => {
  //     setSkipEffect(true);
  //     navigation.navigate("QRCodeScanner", {
  //       onScan: handleScanResult,
  //       sourceScreen: "KeyAudit",
  //     });
  //   };
  const startAudit = () => {
    setIsAuditInProcess(true);
    startAuditApi(false);
  };
  const handleMakeOrphan = async () => {
    const vin = searchText;
    // setOnOrphanCallback(() => () => {
    //    console.log("Orphan Callback Triggered------------------------");
    decodeVinApi(vin, true);
    // });
    // navigation.navigate("AddKey", {
    //   isComeFrom: "keyAudit",
    // });
  };
  // const handleMakeAppraisal = () => {
  //   const vin = searchText; // Replace with your `searchText`
  //   setOnAppraisalCallback(() => () => {
  //     console.log("Appraisal Callback Triggered ------------------------");
  //     decodeVinApi(vin, false);
  //   });

  //   navigation.navigate("AddKey", {
  //     isComeFrom: "keyAudit",
  //   });
  // };
  // useFocusEffect(
  //   React.useCallback(() => {
  //     if (onOrphanCallback) {
  //       onOrphanCallback();
  //       setOnOrphanCallback(null); // Reset callback to avoid repeated calls
  //     }
  //     if (onAppraisalCallback) {
  //       onAppraisalCallback();
  //       setOnAppraisalCallback(null); // Reset callback to avoid repeated calls
  //     }
  //   }, [onOrphanCallback, onAppraisalCallback])
  // );
  const handleTitleSearchClose = () => {
    console.log("handleKeySearchClose called");
    console.log("handleKeySearchClose");
    setSearchModal(false);
    setReloadDataTrigger(true); // Set the trigger to reload data
  };
  const handleOrphanDeleteCancel = () => {
    setSearchText("");
    setIsOrphanDelateAlert(false);
    setSearchModal(true);
  };
  // const handleKeyCancel = () => {
  //   setUpdatekeyModal(false);
  //   setSearchModal(false);
  //   setReloadDataTrigger(true);
  // };
  // const handleKeyAdd = () => {
  //   setUpdatekeyModal(false);
  //   setSearchModal(false);
  //   if (invId) {
  //     navigation.navigate("AddKey", { id: invId, isFromKeyAudit: true });
  //   }
  // };
  const handleOrphanDelete = () => {
    setSearchText("");
    setIsOrphanDelateAlert(false);
    orphanDeleteApi();
  };
  const orphanDeleteApi = async () => {
    setLoading(true);
    console.log("The id is", invId);
    const data = await GetCommonApi(API.DeleteOrphan, { id: invId }, "");
    if (data) {
      setLoading(false);
      fetchDataFromApi(auditSummaryId, 1);
    } else {
      setLoading(false);
    }
  };
  const handleAddDecode = () => {
    setIsAlertTextfield(true);
    setIsCustomAlert(true);
  };
  const handleAddDecodeAndSave = (data) => {
    if (data) {
      console.log("Saved Vehicle:", data);
      setVehicleDetails(data);
      setIsAlertTextfield(false);
      setIsCustomAlert(false);
      addUpdateOrphanApi(data);
    }
  };

  const handleRetypeVin = () => {
    setIsCustomAlert(false);
    setIsAlertTextfield(false);
    console.log("Retype VIN button clicked");
    setSearchText(""); // Reset the input field
  };
  const decodeVinApi = async (vin, isOrphan) => {
    const token = await AppUtils.get(Constants.token);

    try {
      const requestBody = { vin };
      console.log("bvschb", requestBody);
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.DecodeVIN,
        requestBody,
        token
      );

      if (response?.success && response.status === 200) {
        const result = response.data.data;
        if (result === null) {
          setSearchText(vin);
          setIsCustomAlert(true);
          //   Alert.alert("VIN is not valid");
          return; // Stop execution if VIN is invalid
        }

        console.log("decode api", result);
        // this check works in inventory audit orphan params are differnet
        if (isOrphan) {
          addUpdateOrphanApi(result);
        } else {
          createAppraisalDataApi(token, result);
        }
      } else {
        console.log("Response data is null or undefined.");
        Alert.alert("Error", response?.error || "Unknown error occurred");
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      Alert.alert("Error", "An error occurred while fetching data");
    } finally {
      setLoading(false);
    }
  };
  const addUpdateOrphanApi = async (result) => {
    try {
      const requestBody = {
        isNotDecoded: false,
        make: result && result.make ? result.make : "",
        model: result && result.model ? result.model : "",
        orphan: true,
        vin: searchText,
        year: result && result.year ? result.year : "",
      };
      const token = await AppUtils.get(Constants.token);

      setLoading(true);
      const response = await fetchDataWithHeader(
        API.AddUpdateOrphan,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          createNewInventoryOrphanApi(token, requestBody, false);
          setSearchText("");
          // fetchDataFromApi(auditSummaryId, 1);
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
  const createNewInventoryOrphanApi = async (token, result, isAppraisal) => {
    try {
      const requestBody = {
        auditStoreId: storeId ? storeId : AppUtils.get(Constants.defualtStore),
        checkoutType: null,
        checkoutBy: null,
        fK_AuditSummaryId: auditSummaryId,
        geolocation: "",
        id: result && result.id ? result.id : "0",
        invStatus: "2",
        titleAuditStatus: 7,
        titleStatus: 1,
        invStoreId: storeId ? storeId : AppUtils.get(Constants.defualtStore),
        // isAppraisal: false,
        // isEmpVehicle: false,
        // isMobileScan: false,
        // isService: false,
        latitude: "",
        longitude: "",
        make: result && result.make ? result.make : "",
        model: result && result.model ? result.model : "",
        orphan: true,
        vin: result && result.vin ? result.vin : "",
        year: result && result.year ? result.year : "",
      };

      setLoading(true);
      console.log("zvchv", requestBody);
      const response = await fetchDataWithHeader(
        API.CreateTitleAudit,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          fetchDataFromApi(auditSummaryId, 1);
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
  const handleOpenScanner = () => {
    setSkipEffect(true);
    navigation.navigate("QRCodeScanner", {
      onScan: handleScanResult,
      sourceScreen: "TitleAudit",
    });
  };
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Title Audit List</Text>
      </View>
      {/* {isSearchViewShow && ( */}
      <SearchBar
        getInventoryAudit={getInventoryAudit}
        setSearchText={setSearchText}
        searchText={searchText}
        handleScanResult={handleScanResult}
        navigation={navigation}
      />
      {/* )} */}
      <CustomAlert
        isVisible={isOrphanDelateAlert}
        onConfirm={handleOrphanDelete} // Handles both "Add w/o Decode" and "Save"
        onClose={handleOrphanDeleteCancel} // Handles "Retype VIN"
        title="Orphan"
        message="Found in Orphan. Do you want to keep it Orphan or Delete it?"
        confirmText="Delete"
        cancelText="Orphan"
        confirmColor={AppColors.red}
        cancelColor={AppColors.blue}
        isTextFieldShow={false}
      />
      <CustomAlert
        isVisible={isCustomAlert}
        onConfirm={handleAddDecode} // Handles both "Add w/o Decode" and "Save"
        onClose={handleRetypeVin} // Handles "Retype VIN"
        onSave={handleAddDecodeAndSave}
        title="Not Found"
        message="VIN is not valid. What to do now?"
        confirmText="Add w/o Decode"
        cancelText="Retype VIN"
        confirmColor={AppColors.red}
        cancelColor={AppColors.blue}
        isTextFieldShow={isAlertTextfield}
      />
      <View
        style={{
          marginHorizontal: 15,
          flexDirection: "row",
          justifyContent: "space-between",
          marginTop: 10,
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        <DropDownNew
          label="Store Name"
          type={"storeId"}
          defaultId={AppUtils.get(Constants.defualtStore)}
          onSelectionChange={(value) => {
            setSelectedStoreId(value), handleDropDownChange(value, "storeId");
          }}
          data={AppUtils.get(Constants.getStores)}
          containerStyle={styles.customDropDownStyle}
        />
        {auditSummaryId > 0 ? (
          <View>
            <Text style={styles.auditProgressText}>Audit in progress</Text>
            <Text style={styles.auditDetailsText}>
              Started on: {AppUtils.convertDate(startAuditData?.startedOn)}
            </Text>
            <Text style={styles.auditDetailsText}>
              To be audited: {startAuditData?.tobeAudited}
            </Text>
          </View>
        ) : (
          <TouchableOpacity style={styles.processBtn} onPress={startAudit}>
            <Text style={appStyles.btntext}>Start Audit</Text>
          </TouchableOpacity>
        )}
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View testID="mainBox" style={{ marginHorizontal: 10 }}>
          <View testID="InventoryView" style={appStyles.dashboardTable}>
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
          </View>
          {loading && <Indicator />}
          {modalVisible && (
            <TitleInProgressModal
              visible={modalVisible}
              onClose={() => setModalVisible(false)}
              auditData={startAuditData}
              resetDataWhenDelete={resetDataWhenDelete}
              setIsAuditInProcess={setIsAuditInProcess}
              setVinModal={setVinModal}
              screen="title"
              onOpenScanner={handleOpenScanner}
            />
          )}
          {searchModal && (
            <TitleAuditSearchModal
              screen="title"
              visible={searchModal}
              onClose={handleTitleSearchClose}
              handleMakeOrphan={handleMakeOrphan}
              // handleMakeAppraisal={handleMakeAppraisal}
              responseData={getInventoryData}
              auditSummaryId={auditSummaryId}
              navigation={navigation}
              setSearchModal={setSearchModal}
              // onAuditComplete={handleAuditComplete}
              auditStoreId={storeId}
              updateCheckIn={updateCheckIn}
              preSaleAudit={preSaleAudit}
            />
          )}
        </View>
      </ScrollView>
      {isSearchViewShow && auditSummaryId > 0 && (
        <View
          style={{
            marginHorizontal: 15,
            flexDirection: "row",
            justifyContent: "center",
            marginVertical: 10,
            alignItems: "center",
            gap: 10,
          }}
        >
          <TouchableOpacity onPress={restartAuditAct} style={styles.restartBtn}>
            <Text style={appStyles.btntext}>RESTART AUDIT</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={processAuditAct} style={styles.processBtn}>
            <Text style={appStyles.btntext}>PROCESS AUDIT</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};
const SearchBar = ({
  getInventoryAudit,
  searchText,
  setSearchText,
  handleScanResult,
  navigation,
}) => {
  return (
    <>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          borderBottomWidth: 2,
          borderBottomColor: AppColors.border,
        }}
      >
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
            onChangeText={(text) => setSearchText(text)}
            onSubmitEditing={() => getInventoryAudit()}
          />
        </View>
        <View style={styles.searchView}>
          <TouchableOpacity onPress={() => getInventoryAudit()}>
            <Image
              source={require("../../assets/search.png")}
              style={searchStyles.icon}
            />
          </TouchableOpacity>
        </View>
        <View style={{ marginHorizontal: 15 }}>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("QRCodeScanner", {
                onScan: handleScanResult,
                sourceScreen: "TitleAudit",
              })
            }
          >
            <AntDesign name="scan1" size={24} color="gray" />
          </TouchableOpacity>
        </View>
      </View>
    </>
  );
};

const InventoryCell = ({ index, value, label = "Total " }) => {
  const availabilityStatusData = [
    { key: "1", value: "Available / Not Ready" },
    { key: "2", value: "Available / Ready" },
    { key: "3", value: "Deposit Hold" },
    { key: "4", value: "Sold" },
  ];
  const vehicleStatus = [
    { key: "1", value: "Never Checked In" },
    { key: "2", value: "Missing" },
    { key: "3", value: "Checked Out" },
    { key: "4", value: "Checked In" },
    { key: "5", value: "Floored" },
  ];

  const getAvailabilityStatus = (id) => {
    const status = availabilityStatusData.find(
      (item) => item.key === id.toString()
    );
    return status ? status.value : "";
  };
  const getInvStatus = (id) => {
    const status = vehicleStatus.find((item) => item.key === id.toString());
    return status ? status.value : "Unknown Status";
  };
  const getBool = (value) => {
    //console.log({ value })
    if (value === null || value === "") {
      return null;
    } else {
      return value ? "Yes" : "No";
    }
  };
  const getRaw = (value) => value;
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
  const orphanStatus = (key) => {
    switch (key) {
      case 7:
        return "Orphan Vehicle";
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
          // alignItems: "center",
          paddingHorizontal: 15,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          justifyContent: "center",
          gap: 5,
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
          Store:{" "}
          <Text style={{ fontFamily: "LatoBold" }}>{value.storeCode}</Text>
          {renderIfNotNull("Title No", value.titleNumber, getRaw)}
          {renderIfNotNull("Title State", value.titleState, getRaw)}
          {renderIfNotNull("Reason", value.reason, getRaw)}
          {renderIfNotNull("By", value.checkoutby, getRaw)}
          {renderIfNotNull(
            "Audit On",
            AppUtils.getTodayDateMonth(value.addedOn),
            getRaw
          )}
          {value.titleAuditStatus === 7 && (
            <Text style={{ color: AppColors.blue, fontFamily: "LatoBold" }}>
              {" "}
              | {orphanStatus(value.titleAuditStatus)}
            </Text>
          )}
          {/* {renderIfNotNull("Int", value.isInteriorBad, getRaw)}
          {renderIfNotNull("Glass", value.isGlassBad, getRaw)}
          {renderIfNotNull("Tire", value.isTireWheelBad, getRaw)}
          {renderIfNotNull("GasLvl", value.gaslevel, (gaslevel) => gaslevel)}
          {renderIfNotNull("CheckOutBy", value.checkoutby, getRaw)} */}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Text>Title Status: </Text>
          {value.titleAuditStatus === 7 ? (
            <Text style={{ fontFamily: "LatoBold" }}>
              {orphanStatus(value.titleAuditStatus)}
            </Text>
          ) : (
            <Text style={{ fontFamily: "LatoBold" }}>
              {getInvStatus(value.titleStatus)}
            </Text>
          )}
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
  searchView: {
    backgroundColor: "white",
    marginVertical: 0,
    borderRightWidth: 1,
    borderRightWidth: 1,
    borderColor: "#BAD2FB",
    width: 60,
    height: 58,
    justifyContent: "center",
    alignItems: "center",
  },
  restartBtn: {
    // flex: 1, // Makes each button take up equal width
    height: 56,
    backgroundColor: AppColors.orange,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  processBtn: {
    // flex: 1, // Makes each button take up equal width
    height: 56,
    backgroundColor: AppColors.blue,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  documnetIcon: {
    width: 15,
    height: 15,
    marginRight: 8,
  },
});
export default TitleAudit;
