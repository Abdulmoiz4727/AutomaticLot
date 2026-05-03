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
  ActivityIndicator,
  Alert,
} from "react-native";
import React, { useState, useEffect, useRef, useCallback } from "react";
import BackArrow from "../../Helpers/BackArrow";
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
import { fetchDataGetApi } from "../Api";
import { useIsFocused } from "@react-navigation/native";
import searchStyles from "../../Styles/searchStyles";
import DropDownNew from "../../Helpers/DropDownNew";
const ManageAppraisal = ({ navigation, value, response }) => {
  const [token, setToken] = useState(null); // Store token in state
  const [loading, setLoading] = useState(false);

  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const scrollViewRef = useRef(null);

  const isFocused = useIsFocused();
  const [storeId, setStoreId] = useState(AppUtils.get(Constants.defualtStore));
  const [searchText, setSearchText] = useState();
  //pagination hooks
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token); // Retrieve token
      setToken(token);
      fetchDataFromApi(token, 1);
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused, storeId, searchText]);

  const fetchDataFromApi = async (token, page) => {
    try {
      const requestBody = {
        pageNumber: page,
        pageSize: 10,
        storeIds: storeId ? [storeId] : [],
        rawSearch: searchText ?? "",
        sortOrder: "DESC",
        sortColumn: "addedOn",
      };
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await fetchDataWithHeader(
        API.GetAppraisalList,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setResponseData(responseDataVal || null);
          if (page === 1) {
            setDataVal(responseDataVal?.items || []); // Set dataVal if page is 1, ensure it's an array
          } else {
            setDataVal((prevData) => [
              ...prevData, // Spread the previous data
              ...(responseDataVal?.items || []), // Spread the new items from responseDataVal, ensure it's an array
            ]);
          }
          var currentPage;
          currentPage = responseDataVal.pageIndex;
          setCurrentPage(currentPage);
          console.log("current page:", currentPage);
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
      } else {
        console.log("Response error:", response?.error);
        alert(response?.error);
        setLoading(false);
        // removeItemFromAsyncStorage(Constants.token);
        // navigation.replace("Auth");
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
    console.log("has more record", responseData?.hasNextPage);
    console.log("Callback", currentPage, totalPages);
    if (currentPage >= totalPages) {
      return;
    }
    if (!loading) {
      setLoading(true); // Set loading to true before making the API call
      fetchDataFromApi(token, currentPage + 1).finally(() => {
        setLoading(false); // Reset loading state after fetch
      });
    }
  }, [loading, currentPage, totalPages]);

  const finalAppraisalAlert = (id) => {
    Alert.alert(
      "Finalize",
      "Finalize this Appraisal?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Finalize",
          onPress: () => {
            finalizeApprasial(id);
          },
        },
      ],
      { cancelable: false }
    );
  };
  const finalizeApprasial = async (id) => {
    const params = {
      id: id,
    };

    const token = AppUtils.get(Constants.token);

    try {
      setLoading(true);
      const response = await fetchDataGetApi(
        API.FinalizeAppraisal,
        params,
        token
      );

      if (response?.success && response.status === 200) {
        const updatedDataVal = dataVal.filter((item) => item.id !== id);
        setDataVal(updatedDataVal);
        fetchDataFromApi(token, 1);
      } else {
        alert(response?.data?.message || "Failed to delete item.");
      }
    } catch (error) {
      console.log("Error deleting item:", error);
    } finally {
      setLoading(false);
    }
  };
  const finalDeletelAlert = (id) => {
    Alert.alert(
      "Confirmation",
      "Are you sure you want to delete this Inventory?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          onPress: () => {
            handleDelete(id);
          },
        },
      ],
      { cancelable: false }
    );
  };
  const handleDelete = async (id) => {
    const params = {
      id: id,
    };

    const token = AppUtils.get(Constants.token);

    try {
      setLoading(true);
      const response = await fetchDataGetApi(
        API.DeleteAppraisal,
        params,
        token
      );

      if (response?.success && response.status === 200) {
        const updatedDataVal = dataVal.filter((item) => item.id !== id);
        setDataVal(updatedDataVal);
        fetchDataFromApi(token, 1);
      } else {
        alert(response?.data?.message || "Failed to delete item.");
      }
    } catch (error) {
      console.log("Error deleting item:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleSwipeLeft = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ x: 300, animated: true });
    }
  };

  const handleSwipeRight = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ x: 0, animated: true });
    }
  };

  // Create a PanResponder for swipe gestures
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Return true if horizontal movement is detected
        return Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
      },
      onPanResponderMove: (evt, gestureState) => {
        // Handle movement for horizontal swipe
        if (gestureState.dx > 50) {
          // Swipe right
          handleSwipeRight();
        } else if (gestureState.dx < -50) {
          // Swipe left
          handleSwipeLeft();
        }
      },
    })
  ).current;

  return (
    <SafeAreaView style={styles.mainContainer}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Manage Appraisal</Text>
      </View>
      <View testID="main" style={appStyles.whiteBG}>
        <ScrollView>
          <SearchBar setSearchText={setSearchText} setStoreId={setStoreId} />
          <View style={{ marginHorizontal: 10 }}>
            <View style={{ alignItems: "flex-end" }}>
              <TouchableOpacity
                onPress={() => navigation.navigate("AddAppraisal", { id: 0 })}
                style={styles.btn}
              >
                <Text style={styles.btntext}>ADD APPRAISAL</Text>
              </TouchableOpacity>
            </View>
            <View
              testID="mainBox"
              style={{
                marginTop: 18,
                borderWidth: 1,
                borderColor: AppColors.border,
                borderRadius: 16,
              }}
            >
              <View testID="topBlueBox" style={styles.topContent}>
                <TopBlueBox responseData={responseData} />
                <HorizentallLine />
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                ></View>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                ref={scrollViewRef}
                {...panResponder.panHandlers}
              >
                <View testID="checkInView" style={styles.dashboardTable}>
                  <FlatList
                    data={dataVal}
                    ListHeaderComponent={() => (
                      <View
                        style={{
                          backgroundColor: AppColors.lightBlue,
                          marginTop: 2,
                        }}
                      >
                        <BottomBlueBox />
                      </View>
                    )}
                    renderItem={({ item, index }) => (
                      <CheckInCell
                        key={index}
                        index={index}
                        value={item}
                        responseData={responseData}
                        navigation={navigation}
                        handleDelete={handleDelete}
                        finalDeletelAlert={finalDeletelAlert}
                        finalizeApprasial={finalAppraisalAlert}
                        token={token} // Pass token to CheckInCell
                        setDataVal={dataVal} // Pass setDataVal to CheckInCell
                      />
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
                    onEndReached={handleLoadMore}
                    onEndReachedThreshold={0.5} // Trigger load more when scrolled to half of the list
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
                </View>
              </ScrollView>
            </View>
          </View>
        </ScrollView>
      </View>
      {loading && <Indicator />}
    </SafeAreaView>
  );
};

const SearchBar = ({ setSearchText, setStoreId }) => {
  return (
    <>
      <View style={styles.dropDownInner}>
        <View style={styles.searchContainerMain}>
          <View testID="Search" style={styles.searchContainer}>
            <Image
              source={require("../../assets/search.png")}
              style={searchStyles.icon}
            />
            <TextInput
              style={searchStyles.input}
              placeholder="Lead id/Info or vehicle Info..."
              placeholderTextColor="#A0A0A0"
              onChangeText={(text) => {
                var newText;
                newText = text;
                setSearchText(newText);
              }}
            />
          </View>
        </View>
        <View style={styles.dropDownContainer}>
          <DropDownNew
            label="Store Name"
            type={"storeId"}
            defaultId={AppUtils.get(Constants.defualtStore)}
            onSelectionChange={(value) => setStoreId(value.key)}
            data={AppUtils.get(Constants.getStores)}
            containerStyle={styles.customDropDownStyle}
          />
        </View>
      </View>
    </>
  );
};

const TopBlueBox = ({ responseData }) => {
  return (
    <View style={styles.topBlueBox}>
      <Text style={[appStyles.mediumLato, { opacity: 0.6, fontSize: 16 }]}>
        TOTAL: {responseData?.totalCount}
      </Text>
      {/* <View style={styles.buttonBoxMain}>
        <View testID="download" style={styles.buttonBox}>
          <VerticalLine />
          <TouchableOpacity onPress={() => HandleDownload()}>
            <Image
              source={require("../../assets/download.png")}
              style={styles.InnerButtonImg}
            />
          </TouchableOpacity>
        </View>
        <View testID="download" style={styles.buttonBox}>
          <VerticalLine />
          <TouchableOpacity onPres={() => HandleDownload()}>
            <Image
              source={require("../../assets/list.png")}
              style={styles.InnerButtonImg}
            />
          </TouchableOpacity>
        </View>
        <View testID="download" style={styles.buttonBox}>
          <VerticalLine />
          <TouchableOpacity onPres={() => HandleDownload()}>
            <Image
              source={require("../../assets/scan2.png")}
              style={styles.InnerButtonImg}
            />
          </TouchableOpacity>
        </View>
      </View> */}
    </View>
  );
};

const BottomBlueBox = () => {
  return (
    <View style={styles.bottomBlueBox}>
      <Text style={[styles.lightLbl, { width: 180 }]}>VIN</Text>
      <Text style={[styles.lightLbl, { width: 80 }]}>Inv Store</Text>
      <Text style={[styles.lightLbl, { width: 80 }]}>Year</Text>
      <Text style={[styles.lightLbl, { width: 80 }]}>Make</Text>
      <Text style={[styles.lightLbl, { width: 100 }]}>Model</Text>
      <Text style={[styles.lightLbl, { width: 100 }]}>Trim</Text>
      <Text style={[styles.lightLbl, { width: 80 }]}>Miles</Text>
      <Text style={[styles.lightLbl, { width: 80 }]}>Book</Text>
      <Text style={[styles.lightLbl, { width: 80 }]}>Low</Text>
      <Text style={[styles.lightLbl, { width: 80 }]}>High</Text>
      <Text style={[styles.lightLbl, { width: 120 }]}>Scanned Loc</Text>
      <Text style={[styles.lightLbl, { width: 150 }]}>Added On</Text>
      <Text style={[styles.lightLbl, { width: 120 }]}>Appraised By</Text>
      <Text style={[styles.lightLbl, { width: 60 }]}>Action</Text>
    </View>
  );
};

const VerticalLine = () => {
  return (
    <View
      style={{
        borderRightWidth: 1,
        borderRightColor: AppColors.border,
        margin: 0,
      }}
    />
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

const CheckInCell = ({
  index,
  value,
  label = "Total ",
  responseData,
  navigation,
  handleDelete,
  finalizeApprasial,
  finalDeletelAlert,
}) => {
  return (
    <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
      <TouchableOpacity
        key={index}
        onPress={() => HandleButtonClick({ index, value, navigation })}
        testID={`box${index}`}
        style={styles.tableBox}
      >
        <View style={styles.textTableContainer}>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontSize: 14, width: 180 },
            ]}
          >
            {value.vin}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontSize: 14, width: 80, color: AppColors.blue },
            ]}
          >
            {value.storeCode}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 80 },
            ]}
          >
            {value.year}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 80 },
            ]}
          >
            {value.make}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 100 },
            ]}
          >
            {value.model}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 100 },
            ]}
          >
            {value.trim}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 80 },
            ]}
          >
            {value.milesIn}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 80 },
            ]}
          >
            {value.bookName}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 80 },
            ]}
          >
            {value.lowBook}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 80 },
            ]}
          >
            {value.highBook}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 120 },
            ]}
          >
            {value.actualLocation}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 150 },
            ]}
          >
            {AppUtils.convertDate(value.addedOn)}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 120 },
            ]}
          >
            {value.addedByName}
          </Text>
          <TouchableOpacity
            onPress={() => finalDeletelAlert(value.id)}
            style={styles.deleteButton}
          >
            <AntDesign name="delete" size={20} color="red" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => finalizeApprasial(value.id)}
            style={styles.deleteButton}
          >
            <AntDesign name="check" size={20} color="green" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
};

