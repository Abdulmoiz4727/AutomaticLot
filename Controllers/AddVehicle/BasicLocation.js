import { StyleSheet, Text, View, FlatList } from "react-native";
import React, { useCallback, useState, useEffect } from "react";
import AppColors from "../../Designables/AppColors";
import { API } from "../Constant";
import { fetchDataGetApi } from "../Api";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import appStyles from "../../Styles/appStyles";
import { SafeAreaView } from "react-native-safe-area-context";
import BackArrow from "../../Helpers/BackArrow";
import EmptyListMessage from "../../Helpers/EmptyListMessage";

const BasicLocation = ({ route }) => {
  const token = AppUtils.get(Constants.token);
  const id = route.params?.id || 0;
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState([]);
  const [dataVal, setDataVal] = useState([]);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    fetchLocationHistory(token, 1, id);
  }, []);
  const fetchLocationHistory = async (token, page, id) => {
    try {
      const requestBody = {
        pageNumber: page,
        inventoryId: id,
        pageSize: 10,
      };
      console.log("sgacjasfg", requestBody);
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryLocationHistory,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          console.log("basdhas", responseDataVal);
          setResponseData(responseDataVal || null);
          if (page === 1) {
            setDataVal(responseDataVal?.items || []);
          } else {
            setDataVal((prevData) => [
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
  return (
    <SafeAreaView>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Location History</Text>
      </View>
      <View testID="checkInView" style={styles.dashboardTable}>
        {responseData && (
          <FlatList
            data={dataVal}
            renderItem={({ item, index }) => (
              <LocationHistory key={index} index={index} value={item} />
            )}
            keyExtractor={(item, index) => index.toString()}
            horizontal={false}
            scrollEnabled={false}
            showsVerticalScrollIndicator={false}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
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
        )}
      </View>
    </SafeAreaView>
  );
};
const LocationHistory = ({ value }) => {
  return (
    <View style={{ marginHorizontal: 10, marginVertical: 10 }}>
      <View
        style={{
          backgroundColor: AppColors.lightBlue,
          borderColor: AppColors.border,
          borderWidth: 1,
          paddingHorizontal: 15,
          justifyContent: "center",
          gap: 5,
          paddingVertical: 10,
          borderRadius: 10,
        }}
      >
        <Text style={[appStyles.boldLato, { fontSize: 14 }]}>
          Added On :
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 14, color: AppColors.blue },
            ]}
          >
            {AppUtils.convertDateMonth(value.AddedOn)}
          </Text>
        </Text>
        <Text style={[appStyles.boldLato, { fontSize: 14 }]}>
          Location :{" "}
          <Text style={[appStyles.boldLato, { fontSize: 14 }]}>
            {value.CurrentLocation}
          </Text>
        </Text>
        <Text style={[appStyles.boldLato, { fontSize: 14 }]}>
          Added By :{" "}
          <Text style={[appStyles.boldLato, { fontSize: 14 }]}>
            {value.AddedName}
          </Text>
        </Text>
        <Text style={[appStyles.boldLato, { fontSize: 14 }]}>
          Inventory Status :
          <Text style={[appStyles.boldLato, { fontSize: 14 }]}>
            {value.InventoryStatus}
          </Text>
        </Text>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({});
export default BasicLocation;
