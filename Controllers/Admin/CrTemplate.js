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
  StatusBar,
} from "react-native";
import React, { useState, useRef, useCallback } from "react";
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
import { Entypo } from "@expo/vector-icons";
import EmptyListMessage from "../../Helpers/EmptyListMessage";
import DropDownNew from "../../Helpers/DropDownNew";
import { useFocusEffect } from "@react-navigation/native";
// import { fetchDataGetApi } from "../Api";

const CrTemplate = ({ navigation, value, response }) => {
  const [token, setToken] = useState(null); // Store token in state
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const scrollViewRef = useRef(null);
  const [storeId, setStoreId] = useState(null);
  //pagination hooks
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  useFocusEffect(
    useCallback(() => {
      StatusBar.setBarStyle("dark-content");
      const fetchTokenAndData = async () => {
        const token = await AppUtils.get(Constants.token); // Retrieve token
        setToken(token);
        fetchDataFromApi(token, 1);
      };
      fetchTokenAndData();
    }, [storeId])
  );

  const fetchDataFromApi = async (token, page) => {
    try {
      const requestBody = {
        pageNumber: page,
        pageSize: 10,
        storeId: storeId ?? 0,
      };
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.GetAllCRTemplate,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          // console.log("ressss",responseDataVal)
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
      BuyListFetch(token, currentPage + 1).finally(() => {
        setLoading(false); // Reset loading state after fetch
      });
    }
  }, [loading, currentPage, totalPages]);

  //   const handleDelete = async (id) => {
  //     console.log("ghfdfd", id);
  //     const params = {
  //       id: id,
  //     };

  //     const token = AppUtils.get(Constants.token);

  //     try {
  //       setLoading(true);
  //       const response = await fetchDataGetApi(
  //         API.DeleteAppraisal,
  //         params,
  //         token
  //       );

  //       if (response?.success && response.status === 200) {
  //         const updatedDataVal = dataVal.filter((item) => item.id !== id);
  //         setDataVal(updatedDataVal);
  //         fetchDataFromApi(token);
  //       } else {
  //         alert(response?.data?.message || "Failed to delete item.");
  //       }
  //     } catch (error) {
  //       console.log("Error deleting item:", error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };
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
        <Text style={appStyles.headingtext}>CR Templates</Text>
      </View>
      <View testID="main" style={appStyles.whiteBG}>
        <ScrollView>
          <View style={styles.dropDownContainer}>
            <DropDownNew
              label="Store Name"
              type={"storeId"}
              defaultId={null}
              onSelectionChange={(value) => setStoreId(value.key)}
              data={AppUtils.get(Constants.getStores)}
              containerStyle={styles.customDropDownStyle}
            />
          </View>
          <View style={{ marginHorizontal: 10 }}>
            <View style={{ alignItems: "flex-end" }}>
              <TouchableOpacity
                onPress={() => navigation.navigate("AddTemplate", { id: 0 })}
                style={styles.btn}
              >
                <Text style={styles.btntext}>ADD TEMPLATE</Text>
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
              {/* <View testID="topBlueBox" style={styles.topContent}>
                <TopBlueBox responseData={responseData} />
                <HorizentallLine />
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                ></View>
              </View> */}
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
                          width: "95%",
                          backgroundColor: AppColors.lightBlue,
                          // width:"auto",
                          marginTop: 0,

                          borderTopLeftRadius: 16,
                          borderTopRightRadius: 16,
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
                        // handleDelete={handleDelete}
                        token={token} // Pass token to CheckInCell
                        setDataVal={setDataVal} // Pass setDataVal to CheckInCell
                      />
                    )}
                    keyExtractor={(item, index) => index.toString()}
                    horizontal={false}
                    scrollEnabled={false}
                    showsVerticalScrollIndicator={false}
                    onEndReached={handleLoadMore}
                    ListEmptyComponent={EmptyListMessage}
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
                    ItemSeparatorComponent={() => (
                      <View
                        style={{
                          borderColor: AppColors.border,
                          backgroundColor: AppColors.border,
                          borderWidth: 0.5,
                        }}
                      />
                    )}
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

const SearchBar = () => {
  return (
    <>
      <View testID="Search" style={searchStyles.searchContainer}>
        <Image
          source={require("../../assets/search.png")}
          style={searchStyles.icon}
        />
        <TextInput
          style={searchStyles.input}
          placeholder="Search..."
          placeholderTextColor="#A0A0A0"
        />
      </View>
      <View style={{ alignItems: "center", marginTop: -15 }}>
        <TouchableOpacity style={{ width: 30, height: 30 }}>
          <Image
            source={require("../../assets/filterDown.png")}
            style={searchStyles.buttonIcon}
          />
        </TouchableOpacity>
      </View>
    </>
  );
};

const TopBlueBox = () => {
  return (
    <View style={styles.topBlueBox}>
      <View style={styles.buttonBoxMain}>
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
          <TouchableOpacity onPress={() => HandleDownload()}>
            <Image
              source={require("../../assets/print.png")}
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
      </View>
    </View>
  );
};

const BottomBlueBox = () => {
  return (
    <View style={styles.bottomBlueBox}>
      <Text style={[styles.lightLbl, { width: 50 }]}>#</Text>
      <Text style={[styles.lightLbl, { width: 230 }]}>Name</Text>
      <View style={{ width: 100, alignItems: "center" }}>
        {/* <Text style={[styles.lightLbl]}>Action</Text> */}
      </View>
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
  //   handleDelete,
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
              { opacity: 0.6, fontSize: 14, width: 40 },
            ]}
          >
            {value.rowNum}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 230 },
            ]}
          >
            {value.name}
          </Text>
          {/* <TouchableOpacity
            // onPress={() => handleDelete(value.id)}
            style={styles.deleteButton}
          >
            <Entypo name="cross" size={24} color="red" />
          </TouchableOpacity> */}
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
};

const HandleDownload = () => {};

const HandleButtonClick = ({ value, index, navigation }) => {
  const id = value.id;
  navigation.navigate("AddTemplate", {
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
  dropDownInner: {
    justifyContent: "space-between",
    //  marginHorizontal: 8,
    flexDirection: "row",
    marginVertical: 0,
    marginHorizontal: 0,
    marginTop: 10,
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
  deleteButton: {
    width: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  dropDownContainer: {
    flex: 1,
    marginHorizontal: 0,
  },
});

export default CrTemplate;
