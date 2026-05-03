import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Modal,
} from "react-native";
import React, { useState, useEffect } from "react";
import AppColors from "../../../Designables/AppColors";
import appStyles from "../../../Styles/appStyles";
import AppUtils from "../../../Helpers/AppUtils";
import { Constants } from "../../Constant";
import { fetchDataGetApi, fetchDataWithHeader } from "../../Api";
import { API } from "../../Constant";
import { AntDesign } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";
import Indicator from "../../../Helpers/Indicator";
import Entypo from "@expo/vector-icons/Entypo";
import EmptyListMessage from "../../../Helpers/EmptyListMessage";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

const CostList = ({ route, navigation }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [responseHistory, setResponseHistory] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [titlesList, setTitlesList] = useState("1");
  const isFocused = useIsFocused();
  const id = route.params?.id || "";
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
    const id = route.params?.id || "";
    try {
      const requestBody = {
        inventoryId: id,
        pageNumber: 1,
        pageSize: 10,
        type: 7,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryCostList,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setResponseData(responseDataVal);
          setDataVal(responseDataVal.items);
          console.log("cv", dataVal);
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
  const delId = dataVal[0]?.id;
  const handleDelete = async () => {
    if (dataVal[0]?.paidAmount !== null) {
      alert("Cannot delete: PaidAmount is Paid.");
      return;
    }
    const params = {
      id: delId,
    };
    const token = AppUtils.get(Constants.token);

    try {
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.DeleteInventoryCost,
        params,
        token
      );

      if (response?.success && response.status === 200) {
        const updatedDataVal = dataVal.filter((item) => item.id !== id);
        setDataVal(updatedDataVal);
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
    <View>
      <View testID="checkInView" style={styles.dashboardTable}>
        <FlatList
          data={dataVal}
          renderItem={({ item, index }) => (
            <CostCell
              key={index}
              index={index}
              value={item}
              responseData={responseData}
              navigation={navigation}
              token={token} // Pass token to CheckInCell
              setDataVal={setDataVal} // Pass setDataVal to CheckInCell
              id={id}
              handleDelete={handleDelete}
            />
          )}
          keyExtractor={(item, index) => index.toString()}
          horizontal={false}
          scrollEnabled={false}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={EmptyListMessage}
        />
      </View>
      {loading && <Indicator />}
    </View>
  );
};
const CostCell = ({ value, handleDelete }) => {
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const costType = (type) => {
    switch (type) {
      case 1:
        return "Original Cost";
      case 2:
        return "Additional Cost";
      default:
        return "Unknown Status";
    }
  };
  const expenseType = (extype) => {
    switch (extype) {
      case 0:
        return "";
      case 1:
        return "";
      case 2:
        return "Transport";
      case 3:
        return "RO/Parts";
      case 4:
        return "General";
      case 5:
        return "Non RO/Parts";
      case 6:
        return "Repair Bill";
      case 7:
        return "Order Title";
      case 8:
        return "Mailing Expense";
      default:
        return "Unknown Status";
    }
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
          justifyContent: "space-between",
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
          <Text style={[appStyles.boldLato, { fontSize: 16 }]}>Inv. Date</Text>
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 16, color: AppColors.blue, paddingLeft: 5 },
            ]}
          >
            {AppUtils.convertDateMonth(value.createdOn)}
          </Text>
        </View>
        <TouchableOpacity onPress={() => setDeleteModalVisible(true)}>
          <Entypo name="cross" size={24} color="red" />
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
            Expense:
          </Text>
          <TouchableOpacity>
            <Text
              style={{
                fontFamily: "LatoMedium",
                color: AppColors.blue,
                height: 24,
                paddingLeft: 5,
              }}
            >
              {expenseType(value.expenseTypeId)}
            </Text>
          </TouchableOpacity>
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Payee: {value.payee}/{value.payeeType}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Type: {costType(value.costTypeId)}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Inv#: {value.invoiceNo} | RO/Ref#: {value.refNo} | Inv. Amt$: $
          {value.invoiceAmount}.00
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Paid Amt$: $0.00 | Inv Img: No Image
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Note: {value.memo}
        </Text>
      </View>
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

const styles = StyleSheet.create({});
export default CostList;
