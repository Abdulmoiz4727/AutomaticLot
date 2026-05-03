import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ScrollView,
  Image,
  PanResponder,
  FlatList,
} from "react-native";
import React, { useState, useRef, useEffect } from "react";
import AntDesign from "react-native-vector-icons/AntDesign";
import appStyles from "../../Styles/appStyles";
import AppColors from "../../Designables/AppColors";
import AppUtils from "../../Helpers/AppUtils";
import { fetchDataGetApi } from "../Api";
import { API, Constants } from "../Constant";
import { useIsFocused } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import Indicator from "../../Helpers/Indicator";

const KeyScreen = ({ navigation, route, responseDataVal, handelNextstep }) => {
  const [token, setToken] = useState(null); // Store token in state
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const scrollViewRef = useRef(null);
  const isFocused = useIsFocused();
  const id = route.params?.id || "";
  const crCoreId = route.params?.crCoreId || "";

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
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      fetchDataFromApi(token);
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused]);

  const fetchDataFromApi = async (token) => {
    try {
      const requestBody = {
        inventoryId: id,
        pageNumber: 1,
        pageSize: 10,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryKeysList,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setResponseData(responseDataVal);
          setDataVal(responseDataVal.items);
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
  return (
    <View style={{ margin: 15 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            fontSize: 17,
            fontWeight: "600",
            fontFamily: "LatoBold",
            color: "#28043D",
          }}
        >
          Total Count ({responseData?.totalCount})
        </Text>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("AddKey", {
              id: route.params?.id,
              crCoreId: route.params?.crCoreId,
              handelNextstep: { handelNextstep },
            })
          }
          style={styles.btn}
        >
          <AntDesign name="plus" size={15} color="white" />
          <Text style={styles.btntext}>ADD KEY</Text>
        </TouchableOpacity>
      </View>
      {/* <View>
        <Text
          style={{
            fontSize: 17,
            fontWeight: "600",
            fontFamily: "LatoBold",
            color: "#28043D",
            paddingTop: 40,
          }}
        >
          Total Count ({responseData?.totalCount})
        </Text>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            fontFamily: "LatoRegular",
            lineHeight: 23.92,
            color: "rgba(16, 9, 66, 0.6)",
            paddingTop: 15,
          }}
        >
          Status:
        </Text>
        <Text
          style={{
            fontSize: 16,
            fontWeight: "600",
            fontFamily: "LatoRegular",
            lineHeight: 23.92,
            color: "rgba(16, 9, 66, 0.6)",
            paddingTop: 15,
          }}
        >
          KeyAuditOn:
        </Text>
      </View> */}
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
          <TopBlueBox />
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
          {dataVal.length > 0 ? (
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
                  <KeyInfoCell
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
          ) : (
            <View
              style={{
                justifyContent: "center",
                alignItems: "center",
                width: 380,
                paddingVertical: 50,
                // backgroundColor: "red",
              }}
            >
              <Ionicons name="file-tray-outline" size={30} color="gray" />
              <Text style={appStyles.emptyFlatlist}>No data found</Text>
            </View>
          )}
        </ScrollView>
      </View>
      {loading && <Indicator />}
    </View>
  );
};
const TopBlueBox = ({ navigation, route }) => {
  return (
    <View style={styles.topBlueBox}>
      <View style={styles.buttonBoxMain}>
        {/* <View testID="download" style={styles.buttonBox}>
            <VerticalLine />
            <TouchableOpacity onPres={() => HandleDownload()}>
              <Image
                source={require("../../../assets/download.png")}
                style={styles.InnerButtonImg}
              />
            </TouchableOpacity>
            <VerticalLine />
            <TouchableOpacity onPres={() => HandleDownload()}>
              <Image
                source={require("../../../assets/scan2.png")}
                style={styles.InnerButtonImg}
              />
            </TouchableOpacity>
          </View> */}
      </View>
    </View>
  );
};
const BottomBlueBox = () => {
  return (
    <View style={styles.bottomBlueBox}>
      <Text style={[styles.lightLbl, { width: 120 }]}>Added By/On</Text>
      <Text style={[styles.lightLbl, { width: 50 }]}>Type</Text>
      <Text style={[styles.lightLbl, { width: 60 }]}>Count</Text>
      <Text style={[styles.lightLbl, { width: 100 }]}>Key Ring</Text>
      <Text style={[styles.lightLbl, { width: 100 }]}>Key Missing</Text>
      <Text style={[styles.lightLbl, { width: 120 }]}>Key Damaged</Text>
      <Text style={[styles.lightLbl, { width: 100 }]}>Machine</Text>
      <Text style={[styles.lightLbl, { width: 80 }]}>Notes</Text>
      <Text style={[styles.lightLbl, { width: 100 }]}>Image</Text>
      <Text style={[styles.lightLbl, { width: 80 }]}>Action</Text>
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

const KeyInfoCell = ({ index, value, navigation, handleDelete }) => {
  return (
    <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
      <View
        key={index}
        onPress={() => HandleButtonClick({ index, value, navigation })}
        testID={`box${index}`}
        style={styles.tableBox}
      >
        <View style={styles.textTableContainer}>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontSize: 14, width: 120, textAlign: "center" },
            ]}
          >
            {value.addedByName}/{AppUtils.convertDate(value.addedOn)}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              {
                opacity: 0.6,
                fontFamily: "LatoMedium",
                width: 50,
                textAlign: "center",
              },
            ]}
          >
            {value.keyTypeId}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              {
                opacity: 0.6,
                fontFamily: "LatoMedium",
                width: 60,
                textAlign: "center",
              },
            ]}
          >
            {value.keyCount}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              {
                opacity: 0.6,
                fontFamily: "LatoMedium",
                width: 100,
                textAlign: "center",
              },
            ]}
          >
            {value.keyRing}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 100 },
            ]}
          >
            {value.isMissing}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium", width: 120 },
            ]}
          >
            {value.isDamaged}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              {
                opacity: 0.6,
                fontFamily: "LatoMedium",
                width: 100,
                textAlign: "center",
              },
            ]}
          >
            {value.machineId}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              {
                opacity: 0.6,
                fontFamily: "LatoMedium",
                width: 80,
                textAlign: "center",
              },
            ]}
          >
            {value.notes}
          </Text>
          {/* <Text
              style={[
                appStyles.mediumLato,
                {
                  opacity: 0.6,
                  fontFamily: "LatoMedium",
                  width: 100,
                  textAlign: "center",
                },
              ]}
            >
              {value.attachment}
            </Text> */}
          <View
            style={{
              width: 100,
              // justifyContent: "center",
              alignItems: "center",
            }}
          >
            {value.attachment ? (
              <Image
                source={{ uri: value.attachment }}
                style={{ width: 30, height: 30 }}
              />
            ) : (
              <Text
                style={[
                  appStyles.mediumLato,
                  {
                    opacity: 0.6,
                    fontFamily: "LatoMedium",
                    width: 80,
                    textAlign: "center",
                  },
                ]}
              >
                No Image
              </Text>
            )}
          </View>
          <View
            style={{
              width: 80,
              alignItems: "center",
            }}
          >
            <TouchableOpacity
            // onPress={() => handleDelete(value.id)}
            >
              <AntDesign name="delete" size={20} color="red" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  header: {
    fontSize: 20,
    fontFamily: "LatoBold",
    color: "#28043D",
    fontWeight: "600",
  },
  btn: {
    flexDirection: "row",
    width: 132,
    height: 46,
    backgroundColor: "#4285F4",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  btntext: {
    color: "white",
    fontSize: 14,
    fontFamily: "LatoSemibold",
    fontWeight: "600",
    paddingLeft: 5,
    paddingBottom: 3,
  },
  // tablebox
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
    textAlign: "center",
  },
});
export default KeyScreen;
