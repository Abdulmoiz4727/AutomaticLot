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
import { useFocusEffect } from "@react-navigation/native";
import BackArrow from "../../Helpers/BackArrow";
import { SafeAreaView } from "react-native-safe-area-context";
import { SelectList } from "react-native-dropdown-select-list";
import AppColors from "../../Designables/AppColors";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import appStyles from "../../Styles/appStyles";
import { useIsFocused } from "@react-navigation/native";
import { API } from "../Constant";
import { fetchDataWithHeader, fetchDataGetApi, fetchDataPostApi } from "../Api";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import { Alert } from "react-native";
import DropDownNew from "../../Helpers/DropDownNew";
import Indicator from "../../Helpers/Indicator";
import KeyInProgressModal from "./KeyInProgressModal";
import searchStyles from "../../Styles/searchStyles";
import KeyAuditSearchModal from "./KeyAuditSearchModal";
import { AlertConfirmation, showAlert } from "../../Helpers/AlertConfirmation";
import * as Clipboard from "expo-clipboard";
import AntDesign from "@expo/vector-icons/AntDesign";
import GetCommonApi from "../../Helpers/GetCommonApi";
import CustomAlert from "./CustomAlert";
const KeyAudit = ({ value, navigation, route }) => {
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [responseData, setResponseData] = useState([]);
  const [startAuditData, setStartAuditData] = useState(null);
  const [getInventoryData, setGetInventoryData] = useState(null);
  const [invId, setInvId] = useState(0);
  const [updatekeyModal, setUpdatekeyModal] = useState(false);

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
  const [vinModal, setVinModal] = useState(false);
  const flatListRef = useRef(null);
  const token = AppUtils.get(Constants.token);
  const [onOrphanCallback, setOnOrphanCallback] = useState(null);
  const [onAppraisalCallback, setOnAppraisalCallback] = useState(null);
  const [skipEffect, setSkipEffect] = useState(false);
  const [selectedStoreId, setSelectedStoreId] = useState(null);
  const [isCustomAlert, setIsCustomAlert] = useState(false);
  const [isOrphanDelateAlert, setIsOrphanDelateAlert] = useState(false);
  const [isAlertTextfield, setIsAlertTextfield] = useState(false);
  const [updateCheckIn, setUpdateCheckIn] = useState(false);

  useEffect(() => {
    const fetchTokenAndData = async () => {
      if (initialRender) {
        //   fetchDataFromApi();
        startAuditApi(true);
        setInitialRender(false);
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
    // setSkipEffect(false);
  }, [isFocused, storeId]);

  useEffect(() => {
    console.log("reload data trigger", reloadDataTrigger);
    if (reloadDataTrigger) {
      setSearchText("");
      fetchDataFromApi(auditSummaryId, 1);
      setReloadDataTrigger(false); // Reset the trigger
    }
  }, [reloadDataTrigger]);
  const handleDropDownChange = (value, type) => {
    // console.log(`the field is ${value.key} & type is ${type} `);
    setStoreId(value.key);
    if (flatListRef.current) {
      flatListRef.current.scrollToOffset({ offset: 0, animated: true });
    }
  };
  const resetDataWhenDelete = async () => {
    await startAuditApi(true);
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
        API.StartKeyAudit,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setStartAuditData(responseDataVal.data);
          const isNewAudit = responseDataVal.data.isNewAudit;
          if (responseDataVal.data.auditSummaryId > 0) {
            console.log(
              "app util save",
              AppUtils.get("isSearchKeymodalVisible")
            );
            if (AppUtils.get("isSearchKeymodalVisible") === false) {
              AppUtils.set("isSearchKeymodalVisible", true);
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
    console.log("reloadDataTrigger", reloadDataTrigger);
    console.log(
      "fetchDataFromApi called with auditId:",
      auditId,
      "page:",
      page
    );
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        pageNumber: page,
        pageSize: 10,
        auditSummaryId: auditId,
        autoDdl: null,
        allFilter: null,
        neverCheckInFilter: null,
        checkedInFilter: null,
        checkedOutFilter: null,
        missingFilter: null,
      };
      console.log("fetchDataFromApi requestBody:", requestBody);

      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await fetchDataWithHeader(
        API.GetKeyAuditList,
        requestBody,
        token
      );
      console.log("GetKeyAuditList API response:", response);

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          // console.log("responseDataVal------", responseDataVal);
          // console.log({ responseDataVal });
          // console.log("Key audit list", JSON.stringify(responseDataVal));
          // setResponseData(responseDataVal.items)

          if (page === 1) {
            setResponseData(responseDataVal.items || []); // Ensure it's an array
          } else {
            setResponseData((prevData) => [
              ...prevData,
              ...(responseDataVal.items || []), // Ensure it's an array
            ]);
          }
          var count;
          count = responseDataVal.totalCount;
          setTotalListing(count);
          setCurrentPage(responseDataVal.pageIndex);

          var pages;
          pages = responseDataVal.totalPages;
          setTotalPages(pages || 1);
          console.log("total page are:", pages);
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          console.log("API error message:", response?.data?.message);
          alert(response.data.message);
        }
      } else {
        console.log("Response error:", response?.error);
        console.log("API call failed, response:", response);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      console.log("Catch block error details:", error);
    } finally {
      if (page === 1) {
        setLoading(false);
      } else {
        setLoadingMore(false);
      }
      console.log("fetchDataFromApi finished, loading states set to false");
    }
  };
  const getInventoryAudit = async () => {
    // Validate that searchText exists and has minimum length
    if (
      !searchText ||
      typeof searchText !== "string" ||
      searchText.trim().length < 6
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
        VIN: searchText.trim(),
        isNotDecoded: false,
      };

      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryForKeyAudit,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          setGetInventoryData(response.data);
          // setSearchModal(true);
          const data = response.data?.data || [];
          console.log("data-------", data[0]?.invStatus);
          if (data[0]?.invStatus === 1 && !data[0].isOrphan === true) {
            Alert.alert(
              "Confirmation",
              "Inventory current status is Never Checked In, change to Checked In?",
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
              console.log("dhbdb-------", inventoryStoreId, selectedKey);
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
        Alert.alert("Error", "Failed to fetch inventory data");
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      Alert.alert("Error", "An error occurred while fetching data");
    } finally {
      setLoading(false);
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
        API.ProcessKeyAudit,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          console.log({ response });
          //  console.log("Response data:", JSON.stringify(response.data, null, 2));
          navigation.navigate("ProcessKeyAudit", {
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
        API.RestartKeyAudit,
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
    if (!loading && currentPage < totalPages) {
      fetchDataFromApi(auditSummaryId, currentPage + 1);
    }
  }, [loading, currentPage, totalPages, auditSummaryId]);
  const startAudit = () => {
    // setIsAuditInProcess(true);
    startAuditApi(false);
  };

  // Orphan and appraisal code
  //   const handleMakeOrphan = async () => {
  //     const vin = searchText;

  //     // Register callback here
  //     registerCallback("decodeVinCallback", () => {
  //       console.log("Decode VIN callback triggered");
  //       // Perform decodeVinApi(token, vin, true) or other logic here
  //     });

  //     navigation.navigate("AddKey", {
  //       isComeFrom: "keyAudit",
  //       callbackKey: "decodeVinCallback",
  //     });
  //   };
  const handleMakeOrphan = async () => {
    const vin = searchText;
    // setOnOrphanCallback(() => () => {
    //    console.log("Orphan Callback Triggered------------------------");
    decodeVinApi(token, vin, true);
    // });
    // navigation.navigate("AddKey", {
    //   isComeFrom: "keyAudit",
    // });
  };
  const handleMakeAppraisal = () => {
    const vin = searchText; // Replace with your `searchText`
    setOnAppraisalCallback(() => () => {
      console.log("Appraisal Callback Triggered ------------------------");
      decodeVinApi(token, vin, false);
    });

    navigation.navigate("AddKey", {
      isComeFrom: "keyAudit",
    });
  };
  useFocusEffect(
    React.useCallback(() => {
      if (onOrphanCallback) {
        onOrphanCallback();
        setOnOrphanCallback(null); // Reset callback to avoid repeated calls
      }
      if (onAppraisalCallback) {
        onAppraisalCallback();
        setOnAppraisalCallback(null); // Reset callback to avoid repeated calls
      }
    }, [onOrphanCallback, onAppraisalCallback])
  );
  const decodeVinApi = async (token, vin, isOrphan) => {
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
          // createNewInventoryOrphanApi(token, result);
          addUpdateOrphanApi(result);
        } else {
          createAppraisalDataApi(token, result);
        }
        // if (isOrphan) {
        //   createNewInventoryOrphanApi(token, result);
        // } else {
        //   createAppraisalDataApi(token, result);
        // }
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
      console.log("addupdateorphan api params are:", requestBody);

      setLoading(true);
      const response = await fetchDataWithHeader(
        API.AddUpdateOrphan,
        requestBody,
        token
      );
      if (response?.success) {
        console.log("addupdateorphan", response);
        if (response.status === 200) {
          createNewInventoryOrphanApi(token, requestBody);
          setSearchText("");
          //  fetchDataFromApi(auditSummaryId, 1);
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
  const createNewInventoryOrphanApi = async (token, result) => {
    try {
      const requestBody = {
        auditStoreId: storeId ? storeId : AppUtils.get(Constants.defualtStore),
        checkoutType: null,
        checkoutBy: null,
        fK_AuditSummaryId: auditSummaryId,
        geolocation: "",
        id: result && result.id ? result.id : "0",
        invStatus: "2",
        keyAuditStatus: 7,
        keyStatus: 4,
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

      console.log("Parms for orphan create", requestBody);
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.CreateKeyAudit,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          Alert.alert("Success", "Orphan updated successfully.", [
            {
              text: "OK",
              onPress: () => {
                setSearchText("");
                fetchDataFromApi(auditSummaryId, 1);
                // setUpdatekeyModal(true);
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

  const createAppraisalDataApi = async (token, result) => {
    try {
      const requestBody = {
        id: result && result.id ? result.id : "0",
        inventoryImage: "",
        make: result && result.make ? result.make : "",
        model: result && result.model ? result.model : "",
        vin: result && result.vin ? result.vin : "",
        year: result && result.year ? result.year : "",
        store: result.store ? result.store : "",
        purchaseDate: result.purchaseDate ? purchaseDate : null,
        msrp: result.msrp ? result.msrp : "",
        deliveryCharges: result.deliveryCharges ? result.deliveryCharges : "",
        checkInDate: result.checkInDate ? result.checkInDate : null,
        stockNo: result.stockNo ? result.stockNo : "",
        availablityId: result.availablityId ? result.availablityId : "",
        storeId: result.storeId ? result.storeId : null,
        actualLocation: result.actualLocation ? result.actualLocation : "",
        isInventoryExist: result.isInventoryExist
          ? result.isInventoryExist
          : false,
        isNotDecoded: result.isNotDecoded ? result.isNotDecoded : false,
        buyCategory: result.buyCategory ? result.buyCategory : null,
        bodyTypeId: result.bodyTypeId ? result.bodyTypeId : null,
        isRetailReady: result.isRetailReady ? result.isRetailReady : false,
        doors: result.doors ? result.doors : null,
        status: result.status ? result.status : null,
        gasLevel: result.gasLevel ? result.gasLevel : null,
        cylinders: result.cylinders ? result.cylinders : null,
        extColorId: result.extColorId ? result.extColorId : null,
        intColorId: result.intColorId ? result.intColorId : null,
        interiorTypeId: result.interiorTypeId ? result.interiorTypeId : null,
        transmissionId: result.transmissionId ? result.transmissionId : null,
        fuelTypeId: result.fuelTypeId ? result.fuelTypeId : null,
        driveTrainId: result.driveTrainId ? result.driveTrainId : null,
        workBook: result.workBook ? result.workBook : null,
        trim: result.trim ? result.trim : null,

        isLuxury: result.isLuxury ? result.isLuxury : null,
        isMissingBG: result.isMissingBG ? result.isMissingBG : false,
        milesExempt: result.milesExempt ? result.milesExempt : null,
        milesIn: result.milesIn ? result.milesIn : null,
        milesOut: result.milesOut ? result.milesOut : null,
        milesInUnit: result.milesInUnit ? result.milesInUnit : null,
        scannedBy: result.scannedBy ? result.scannedBy : null,
        scannedOn: result.scannedOn ? result.scannedOn : "",
        driveable: result.driveable ? result.driveable : false,
        emissionDate: result.emissionDate ? result.emissionDate : null,
        serviceDate: result.serviceDate ? result.serviceDate : null,

        warrantyActive: result.warrantyActive ? result.warrantyActive : false,
        isFloorDemo: result.isFloorDemo ? result.isFloorDemo : false,
        isOtherDemo: result.isOtherDemo ? result.isOtherDemo : false,
        isServiceDemo: result.isServiceDemo ? result.isServiceDemo : false,
        isRental: result.isRental ? result.isRental : false,
        isLeasable: result.isLeasable ? result.isLeasable : false,
        isCPO: result.isCPO ? result.isCPO : false,
        emissionDone: result.emissionDone ? result.emissionDone : false,
        emissionType: result.emissionType ? result.emissionType : null,
        keyAvailable: result.keyAvailable ? result.keyAvailable : false,
        odoScale: result.odoScale ? result.odoScale : null,

        oemExterior: result.oemExterior ? result.oemExterior : "",
        oemInterior: result.oemInterior ? result.oemInterior : "",
        roofColorId: result.roofColorId ? result.roofColorId : null,
        roofDetailId: result.roofDetailId ? result.roofDetailId : null,
        sunRoof: result.sunRoof ? result.sunRoof : false,
        uniCode: result.uniCode ? result.uniCode : "",

        vehicleFamilyId: result.vehicleFamilyId ? result.vehicleFamilyId : null,
        isInsecpted: result.isInsecpted ? result.isInsecpted : false,
        currentEmpId: result.currentEmpId ? result.currentEmpId : null,
        seriesNum: result.seriesNum ? result.seriesNum : null,
        responsibleEmpId: result.responsibleEmpId
          ? result.responsibleEmpId
          : null,
        buyerIsVendor: result.buyerIsVendor ? result.buyerIsVendor : false,
        buyerId: result.buyerId ? result.buyerId : null,
        buyNotes: result.buyNotes ? result.buyNotes : "",
        warrantyProvider: result.warrantyProvider
          ? result.warrantyProvider
          : "",
        warrantyInfoSource: result.warrantyInfoSource
          ? result.warrantyInfoSource
          : "",
        createdBy: result.createdBy ? result.createdBy : null,
        engine: result.engine ? result.engine : "",
        customTrim: result.customTrim ? result.customTrim : "",
        crAnnoucement: result.crAnnoucement ? result.crAnnoucement : "",
        inventoryPack1: result.inventoryPack1 ? result.inventoryPack1 : null,
        inventoryPack2: result.inventoryPack2 ? result.inventoryPack2 : null,
        cityMileage: result.cityMileage ? result.cityMileage : "",
        highwayMileage: result.highwayMileage ? result.highwayMileage : "",
        fK_StoreId: storeId
          ? parseInt(storeId)
          : parseInt(AppUtils.get(Constants.defualtStore)),
      };
      console.log("Parms for Appraisal create", requestBody);
      setLoading(true);
      const response = await fetchDataPostApi(
        API.AddUpdateAppraisal,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          console.log("response is", response);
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
  // orphan and appraisal code end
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
          API.GetInventoryForKeyAudit,
          requestBody,
          token
        );

        if (response?.success) {
          if (response.status === 200) {
            setGetInventoryData(response.data);
            setSearchModal(true); // Show modal immediately after getting valid data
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
  const handleOpenScanner = () => {
    setSkipEffect(true);
    navigation.navigate("QRCodeScanner", {
      onScan: handleScanResult,
      sourceScreen: "KeyAudit",
    });
  };

  // Add effect to handle scanned VIN from navigation params
  useEffect(() => {
    if (route.params?.scannedVin) {
      const vinNumber = route.params.scannedVin;
      setSearchText(vinNumber);
      getInventoryAudit();
      // Clear the params to prevent re-triggering
      navigation.setParams({ scannedVin: undefined });
    }
  }, [route.params?.scannedVin]);

  const handleKeySearchClose = () => {
    console.log("handleKeySearchClose called");
    console.log("handleKeySearchClose");
    setSearchModal(false);
    setReloadDataTrigger(true); // Set the trigger to reload data
  };
  const handleAddDecode = () => {
    setIsAlertTextfield(true);
    setIsCustomAlert(true);
  };
  const handleAddDecodeAndSave = (data) => {
    if (data) {
      console.log("Saved Vehicle:", data);
      //  setVehicleDetails(data);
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

  const handleOrphanDeleteCancel = () => {
    setSearchText("");
    setIsOrphanDelateAlert(false);
    setSearchModal(true);
  };
  const handleKeyCancel = () => {
    setUpdatekeyModal(false);
    setSearchModal(false);
    setReloadDataTrigger(true);
  };
  const handleKeyAdd = () => {
    setUpdatekeyModal(false);
    setSearchModal(false);
    if (invId) {
      navigation.navigate("AddKey", { id: invId, isFromKeyAudit: true });
    }
  };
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

  const handleAuditComplete = (completedInvId, success) => {
    console.log("handleAuditComplete", "call --------", success);
    if (success) {
      setInvId(completedInvId);
      setTimeout(() => {
        setUpdatekeyModal(true);
      }, 400);
      setSearchModal(false);
      setReloadDataTrigger(true);
    }
  };

  return (
    <SafeAreaView style={{ backgroundColor: "white", flex: 1 }}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Key Audit List</Text>
      </View>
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
      <View style={{ flex: 1 }}>
        {isSearchViewShow && auditSummaryId > 0 && (
          <SearchBar
            getInventoryAudit={getInventoryAudit}
            setSearchText={setSearchText}
            searchText={searchText}
            handleScanResult={handleScanResult}
            navigation={navigation}
          />
        )}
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
          {/* <Text style={{ flex: 1 }}>{console.log('KeyAudit responseData:', responseData)}</Text> */}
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
        {loading && <Indicator />}
        {isSearchViewShow && auditSummaryId > 0 && (
          <View
            style={{
              marginHorizontal: 15,
              flexDirection: "row",
              justifyContent: "center",
              marginVertical: 10,
              alignItems: "flex-end",
            }}
          >
            <TouchableOpacity
              onPress={restartAuditAct}
              style={[styles.restartBtn, { marginRight: 5 }]}
            >
              <Text style={appStyles.btntext}>RESTART AUDIT</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={processAuditAct}
              style={[
                styles.restartBtn,
                { marginLeft: 5, backgroundColor: AppColors.blue },
              ]}
            >
              <Text style={appStyles.btntext}>PROCESS AUDIT</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      {modalVisible && (
        <KeyInProgressModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          auditData={startAuditData}
          resetDataWhenDelete={resetDataWhenDelete}
          setVinModal={setVinModal}
          setIsAuditInProcess={setIsAuditInProcess}
          screen="key"
          onOpenScanner={handleOpenScanner}
          navigation={navigation}
          handleScanResult={handleScanResult}
        />
      )}
      {searchModal && (
        <KeyAuditSearchModal
          visible={searchModal}
          onClose={handleKeySearchClose}
          handleMakeOrphan={handleMakeOrphan}
          handleMakeAppraisal={handleMakeAppraisal}
          responseData={getInventoryData}
          screen="key"
          auditSummaryId={auditSummaryId}
          navigation={navigation}
          setSearchModal={setSearchModal}
          onAuditComplete={handleAuditComplete}
          auditStoreId={storeId}
          updateCheckIn={updateCheckIn}
        />
      )}
      <CustomAlert
        isVisible={updatekeyModal}
        onConfirm={handleKeyAdd}
        onClose={handleKeyCancel}
        title="Confirmation"
        message="Do you want to Add/Edit Key Details?"
        confirmText="YES"
        cancelText="NO"
        confirmColor={AppColors.blue}
        cancelColor={AppColors.red}
        isTextFieldShow={false}
      />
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
                sourceScreen: "KeyAudit",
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
  const getStatusColor = (invStatus) => {
    switch (invStatus) {
      case 1: // Never Checked In
        return AppColors.orange;
      case 4: // Checked In
        return AppColors.blue;
      case 3: // Checked Out
        return AppColors.green;
      case 2: // Missing
        return AppColors.red;
      default:
        return "gray"; // Default color
    }
  };
  const getAvailabilityStatus = (id) => {
    if (id == null) {
      // Check for null or undefined

      return "Unknown"; // Or handle as per your requirement
    }
    const status = availabilityStatusData.find(
      (item) => item.key === id.toString()
    );
    return status ? status.value : "Unknown";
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
            "Inv Status",
            getInvStatus(value.invStatus),
            (invStatus) => invStatus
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
            Key Status:
          </Text>
          <View
            style={{
              backgroundColor: getStatusColor(value.keyStatus),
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
              {getKeyStatus(value.keyStatus)}
            </Text>
          </View>
          {value.keyAuditStatus === 7 && (
            <View
              key={index}
              style={{
                backgroundColor: AppColors.lightWhite,
                borderRadius: 12,
                marginLeft: 8,
                paddingHorizontal: 12,
                paddingVertical: 3,
              }}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontFamily: "LatoMedium",
                  color: AppColors.blue,
                  textAlign: "center",
                }}
              >
                Orphan
              </Text>
            </View>
          )}
        </View>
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
  // processBtn: {
  //   flex: 1, // Makes each button take up equal width
  //   height: 56,
  //   backgroundColor: AppColors.blue,
  //   justifyContent: "center",
  //   alignItems: "center",
  //   borderRadius: 8,
  //   paddingHorizontal: 10,
  //   marginLeft: 10,
  //   marginTop: 6,
  // },
  //   processBtn: {
  //     flex: 1, // Makes each button take up equal width
  //     height: 56,
  //     backgroundColor: AppColors.blue,
  //     justifyContent: "center",
  //     alignItems: "center",
  //     borderRadius: 8,
  //     marginHorizontal: 10,
  //   },
  restartBtn: {
    flex: 1, // Makes each button take up equal width
    height: 56,
    backgroundColor: AppColors.orange,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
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
    borderRightWidth: 1,
    borderRightWidth: 1,
    borderColor: "#BAD2FB",
    width: 60,
    height: 58,
    justifyContent: "center",
    alignItems: "center",
  },
  documnetIcon: {
    width: 15,
    height: 15,
    marginRight: 8,
  },
  processBtn: {
    // flex: 1, // Makes each button take up equal width
    height: 56,
    backgroundColor: AppColors.blue,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginLeft: 10,
  },
});
export default KeyAudit;
