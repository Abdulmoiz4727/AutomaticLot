import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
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
import CommonUtils from "../../Helpers/CommonUtils";
import EmptyListMessage from "../../Helpers/EmptyListMessage";

const InventoryListDashboard = ({ route, navigation }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const isFocused = useIsFocused();
  const id = route.params?.id || "";
  const dashboardStatusInventory = route.params?.dashboardStatusInventory;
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
        dashboardStatus: dashboardStatusInventory,
        from: route.params.startDate || defaultStartDate,
        pageNumber: page,
        pageSize: 10,
        to: route.params.endDate || defaultEndDate,
        storeId: route.params.storeId,
        groupId: 1,
      };
      console.log("agh", requestBody);
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await fetchDataWithHeader(
        API.GetLatestInventoryDashboard,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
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
    // if (!dropdownChanged) {
    //   // Prevent load more from triggering if dropdown is not changed
    //   return;
    // }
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
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Inventory</Text>
        {dashboardStatusInventory && (
          <Text style={appStyles.headingtext}>
            (
            {
              {
                1: "Total",
                2: "Latest",
                3: "Sold",
                4: "Available",
              }[dashboardStatusInventory]
            }
            )
          </Text>
        )}
      </View>
      {/* {dataVal.length > 0 ? (
        <View testID="checkInView" style={{ marginBottom: 120 }}>
          <FlatList
            data={dataVal}
            renderItem={({ item, index }) => (
              <InventoryListCell
                key={index}
                index={index}
                value={item}
                navigation={navigation}
                dashboardStatusInventory={dashboardStatusInventory}
              />
            )}
            keyExtractor={(item, index) => index.toString()}
            horizontal={false}
            scrollEnabled={true}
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
          /> */}
      <View style={{ flex: 1 }}>
        <FlatList
          data={dataVal}
          renderItem={({ item, index }) => (
            <InventoryListCell
              key={index}
              index={index}
              value={item}
              navigation={navigation}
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
const InventoryListCell = ({ value, navigation, dashboardStatusInventory }) => {
  const id = value.id;
  const formatDate = (dateString) => {
    if (!dateString) return "";
    const [month, day, year] = dateString.split(" ")[0].split("/");
    return `${month}/${day}/${year}`;
  };
  return (
    <View
      style={{
        marginHorizontal: 10,
        marginVertical: 5,
      }}
    >
      <TouchableOpacity
        style={{
          backgroundColor: AppColors.lightBlue,
          borderColor: AppColors.border,
          borderWidth: 1,
          paddingHorizontal: 15,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          gap: 7,
          paddingVertical: 10,
        }}
        onPress={() => navigation.navigate("UpdateVehicleMain", { id: id })}
      >
        <Text
          style={[appStyles.boldLato, { fontSize: 16, color: AppColors.blue }]}
        >
          {value.year} {""} {value.make} {""} {value.model}
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 13, marginRight: 5, color: "gray" },
            ]}
          >
            {value.vin}
          </Text>
          {value.vin && (
            <AntDesign name="edit" size={14} color={AppColors.blue} />
          )}
          {dashboardStatusInventory === 3 && (
            <Text style={styles.sold}>Sold</Text>
          )}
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
            Store Code:
          </Text>
          <Text
            style={{
              fontFamily: "LatoMedium",
              color: AppColors.blue,
              height: 24,
              paddingLeft: 5,
            }}
          >
            {value.storeCode}
          </Text>
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Location: {value.actualLocation}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Trim: {value.trim}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Age: {value.vehicleAge} | Mile In: {value.milesIn} | Color:{" "}
          {value.exteriorColorName || "Not Provided"}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Body: {value.bodyTypeName} | Price:
          {value.price !== 0 ? `$${value.price.toFixed(2)}` : "TBD"}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          CheckIn date: {formatDate(value.checkInDate)} | Added On:{" "}
          {formatDate(value.insertedOn)}
        </Text>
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
});
export default InventoryListDashboard;
