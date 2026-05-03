import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Image,
  FlatList,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../../../Styles/appStyles";
import BackArrow from "../../../Helpers/BackArrow";
import AppColors from "../../../Designables/AppColors";
import AppUtils from "../../../Helpers/AppUtils";
import { Constants, API } from "../../Constant";
import {
  fetchDataGetApi,
  fetchDataPostApi,
  fetchDataWithHeader,
} from "../../Api";
import { useIsFocused } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";

const TitleImage = ({ route }) => {
  const [token, setToken] = useState(null);
  const [image, setImage] = useState();
  const invId = route.params?.invId || 0;
  const titleId = route.params?.titleId || "";
  const [responseData, setResponseData] = useState();
  const [dataVal, setDataVal] = useState();
  const [loading, setLoading] = useState();
  const isFocused = useIsFocused();
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      fetchDataImageApi(token);
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused]);
  const fetchDataImageApi = async (token) => {
    try {
      const requestBody = {
        titleid: titleId,
        saletype: 1,
        pageNumber: 1,
        pageSize: 1000,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryTitleAttachments,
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
  const saveImage = async () => {
    if (!image) {
      console.log("Image is required but not provided.");
      alert("Please upload an image before saving.");
      return;
    }
    fetchDataimage(token);
  };
  const fetchDataimage = async (token) => {
    try {
      const requestBody = {
        InventoryId: invId,
        TitleId: titleId,
        SaleType: 1,
        document: image,
        attachment: "",
      };
      setLoading(true);
      console.log("fbhb", requestBody);
      //   return;
      const response = await fetchDataPostApi(
        API.AddInventoryTitleAttachments,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          Alert.alert("Alert", responseDataVal.message, [
            {
              text: "OK",
              onPress: handleNavigation,
            },
          ]);
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          alert(response.data.message);
        }
      } else {
        console.log("Response error:", response?.error);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    console.log(result);

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };
  const handleImagePress = () => {
    Alert.alert(
      "Select Option",
      "Would you like to delete the image or upload a new one?",
      [
        {
          text: "Delete",
          onPress: () => setImage(null),
          style: "destructive",
        },
        { text: "Upload New", onPress: pickImage },
        { text: "Cancel", style: "cancel" },
      ]
    );
  };
  const renderImageItem = ({ item }) => (
    <View style={styles.imageContainer}>
      <Image source={{ uri: item.ImageName }} style={styles.image} />
    </View>
  );
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Title Attachment</Text>
      </View>
      <View>
        <View style={{ marginHorizontal: 10, marginVertical: 20 }}>
          <Text style={[appStyles.headingtext, { marginBottom: 10 }]}>
            Attachment
          </Text>
          {image ? (
            <TouchableOpacity onPress={handleImagePress} style={styles.browser}>
              <Image source={{ uri: image }} style={styles.image} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={pickImage} style={styles.browser}>
              <Image
                style={{ width: 55, height: 46.67 }}
                source={require("../../../assets/image.png")}
              />
              <Text
                style={{
                  color: "#100942",
                  fontSize: 16,
                  fontFamily: "LatoRegular",
                  lineHeight: 23.92,
                  fontWeight: "700",
                  paddingTop: 20,
                  paddingBottom: 10,
                }}
              >
                UPLOAD IMAGE
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: "LatoRegular",
                  lineHeight: 19.2,
                  fontWeight: "400",
                }}
              >
                Drag & drop here or just click for Browse files.
              </Text>
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity onPress={saveImage}>
          <Text style={[styles.btns, { alignSelf: "center" }]}>SAVE</Text>
        </TouchableOpacity>
      </View>
      <View
        style={{
          borderBottomWidth: 1,
          borderBottomColor: AppColors.border,
          flex: 1,
          marginVertical: 10,
        }}
      />
      <View style={{ marginHorizontal: 10 }}>
        <FlatList
          data={dataVal}
          keyExtractor={(item) => item.Id.toString()}
          renderItem={renderImageItem}
          contentContainerStyle={styles.imageList}
          horizontal
          showsHorizontalScrollIndicator={false}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  browser: {
    width: "100%",
    height: 251,
    backgroundColor: "white",
    borderWidth: 1,
    borderRadius: 16.96,
    borderStyle: "dashed",
    borderColor: "rgba(66, 133, 244, 0.52)",
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    textAlign: "center",
  },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: 17,
  },
  btns: {
    backgroundColor: AppColors.blue,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginVertical: 10,
    color: "white",
    borderRadius: 10,
    marginHorizontal: 5,
    fontFamily: "LatoBold",
  },
  imageContainer: {
    marginBottom: 20,
    alignItems: "center",
    marginLeft: 10,
  },
  image: {
    width: 150,
    height: 150,
    borderRadius: 10,
    marginBottom: 10,
  },
});
export default TitleImage;
