import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { fetchDataWithHeader } from "../../Api";
import { API, Constants } from "../../Constant";
import { useIsFocused } from "@react-navigation/native";
import AppUtils from "../../../Helpers/AppUtils";

const VehicleSpecsScreen = ({ vin }) => {
  const [loading, setLoading] = useState(false);
  const [vehiclesData, setVehiclesData] = useState([]);
  const isFocused = useIsFocused();
  console.log("vin99999", vin);

  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      saveDataInDecode(token);
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused]);

  const saveDataInDecode = async (token) => {
    try {
      const requestBody = { vin: vin };
      setLoading(true);

      const response = await fetchDataWithHeader(
        API.DecodeVIN,
        requestBody,
        token
      );

      if (response?.success && response.status === 200) {
        const result = response.data?.data?.equipmentItems || [];
        setVehiclesData(result);
        //     console.log("Decode result:", result);
      } else {
        console.log("Response data is null or undefined.");
        Alert.alert("Error", response?.error || "Unknown error occurred");
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      Alert.alert("Error", "An error occurred while fetching data");
    } finally {
      setLoading(false);
    }
  };

  const groupedData =
    vehiclesData?.reduce((acc, item) => {
      if (!acc[item.group]) acc[item.group] = [];
      acc[item.group].push(item);
      return acc;
    }, {}) || {};

  const dataArray = Object.entries(groupedData).map(([group, items]) => ({
    title: group,
    data: items,
  }));

  const renderGroup = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.title}</Text>
      <View style={styles.divider} />
      {item.data.map((spec, index) => (
        <Text key={index} style={styles.itemText}>
          • {spec.name}
          {spec.value ? ` - (${spec.value})` : ""}
        </Text>
      ))}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerView}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Loading data...</Text>
      </View>
    );
  }

  if (!loading && (!vehiclesData || vehiclesData.length === 0)) {
    return (
      <View style={styles.centerView}>
        <Text style={styles.noDataText}>No Data Found</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={dataArray}
      renderItem={renderGroup}
      keyExtractor={(item, index) => index.toString()}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 10,
    backgroundColor: "#F8FAFC",
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1E293B",
    marginBottom: 6,
  },
  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginBottom: 8,
  },
  itemText: {
    fontSize: 14,
    color: "#475569",
    marginVertical: 2,
  },
  centerView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  noDataText: {
    fontSize: 16,
    color: "#64748B",
    fontStyle: "italic",
  },
  loadingText: {
    marginTop: 8,
    fontSize: 15,
    color: "#2563EB",
  },
});

export default VehicleSpecsScreen;
