import React, { useState, useRef, useEffect } from "react";
import {
  Text,
  View,
  TextInput,
  Image,
  StyleSheet,
  TouchableOpacity,
  Animated,
  FlatList,
  ActivityIndicator,
  Alert,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../Styles/appStyles";
import AppColors from "../Designables/AppColors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AntDesign from "@expo/vector-icons/AntDesign";
import { fetchDataGetApi, fetchDataPostApi } from "./Api";
import AppUtils from "../Helpers/AppUtils";
import { Constants, API } from "./Constant";
import axios from "axios";
import * as Clipboard from "expo-clipboard";
const InventoryDesign = ({
  passedValue,
  response,
  onLoadMore,
  currentPage,
  totalPage,
  navigation,
  setResponseData,
  fetchDataFromApi,
}) => {
  if (!response || !response.items) {
    // console.log("Response or items array is null or undefined");
    // Handle the case when response is null or undefined
    return null; // or render a loading indicator or an error message
  }

  var dataVal = [];
  var heading = "";
  if (passedValue === "inventory") {
    dataVal = response.items;
    // heading = "Vehicle List";
  } else {
    dataVal = response.items;
    heading = "Inventory";
  }

  return (
    <>
      <Text style={[appStyles.boldLato, { marginLeft: -4 }]}> {heading}</Text>
      <View
        testID="mainBox"
        style={{ marginTop: 18, marginBottom: 8, paddingBottom: 100 }}
      >
        <View testID="InventoryView" style={appStyles.dashboardTable}>
          <FlatList
            data={dataVal}
            renderItem={({ item, index }) => (
              <InventoryCell
                key={index}
                index={index}
                value={item}
                navigation={navigation}
                setResponseData={setResponseData}
                fetchDataFromApi={fetchDataFromApi}
              />
            )}
            keyExtractor={(item, index) => index.toString()}
            onEndReachedThreshold={0.1}
            initialNumToRender={10}
            horizontal={false}
            scrollEnabled={true}
            showsVerticalScrollIndicator={false}
            onEndReached={onLoadMore}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            ListFooterComponent={
              passedValue === "dashboard" ? null : (
                <LoadMoreIndicator
                  totalPage={response.totalPages}
                  currentPage={currentPage}
                />
              )
            }
          />
        </View>
      </View>
    </>
  );
};
const InventoryCell = ({
  index,
  value,
  navigation,
  setResponseData,
  fetchDataFromApi,
}) => {
  const item = value;
  const vin = item.vin;
  let imgUrl = item.imageURL;
  if (!imgUrl) {
    imgUrl = require("../assets/car1.png");
  }

  const [loading, setLoading] = useState(false);
  const [isFavourite, setIsFavourite] = useState(item.isFavourite || false); // Initialize with the item's favorite status
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);
  const copyToBoard = () => {
    Clipboard.setStringAsync(value.vin);
    Alert.alert(
      "Copied to Clipboard",
      `VIN: ${value.vin} has been copied to clipboard.`
    );
  };
  const itemId = item.id;
  const handleFavourite = async (itemId) => {
    if (!item) {
      console.log("Item is undefined, cannot proceed.");
      return;
    }
    const token = AppUtils.get(Constants.token);
    const params = {
      invId: itemId,
      make: item.make,
      model: item.model,
      year: item.year,
      isFavourite: !isFavourite,
    };

    try {
      setLoading(true);
      const response = await fetchDataGetApi(
        API.MakeFavouriteInventory,
        params,
        token
      );
      console.log("API Response:", response);
      if (response?.success && response.status === 200) {
        setIsFavourite(!isFavourite);
      } else {
        alert(response?.data?.message || "Failed to update favorite status.");
      }
    } catch (error) {
      console.log("Error updating favorite status:", error);
    } finally {
      setLoading(false);
    }
  };
  const [permissions, setPermissions] = useState([]);

  useEffect(() => {
    const fetchPermissions = async () => {
      const perms = await AppUtils.get(Constants.Permissions);
      setPermissions(perms || []);
    };
    fetchPermissions();
  }, []);
  // console.log("permissions........", permissions);
  const handleDelete = async () => {
    if (!permissions.includes("DeleteVehicle")) {
      alert("You are not authorized to Delete the Vehicle.");
      return;
    }
    const token = AppUtils.get(Constants.token);
    const params = { id: itemId };
    console.log("uukh", params);
    try {
      setLoading(true);
      const response = await fetchDataGetApi(
        API.DeleteInventory,
        params,
        token
      );
      if (response?.success && response.status === 200) {
        setDeleteModalVisible(false);
        if (
          response?.data?.message ===
          "Can not delete vehicle if Cost records are present."
        ) {
          alert(response.data.message);
        } else if (
          response?.data?.message !== "Inventory delete successfully"
        ) {
          fetchDataFromApi(1);
        }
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
    <TouchableOpacity
      key={index}
      onPress={() => HandleButtonClick({ index, value, navigation })}
      testID={`box${index}`}
      style={appStyles.tableBox}
    >
      {/* <View> */}
      <View style={[appStyles.contentContainer, { alignContent: "center" }]}>
        <Image
          source={typeof imgUrl === "string" ? { uri: imgUrl } : imgUrl}
          style={appStyles.tableIcon}
        />
        <View style={appStyles.textTableContainer}>
          <Text style={[appStyles.boldLato, { fontSize: 16 }]}>
            {item.milesIn >= "5000" ? "(U)" : "(N)"} {item.year} {item.make}
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 0.6, fontFamily: "LatoMedium" },
            ]}
          >
            {item.model} {item.trim}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={[appStyles.mediumLato, { opacity: 0.6 }]}>
              VIN: {value.vin}
            </Text>
            <TouchableOpacity onPress={copyToBoard}>
              <Image
                source={require("../assets/document.png")}
                style={{ width: 15, height: 15, marginLeft: 8 }}
              />
            </TouchableOpacity>
          </View>

          <View testID="forRowDirection" style={appStyles.tableInnerContainer}>
            <View style={appStyles.blueBullet}>
              <Text
                style={[
                  appStyles.purpleLato,
                  {
                    opacity: 0.6,
                    fontFamily: "LatoRegular",
                    marginHorizontal: 8,
                    fontSize: 12,
                  },
                ]}
              >
                {item.storeCode} {item.stockNo}
              </Text>
            </View>
            <View style={appStyles.darkBlueBullet}>
              <Text
                style={{
                  fontFamily: "LatoRegular",
                  fontSize: 12,
                  marginHorizontal: 8,
                  color: "#fff",
                }}
              >
                CR:{item.crPercentage}%
              </Text>
            </View>
            <View>
              <Text
                style={{
                  fontFamily: "LatoRegular",
                  fontSize: 14,
                  marginHorizontal: 0,
                  color: AppColors.purple,
                }}
              >
                No
              </Text>
            </View>
          </View>
        </View>
        <View
          style={{
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <TouchableOpacity onPress={() => handleFavourite(item.invId)}>
            <AntDesign
              name={isFavourite === true ? "heart" : "hearto"}
              size={18}
              color={isFavourite === true ? "#FDD017" : AppColors.blue}
            />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setDeleteModalVisible(true)}>
            <MaterialIcons name="delete-outline" size={24} color="red" />
          </TouchableOpacity>
        </View>
      </View>
      {/* </View> */}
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
              <TouchableOpacity onPress={handleDelete}>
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
    </TouchableOpacity>
  );
};
const HandleButtonClick = ({ value, index, navigation }) => {
  console.log(`Index ${index} clicked`);
  console.log(`Button ${value.id} clicked`);
  const id = value.id;
  navigation.navigate("UpdateVehicleMain", {
    id: id,
    myVariable: "Hello, Testing!",
  });
};
const LoadMoreIndicator = ({ totalPage, currentPage }) => {
  if (totalPage !== currentPage && totalPage > 0) {
    return (
      <View style={{ alignItems: "center", marginVertical: 10 }}>
        <ActivityIndicator size="small" color="#0000ff" />
        <Text>Loading more...</Text>
      </View>
    );
  } else {
    console.log("end of the list");
    return null;
  }
};

export default InventoryDesign;
