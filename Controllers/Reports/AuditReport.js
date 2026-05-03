import {
  StyleSheet,
  Text,
  View,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
} from "react-native";
import React, { useState } from "react";
import BackArrow from "../../Helpers/BackArrow";
import { SafeAreaView } from "react-native-safe-area-context";
import AppColors from "../../Designables/AppColors";
import appStyles from "../../Styles/appStyles";

const AuditReport = ({ value }) => {
  var dataVal = [];
  var heading = "";
  if (value === "inventory") {
    dataVal = [0, 2, 3, 4, 5];
    heading = "Vehicle List";
  } else {
    dataVal = [1, 2, 3, 4, 5];
    heading = "Inventory";
  }
  console.log(dataVal);
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Audit Report</Text>
      </View>
      <SearchBar />
      <ScrollView horizontal={false} showsVerticalScrollIndicator={false}>
        <View testID="mainBox" style={{ marginHorizontal: 10 }}>
          <View testID="InventoryView" style={appStyles.dashboardTable}>
            <FlatList
              data={dataVal}
              renderItem={({ item, index }) => (
                <AuditReportCell key={index} index={index} value={item} />
              )}
              keyExtractor={(item, index) => index.toString()}
              horizontal={false}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
const SearchBar = () => {
  return (
    <>
      <View testID="Search" style={searchStyles.searchContainer}>
        <Image
          source={require("../../assets/search.png")}
          style={searchStyles.icon}
        />
        <TextInput
          style={searchStyles.input}
          placeholder="Search Product..."
          placeholderTextColor="#A0A0A0"
        />
      </View>
      <View style={{ alignItems: "center", marginTop: -15 }}>
        <TouchableOpacity style={{ width: 30, height: 30 }}>
          <Image
            source={require("../../assets/filterDown.png")}
            style={searchStyles.buttonIcon}
          />
        </TouchableOpacity>
      </View>
    </>
  );
};
const AuditReportCell = ({ index, value, label = "Total " }) => {
  return (
    <TouchableOpacity>
      <View
        style={{
          borderColor: AppColors.border,
          borderWidth: 1,
          borderRadius: 10,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            padding: 15,
            alignItems: "center",
          }}
        >
          <View style={{ flexDirection: "row" }}>
            <Text style={[appStyles.boldLato, { fontSize: 16 }]}>
              (N) 2020 Chevrolet
            </Text>
            <Text>(ROS)</Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              width: 70,
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View
              style={{
                backgroundColor: "#50C878",
                width: 60,
                height: 25,
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 10,
              }}
            >
              <Text
                style={{
                  color: AppColors.purple,
                  fontSize: 12,
                  fontFamily: "LatoRegular",
                  color: "#FFFFFF",
                }}
              >
                Present
              </Text>
            </View>
            <Image
              source={require("../../assets/dotMenu.png")}
              style={{ width: 3.5, height: 15 }}
            />
          </View>
        </View>
        <View style={{ paddingHorizontal: 15, width: 310 }}>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 0.6, fontFamily: "LatoMedium" },
            ]}
          >
            Traverse LT Cloth | Crossover Utility Vehicle 1Genvgkw1lj324792
          </Text>
        </View>
        <View
          style={{
            width: "100%",
            borderColor: AppColors.border,
            borderBottomWidth: 1,
            marginTop: 20,
          }}
        />
        <View
          style={{
            flexDirection: "row",
            height: 45,
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 20,
          }}
        >
          <TouchableOpacity>
            <Text style={styles.text}>Stock#</Text>
          </TouchableOpacity>
          <View
            style={{
              borderWidth: 0.5,
              height: 35,
              borderColor: AppColors.border,
            }}
          />
          <TouchableOpacity>
            <Text style={styles.text}>Inv Status</Text>
          </TouchableOpacity>
          <View
            style={{
              borderWidth: 0.5,
              height: 35,
              borderColor: AppColors.border,
            }}
          />
          <TouchableOpacity>
            <Text style={styles.text}>Inv Location</Text>
          </TouchableOpacity>
          <View
            style={{
              borderWidth: 0.5,
              height: 35,
              borderColor: AppColors.border,
            }}
          />
          <TouchableOpacity>
            <Text style={styles.text}>Key Status</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};
const styles = StyleSheet.create({
  text: {
    fontSize: 14,
    fontFamily: "LatoSemibold",
    lineHeight: 19,
    color: AppColors.purple,
    opacity: 0.6,
  },
});
export default AuditReport;