const HandleDownload = () => {};

const HandleButtonClick = ({ value, index, navigation }) => {
  const id = value.id;
  navigation.navigate("AddAppraisal", {
    id: id,
    myVariable: "Hello, Testing!",
  });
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
  mainContainer: {
    flex: 1,
    backgroundColor: "#FFF",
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
    marginLeft: 11,
    alignItems: "center",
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
    textAlign: "left",
  },
  searchStyle: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "red",
    gap: 8,
  },
  dropDownInner: {
    justifyContent: "space-between",
    //  marginHorizontal: 8,
    flexDirection: "row",
    marginVertical: 0,
    marginHorizontal: 0,
    marginTop: 10,
  },
  searchContainer: {
    flexDirection: "row",
    //  backgroundColor: "#EDF3FE",
    alignItems: "center",
    borderRadius: 10,
    borderColor: "#ccc",
    borderWidth: 1,
    // borderBottomColor: '#ccc',
    height: 57,
    paddingLeft: 16,
  },
  searchContainerMain: {
    flex: 1,
    marginHorizontal: 0,
    marginLeft: 8,
  },
  dropDownContainer: {
    flex: 1,
    marginHorizontal: 0,
    marginTop: -8,
  },
  deleteButton: {
    width: 44,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default ManageAppraisal;
