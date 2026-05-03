import React, { useState, useCallback, useEffect, useRef } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  Text,
  View,
  TextInput,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Button,
  FlatList,
  StatusBar,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../Styles/appStyles";
import InventoryDesign from "./InventoryDesign";
import searchStyles from "../Styles/searchStyles";
import Filters from "./Filters";
import AppColors from "../Designables/AppColors";
import TopHeader from "./TopHeader";
import AppUtils from "../Helpers/AppUtils";
import { Constants } from "./Constant";
import { fetchDataWithHeader, fetchDataPostApi, fetchDataGetApi } from "./Api";
import { API } from "./Constant";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Indicator from "../Helpers/Indicator";
import { AntDesign } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";

const TagItem = ({ tag, onClose }) => {
  // console.log("the tag is", tag);
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        borderColor: AppColors.border,
        borderWidth: 1,
        borderRadius: 15,
        padding: 5,
        marginHorizontal: 5,
      }}
    >
      <Text
        style={{
          fontSize: 14,
          color: "gray",
          fontFamily: "LatoRegular",
          paddingRight: 5,
        }}
      >
        {tag.value}
      </Text>
      <TouchableOpacity onPress={onClose}>
        <AntDesign name="close" size={15} color="gray" />
      </TouchableOpacity>
    </View>
  );
};
const Inventory = ({ navigation }) => {
  const token = AppUtils.get(Constants.token);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchField, setSearchField] = useState("");
  const [filterVisible, setFilterVisible] = useState(false);
  const [filterData, setFilterData] = useState([]);
  const [tags, setTags] = useState([]);
  const [reset, setReset] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isTimedOut, setIsTimedOut] = useState(false); // New state to track timeout
  const MAX_RETRIES = 0; // No retries
  const TIMEOUT_DURATION = 180000; // 3 minutes timeout
  const isFocused = useIsFocused();
  const initialLoadHandled = useRef(false); // Ref to ensure initial focus effect runs once
  const [isRemovingTag, setIsRemovingTag] = useState(false); // New state to track tag removal

  // Debounce function to prevent multiple rapid API calls
  const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };

  // Memoize the fetch function to prevent unnecessary recreations
  // Dependencies now exclude `loading` and `isLoadingMore` to improve stability
  const fetchDataFromApi = useCallback(
    async (page, filter = filterData) => {
      // Don't make any API calls if we've timed out or are already busy
      // Access loading states here, but don't include them in dependencies
      // Strict check for isTimedOut at the very start
      if (isTimedOut) {
        console.log("fetchDataFromApi blocked: Timed out");
        return;
      }
      // Also block if other busy states are true
      if (loading || isLoadingMore || isRemovingTag || isRetrying) {
        console.log("API call blocked at start:", {
          loading,
          isLoadingMore,
          isRemovingTag,
          isRetrying,
        });
        return;
      }

      // console.log("Attempting API call with filter:", filter, "Page:", page);

      // Ensure loading states are set correctly before the API call
      if (page === 1) {
        setLoading(true);
      } else {
        setIsLoadingMore(true);
      }

      try {
        // Optimize request body to match web payload
        const requestBody = {
          rawSearch: searchField || "",
          storeIds: filter.storeIds || [AppUtils.get(Constants.defualtStore)],
          price: filter.serverPrice || [],
          bodyType: filter.serverBodyType || [],
          yearFrom: filter.yearFrom || null,
          yearTo: filter.yearTo || null,
          pageNumber: page,
          pageSize: 10,
          sortColumn: "id",
          sortOrder: "DESC",
          vehicleStatus: filter.serverVehicleStatus
            ? [filter.serverVehicleStatus]
            : [],
          customTag: filter.serverCustomTag ? [filter.serverCustomTag] : [], // Corrected to serverTagValue if needed
          sourceType: filter.serverSourceType || [],
          availabilityStatus: filter.serverAvailabilityStatus || [
            "1",
            "2",
            "3",
          ],
          titleStatus: filter.serverTitleStatus
            ? [filter.serverTitleStatus]
            : [],
          keyStatus: filter.serverKeyStatus ? [filter.serverKeyStatus] : [],
          groupId: 1,
          bookPrice: filter.bookPrice || [],
          cost: filter.cost || [],
          BodySize: filter.BodySize || [],
        };

        // Ensure required fields are always present with empty arrays
        const requiredFields = {
          bodyType: [],
          customTag: [],
          keyStatus: [],
          price: [],
          titleStatus: [],
          vehicleStatus: [],
        };

        // Merge required fields with request body
        const finalRequestBody = {
          ...requiredFields,
          ...requestBody,
        };

        // Clean up empty arrays and nulls from the final request body if they are not required by the API
        // NOTE: Based on previous errors, some empty arrays seem required, so be cautious about removing them.
        // For now, only remove nulls that aren't explicitly needed.
        Object.keys(finalRequestBody).forEach((key) => {
          if (finalRequestBody[key] === null) {
            delete finalRequestBody[key];
          }
        });

        // Create a timeout promise with increased duration
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(
            () => reject(new Error("Request timeout")),
            TIMEOUT_DURATION
          );
        });

        // Race between the API call and timeout
        const response = await Promise.race([
          fetchDataWithHeader(API.GetInventoryList, finalRequestBody, token),
          timeoutPromise,
        ]);
        console.log("Final request body :", finalRequestBody);
        if (response?.success) {
          console.log("API call successful");
          if (response.status === 200) {
            const responseDataVal = response.data;
            if (!responseDataVal?.items) {
              throw new Error("Invalid API response data");
            }

            if (page === 1) {
              setResponseData(responseDataVal);
            } else {
              setResponseData((prevData) => ({
                ...prevData,
                items: [...(prevData?.items || []), ...responseDataVal.items],
              }));
            }
            setCurrentPage(responseDataVal.pageIndex);
            setTotalPages(responseDataVal.totalPages);
            setError(null);
            setRetryCount(0);
            setIsRetrying(false);
            setIsTimedOut(false); // Reset on success
          } else {
            // Handle non-timeout API errors (e.g., 400, 401, other 500s)
            console.error("API error (non-timeout):".response);
            if (response.status === 401) {
              AppUtils.removeItemFromAsyncStore();
              navigation.replace("Auth");
            } else if (response.status === 400) {
              console.log("API error (non-timeout):", response);
              Alert.alert(
                "Error",
                response.data?.message ||
                  response?.error ||
                  "API request failed"
              );
            } else {
              setError(
                response.data?.message ||
                  response?.error ||
                  "API request failed"
              );
            }
            setRetryCount(0);
            setIsRetrying(false);
            setIsTimedOut(false); // Ensure not timed out on other errors
            // Loading states handled in finally
          }
        } else if (
          response &&
          response.status === 500 &&
          response.data?.message?.includes("timed out")
        ) {
          // Handle server timeout specifically
          console.log("Server timeout detected");
          setIsTimedOut(true); // Set timeout state first
          setError(null); // Clear error for bottom bar immediately
          setRetryCount(0);
          setIsRetrying(false);

          Alert.alert(
            "Connection Timeout",
            "The request took too long to complete. Please try again.",
            [
              { text: "OK", onPress: () => {} }, // No action needed here, state is already set
            ]
          );
          // Loading states handled in finally
        } else {
          // Handle other non-success responses (e.g., network errors without explicit timeout message)
          console.log("Other non-success API response:", response);
          Alert.alert("Error", response?.error || "Unknown error occurred");
          setError(response?.error || "Unknown error occurred");
          setRetryCount(0);
          setIsRetrying(false);
          setIsTimedOut(false); // Ensure not timed out
          // Loading states handled in finally
        }
      } catch (error) {
        // Handle client-side errors, including our timeout promise rejection
        console.error("Error fetching data in catch:", error);

        if (
          error.message === "Request timeout" ||
          error.message.includes("timed out")
        ) {
          // Handle client-side timeout
          console.log("Client timeout detected");
          setIsTimedOut(true); // Set timeout state first
          setError(null); // Clear any existing error for bottom bar immediately
          setRetryCount(0);
          setIsRetrying(false);

          // Show alert for timeout
          Alert.alert(
            "Connection Timeout",
            "The request took too long to complete. Please try again.",
            [
              { text: "OK", onPress: () => {} }, // No action needed here, state is already set
            ]
          );
        } else {
          // Handle other client-side errors (e.g., network issues before timeout)
          setRetryCount(0);
          setIsRetrying(false);
          setIsTimedOut(false); // Ensure not timed out
          setError(error.message || "An unexpected error occurred"); // Set error for bottom bar
        }
      } finally {
        // Always reset loading states in finally block
        console.log("Finally block executed. Setting loading states to false.");
        setLoading(false);
        setIsLoadingMore(false);
      }
      // Removed loading and isLoadingMore from dependencies
    },
    [
      filterData,
      searchField,
      token,
      navigation,
      isRemovingTag,
      isTimedOut,
      isRetrying,
      retryCount,
    ]
  );

  // Optimize debounce delay and ensure no call if timed out
  const debouncedFetchData = useCallback(
    debounce((page, filter) => {
      console.log("Inside debouncedFetchData. isTimedOut:", isTimedOut);
      // Only proceed if not currently timed out
      if (!isTimedOut) {
        console.log("debouncedFetchData triggering fetchDataFromApi");
        fetchDataFromApi(page, filter);
      } else {
        console.log("debouncedFetchData blocked: Timed out");
      }
    }, 300),
    [fetchDataFromApi, isTimedOut] // Corrected dependencies
  );

  // Handle initial load using useFocusEffect to run only on first focus
  useFocusEffect(
    useCallback(() => {
      console.log(
        "useFocusEffect running. isFocused:",
        isFocused,
        "initialLoadHandled.current:",
        initialLoadHandled.current,
        "isTimedOut:",
        isTimedOut
      );

      // Refresh data when screen comes into focus
      if (isFocused && !isTimedOut) {
        console.log("useFocusEffect triggering fetchDataFromApi");
        fetchDataFromApi(1);
      } else if (isTimedOut) {
        console.log("useFocusEffect blocked: Timed out");
      }

      return () => {
        // Optional cleanup if needed when screen loses focus
      };
    }, [isTimedOut, fetchDataFromApi, isFocused])
  );

  // Reset timeout and error state and fetch when filters change
  useEffect(() => {
    console.log(
      "filterData changed, resetting timeout and error states. isTimedOut was:",
      isTimedOut
    );
    setIsTimedOut(false); // Always reset on filter change
    setError(null); // Clear error on filter change
    setRetryCount(0); // Ensure retry count is reset
    setIsRetrying(false); // Ensure retry state is reset

    // Trigger a fetch when filters change, but only if not currently timed out
    if (!isTimedOut) {
      console.log("filterData effect triggering debouncedFetchData(1)");
      debouncedFetchData(1);
    } else {
      console.log("filterData effect blocked: Timed out");
    }
  }, [filterData, isTimedOut, debouncedFetchData]); // Dependency is filterData, isTimedOut, debouncedFetchData

  // Reset timeout and error state and fetch when search field changes
  useEffect(() => {
    console.log(
      "searchField changed, resetting timeout and error states. isTimedOut was:",
      isTimedOut
    );
    setIsTimedOut(false); // Always reset on search change
    setError(null); // Clear error on search change
    setRetryCount(0); // Ensure retry count is reset
    setIsRetrying(false); // Ensure retry state is reset

    // Trigger a fetch when search field changes, but only if not currently timed out
    if (!isTimedOut) {
      console.log("searchField effect triggering debouncedFetchData(1)");
      debouncedFetchData(1);
    } else {
      console.log("searchField effect blocked: Timed out");
    }
  }, [searchField, isTimedOut, debouncedFetchData]); // Dependency is searchField, isTimedOut, debouncedFetchData

  const handleLoadMore = () => {
    // Only load more if not loading, not timed out, and more pages exist
    console.log(
      "handleLoadMore called. isTimedOut:",
      isTimedOut,
      "loading:",
      loading,
      "isLoadingMore:",
      isLoadingMore,
      "currentPage:",
      currentPage,
      "totalPages:",
      totalPages
    );
    // Strict check for isTimedOut before calling debouncedFetchData
    if (isTimedOut) {
      console.log("Load more blocked: Timed out");
      return;
    }

    if (!loading && !isLoadingMore && currentPage < totalPages) {
      console.log("Load more triggering debouncedFetchData");
      debouncedFetchData(currentPage + 1);
    } else {
      console.log("Load more blocked for other reasons:", {
        loading,
        isLoadingMore,
        currentPage,
        totalPages,
        isTimedOut,
      });
    }
  };

  const addTag = (value, type) => {
    setTags((prevTags) => {
      // Check if the tag already exists
      const tagIndex = prevTags.findIndex((tag) => tag.type === type);

      if (tagIndex !== -1) {
        // If the tag exists, update it
        const updatedTags = [...prevTags];
        updatedTags[tagIndex] = { value, type };
        return updatedTags;
      } else {
        // If the tag doesn't exist, add it
        return [...prevTags, { value, type }];
      }
    });
  };
  const removeTag = (type) => {
    if (isRemovingTag) return;
    setIsRemovingTag(true);
    setRetryCount(0);
    setIsRetrying(false);

    setTags((prevTags) => prevTags.filter((tag) => tag.type !== type));

    setFilterData((prevData) => {
      const updatedData = { ...prevData };
      console.log("the remove tag type", type);
      switch (type) {
        case "storeValue":
          updatedData.storeValue = [];
          updatedData.storeIds = [];
          break;
        case "price":
          updatedData.price = [];
          updatedData.serverPrice = [];
          break;
        case "bodyType":
          updatedData.bodyType = "";
          updatedData.serverBodyType = "";
          break;
        case "customTag":
          updatedData.customTag = "";
          updatedData.serverCustomTag = "";
          break;
        case "vehicleStatus":
          updatedData.vehicleStatus = "";
          updatedData.serverVehicleStatus = "";
          break;
        case "isOnline":
          updatedData.isOnline = "";
          break;
        case "isInOpp":
          updatedData.isInOpp = "";
          break;
        case "isRetailReady":
          updatedData.isRetailReady = "";
          break;
        case "availabilityStatus":
          updatedData.availabilityStatus = [];
          updatedData.serverAvailabilityStatus = [];
          break;
        case "sourceType":
          updatedData.sourceType = "";
          updatedData.sourceTypeServer = "";
          break;
        case "isBGPresent":
          updatedData.isBGPresent = "";
          break;
        case "isWarantyActive":
          updatedData.isWarantyActive = "";
          break;
        case "exteriorColor":
          updatedData.exteriorColor = "";
          updatedData.serverExteriorColor = "";
          break;
        case "isCPO":
          updatedData.isCPO = "";
          break;
        case "isArbitration":
          updatedData.isArbitration = "";
          break;
        case "isServiceDemo":
          updatedData.isServiceDemo = "";
          break;
        case "isRental":
          updatedData.isRental = "";
          break;
        case "isFloorDemo":
          updatedData.isFloorDemo = "";
          break;
        case "isOtherDemo":
          updatedData.isOtherDemo = "";
          break;
        case "isLeasable":
          updatedData.isLeasable = "";
          break;
        case "titleStatus":
          updatedData.titleStatus = "";
          updatedData.serverTitleStatus = "";
          break;
        case "keyStatus":
          updatedData.keyStatus = "";
          updatedData.serverKeyStatus = "";
          break;
        case "yearFrom":
          updatedData.yearFrom = "";
          break;
        case "yearTo":
          updatedData.yearTo = "";
          break;
        default:
          break;
      }
      return updatedData;
    });

    // Use a longer timeout to ensure all state updates are complete
    setTimeout(() => {
      setIsRemovingTag(false);
      // Only trigger one API call after all state updates
      if (!isTimedOut) {
        debouncedFetchData(1);
      }
    }, 500);
  };
  const addVehicleBtn = () => {
    navigation.navigate("AddInventory");
  };
  const handleFilterData = (data, reset) => {
    setReset(reset);
    if (reset) {
      setTags([]);
      setFilterData([]);
      debouncedFetchData(1); // Fetch data with reset filters
    } else if (Object.keys(data).length > 0) {
      setFilterData(data);
      // Add tags for visual feedback
      if (Array.isArray(data.storeValue) && data.storeValue.length > 0) {
        addTag(`Store ${data.storeValue}`, "storeValue");
      }
      if (Array.isArray(data.price) && data.price.length > 0) {
        addTag(`Price ${data.price}`, "price");
      }
      if (Array.isArray(data.bodyType) && data.bodyType.length > 0) {
        addTag(`BodyType ${data.bodyType}`, "bodyType");
      }
      if (data.vehicleStatus) addTag(data.vehicleStatus, "vehicleStatus");
      if (data.customTag) addTag(`customTag ${data.customTag}`, "customTag");
      if (data.isOnline) addTag(`Online ${data.isOnline}`, "isOnline");
      if (data.isInOpp) addTag(`In Opp ${data.isInOpp}`, "isInOpp");
      if (data.isRetailReady)
        addTag(`Is Retail Ready ${data.isRetailReady}`, "isRetailReady");
      if (data.isBGPresent)
        addTag(`BG Present ${data.isBGPresent}`, "isBGPresent");
      if (data.isWarantyActive)
        addTag(`Warrenty Active ${data.isWarantyActive}`, "isWarantyActive");
      if (data.exteriorColor)
        addTag(`exteriorColor ${data.exteriorColor}`, "exteriorColor");
      if (data.isCPO) addTag(`isCPO: ${data.isCPO}`, "isCPO");
      if (data.isArbitration)
        addTag(`isArbitration ${data.isArbitration}`, "isArbitration");
      if (data.isServiceDemo)
        addTag(`isServiceDemo ${data.isServiceDemo}`, "isServiceDemo");
      if (data.isRental) addTag(`isRental ${data.isRental}`, "isRental");
      if (data.isFloorDemo)
        addTag(`isFloorDemo ${data.isFloorDemo}`, "isFloorDemo");
      if (data.isOtherDemo)
        addTag(`isOtherDemo ${data.isOtherDemo}`, "isOtherDemo");
      if (data.isLeasable)
        addTag(`isLeasable ${data.isLeasable}`, "isLeasable");
      if (
        Array.isArray(data.serverAvailabilityStatus) &&
        data.serverAvailabilityStatus.length > 0
      ) {
        addTag(
          `Availability Status: ${data.availabilityStatus}`,
          "availabilityStatus"
        );
      }
      if (data.titleStatus)
        addTag(`Title Status ${data.titleStatus}`, "titleStatus");
      if (data.keyStatus) addTag(`Key Status ${data.keyStatus}`, "keyStatus");
      if (data.yearFrom) addTag(`Year From: ${data.yearFrom}`, "yearFrom");
      if (data.yearTo) addTag(`Year To: ${data.yearTo}`, "yearTo");
    }
    setFilterVisible(false);
  };
  return (
    <>
      <StatusBar barStyle="light-content" />
      <TopHeader navigation={navigation} addVehicleBtn={addVehicleBtn} />

      <View testID="main" style={appStyles.whiteBG}>
        <SearchBar
          onFilterPress={() => setFilterVisible(true)}
          filterVisible={filterVisible}
          setSearchField={setSearchField}
          fetchDataFromApi={fetchDataFromApi}
          filterData={filterData}
        />
        {tags.length > 0 && (
          <View
            testID="Tags"
            style={{ height: 30, justifyContent: "center", top: 8 }}
          >
            <FlatList
              data={tags}
              renderItem={({ item }) => (
                <TagItem tag={item} onClose={() => removeTag(item.type)} />
              )}
              keyExtractor={(item, index) => index.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 10 }}
            />
            <HorizentallLine />
          </View>
        )}
        {/* <View style={{ alignItems: "center", marginTop: 10 }}>
          <TouchableOpacity onPress={addTag}>
            <Text>show</Text>
          </TouchableOpacity>
        </View> */}

        <View
          testID="MainView"
          style={{ marginHorizontal: 10, paddingVertical: 20 }}
        >
          <View
            testID="AddBtn"
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <Text style={appStyles.headingtext}>Vehicle List</Text>
              <Text style={styles.counttext}>({responseData?.totalCount})</Text>
            </View>
            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate("AddInventory", { id: 0 })}
            >
              <Text style={styles.btntext}>ADD INVENTORY</Text>
            </TouchableOpacity>
          </View>

          <InventoryDesign
            passedValue="inventory"
            response={responseData}
            onLoadMore={handleLoadMore}
            currentPage={currentPage}
            totalPage={totalPages}
            navigation={navigation}
            setResponseData={setResponseData}
            fetchDataFromApi={fetchDataFromApi}
          />
        </View>
      </View>
      <Filters
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        onDismiss={handleFilterData}
        filterData={filterData}
        reset={reset}
      />

      {loading && <Indicator />}
    </>
  );
};

