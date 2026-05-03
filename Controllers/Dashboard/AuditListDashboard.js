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

const AuditListDashboard = ({ route, navigation }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const isFocused = useIsFocused();
  const id = route.params?.id || "";
  const dashboardStatusAudit = route.params?.dashboardStatusAudit;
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
        dashboardStatus: dashboardStatusAudit,
        from: route.params.startDate || defaultStartDate,
        pageNumber: page,
        pageSize: 10,
        storeId: route.params.storeId,
        to: route.params.endDate || defaultEndDate,
        groupId: 1,
      };
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await fetchDataWithHeader(
        API.GetAllInventoryAuditSummary,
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
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Audit</Text>
        {dashboardStatusAudit && (
          <Text style={appStyles.headingtext}>
            (
            {
              {
                2: "InProgress",
                3: "Complete",
                4: "Voided",
              }[dashboardStatusAudit]
            }
            )
          </Text>
        )}
      </View>
      <View style={{ flex: 1 }}>
        <FlatList
          data={dataVal}
          renderItem={({ item, index }) => (
            <AuditListCell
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
const AuditListCell = ({ value, navigation }) => {
  const id = value.id;
  const formatDate = (date) => {
    if (!date || isNaN(new Date(date).getTime())) {
      return ""; // Return "null" if the date is invalid
    }
    return AppUtils.convertDateMonth(date);
  };
  return (
    <View style={{ marginHorizontal: 10, marginVertical: 5 }}>
      <TouchableOpacity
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
        onPress={() => navigation.navigate("InventoryAudit", { id: id })}
      >
        <View
          style={{
            flexDirection: "row",
          }}
        >
          <Text style={[appStyles.boldLato, { fontSize: 16 }]}>
            Store Code:
          </Text>
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 16, color: AppColors.blue, paddingLeft: 5 },
            ]}
          >
            {value.storeCode}
          </Text>

          {value.storeCode && (
            <AntDesign name="edit" size={14} color={AppColors.blue} />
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
            Started On:{" "}
          </Text>

          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            {AppUtils.convertDateMonth(value.startedOn)}
          </Text>
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Comp On: {formatDate(value.completedOn)}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            {
              opacity: 1,
              fontFamily: "LatoBold",
              height: 24,
              fontSize: 16,
              color: AppColors.blue,
            },
          ]}
        >
          Meta Data
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          All: {value.total} | Scanned : {value.scannedInventories}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            {
              opacity: 1,
              fontFamily: "LatoBold",
              height: 24,
              fontSize: 16,
              color: AppColors.blue,
            },
          ]}
        >
          Audit Status
        </Text>
        <View style={{ flexDirection: "row" }}>
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 1,
                fontFamily: "LatoMedium",
                height: 24,
                color: "#FFDE21",
                marginRight: 5,
              },
            ]}
          >
            Nvr ChkIn - {value.neverCheckIn}
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            | Present - {value.bgPresents} | CheckOut - {value.checkedOut}
          </Text>
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24, color: "red" },
          ]}
        >
          Missing - {value.missing} | Orphan - {value.orphans} | Displaced -
          {value.displace}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Service - {value.serviceInventories} | Appraisal - {value.appraisals}{" "}
          | Employee -{value.employeeVehicles}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            {
              opacity: 1,
              fontFamily: "LatoBold",
              height: 24,
              fontSize: 16,
              color: AppColors.blue,
            },
          ]}
        >
          Critical Data
        </Text>
        <View style={{ flexDirection: "row" }}>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Sold - {value.sold} |
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 1,
                fontFamily: "LatoMedium",
                height: 24,
                marginLeft: 4,
                color: "red",
              },
            ]}
          >
            BG Missing - {value.missing} | In-OP - {value.inOps} | Offline -{" "}
            {value.offLineInventories}
          </Text>
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24, color: "red" },
          ]}
        >
          Not Retail Ready - {value.retails}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Online/Not Ready - {value.online_NotReady} | Offline/Ready -{" "}
          {value.offline_Ready}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            {
              opacity: 1,
              fontFamily: "LatoBold",
              height: 24,
              fontSize: 16,
              color: AppColors.blue,
            },
          ]}
        >
          Audit CR Issues
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Body - {value.bodyIssues} | Interior - {value.interiorIssue} |
          Mechanical -{value.mechIssues}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Glass - {value.glassIssues} | Tire/Wheel - {value.tireWheelIssues} |
          Needs Detail -{value.needsDetailings}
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
export default AuditListDashboard;
