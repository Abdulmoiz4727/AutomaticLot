import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from "react-native";
import React, { useState, useEffect } from "react";
import AntDesign from "react-native-vector-icons/AntDesign";
import AppColors from "../../Designables/AppColors";
import { Constants } from "../Constant";
import { fetchDataGetApi } from "../Api";
import { API } from "../Constant";
import AppUtils from "../../Helpers/AppUtils";
import CachedImage from "../../Helpers/CachedImage";
import Indicator from "../../Helpers/Indicator";
const Files = ({ route, navigation }) => {
  const [currentView, setCurrentView] = useState("");
  const [token, setToken] = useState(null); // Store token in state
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      fetchDataFromApi(token);
    };
    fetchTokenAndData();
  }, []);

  const fetchDataFromApi = async (token) => {
    const id = route.params?.id || "";
    try {
      const requestBody = {
        inventoryId: id,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryFile,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;

          setResponseData(responseDataVal);
          setDataVal(responseDataVal.items);
          //  console.log(responseData)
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
  const handleSlideShowPress = (index, type) => {
    console.log(index);
    if (responseData.data[`${type}`].length > 0) {
      navigation.navigate("Slideshow", {
        images: responseData.data[`${type}`], // Pass the array of picked images
        initialIndex: index, // Pass the index of the clicked image
        screen: "Files",
      });
    }
  };
  const renderImageItem = ({ item, index, type }) => (
    <TouchableOpacity
      style={styles.imageContainer}
      onPress={() => handleSlideShowPress(index, type)}
    >
      <CachedImage uri={item} style={styles.imageThumbnail} />
    </TouchableOpacity>
  );

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: AppColors.lightBlue,
        paddingTop: 20,
      }}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* CR */}
        <TouchableOpacity
          onPress={() =>
            setCurrentView(currentView == "second" ? "" : "second")
          }
        >
          <View style={styles.showbar}>
            <Text style={styles.showbartext}>
              CR Attachments (
              {responseData && responseData.data
                ? responseData.data.crCount
                : 0}
              )
            </Text>
            <AntDesign
              name={currentView == "second" ? "caretup" : "caretdown"}
              size={15}
              color={"black"}
            />
          </View>
        </TouchableOpacity>
        <View>
          {currentView == "second" ? (
            <View
              style={{
                marginHorizontal: 10,
                backgroundColor: AppColors.white,
                paddingHorizontal: 10,
                borderRadius: 5,
              }}
            >
              <FlatList
                data={responseData.data.crAttachments}
                renderItem={({ item, index }) =>
                  renderImageItem({ item, index, type: "crAttachments" })
                }
                keyExtractor={(item, index) => index.toString()}
                contentContainerStyle={styles.flatListContent}
                horizontal
                showsHorizontalScrollIndicator={false}
              />
            </View>
          ) : null}
        </View>
        {/* Title */}
        <TouchableOpacity
          onPress={() => setCurrentView(currentView == "third" ? "" : "third")}
        >
          <View style={styles.showbar}>
            <Text style={styles.showbartext}>
              Title Attachments (
              {responseData && responseData.data
                ? responseData.data.titleCount
                : 0}
              )
            </Text>
            <AntDesign
              name={currentView == "third" ? "caretup" : "caretdown"}
              size={15}
              color={"black"}
            />
          </View>
        </TouchableOpacity>
        <View>
          {currentView == "third" ? (
            <View
              style={{
                marginHorizontal: 10,
                backgroundColor: AppColors.white,
                paddingHorizontal: 10,
                borderRadius: 5,
              }}
            >
              <FlatList
                data={responseData.data.titleAttachments}
                renderItem={({ item, index }) =>
                  renderImageItem({ item, index, type: "titleAttachments" })
                }
                keyExtractor={(item, index) => index.toString()}
                contentContainerStyle={styles.flatListContent}
                horizontal
                showsHorizontalScrollIndicator={false}
              />
            </View>
          ) : null}
        </View>
        {/* Cost */}
        <TouchableOpacity
          onPress={() =>
            setCurrentView(currentView == "fourth" ? "" : "fourth")
          }
        >
          <View style={styles.showbar}>
            <Text style={styles.showbartext}>
              Cost Attachments (
              {responseData && responseData.data
                ? responseData.data.costCount
                : 0}
              )
            </Text>
            <AntDesign
              name={currentView == "fourth" ? "caretup" : "caretdown"}
              size={15}
              color={"black"}
            />
          </View>
        </TouchableOpacity>
        <View>
          {currentView == "fourth" ? (
            <View
              style={{
                marginHorizontal: 10,
                backgroundColor: AppColors.white,
                paddingHorizontal: 10,
                borderRadius: 5,
              }}
            >
              <FlatList
                data={responseData.data.costAttachments}
                renderItem={({ item, index }) =>
                  renderImageItem({ item, index, type: "costAttachments" })
                }
                keyExtractor={(item, index) => index.toString()}
                contentContainerStyle={styles.flatListContent}
                horizontal
                showsHorizontalScrollIndicator={false}
              />
            </View>
          ) : null}
        </View>
        {/* Ro */}
        <TouchableOpacity
          onPress={() =>
            setCurrentView(currentView == "fiveth" ? "" : "fiveth")
          }
        >
          <View style={styles.showbar}>
            <Text style={styles.showbartext}>
              Ro Attachments (
              {responseData && responseData.data
                ? responseData.data.roCount
                : 0}
              )
            </Text>
            <AntDesign
              name={currentView == "fiveth" ? "caretup" : "caretdown"}
              size={15}
              color={"black"}
            />
          </View>
        </TouchableOpacity>
        <View>
          {currentView == "fiveth" ? (
            <View
              style={{
                marginHorizontal: 10,
                backgroundColor: AppColors.white,
                paddingHorizontal: 10,
                borderRadius: 5,
              }}
            >
              <FlatList
                data={responseData.data.roAttachments}
                renderItem={({ item, index }) =>
                  renderImageItem({ item, index, type: "roAttachments" })
                }
                keyExtractor={(item, index) => index.toString()}
                contentContainerStyle={styles.flatListContent}
                horizontal
                showsHorizontalScrollIndicator={false}
              />
            </View>
          ) : null}
        </View>
        {/* Ro Parts */}
        <TouchableOpacity
          onPress={() => setCurrentView(currentView == "sixth" ? "" : "sixth")}
        >
          <View style={styles.showbar}>
            <Text style={styles.showbartext}>
              Ro Parts Attachments (
              {responseData && responseData.data
                ? responseData.data.roPartCount
                : 0}
              )
            </Text>
            <AntDesign
              name={currentView == "sixth" ? "caretup" : "caretdown"}
              size={15}
              color={"black"}
            />
          </View>
        </TouchableOpacity>
        <View>
          {currentView == "sixth" ? (
            <View
              style={{
                marginHorizontal: 10,
                backgroundColor: AppColors.white,
                paddingHorizontal: 10,
                borderRadius: 5,
              }}
            >
              <FlatList
                data={responseData.data.roPartAttachments}
                renderItem={({ item, index }) =>
                  renderImageItem({ item, index, type: "roPartAttachments" })
                }
                keyExtractor={(item, index) => index.toString()}
                contentContainerStyle={styles.flatListContent}
                horizontal
                showsHorizontalScrollIndicator={false}
              />
            </View>
          ) : null}
        </View>
      </ScrollView>
      {/* <TouchableOpacity style={styles.button}>
        <Text style={styles.btntext}>SAVE AND NEXT</Text>
      </TouchableOpacity> */}
      {loading && Indicator()}
    </View>
  );
};

const styles = StyleSheet.create({
  showbartext: {
    fontSize: 18,
    fontFamily: "LatoBold",
    color: AppColors.black,
  },
  showbar: {
    flexDirection: "row",
    height: 56,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginVertical: 5,
    marginHorizontal: 10,
    backgroundColor: AppColors.white,
    borderRadius: 10,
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
  flatListContent: {
    paddingVertical: 10,
  },
  imageThumbnail: {
    marginRight: 10,
    width: 120,
    height: 120,
    borderRadius: 10,
  },
});
export default Files;
