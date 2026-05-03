import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import BackArrow from "../../Helpers/BackArrow";
import AppColors from "../../Designables/AppColors";
import appStyles from "../../Styles/appStyles";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import { fetchDataGetApi, fetchDataWithHeader } from "../Api";
import { API } from "../Constant";
import { AntDesign } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";
import Indicator from "../../Helpers/Indicator";
import Entypo from "@expo/vector-icons/Entypo";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import CommonUtils from "../../Helpers/CommonUtils";
import EmptyListMessage from "../../Helpers/EmptyListMessage";

const TitleListDashboard = ({ route, navigation }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const isFocused = useIsFocused();
  const id = route.params?.id || "";
  const dashboardStatusTitle = route.params?.dashboardStatusTitle;
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      fetchDataFromApi(token, 1);
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused]);
  const fetchDataFromApi = async (token, page) => {
    const defaultStartDate = new Date(
      CommonUtils.getOneMonthOldDate()
    ).toISOString();
    const defaultEndDate = new Date(AppUtils.getTodayDate()).toISOString();

    try {
      const requestBody = {
        dashboardStatus: dashboardStatusTitle,
        from: route.params.startDate || defaultStartDate,
        invId: 0,
        pageNumber: page,
        pageSize: 10,
        storeId: route.params.storeId,
        to: route.params.endDate || defaultEndDate,
        groupId: 1,
        VehicleStatus: [],
      };
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await fetchDataWithHeader(
        API.GetTitleList,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          console.log("res------", responseDataVal);
          setResponseData(responseDataVal);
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
      fetchDataFromApi(token, currentPage + 1).finally(() => {
        setLoading(false); // Reset loading state after fetch
      });
    }
  }, [loading, currentPage, totalPages]);
  const invId = dataVal[0]?.inventoryId;
  console.log("asjhd---", invId);
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Title</Text>
        {dashboardStatusTitle && (
          <Text style={appStyles.headingtext}>
            (
            {
              {
                1: "Pending",
                2: "Delayed",
                3: "Completed",
                4: "Voided",
                5: "NeverCheckedIn",
                6: "CheckIn",
                7: "CheckOut",
                8: "Missing",
                9: "NeverCheckedIn/Sold",
                10: "CheckIn/Sold",
                11: "CheckOut/Sold",
                12: "Missing/Sold",
              }[dashboardStatusTitle]
            }
            )
          </Text>
        )}
      </View>
      <View style={{ flex: 1 }}>
        <FlatList
          data={dataVal}
          renderItem={({ item, index }) => (
            <TitleListCell
              key={index}
              index={index}
              value={item}
              navigation={navigation}
              invId={invId}
            />
          )}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5} // Trigger load more when scrolled to half of the list
          ListEmptyComponent={EmptyListMessage}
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
    </SafeAreaView>
  );
};
const TitleListCell = ({ value, navigation, invId }) => {
  const copyToBoard = () => {
    Clipboard.setStringAsync(value.vin);
    Alert.alert(
      "Copied to Clipboard",
      `VIN: ${value.vin} has been copied to clipboard.`
    );
  };
  const id = value.id;
  console.log("xgsh---", id);
  const getSegmentText = (segment) => {
    switch (segment) {
      case 1:
        return "Pre Sale";
      default:
        return "Unknown Segment";
    }
  };
  const gettransferText = (transferStatus) => {
    switch (transferStatus) {
      case 0 || null:
        return "Start Transfer";
      case 1:
        return "Pending";
      case 2:
        return "Delayed";
      case 3:
        return "Complete";
      case 6:
        return "Document Required";
      default:
        return "Unknown Status";
    }
  };
  const gettransferColor = (transferStatus) => {
    switch (transferStatus) {
      case 0 || null:
        return AppColors.blue;
      case 1:
        return "#E0218A";
      case 2:
        return "#FCA510";
      case 3:
        return "#249225";
      case 6:
        return "lightblue";
      default:
        return "red";
    }
  };
  const getStatusText = (titleStatus) => {
    switch (titleStatus) {
      case 1 || null:
        return "Never Checked In";
      case 2:
        return "Missing";
      case 3:
        return "Checked Out";
      case 4:
        return "Checked In";
      case 5:
        return "Floored";
      case 6:
        return "Reorder";
      case 7:
        return "Received";
      default:
        return "Unknown Status"; // Fallback for unknown status codes
    }
  };
  const getStatusColor = (titleStatus) => {
    switch (titleStatus) {
      case 1 || null:
        return AppColors.purple;
      case 2:
        return "#FCA510";
      case 3:
        return AppColors.blue;
      case 4:
        return "#249225";
      case 5:
        return "lightgray";
      case 6:
        return "lightgray";
      case 7:
        return "lightgray";
      default:
        return "transparent";
    }
  };

  return (
    <View style={{ marginHorizontal: 10, marginVertical: 5 }}>
      <TouchableOpacity
        style={{
          // flexDirection: "row",
          backgroundColor: AppColors.lightBlue,
          borderColor: AppColors.border,
          borderWidth: 1,
          // height: 50,
          // alignItems: "center",
          paddingHorizontal: 15,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          justifyContent: "center",
          gap: 7,
          paddingVertical: 10,
        }}
        onPress={() =>
          navigation.navigate("UpdateVehicleMain", {
            id: invId,
            initialStep: 5,
          })
        }
      >
        <View
          style={{
            flexDirection: "row",
          }}
        >
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 16, color: AppColors.blue, marginRight: 5 },
            ]}
          >
            {value.year} {""} {value.make} {""} {value.model}
          </Text>
          {value.year && (
            <AntDesign name="edit" size={14} color={AppColors.blue} />
          )}
        </View>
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
      </TouchableOpacity>
      <View
        style={{
          borderColor: AppColors.border,
          borderWidth: 1,
          padding: 16,
          borderBottomLeftRadius: 10,
          borderBottomRightRadius: 10,
        }}
      >
        {/* <View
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
            Vin:
          </Text>
          <Text
            style={{
              fontFamily: "LatoMedium",
              color: AppColors.blue,
              height: 24,
              paddingLeft: 5,
            }}
          >
            {value.vin}
          </Text>
          <TouchableOpacity
            onPress={copyToBoard}
            style={{ marginLeft: 5, paddingBottom: 5 }}
          >
            <Image
              source={require("../../assets/document.png")}
              style={styles.documnetIcon}
            />
          </TouchableOpacity>
        </View> */}
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Title No: {value.titleType}/{value.number}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Segment: {getSegmentText(value.saleType)}
        </Text>
        <View style={{ flexDirection: "row" }}>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Availability Status:
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 1,
                fontFamily: "LatoMedium",
                height: 24,
                marginLeft: 5,
                backgroundColor: "#ECECEC",
                color: getStatusColor(value.titleStatus),
                paddingHorizontal: 10,
                borderRadius: 10,
              },
            ]}
          >
            {getStatusText(value.titleStatus)}
          </Text>
        </View>
        <View style={{ flexDirection: "row" }}>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Transfer Status :
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 1,
                fontFamily: "LatoMedium",
                height: 24,
                backgroundColor: "#ECECEC",
                color: gettransferColor(value.transferStatus),
                paddingHorizontal: 10,
                borderRadius: 10,
                marginLeft: 5,
              },
            ]}
          >
            {gettransferText(value.transferStatus)}
          </Text>
        </View>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  sold: {
    marginLeft: 10,
    backgroundColor: "#03AC13",
    padding: 5,
    borderRadius: 10,
    color: "white",
  },
  documnetIcon: {
    width: 15,
    height: 15,
  },
});
export default TitleListDashboard;
