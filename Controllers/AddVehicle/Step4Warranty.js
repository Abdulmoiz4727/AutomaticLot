import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Modal,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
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
import CommonUtils from "../../Helpers/CommonUtils";
import EmptyListMessage from "../../Helpers/EmptyListMessage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

const Step4Warranty = ({ id, navigation }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const isFocused = useIsFocused();
  //   const id = route.params?.id || "";
  const invId = id;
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
    try {
      const requestBody = {
        invId: id,
        pageNumber: page,
        pageSize: 10,
      };
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      const response = await fetchDataGetApi(
        API.GetWarrantyList,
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
    <View>
      <TouchableOpacity
        style={{ alignSelf: "flex-end", margin: 10 }}
        onPress={() =>
          navigation.navigate("Step4AddWarrenty", { invId: invId })
        }
      >
        <Text
          style={{
            backgroundColor: AppColors.blue,
            color: "white",
            fontFamily: "LatoBold",
            paddingHorizontal: 15,
            paddingVertical: 10,
            borderRadius: 10,
          }}
        >
          Add New
        </Text>
      </TouchableOpacity>
      <View style={{ flex: 1 }}>
        <FlatList
          data={dataVal}
          renderItem={({ item, index }) => (
            <TaskListCell
              key={index}
              index={index}
              value={item}
              navigation={navigation}
              dataVal={dataVal}
              setLoading={setLoading}
              setDataVal={setDataVal}
              fetchDataFromApi={fetchDataFromApi}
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
    </View>
  );
};
const TaskListCell = ({
  value,
  navigation,
  setLoading,
  dataVal,
  setDataVal,
  fetchDataFromApi,
  invId,
}) => {
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const id = value.Id;
  const formattedDate = AppUtils.convertDate(value.ExpOn);
  const getWarrantyType = (value) => {
    switch (value) {
      case "1":
        return "Full";
      case "2":
        return "Limited";
      case "3":
        return "Power Train";
      case "4":
        return "Mentenance Plan";
      default:
        return ""; // Fallback for unknown status codes
    }
  };
  const getProviderType = (status) => {
    switch (status) {
      case "1":
        return "Manufacturer";
      case "2":
        return "3rd Party";
      case "3":
        return "Other";
      default:
        return "";
    }
  };
  const handleDelete = async () => {
    const params = {
      id: id,
    };
    console.log("dgahgc", params);
    const token = AppUtils.get(Constants.token);
    // return;
    try {
      setLoading(true);
      const response = await fetchDataGetApi(API.DeleteWarranty, params, token);

      if (response?.success && response.status === 200) {
        const updatedDataVal = dataVal.filter((item) => item.id !== id);
        setDataVal(updatedDataVal);
        setDeleteModalVisible(false);
        fetchDataFromApi(token);
      } else {
        alert(response?.data?.message || "Failed to delete item.");
      }
    } catch (error) {
      console.log("Error deleting item:", error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <View style={{ marginHorizontal: 10, marginVertical: 5 }}>
      <TouchableOpacity
        onPress={() =>
          navigation.navigate("Step4AddWarrenty", { id: id, invId: invId })
        }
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
            justifyContent: "space-between",
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={[appStyles.boldLato, { fontSize: 16 }]}>
              Added By :
            </Text>
            <Text
              style={[
                appStyles.boldLato,
                { fontSize: 16, color: AppColors.blue, paddingLeft: 5 },
              ]}
            >
              {value.AddedBy}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setDeleteModalVisible(true)}
            style={styles.deleteButton}
          >
            <MaterialIcons name="delete-outline" size={24} color="red" />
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
          <View style={{ flexDirection: "row", alignItems: "center", gap: 30 }}>
            <Text
              style={[
                appStyles.purpleLato,
                { opacity: 1, fontFamily: "LatoMedium", height: 24 },
              ]}
            >
              Type :{" "}
              <Text
                style={{
                  fontFamily: "LatoBold",
                  color: AppColors.purple,
                  height: 24,
                  paddingLeft: 5,
                }}
              >
                {getWarrantyType(value.WarrantyType)}
              </Text>
            </Text>
            <Text
              style={[
                appStyles.purpleLato,
                { opacity: 1, fontFamily: "LatoMedium", height: 24 },
              ]}
            >
              Provider :{" "}
              <Text
                style={{
                  fontFamily: "LatoBold",
                  color: AppColors.purple,
                  height: 24,
                  paddingLeft: 5,
                }}
              >
                {getProviderType(value.ProviderType)}
              </Text>
            </Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 30 }}>
            <Text
              style={[
                appStyles.purpleLato,
                { opacity: 1, fontFamily: "LatoMedium", height: 24 },
              ]}
            >
              Provider Name :{" "}
              <Text
                style={{
                  fontFamily: "LatoBold",
                  color: AppColors.purple,
                  height: 24,
                  paddingLeft: 5,
                }}
              >
                {value.ProviderName}
              </Text>
            </Text>
            <Text
              style={[
                appStyles.purpleLato,
                { opacity: 1, fontFamily: "LatoMedium", height: 24 },
              ]}
            >
              Exp. On :{" "}
              {formattedDate !== "01/01/1970" && (
                <Text
                  style={{
                    fontFamily: "LatoBold",
                    color: AppColors.purple,
                    height: 24,
                    paddingLeft: 5,
                  }}
                >
                  {formattedDate}
                </Text>
              )}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
      <Modal
        animationType="slide"
        transparent={true}
        visible={isDeleteModalVisible}
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
          }}
        >
          <View
            style={{
              backgroundColor: AppColors.lightBlue,
              padding: 20,
              borderRadius: 20,
              width: "90%",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <MaterialIcons name="delete-outline" size={22} color="red" />
              <Text style={appStyles.headingtext}>Delete Inventory</Text>
            </View>
            <Text
              style={{
                fontFamily: "LatoRegular",
                color: AppColors.purple,
                marginTop: 10,
              }}
            >
              Are you sure you want to delete this Inventory?
            </Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "flex-end",
                alignItems: "center",
                marginVertical: 10,
              }}
            >
              <TouchableOpacity onPress={() => setDeleteModalVisible(false)}>
                <Text
                  style={{
                    borderWidth: 1,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    fontFamily: "LatoRegular",
                    borderRadius: 8,
                    fontSize: 17,
                  }}
                >
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleDelete(value.id)}>
                <View
                  style={{
                    flexDirection: "row",
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    borderRadius: 8,
                    marginLeft: 10,
                    backgroundColor: "red",
                    alignItems: "center",
                  }}
                >
                  <MaterialIcons
                    name="delete-outline"
                    size={20}
                    color="white"
                  />
                  <Text
                    style={{
                      fontFamily: "LatoSemibold",
                      color: "white",
                      fontSize: 16,
                    }}
                  >
                    Delete
                  </Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
export default Step4Warranty;
