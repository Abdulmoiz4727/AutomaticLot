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
import { useIsFocused } from "@react-navigation/native";
import * as Clipboard from "expo-clipboard";
import { AntDesign } from "@expo/vector-icons";
import DropDownNew from "../../Helpers/DropDownNew";
import MultiSelectDropDown from "../../Helpers/MultiSelectDropDown";
import Checkbox from "expo-checkbox";

const TitlesScreen = ({ value, navigation }) => {
  const [token, setToken] = useState(null); // Store token in state
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const [searchField, setSearchField] = useState("");
  const [originalData, setOriginalData] = useState([]);
  const isFocused = useIsFocused();
  //pagination hooks
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [isShow, setIsShow] = useState(true);
  const [dropDown, setDropDown] = useState({
    storeId: "",
    titleStatus: "",
    vehicleStatus: [1, 3],
  });

  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      TitleFetch(token, 1);
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused, value, dropDown, isShow]);
  useEffect(() => {
    if (searchField === "") {
      setDataVal(originalData);
    } else {
      const filteredData = originalData.filter((item) => {
        const searchText = searchField.toLowerCase();
        return (
          item.make?.toLowerCase().includes(searchText) ||
          item.model?.toLowerCase().includes(searchText) ||
          item.number?.toLowerCase().includes(searchText) ||
          item.vin?.toLowerCase().includes(searchText) ||
          item.year?.toString().includes(searchText)
        );
      });
      setDataVal(filteredData);
    }
  }, [searchField, originalData]);
  const handleDropDownChange = (value, type) => {
    if (type === "vehicleStatus") {
      setDropDown((prevState) => ({ ...prevState, [type]: value }));
    } else {
      setDropDown((prevState) => ({ ...prevState, [type]: value.key }));
    }
  };
  const handleCheckboxChange = (value) => {
    setIsShow(value);
  };
  const titledropdown = [
    { key: 1, value: "Never Check In" },
    { key: 2, value: "Missing" },
    { key: 3, value: "Checked Out" },
    { key: 4, value: "Checked In" },
    { key: 5, value: "Floored" },
  ];
  const vehicledropdown = [
    { key: 1, value: "Available" },
    { key: 2, value: "Sold All" },
    { key: 3, value: "Sold Not Transf" },
    { key: 4, value: "All" },
  ];
  const TitleFetch = async (token, page) => {
    try {
      const requestBody = {
        groupId: 1,
        invId: 0,
        isTitleInfoPresent: isShow,
        pageNumber: page,
        pageSize: 5,
        storeId: dropDown.storeId || null,
        titleNo: "",
        titleStatus: dropDown.titleStatus || null,
        vehicleStatus: dropDown.vehicleStatus || [],
      };
      if (page === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      console.log("requestBody", requestBody);
      // return;
      const response = await fetchDataWithHeader(
        API.GetTitleList,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setResponseData(responseDataVal || null);
          if (page === 1) {
            setOriginalData(responseDataVal?.items || []);
            setDataVal(responseDataVal?.items || []);
          } else {
            setOriginalData((prevData) => [
              ...prevData,
              ...(responseDataVal?.items || []),
            ]);
            setDataVal((prevData) => [
              ...prevData,
              ...(responseDataVal?.items || []),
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
  // console.log("responseData", responseData.items);
  const handleLoadMore = useCallback(() => {
    console.log("has more record", responseData?.hasNextPage);
    console.log("Callback", currentPage, totalPages);
    if (currentPage >= totalPages) {
      return;
    }
    if (!loading) {
      setLoading(true);
      TitleFetch(token, currentPage + 1).finally(() => {
        setLoading(false);
      });
    }
  }, [loading, currentPage, totalPages]);
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Titles</Text>
      </View>
      <View style={{ marginBottom: 20 }}>
        <SearchBar setSearchField={setSearchField} />
      </View>
      <View
        style={{
          flexWrap: "wrap",
          flexDirection: "row",
          width: "100%",
        }}
      >
        <View style={{ width: "50%" }}>
          <DropDownNew
            label="Store"
            type={"storeId"}
            // defaultId={AppUtils.get(Constants.defualtStore)}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "storeId")
            }
            data={AppUtils.get(Constants.getStores)}
          />
        </View>
        <View style={{ width: "50%" }}>
          <DropDownNew
            key={dropDown.checkinby}
            label="Title Status"
            type={"titleStatus"}
            // defaultId={dropDown.checkinby}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "titleStatus")
            }
            data={titledropdown}
          />
        </View>
      </View>
      <View
        style={{
          flexWrap: "wrap",
          flexDirection: "row",
          width: "100%",
          alignItems: "center",
          marginHorizontal: 10,
        }}
      >
        <View style={{ width: "45%" }}>
          <MultiSelectDropDown
            name="Vehicle Status"
            data={vehicledropdown}
            onSelect={(selected) =>
              handleDropDownChange(
                selected.map((item) => item.key),
                "vehicleStatus"
              )
            }
            selectedValue={dropDown.vehicleStatus}
            hideSelectedValues={true}
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            marginHorizontal: 10,
            justifyContent: "flex-end",
            marginVertical: 5,
          }}
        >
          <Checkbox
            value={isShow}
            onValueChange={(value) => handleCheckboxChange(value)}
            color={isShow ? AppColors.blue : "gray"}
            style={{
              borderRadius: 4,
              height: 19,
              width: 19,
              borderWidth: 2,
            }}
          />
          <Text
            style={{
              fontSize: 16,
              fontFamily: "LatoBold",
              color: AppColors.purple,
              paddingLeft: 5,
            }}
          >
            Title Info
          </Text>
        </View>
      </View>
      <View testID="checkInView" style={{ flex: 1, marginBottom: 10 }}>
        <FlatList
          data={dataVal}
          renderItem={({ item, index }) => (
            <TitleCell
              key={index}
              index={index}
              value={item}
              navigation={navigation}
              token={token}
              setDataVal={setDataVal}
            />
          )}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          onEndReached={handleLoadMore}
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
const SearchBar = ({ setSearchField }) => {
  const [text, setText] = useState("");

  return (
    <View testID="Search" style={searchStyles.searchContainer}>
      <Image
        source={require("../../assets/search.png")}
        style={searchStyles.icon}
      />
      <TextInput
        style={searchStyles.input}
        placeholder="Search..."
        placeholderTextColor="#A0A0A0"
        value={text}
        onChangeText={(text) => {
          setText(text);
          setSearchField(text);
        }}
      />
      {text.length > 0 && (
        <TouchableOpacity
          onPress={() => {
            setText("");
            setSearchField("");
          }}
        >
          <Text style={{ marginHorizontal: 10, color: "#007AFF" }}>Clear</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const VerticalLine = () => {
  return (
    <View
      style={{
        borderRightWidth: 1,
        borderRightColor: AppColors.border,
        margin: 0,
      }}
    />
  );
};

const HorizentallLine = () => {
  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: AppColors.border,
        flex: 1,
        paddingVertical: 5,
      }}
    />
  );
};

const TitleCell = ({ index, value, navigation }) => {
  const copyToBoard = () => {
    Clipboard.setStringAsync(value.vin);
    Alert.alert(
      "Copied to Clipboard",
      `VIN: ${value.vin} has been copied to clipboard.`
    );
  };
  const getSegmentText = (segment) => {
    switch (segment) {
      case 1:
        return "Pre Sale";
      default:
        return "";
    }
  };
  const getStatusText = (titleStatus) => {
    switch (titleStatus) {
      case 1:
        return "never checked in";
      case 2:
        return "missing";
      case 3:
        return "Check Out";
      case 4:
        return "checked In";
      case 5:
        return "floored";
      case 6:
        return "Reorder";
      case 7:
        return "Received";
      default:
        return ""; // Fallback for unknown status codes
    }
  };
  const getStatusBackgroundColor = (titleStatus) => {
    switch (titleStatus) {
      case 1:
        return "lightgray"; // Never checked in
      case 2:
        return "pink"; // Missing
      case 3:
        return "pink"; // Missing
      case 4:
        return "lightgreen"; // Checked in
      case 5:
        return "lightgray"; // Floored
      case 6:
        return "lightgray"; // Never checked in
      case 7:
        return "lightgray"; // Never checked in
      default:
        return "transparent"; // Default color for unknown status
    }
  };
  const gettransferText = (transferStatus) => {
    switch (transferStatus) {
      case 0 || null:
        return "Start Transfer";
      case 1:
        return "Pending";
      case 2:
        return "Delayed";
      case 3:
        return "Complete";
      case 6:
        return "Document Required";

      default:
        return ""; // Fallback for unknown status codes
    }
  };
  const gettransferBackgroundColor = (transferStatus) => {
    switch (transferStatus) {
      case 0 || null:
        return "lightblue"; // Start Tranfer
      case 1:
        return "pink"; // Pending
      case 2:
        return "#FCA510"; // Dlayed
      case 3:
        return "lightgreen"; // Complete
      case 6:
        return "lightblue"; // Complete
      default:
        return "red"; // Default color for unknown status
    }
  };
  return (
    <View style={{ marginHorizontal: 10, marginVertical: 10 }}>
      <View
        style={{
          // flexDirection: "row",
          backgroundColor: AppColors.lightBlue,
          borderColor: AppColors.border,
          borderWidth: 1,
          paddingHorizontal: 15,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
          justifyContent: "center",
          gap: 5,
          paddingVertical: 10,
        }}
      >
        <View style={{ flexDirection: "row", paddingBottom: 5 }}>
          <TouchableOpacity
            style={{ flexDirection: "row", alignItems: "center" }}
            key={index}
            onPress={() => Handletitle({ index, value, navigation })}
            testID={`box${index}`}
          >
            <Text
              style={[
                appStyles.boldLato,
                { fontSize: 14, color: AppColors.blue },
              ]}
            >
              {value.year} {value.make} {value.model}
            </Text>
            {value.year && (
              <AntDesign name="edit" size={14} color={AppColors.blue} />
            )}
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: "row" }}>
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 13, marginRight: 5, color: "gray" },
            ]}
          >
            {value.vin}
          </Text>
          <TouchableOpacity onPress={copyToBoard}>
            <Image
              source={require("../../assets/document.png")}
              style={styles.documnetIcon}
            />
          </TouchableOpacity>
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
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              marginTop: 4,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={[
                appStyles.purpleLato,
                { opacity: 1, fontFamily: "LatoMedium", height: 24 },
              ]}
            >
              Title No:
            </Text>
            <TouchableOpacity
              style={{ flexDirection: "row" }}
              key={index}
              onPress={() => Handletitle({ index, value, navigation })}
              testID={`box${index}`}
            >
              <Text
                style={{
                  fontFamily: "LatoBold",
                  color: AppColors.blue,
                  height: 24,
                  paddingLeft: 5,
                }}
              >
                {value.number}
              </Text>
              {value.number && (
                <AntDesign name="edit" size={14} color={AppColors.blue} />
              )}
            </TouchableOpacity>
            {value.titleType && (
              <Text
                style={{
                  fontFamily: "LatoMedium",
                  color: AppColors.purple,
                  height: 24,
                  backgroundColor: "lightgray",
                  marginLeft: 20,
                  paddingHorizontal: 10,
                  borderRadius: 8,
                }}
              >
                {value.titleType}
              </Text>
            )}
          </View>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Stage: {getSegmentText(value.saleType)}
          </Text>
        </View>
        <View style={{ flexDirection: "row", marginVertical: 10 }}>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Availability Status:
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 1,
                fontFamily: "LatoMedium",
                height: 24,
                marginLeft: 15,
                backgroundColor: getStatusBackgroundColor(value.titleStatus),
                paddingVertical: 2,
                paddingHorizontal: 10,
                borderRadius: 8,
              },
            ]}
          >
            {getStatusText(value.titleStatus)}
          </Text>
        </View>
        <View style={{ flexDirection: "row" }}>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Transfer Status:
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 1,
                fontFamily: "LatoMedium",
                height: 24,
                marginLeft: 15,
                backgroundColor: gettransferBackgroundColor(
                  value.transferStatus
                ),
                paddingVertical: 2,
                paddingHorizontal: 10,
                borderRadius: 8,
              },
            ]}
          >
            {gettransferText(value.transferStatus)}
          </Text>
        </View>
      </View>
    </View>
  );
};
const HandleVehicle = ({ value, index, navigation }) => {
  const id = value.id;
  navigation.navigate("UpdateVehicleMain", {
    id: id,
  });
};
const Handletitle = ({ value, index, navigation }) => {
  const id = value.inventoryId;
  console.log("nbc", id);
  navigation.navigate("UpdateVehicleMain", {
    id: id,
    initialStep: 5,
  });
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  documnetIcon: {
    width: 15,
    height: 15,
    marginRight: 8,
  },
});
export default TitlesScreen;
