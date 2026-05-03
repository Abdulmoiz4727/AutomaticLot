import { StyleSheet, Text, View, FlatList } from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import { API, Constants } from "../Constant";
import { fetchDataGetApi } from "../Api";
import { useIsFocused } from "@react-navigation/native";
import AppColors from "../../Designables/AppColors";
import AppUtils from "../../Helpers/AppUtils";
import { SafeAreaView } from "react-native-safe-area-context";
import BackArrow from "../../Helpers/BackArrow";
import appStyles from "../../Styles/appStyles";
import EmptyListMessage from "../../Helpers/EmptyListMessage";

const ValutionBookHistory = ({ route }) => {
  const id = route.params.id || 0;
  const [loading, setLoading] = useState(false);
  const [bookDataResponse, setBookDataResponse] = useState();
  const [bookData, setBookData] = useState();
  const isFocused = useIsFocused();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      // fetchDataFromApi(token);
      fetchDataBookHistory(token, 1);
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused]);

  const fetchDataBookHistory = async (token, page) => {
    try {
      const requestBody = {
        inventoryId: id,
        pageNumber: page,
        pageSize: 10,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryBookHistory,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setBookDataResponse(responseDataVal || null);
          if (page === 1) {
            setBookData(responseDataVal?.items || []);
            console.log("nvcbd", bookData);
          } else {
            setBookData((prevData) => [
              ...prevData,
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
    if (currentPage >= totalPages) {
      return;
    }
    if (!loading) {
      setLoading(true);
      fetchDataBookHistory(token, currentPage + 1).finally(() => {
        setLoading(false); // Reset loading state after fetch
      });
    }
  }, [loading, currentPage, totalPages]);
  return (
    <SafeAreaView style={appStyles.whiteBGi}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Book History</Text>
      </View>

      <View testID="checkInView" style={styles.dashboardTable}>
        <FlatList
          data={bookData}
          renderItem={({ item, index }) => (
            <BookHistory key={index} index={index} value={item} />
          )}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          ListEmptyComponent={EmptyListMessage}
          onEndReachedThreshold={0.5}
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
    </SafeAreaView>
  );
};

const BookHistory = ({ index, value, navigation }) => {
  return (
    <View style={{ marginHorizontal: 10, marginVertical: 10 }}>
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
            {AppUtils.convertDateTime(value.AddedOn)}
          </Text>
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Book Name: {value.BookName}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Low: {value.LowBook ? `$${value.LowBook.toFixed(2)}` : "TBD"}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Mid: {value.MidBook ? `$${value.MidBook.toFixed(2)}` : "TBD"}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          High: {value.HighBook ? `$${value.HighBook.toFixed(2)}` : "TBD"}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({});
export default ValutionBookHistory;
