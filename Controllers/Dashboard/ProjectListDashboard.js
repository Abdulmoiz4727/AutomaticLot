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

const ProjectListDashboard = ({ route, navigation }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const isFocused = useIsFocused();
  const id = route.params?.id || "";
  const dashboardStatusProject = route.params?.dashboardStatusProject;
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
        from: route.params.startDate || defaultStartDate,
        pageNumber: page,
        pageSize: 10,
        rawSearch: "",
        status: dashboardStatusProject,
        to: route.params.endDate || defaultEndDate,
      };
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await fetchDataWithHeader(
        API.GetTaskProjectList,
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
        <Text style={appStyles.headingtext}>Project</Text>
        {dashboardStatusProject && (
          <Text style={appStyles.headingtext}>
            ({{ 1: "Open", 2: "Closed" }[dashboardStatusProject]})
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
const AuditListCell = ({ value, navigation, dashboardStatus }) => {
  const id = value.id;
  const Getstatus = (status) => {
    switch (status) {
      case 1:
        return "Open";
      case 2:
        return "Close";
      default:
        return "Unknown Segment";
    }
  };
  const formatDate = (date) => {
    if (!date || isNaN(new Date(date).getTime())) {
      return ""; // Return "null" if the date is invalid
    }
    return AppUtils.convertDateMonth(date);
  };
  const truncateText = (text, wordLimit) => {
    const words = text.split(" ");
    if (words.length > wordLimit) {
      return words.slice(0, wordLimit).join(" ") + "...";
    }
    return text;
  };
  return (
    <View style={{ marginHorizontal: 10, marginVertical: 5 }}>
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
        <Text style={[appStyles.boldLato, { fontSize: 16 }]}>Name :</Text>
        <TouchableOpacity
          style={{ flexDirection: "row" }}
          onPress={() => navigation.navigate("AddProjects", { id: id })}
        >
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 16, color: AppColors.blue, paddingLeft: 5 },
            ]}
          >
            {value.Name}
          </Text>
          {value.Name && (
            <AntDesign name="edit" size={14} color={AppColors.blue} />
          )}
        </TouchableOpacity>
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
            Status :
          </Text>
          <Text
            style={{
              fontFamily: "LatoMedium",
              color: AppColors.blue,
              height: 24,
              paddingLeft: 5,
            }}
          >
            {Getstatus(value.Status)}
          </Text>
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          CreatedBy : {value.AddedName} | UpdatedBy :
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Start : {formatDate(value.StartTime)} | End :{" "}
          {formatDate(value.EndTime)}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Viewed On : {formatDate(value.ViewedOn)}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Modified On : {formatDate(value.ModifiedOn)}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Created On : {formatDate(value.CreatedOn)}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium" },
          ]}
        >
          Description : {truncateText(value.Description, 5)}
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
export default ProjectListDashboard;
