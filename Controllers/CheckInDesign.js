import React from "react";
import {
  Text,
  View,
  TextInput,
  Image,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../Styles/appStyles";
import AppColors from "../Designables/AppColors";

const CheckInDesign = ({ passedValue, response }) => {
  return <CheckInView value={passedValue} response={response} />;
};

const CheckInView = ({ value, response, loadingMore, handleLoadMore }) => {
  var dataVal = [];
  var heading = "";
  if (value === "checkin") {
    // dataVal = response.items;
    heading = "Check In/Scan";
  } else {
    // dataVal = response.items;
    heading = "Condition Reportsss";
  }

  return (
    <>
      <Text style={[appStyles.boldLato, { marginTop: 30 }]}> {heading}</Text>

      <View
        testID="mainBox"
        style={{
          marginTop: 18,
          borderWidth: 1,
          borderColor: AppColors.border,
          borderRadius: 16,
        }}
      >
        <View testID="topBlueBox" style={Styles.topContent}>
          <TopBlueBox response={response} />
          <HorizentallLine />
          <BottomBlueBox />
        </View>
        <View testID="checkInView" style={Styles.dashboardTable}>
          {response && (
            <FlatList
              data={response?.items}
              renderItem={({ item, index }) => (
                <CheckInCell key={index} index={index} value={item} />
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
          )}
        </View>
      </View>
    </>
  );
};
const TopBlueBox = ({ response }) => {
  return (
    <View style={Styles.topBlueBox}>
      <Text style={[appStyles.mediumLato, { opacity: 0.6, fontSize: 16 }]}>
        TOTAL: {response?.totalCount}
      </Text>
      {/* <View style={Styles.buttonBoxMain}>
        <View testID="download" style={Styles.buttonBox}>
          <VerticalLine />
          <TouchableOpacity onPress={() => HandleDownload()}>
            <Image
              source={require("../assets/download.png")}
              style={Styles.InnerButtonImg}
            />
          </TouchableOpacity>
        </View>
        <View testID="download" style={Styles.buttonBox}>
          <VerticalLine />
          <TouchableOpacity onPress={() => HandleDownload()}>
            <Image
              source={require("../assets/print.png")}
              style={Styles.InnerButtonImg}
            />
          </TouchableOpacity>
        </View>
        <View testID="download" style={Styles.buttonBox}>
          <VerticalLine />
          <TouchableOpacity onPress={() => HandleDownload()}>
            <Image
              source={require("../assets/scan2.png")}
              style={Styles.InnerButtonImg}
            />
          </TouchableOpacity>
        </View>
      </View> */}
    </View>
  );
};
const BottomBlueBox = () => {
  return (
    <View style={Styles.bottomBlueBox}>
      <Text style={[Styles.lightLbl, { width: 83 }]}>Store</Text>
      <Text style={[Styles.lightLbl, { width: 128 }]}>Check In</Text>
      <Text style={[Styles.lightLbl, { width: 50 }]}>VIN</Text>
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
      }}
    />
  );
};

const CheckInCell = ({ index, value }) => {
  return (
    <TouchableOpacity
      key={index}
      onPress={() => HandleButtonClick({ index, value })}
      testID={`box${index}`}
      style={Styles.tableBox}
    >
      <View>
        {/* <View style={[Styles.contentContainer, { alignContent: "center" }]}> */}

        <View style={Styles.textTableContainer}>
          <Text style={[appStyles.mediumLato, { opacity: 0.6, fontSize: 14 }]}>
            {value.storeCode}
          </Text>
          <Text
            style={[
              appStyles.mediumLato,
              { opacity: 0.6, fontFamily: "LatoMedium" },
            ]}
          >
            12-01-2023
          </Text>
          <View style={{ flexDirection: "row" }}>
            <Image
              source={require("../assets/document.png")}
              style={Styles.imageStyle}
            />
            <Text
              style={[
                appStyles.mediumLato,
                { opacity: 0.6, fontFamily: "LatoMedium", marginLeft: 6 },
              ]}
            >
              1G1YY2D7XK5112107
            </Text>
          </View>
        </View>

        {/* </View> */}
      </View>
    </TouchableOpacity>
  );
};
const HandleDownload = () => {};
const HandleButtonClick = ({ value, index }) => {
  console.log(`Index ${index} clicked`);
  console.log(`Button ${value} clicked`);
  // Add your specific actions for each button click
};

const Styles = StyleSheet.create({
  textTableContainer: {
    flexDirection: "row",
    marginHorizontal: 11,
    justifyContent: "space-between",
    flex: 1,
    marginVertical: 23,
  },
  dashboardTable: {
    backgroundColor: AppColors.clear,
    height: "auto",
    //   padding: 8,
    borderWidth: 0,
    //    borderColor: "#4285F4",
    borderRadius: 0,
  },
  imageStyle: {
    width: 15,
    height: 17,
  },
  topContent: {
    backgroundColor: AppColors.lightBlue,
    height: 96,
    borderTopStartRadius: 16,
    borderTopEndRadius: 16,
  },
  tableBox: {
    //  flex: 0,
  },
  topBlueBox: {
    flexDirection: "row",
    height: 60,
    marginLeft: 11,
    alignItems: "center",

    //  justifyContent: "center",
  },
  bottomBlueBox: {
    flexDirection: "row",
    height: 36,
    marginLeft: 11,
    alignItems: "center",

    //  alignItems: "center",

    //    justifyContent: "space-between",
  },
  InnerButtonImg: {
    width: 20,
    height: 20,
    marginHorizontal: 18,
    marginVertical: 20,
    // justifyContent: "center",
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
    textAlign: "left",
  },
});

export default CheckInDesign;
