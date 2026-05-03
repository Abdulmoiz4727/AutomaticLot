import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { fetchDataGetApi } from "../../Api"; // your helper
import { API, Constants } from "../../Constant";
import AppUtils from "../../../Helpers/AppUtils"; // your helper

const CATEGORY_TITLES = {
  1: "Interior",
  2: "Exterior",
  3: "Mechanical",
  5: "Safety",
  6: "Comfort and Convenience",
  7: "Technology",
  8: "Tires & Wheels",
  9: "Other",
};

const VehicleSpecsScreen = ({ vin }) => {
  const [loading, setLoading] = useState(false);
  const [getCategory, setGetCategory] = useState([]);
  const [groupedData, setGroupedData] = useState([]);

  useEffect(() => {
    if (vin) {
      InventoryFetch();
    }
  }, [vin]);

  // Fetch data from API
  const InventoryFetch = async () => {
    const token = await AppUtils.get(Constants.token);
    try {
      const params = { vin: vin };
      console.log("Fetching VIN data:", params);

      if (!token) {
        console.log("No token found.");
        return;
      }

      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetThirdPartyInventoryOptions,
        params,
        token
      );

      if (response?.status === 200 && response?.data?.data) {
        const result = response.data.data;
        setGetCategory(result);
        // console.log("Fetched data:", result);
        groupDataByCategory(result);
      } else {
        console.log("API Error:", response?.data?.message);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Group data by categoryID_1
  const groupDataByCategory = (data) => {
    const grouped = data.reduce((acc, item) => {
      const category = item.categoryID_1;
      if (!acc[category]) acc[category] = [];
      acc[category].push(item);
      return acc;
    }, {});

    const groupedArray = Object.keys(grouped).map((key) => ({
      categoryID: key,
      title: CATEGORY_TITLES[key] || "Other",
      items: grouped[key],
    }));

    setGroupedData(groupedArray);
  };

  const renderGroupItem = ({ item }) => (
    <Text style={styles.itemText}>
      • {item.optionName} - ({item.groupName})
    </Text>
  );

  const renderCategory = ({ item }) => (
    <View style={styles.sectionContainer}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{item.title}</Text>
      </View>

      <FlatList
        data={item.items}
        keyExtractor={(it, index) => index.toString()}
        renderItem={renderGroupItem}
        scrollEnabled={false}
        contentContainerStyle={styles.sectionBody}
      />
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#0d6efd" />
      </View>
    );
  }

  return (
    <FlatList
      data={groupedData}
      keyExtractor={(item) => item.categoryID}
      renderItem={renderCategory}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={
        <Text style={styles.emptyText}>No specs available for this VIN</Text>
      }
    />
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
    backgroundColor: "#f8f9fa",
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  sectionContainer: {
    backgroundColor: "white",
    marginHorizontal: 10,
    marginVertical: 6,
    borderRadius: 8,
    overflow: "hidden",
    elevation: 2,
  },
  sectionHeader: {
    backgroundColor: "#0d6efd",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  sectionTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  sectionBody: {
    padding: 10,
  },
  itemText: {
    fontSize: 14,
    color: "#333",
    marginVertical: 5,
    marginHorizontal: 10,
  },
  emptyText: {
    textAlign: "center",
    color: "gray",
    marginTop: 50,
  },
});

export default VehicleSpecsScreen;