const SearchBar = ({
  onFilterPress,
  filterVisible,
  setSearchField,
  fetchDataFromApi,
  filterData,
}) => {
  return (
    <>
      <View testID="Search" style={searchStyles.searchContainer}>
        <Image
          source={require("../assets/search.png")}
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
      <View style={{ alignItems: "center", marginTop: -15 }}>
        {!filterVisible && (
          <TouchableOpacity
            style={{ width: 30, height: 30 }}
            onPress={onFilterPress}
          >
            <Image
              source={require("../assets/filterDown.png")}
              style={searchStyles.buttonIcon}
            />
          </TouchableOpacity>
        )}
      </View>
    </>
  );
};
const removeItemFromAsyncStorage = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
    console.log("Item removed successfully");
    AsyncStorage.clear();
  } catch (error) {
    console.log("Error removing item:", error);
  }
};

const styles = StyleSheet.create({
  loadingContainer: {
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignContent: "center",
    alignItems: "center",
    height: "100%",
  },
  button: {
    zIndex: 1,
    height: 50,
    backgroundColor: AppColors.blue,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  btntext: {
    zIndex: 10,
    color: "white",
    fontSize: 14,
    lineHeight: 16,
    fontFamily: "LatoSemibold",
    marginHorizontal: 0,
    marginVertical: 8,
    marginHorizontal: 15,
  },
  counttext: {
    fontSize: 16,
    fontFamily: "LatoMedium",
    color: AppColors.purple,
  },
});
const HorizentallLine = () => {
  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: AppColors.border,
        flex: 1,
        top: 10,
      }}
    />
  );
};
export default Inventory;
