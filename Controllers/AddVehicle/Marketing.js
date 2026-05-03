import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Image,
  ScrollView,
  PanResponder,
} from "react-native";
import React, { useRef, useState } from "react";
import AppColors from "../../Designables/AppColors";
import appStyles from "../../Styles/appStyles";
import { Ionicons } from "@expo/vector-icons";

const Marketing = ({ navigation }) => {
  const scrollViewRef = useRef(null);
  const [dataVal, setDataVal] = useState([]);

  const handleSwipeRight = () => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({ x: 0, animated: true });
    }
  };

  // Create a PanResponder for swipe gestures
  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // Return true if horizontal movement is detected
        return Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
      },
      onPanResponderMove: (evt, gestureState) => {
        // Handle movement for horizontal swipe
        if (gestureState.dx > 50) {
          // Swipe right
          handleSwipeRight();
        } else if (gestureState.dx < -50) {
          // Swipe left
          handleSwipeLeft();
        }
      },
    })
  ).current;
  return (
    <View style={{ backgroundColor: AppColors.white }}>
      <View
        style={{
          marginVertical: 18,
          marginHorizontal: 10,
          borderRadius: 10,
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          ref={scrollViewRef}
          {...panResponder.panHandlers}
        >
          <View testID="checkInView" style={styles.dashboardTable}>
            <FlatList
              data={dataVal}
              ListHeaderComponent={() => (
                <View>
                  <BottomBlueBox />
                </View>
              )}
              renderItem={({ item, index }) => (
                <MarketingCell
                  key={index}
                  index={index}
                  value={item}
                  responseData={responseData}
                  navigation={navigation}
                  token={token} // Pass token to CheckInCell
                  setDataVal={setDataVal} // Pass setDataVal to CheckInCell
                  id={id}
                />
              )}
              keyExtractor={(item, index) => index.toString()}
              horizontal={false}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => (
                <View
                  style={{
                    borderColor: AppColors.border,
                    backgroundColor: AppColors.border,
                    borderWidth: 0.5,
                  }}
                />
              )}
            />
          </View>
        </ScrollView>
      </View>
      {/* SocialMedia */}
      <View
        style={{
          marginVertical: 18,
          marginHorizontal: 10,
          borderRadius: 10,
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          ref={scrollViewRef}
          {...panResponder.panHandlers}
        >
          {dataVal.length > 0 ? (
            <View testID="checkInView" style={styles.dashboardTable}>
              <FlatList
                data={dataVal}
                ListHeaderComponent={() => (
                  <View>
                    <BottomSocialMedia />
                  </View>
                )}
                renderItem={({ item, index }) => (
                  <MarketingCell
                    key={index}
                    index={index}
                    value={item}
                    responseData={responseData}
                    navigation={navigation}
                    token={token} // Pass token to CheckInCell
                    setDataVal={setDataVal} // Pass setDataVal to CheckInCell
                    id={id}
                  />
                )}
                keyExtractor={(item, index) => index.toString()}
                horizontal={false}
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
                ItemSeparatorComponent={() => (
                  <View
                    style={{
                      borderColor: AppColors.border,
                      backgroundColor: AppColors.border,
                      borderWidth: 0.5,
                    }}
                  />
                )}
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
        </ScrollView>
      </View>
      {/* Inventory */}
      <View
        style={{
          marginVertical: 18,
          marginHorizontal: 10,
          borderRadius: 10,
        }}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          ref={scrollViewRef}
          {...panResponder.panHandlers}
        >
          <View testID="checkInView" style={styles.dashboardTable}>
            <FlatList
              data={dataVal}
              ListHeaderComponent={() => (
                <View>
                  <BottomInventory />
                </View>
              )}
              renderItem={({ item, index }) => (
                <MarketingCell
                  key={index}
                  index={index}
                  value={item}
                  responseData={responseData}
                  navigation={navigation}
                  token={token} // Pass token to CheckInCell
                  setDataVal={setDataVal} // Pass setDataVal to CheckInCell
                  id={id}
                />
              )}
              keyExtractor={(item, index) => index.toString()}
              horizontal={false}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => (
                <View
                  style={{
                    borderColor: AppColors.border,
                    backgroundColor: AppColors.border,
                    borderWidth: 0.5,
                  }}
                />
              )}
            />
          </View>
        </ScrollView>
      </View>
    </View>
  );
};
const BottomBlueBox = () => {
  return (
    <View style={styles.bottomBlueBox}>
      <Text style={[styles.lightLbl, { width: 80 }]}>Status</Text>
      <Text style={[styles.lightLbl, { width: 120 }]}>Opp ID/Storeo</Text>
      <Text style={[styles.lightLbl, { width: 130 }]}>Customer Name</Text>
      <Text style={[styles.lightLbl, { width: 80 }]}>Cell No</Text>
      <Text style={[styles.lightLbl, { width: 100 }]}>Email</Text>
      <Text style={[styles.lightLbl, { width: 100 }]}>Entry On</Text>
      <Text style={[styles.lightLbl, { width: 100 }]}>Modified On</Text>
      <Text style={[styles.lightLbl, { width: 120 }]}>Assigned To</Text>
      <Text style={[styles.lightLbl, { width: 150 }]}>Source Channel..</Text>
    </View>
  );
};
const BottomSocialMedia = () => {
  return (
    <View style={styles.bottomBlueBox}>
      <Text style={[styles.lightLbl, { width: 120 }]}>Vendor Name</Text>
      <Text style={[styles.lightLbl, { width: 120 }]}>Url Link</Text>
      <Text style={[styles.lightLbl, { width: 100 }]}>Added By </Text>
      <Text style={[styles.lightLbl, { width: 80 }]}>Action</Text>
    </View>
  );
};
const BottomInventory = () => {
  return (
    <View style={styles.bottomBlueBox}>
      <Text style={[styles.lightLbl, { width: 120 }]}>Vendor Name</Text>
      <Text style={[styles.lightLbl, { width: 120 }]}>Url Link</Text>
      <Text style={[styles.lightLbl, { width: 100 }]}>Added By </Text>
    </View>
  );
};
const MarketingCell = ({
  index,
  value,
  label = "Total ",
  navigation,
  responseData,
  id,
}) => {
  return (
    <TouchableOpacity
      key={index}
      onPress={() => HandleButtonClick({ index, value, navigation, id })}
      testID={`box${index}`}
      style={styles.tableBox}
    >
      <View style={styles.textTableContainer}>
        <Text
          style={[
            appStyles.mediumLato,
            {
              opacity: 0.6,
              fontFamily: "LatoMedium",
              width: 100,
              textAlign: "center",
            },
          ]}
        >
          hello
        </Text>
        <Text
          style={[
            appStyles.mediumLato,
            {
              opacity: 0.6,
              fontFamily: "LatoMedium",
              width: 100,
              textAlign: "center",
            },
          ]}
        >
          {value.number}hello
        </Text>
        <Text
          style={[
            appStyles.mediumLato,
            {
              opacity: 0.6,
              fontFamily: "LatoMedium",
              width: 80,
              textAlign: "center",
            },
          ]}
        >
          {value.stateName}
        </Text>
        <Text
          style={[
            appStyles.mediumLato,
            {
              opacity: 0.6,
              fontFamily: "LatoMedium",
              width: 80,
              textAlign: "center",
            },
          ]}
        >
          {value.status}
        </Text>
        <Text
          style={[
            appStyles.mediumLato,
            {
              opacity: 0.6,
              fontFamily: "LatoMedium",
              width: 130,
              textAlign: "center",
            },
          ]}
        >
          {value.lastOwner}
        </Text>
        <Text
          style={[
            appStyles.mediumLato,
            {
              opacity: 0.6,
              fontFamily: "LatoMedium",
              width: 100,
              textAlign: "center",
            },
          ]}
        >
          {value.attachmentCount}
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate("Status")}>
          <Text
            style={[
              appStyles.mediumLato,
              {
                opacity: 0.6,
                fontFamily: "LatoMedium",
                width: 100,
                textAlign: "center",
              },
            ]}
          >
            {value.titleStatus}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate("AddTransfer")}>
          <Text
            style={[
              appStyles.mediumLato,
              {
                opacity: 0.6,
                fontFamily: "LatoMedium",
                width: 120,
                textAlign: "center",
              },
            ]}
          >
            {value.transferCount}
          </Text>
        </TouchableOpacity>
        <View style={{ alignItems: "center", width: 100 }}>
          <TouchableOpacity style={styles.deleteButton}>
            <AntDesign name="delete" size={24} color="red" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};
const HandleButtonClick = ({ value, index, id, navigation }) => {
  // const id = value.id;
  // console.log("id", id);
  // return;
  navigation.navigate("AddTitle", {
    id: id,
  });
};
const styles = StyleSheet.create({
  textTableContainer: {
    flexDirection: "row",
    marginHorizontal: 11,
    // justifyContent: "space-between",
    flex: 1,
    marginVertical: 23,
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
    marginLeft: 11,
    alignItems: "center",
  },
  bottomBlueBox: {
    flexDirection: "row",
    height: 36,
    alignItems: "center",
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    backgroundColor: AppColors.lightBlue,
  },
  InnerButtonImg: {
    width: 20,
    height: 20,
    marginHorizontal: 18,
    marginVertical: 20,
  },
  buttonBoxMain: {
    flexDirection: "row",
    justifyContent: "flex-end",
    flex: 1,
  },
  buttonBox: {
    flexDirection: "row",
  },
  lightLbl: {
    color: "rgba(40, 4, 61, 1)",
    fontFamily: "LatoLight",
    fontSize: 15,
    opacity: 0.6,
    textAlign: "center",
  },
});
export default Marketing;
