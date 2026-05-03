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
import React, { useState, useEffect } from "react";
import BackArrow from "../../Helpers/BackArrow";
import { SafeAreaView } from "react-native-safe-area-context";
import AppColors from "../../Designables/AppColors";
import appStyles from "../../Styles/appStyles";
import AppUtils from "../../Helpers/AppUtils";
import { Constants, API } from "../Constant";
import { fetchDataWithHeader } from "../Api";
import Indicator from "../../Helpers/Indicator";

const CrReport = ({ value }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState([]);
  const [dataVal, setDataVal] = useState([]);
  const [heading, setHeading] = useState("");

  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      CrReportFetch(token);
    };
    fetchTokenAndData();
  }, [value]);

  const CrReportFetch = async (token) => {
    try {
      const requestBody = {
        search: "",
        dateFrom: "2023-06-05T06:55:50.461Z",
        dateTo: "2024-06-05T06:55:50.461Z",
        inventoryId: 0,
        availabilityIds: [],
        storeIds: [],
        pageNumber: 1,
        pageSize: 10,
      };
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.GetInventoryCRReport,
        requestBody,
        token
      );

      if (response?.success && response.status === 200) {
        const responseDataVal = response.data;
        setResponseData(responseDataVal);
        setDataVal(responseDataVal.items || []);
      } else {
        console.log(
          "Error response:",
          response?.error || response?.data?.message
        );
        setLoading(false);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>CR Report</Text>
      </View>
      <SearchBar />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View testID="mainBox" style={{ marginHorizontal: 10 }}>
          <View testID="InventoryView" style={appStyles.dashboardTable}>
            <FlatList
              data={dataVal}
              renderItem={({ item, index }) => (
                <CrReportCell key={index} index={index} value={item} />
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
      {loading && <Indicator />}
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

const CrReportCell = ({ value }) => {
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
              {value.ymm}
            </Text>
            <Text> ({value.storeCode})</Text>
          </View>
          <View
            style={{
              backgroundColor: "#50C878",
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 12,
            }}
          >
            <Text
              style={{
                color: AppColors.purple,
                fontSize: 12,
                fontFamily: "LatoRegular",
                color: "#FFFFFF",
                padding: 8,
              }}
            >
              {value.status}
            </Text>
          </View>
        </View>
        <View style={{ paddingHorizontal: 15, width: 310 }}>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 0.6, fontFamily: "LatoMedium" },
            ]}
          >
            {value.vin}
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 0.6, fontFamily: "LatoMedium" },
            ]}
          >
            {AppUtils.convertDate(value.createdOn)}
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
            <Text style={styles.text}>age:{value?.age}</Text>
          </TouchableOpacity>
          <View
            style={{
              borderWidth: 0.5,
              height: 35,
              borderColor: AppColors.border,
            }}
          />
          <TouchableOpacity>
            <Text style={styles.text}>RO#:</Text>
          </TouchableOpacity>
          <View
            style={{
              borderWidth: 0.5,
              height: 35,
              borderColor: AppColors.border,
            }}
          />
          <TouchableOpacity>
            <Text style={styles.text}>RO# Age:</Text>
          </TouchableOpacity>
          <View
            style={{
              borderWidth: 0.5,
              height: 35,
              borderColor: AppColors.border,
            }}
          />
          <TouchableOpacity>
            <Text style={styles.text}>Clr:{value.color}</Text>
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

export default CrReport;
