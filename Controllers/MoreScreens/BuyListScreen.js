import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  ActivityIndicator,
  StatusBar,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import BackArrow from "../../Helpers/BackArrow";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../../Styles/appStyles";
import AppColors from "../../Designables/AppColors";
import AppUtils from "../../Helpers/AppUtils";
import { Constants, API } from "../Constant";
import { fetchDataWithHeader } from "../Api";
import Indicator from "../../Helpers/Indicator";
import DropDownNew from "../../Helpers/DropDownNew";
import searchStyles from "../../Styles/searchStyles";
import EmptyListMessage from "../../Helpers/EmptyListMessage";
import { useFocusEffect } from "@react-navigation/native";
const BuyListScreen = ({ value, navigation }) => {
  const [token, setToken] = useState(null); // Store token in state
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const [storeId, setStoreId] = useState(null);
  const [searchText, setSearchText] = useState();
  //pagination hooks
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  useFocusEffect(
    useCallback(() => {
      StatusBar.setBarStyle("dark-content");
      const fetchTokenAndData = async () => {
        const token = await AppUtils.get(Constants.token);
        setToken(token);
        BuyListFetch(token, 1);
      };
      fetchTokenAndData();
    }, [value, storeId, searchText])
  );

  const BuyListFetch = async (token, page) => {
    try {
      const requestBody = {
        empId: null,
        pageNumber: page,
        pageSize: 10,
        priority: null,
        search: searchText ?? "",
        storeId: storeId ?? null,
      };
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.GetBuyInventoryList,
        requestBody,
        token
      );

      if (response?.success && response.status === 200) {
        const responseDataVal = response.data;
        console.log("ressss", responseDataVal);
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
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Buy List</Text>
      </View>
      <SearchBar setSearchText={setSearchText} setStoreId={setStoreId} />
      <View>
        <TouchableOpacity
          onPress={() => navigation.navigate("AddBuyList")}
          style={styles.btn}
        >
          <Text style={styles.btntext}>ADD</Text>
        </TouchableOpacity>
      </View>
      <View testID="checkInView" style={styles.dashboardTable}>
        <FlatList
          data={dataVal}
          renderItem={({ item, index }) => (
            <BuyListCell
              key={index}
              index={index}
              value={item}
              navigation={navigation}
              token={token} // Pass token to CheckInCell
              setDataVal={setDataVal} // Pass setDataVal to CheckInCell
            />
          )}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
          ListEmptyComponent={EmptyListMessage}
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
            defaultId={null}
            onSelectionChange={(value) => setStoreId(value.key)}
            data={AppUtils.get(Constants.getStores)}
            containerStyle={styles.customDropDownStyle}
          />
        </View>
      </View>
    </>
  );
};
const BuyListCell = ({ index, value, navigation }) => {
  return (
    <View style={{ marginHorizontal: 10, marginVertical: 10 }}>
      <TouchableOpacity
        key={index}
        onPress={() => HandleButtonClick({ index, value, navigation })}
        testID={`box${index}`}
      >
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
          <Text style={[appStyles.boldLato, { fontSize: 16 }]}>
            Veh Info: {value.YearFrom} - {value.YearTo} | {value.Make}{" "}
            {value.Model} {value.FK_BodyTypeId}
          </Text>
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
              Store:
            </Text>
            <Text
              style={{
                fontFamily: "LatoMedium",
                color: AppColors.blue,
                height: 24,
                paddingLeft: 5,
              }}
            >
              {value.StoreCode}
            </Text>
          </View>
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
              Fav By / On:
            </Text>
            <Text
              style={{
                fontFamily: "LatoMedium",
                color: AppColors.purple,
                height: 24,
                paddingLeft: 5,
              }}
            >
              {value.EmpName} / {AppUtils.convertDateMonth(value.AddedOn)}
            </Text>
          </View>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Color: {value.Color} | Miles: {value.MilesFrom} - {value.Milesto} |
            Exact Leads: {value.ExactLeads}
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Exact In Store: {value.ExactInStores} | Similar In Store:{" "}
            {value.SimilarInStores} | Expected Units: {value.ExpUnits}
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Refill Units: {value.ReFill} | Exact In Group: {value.ExactInGroup}{" "}
            | Sold Units: {value.SoldUnits}
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );
};
const HandleButtonClick = ({ value, index, navigation }) => {
  const id = value.Id;
  navigation.navigate("AddBuyList", {
    id: id,
  });
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  btn: {
    marginHorizontal: 20,
  },
  btntext: {
    backgroundColor: "#4285F4",
    color: "white",
    fontSize: 14,
    fontFamily: "LatoSemibold",
    fontWeight: "600",
    paddingHorizontal: 15,
    paddingVertical: 10,
    alignSelf: "flex-end",
    borderRadius: 10,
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
  dashboardTable: {
    flex: 1,
    backgroundColor: AppColors.clear,
    height: "auto",
    //   padding: 8,
    borderWidth: 0,
    //    borderColor: "#4285F4",
    borderRadius: 0,
  },
});
export default BuyListScreen;
