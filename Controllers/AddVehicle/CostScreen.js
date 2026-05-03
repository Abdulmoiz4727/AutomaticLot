import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Image,
  ScrollView,
  PanResponder,
  Modal,
} from "react-native";
import React, { useState, useRef, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../../Styles/appStyles";
import AppColors from "../../Designables/AppColors";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import { fetchDataGetApi, fetchDataWithHeader } from "../Api";
import { API } from "../Constant";
import { AntDesign } from "@expo/vector-icons";
import { useIsFocused } from "@react-navigation/native";
import Indicator from "../../Helpers/Indicator";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AddCostScreen from "./AddCostScreen";
import { Ionicons } from "@expo/vector-icons";

const CostScreen = ({ navigation, route, handleNextStep }) => {
  const [token, setToken] = useState(null); // Store token in state
  const id = route.params?.id || "";
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const scrollViewRef = useRef(null);
  const isFocused = useIsFocused();

  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      fetchDataFromApi(token);
      AppUtils.set("lastVendorResponse", "");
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

  const handleNavigation = () => {
    handleNextStep();
  };
  const totalcost = responseData?.originalCost + responseData?.additionalCost;
  return (
    <View style={appStyles.whiteBG}>
      <View style={{ marginHorizontal: 10, marginTop: 20, flex: 1 }}>
        <View testID="download">
          <TouchableOpacity
            style={styles.addcostbtn}
            onPress={() =>
              navigation.navigate("AddCostScreen", {
                id: route.params?.id,
              })
            }
          >
            <View
              style={{
                flexDirection: "row",
                backgroundColor: AppColors.blue,
                alignItems: "center",
                borderRadius: 5,
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}
            >
              <AntDesign name="plus" size={20} color="white" />
              <Text style={styles.Costbtn}>ADD COST</Text>
            </View>
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: "row", marginVertical: 10, gap: 15 }}>
          <Text style={[appStyles.boldLato, { fontSize: 14, color: "gray" }]}>
            Original Cost:{" "}
            <Text style={{ color: AppColors.purple }}>
              ${responseData?.originalCost.toFixed(2)}
            </Text>
          </Text>
          <Text style={[appStyles.boldLato, { fontSize: 14, color: "gray" }]}>
            Additional Cost:{" "}
            <Text style={{ color: AppColors.purple }}>
              ${responseData?.additionalCost.toFixed(2)}
            </Text>
          </Text>
        </View>
        <View style={{ marginVertical: 10 }}>
          <Text style={[appStyles.boldLato, { fontSize: 14, color: "gray" }]}>
            Total Cost:{" "}
            <Text style={{ color: AppColors.purple }}>
              ${totalcost.toFixed(2)}
            </Text>
          </Text>
        </View>
        {/* list */}
        {dataVal.length > 0 ? (
          <View testID="checkInView" style={styles.dashboardTable}>
            <FlatList
              data={dataVal}
              renderItem={({ item, index }) => (
                <CheckInCell
                  key={index}
                  index={index}
                  value={item}
                  responseData={responseData}
                  navigation={navigation}
                  token={token} // Pass token to CheckInCell
                  setDataVal={setDataVal}
                  dataVal={dataVal} // Pass setDataVal to CheckInCell
                  id={id}
                  fetchDataFromApi={fetchDataFromApi}
                  setLoading={setLoading}
                />
              )}
              keyExtractor={(item, index) => index.toString()}
              horizontal={false}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          </View>
        ) : (
          <View
            style={{
              justifyContent: "center",
              alignItems: "center",
              width: 350,
              paddingVertical: 50,
            }}
          >
            <Ionicons name="file-tray-outline" size={30} color="gray" />
            <Text style={appStyles.emptyFlatlist}>No data found</Text>
          </View>
        )}
      </View>
      {loading && <Indicator />}
      <TouchableOpacity style={styles.button} onPress={handleNavigation}>
        <Text style={styles.btntext}>SAVE AND NEXT</Text>
      </TouchableOpacity>
    </View>
  );
};
const CheckInCell = ({
  index,
  value,
  label = "Total ",
  navigation,
  id,
  dataVal,
  setDataVal,
  fetchDataFromApi,
  setLoading,
}) => {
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
  const InvAmt = `$${value.invoiceAmount.toFixed(2)}`;
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const handleDelete = async (id) => {
    if (dataVal[0]?.paidAmount !== null) {
      alert("Cannot delete: PaidAmount is Paid.");
      return;
    }
    const params = {
      id: id,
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
    <View style={{ marginVertical: 10 }}>
      <View
        style={{
          backgroundColor: AppColors.lightBlue,
          borderColor: AppColors.border,
          borderWidth: 1,
          paddingHorizontal: 10,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          alignItems: "center",
          gap: 80,
          paddingVertical: 10,
          flexDirection: "row",
        }}
      >
        <Text
          style={[appStyles.boldLato, { fontSize: 14, color: AppColors.blue }]}
        >
          {value.payee}
        </Text>
        <Text
          style={[appStyles.purpleLato, { opacity: 1, fontFamily: "LatoBold" }]}
        >
          Inv. Amt$ :{" "}
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 14, color: AppColors.blue },
            ]}
          >
            {InvAmt}
          </Text>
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
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <View
            style={{
              flexDirection: "row",
              gap: 20,
              alignItems: "center",
            }}
          >
            <Text
              style={[
                appStyles.purpleLato,
                { opacity: 1, fontFamily: "LatoMedium" },
              ]}
            >
              Type :{" "}
              <Text
                style={[
                  appStyles.boldLato,
                  { fontSize: 14, color: AppColors.purple },
                ]}
              >
                {costType(value.costTypeId)}
              </Text>
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Text
                style={[
                  appStyles.purpleLato,
                  { opacity: 1, fontFamily: "LatoMedium" },
                ]}
              >
                Expense :{" "}
              </Text>
              {value.expenseTypeId === 0 ? (
                <Text></Text>
              ) : (
                <TouchableOpacity
                  onPress={() =>
                    HandleButtonClick({ index, value, navigation, id })
                  }
                >
                  <Text
                    style={[
                      appStyles.boldLato,
                      { fontSize: 14, color: AppColors.blue },
                    ]}
                  >
                    {expenseType(value.expenseTypeId)}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
          <View>
            {value.attachmentPath ? (
              <Image
                source={{ uri: value.attachmentPath }}
                style={{ width: 40, height: 40, borderRadius: 5 }}
              />
            ) : (
              <Text
                style={[
                  appStyles.mediumLato,
                  {
                    opacity: 0.6,
                    fontFamily: "LatoMedium",
                    width: 80,
                    textAlign: "left",
                  },
                ]}
              >
                No Image
              </Text>
            )}
          </View>
        </View>
        {/* invoce */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 30,
            paddingVertical: 5,
          }}
        >
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium" },
            ]}
          >
            Inv# :{" "}
            <Text
              style={[
                appStyles.boldLato,
                { fontSize: 14, color: AppColors.purple },
              ]}
            >
              {value.invoiceNo}
            </Text>
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium" },
            ]}
          >
            Inv. Date :{" "}
            <Text
              style={[
                appStyles.boldLato,
                { fontSize: 14, color: AppColors.purple },
              ]}
            >
              {AppUtils.convertDateMonth(value.createdOn)}
            </Text>
          </Text>
        </View>
        {/* Amount */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 30,
            paddingBottom: 5,
          }}
        >
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium" },
            ]}
          >
            RO/Ref# :{" "}
            <Text
              style={[
                appStyles.boldLato,
                { fontSize: 14, color: AppColors.purple },
              ]}
            >
              {value.refNo}
            </Text>
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium" },
            ]}
          >
            Paid Amt$ :{" "}
            <Text
              style={[
                appStyles.boldLato,
                { fontSize: 14, color: AppColors.purple },
              ]}
            >
              {value.paidAmount ? `${value.paidAmount.toFixed(2)}` : "$0.00"}
            </Text>
          </Text>
        </View>
        {/* note */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            // gap: 30,
            paddingBottom: 5,
            justifyContent: "space-between",
          }}
        >
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium" },
            ]}
          >
            Note :{" "}
            <Text
              style={[
                appStyles.boldLato,
                { fontSize: 14, color: AppColors.purple },
              ]}
            >
              {value.memo}
            </Text>
          </Text>
          {/* image */}
          <TouchableOpacity
            onPress={() => setDeleteModalVisible(true)}
            style={styles.deleteButton}
          >
            <MaterialIcons name="delete-outline" size={24} color="red" />
          </TouchableOpacity>
        </View>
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
const HandleButtonClick = ({ value, index, navigation, id }) => {
  const costid = value.id;
  console.log("id", id);
  navigation.navigate("AddCostScreen", {
    costid: costid,
    id: id,
  });
};
const styles = StyleSheet.create({
  header: {
    borderBottomColor: "#BAD2FB",
    flexDirection: "row",
    alignItems: "center",
    height: 50,
    borderBottomWidth: 2,
    paddingHorizontal: 20,
  },
  headingtext: {
    fontSize: 18,
    lineHeight: 27,
    color: "black",
    paddingLeft: 10,
    fontFamily: "LatoBold",
  },
  addcostbtn: {
    alignItems: "flex-end",
  },
  Costbtn: {
    color: "white",
    fontFamily: "LatoSemibold",
    fontSize: 15,
  },
  Costbtntext1: {
    fontSize: 20,
    fontFamily: "LatoBold",
    lineHeight: 18.79,
    color: AppColors.purple,
  },
  Costbtntext2: {
    fontSize: 15,
    fontFamily: "LatoMedium",
    lineHeight: 18.79,
    color: AppColors.purple,
    opacity: 0.5,
  },
  button: {
    height: 62,
    backgroundColor: "#4285F4",
    justifyContent: "center",
    alignItems: "center",
  },
  btntext: {
    color: "white",
    fontSize: 14,
    lineHeight: 16,
  },
  textTableContainer: {
    flexDirection: "row",
    marginHorizontal: 10,
    flex: 1,
    marginVertical: 10,
    alignItems: "center",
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
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 15,
  },
  bottomBlueBox: {
    flexDirection: "row",
    height: 36,
    alignItems: "center",
    marginHorizontal: 10,
  },
  InnerButtonImg: {
    width: 20,
    height: 20,
    marginHorizontal: 18,
    marginVertical: 20,
  },
  buttonBoxMain: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flex: 1,
  },
  lightLbl: {
    color: "rgba(40, 4, 61, 1)",
    fontFamily: "LatoLight",
    fontSize: 15,
    opacity: 0.6,
    // textAlign: "center",
  },
});
export default CostScreen;
