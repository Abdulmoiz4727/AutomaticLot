import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  FlatList,
} from "react-native";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import appStyles from "../../Styles/appStyles";
import RadioButton2 from "../../Designables/RadioButton2";
import { fetchDataGetApi, fetchDataWithHeader } from "../../Controllers/Api";
import { API, Constants } from "../../Controllers/Constant";
import AppUtils from "../../Helpers/AppUtils";
import Indicator from "../../Helpers/Indicator";
import AppColors from "../../Designables/AppColors";
import { useIsFocused } from "@react-navigation/native";

const ValuationScreen = ({ route, handleNextStep, navigation }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState([]);
  const [GetInventory, setGetInventory] = useState([]);
  const isFocused = useIsFocused();
  const [responseDataValution, setResponseDataValution] = useState();
  const id = route.params?.id || "";
  const [errors, setErrors] = useState({});

  const [selectedPriceId, setSelectedPriceId] = useState(
    result?.defaultPrice || 1
  );
  const [selectedBookId, setSelectedBookId] = useState(
    result?.defaultPrice || 2
  );
  const result = responseDataValution;
  // console.log("result-----", result);
  const [textField, setTextField] = useState({
    msrp: result?.msrp || "",
    internetPrice: "" || null,
    retailPrice: "" || null,
    stickerPrice: "" || null,
    bookName: "" || null,
    low: "" || null,
    mid: "" || null,
    high: "" || null,
  });
  //pagination hooks
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      fetchDataFromApi();
      InventoryFetch();
    };
    if (isFocused) {
      fetchTokenAndData();
    }
  }, [isFocused]);

  const fetchDataFromApi = async () => {
    const id = route.params?.id || "";
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        inventoryId: id,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryValuation,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          console.log("bcj,hb", responseDataVal);
          setResponseData(responseDataVal);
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
  const InventoryFetch = async () => {
    const token = await AppUtils.get(Constants.token);
    const id = route.params?.id || "";
    try {
      const params = { id: id };

      if (!token) {
        console.log("No token found.");
        return null;
      }
      setLoading(true);
      const response = await fetchDataGetApi(API.GetInventory, params, token);
      if (response.status === 200) {
        const result = response.data.data;
        setGetInventory(result);
        // console.log("gvgvgv", result);
      } else {
        console.log(response.data.message);
        setLoading(false);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      setLoading(false);
    }
  };
  const handleChange = (label, id) => {
    setSelectedPriceId(id);
    console.log(`Selected Default Price ID: ${id}`);
  };
  const handleChangeBook = (label, id) => {
    setSelectedBookId(id);
    console.log(`Selected Default Price ID: ${id}`);
  };

  const handleInputChange = (field, value) => {
    let newErrors = { ...errors };
    let updatedState = { ...textField };

    // Disallow decimals
    if (
      [
        "internetPrice",
        "retailPrice",
        "stickerPrice",
        "msrp",
        "bookName",
        "low",
        "mid",
        "high",
      ].includes(field) &&
      value.includes(".")
    ) {
      newErrors[field] = "Please enter a whole number without decimals.";
      setErrors(newErrors);
      return;
    } else {
      delete newErrors[field];
    }

    const numericValue = parseFloat(value) || 0;
    updatedState[field] = value;

    const internet = parseFloat(updatedState.internetPrice || 0);
    const retail = parseFloat(updatedState.retailPrice || 0);
    const sticker = parseFloat(updatedState.stickerPrice || 0);

    const low = parseFloat(updatedState.low || 0);
    const mid = parseFloat(updatedState.mid || 0);
    const high = parseFloat(updatedState.high || 0);

    const resultInternet = parseFloat(result?.internetPrice || 0);
    const resultRetail = parseFloat(result?.retailPrice || 0);
    const resultLow = parseFloat(result?.low || 0);
    const resultMid = parseFloat(result?.mid || 0);
    const resultHigh = parseFloat(result?.high || 0);

    // Clear previous errors
    delete newErrors.internetPrice;
    delete newErrors.retailPrice;
    delete newErrors.stickerPrice;
    delete newErrors.low;
    delete newErrors.mid;
    delete newErrors.high;
    // === Validation: Based on field being changed ===

    if (field === "retailPrice") {
      if (numericValue < resultInternet) {
        newErrors.retailPrice =
          "Retail price cannot be lower than Internet price.";
      } else if (numericValue < internet) {
        newErrors.retailPrice =
          "Retail price cannot be lower than Internet price.";
      }

      if (sticker && numericValue > sticker) {
        newErrors.retailPrice =
          "Retail price cannot be greater than Sticker price.";
      }
    }

    if (field === "stickerPrice") {
      if (numericValue < resultRetail) {
        newErrors.stickerPrice =
          "Sticker price cannot be lower than Retail price.";
      } else if (numericValue < retail) {
        newErrors.stickerPrice =
          "Sticker price cannot be lower than Retail price.";
      }
    }

    if (field === "low") {
      if (numericValue > mid) {
        newErrors.mid = "low cannot be greater than Mid.";
      }
    }
    if (field === "mid") {
      if (numericValue < low) {
        newErrors.mid = "Mid cannot be lower than Low.";
      }
    }
    if (field === "high") {
      if (numericValue < mid) {
        newErrors.high = "High cannot be lower than Mid.";
      }
    }

    if (field === "internetPrice") {
      if (retail && numericValue > retail) {
        newErrors.internetPrice =
          "Internet price cannot be greater than Retail price.";
      }
    }
    setErrors(newErrors);
    setTextField(updatedState);
  };
  const saveValution = async () => {
    const isAnyPriceNull =
      textField.internetPrice === null ||
      textField.retailPrice === null ||
      textField.stickerPrice === null;

    if (isAnyPriceNull) {
      Alert.alert(
        "Confirmation",
        'You are about to save "Null" value. Are you sure you want to continue?',
        [
          {
            text: "No",
            style: "cancel",
          },
          {
            text: "Yes",
            onPress: () => saveDataApi(),
          },
        ],
        { cancelable: false }
      );
    } else {
      if (
        errors.msrp ||
        errors.internetPrice ||
        errors.stickerPrice ||
        errors.retailPrice
      ) {
        Alert.alert("Validation Error", "Please fix the errors before saving.");
        return;
      }
      saveDataApi();
    }
  };

  const saveDataApi = async () => {
    const id = route.params?.id || "";
    const token = await AppUtils.get(Constants.token);

    try {
      const requestBody = {
        defaultPrice: selectedPriceId,
        id: 0,
        internetPrice: textField.internetPrice,
        inventoryId: id,
        retailPrice: textField.retailPrice,
        stickerPrice: textField.stickerPrice,
        msrp: textField.msrp,
      };
      console.log("save", requestBody);
      // return;
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.AddInventoryValuation,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const result = response.data;
          console.log("result", result);
          fetchDataPriceHistory(token, 1);
        } else {
          Alert.alert("Error", response.data.message || "Something went wrong");
        }
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  const saveValutionBook = async () => {
    if (errors.bookName || errors.low || errors.mid || errors.high) {
      Alert.alert("Validation Error", "Please fix the errors before saving.");
      return;
    }
    saveBookData();
  };

  const saveBookData = async () => {
    const id = route.params?.id || "";
    const token = await AppUtils.get(Constants.token);

    try {
      const requestBody = {
        bookName: textField.bookName,
        defaultBook: selectedBookId,
        highBook: textField.high,
        id: 0,
        inventoryId: id,
        lowBook: textField.low,
        midBook: textField.mid,
      };
      console.log("save", requestBody);
      // return;
      setLoading(true);
      const response = await fetchDataWithHeader(
        API.AddInventoryBookPrice,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const result = response.data;
          console.log("result", result);
        } else {
          Alert.alert("Error", response.data.message || "Something went wrong");
        }
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  const saveBookValus = async () => {
    saveVinAudit();
  };

  const saveVinAudit = async () => {
    const id = route.params?.id || "";
    const token = await AppUtils.get(Constants.token);

    try {
      const requestBody = {
        vin: GetInventory.vin,
        milesIn: GetInventory.milesIn || 0,
        invId: id,
      };
      console.log("save", requestBody);
      // return;
      setLoading(true);
      const response = await fetchDataGetApi(
        API.CheckVinForMarketBookValue,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const result = response.data;
          console.log("result", result);
          Alert.alert("Success", result.message || "Saved successfully");
          fetchDataFromApi();
        } else {
          Alert.alert("Error", response.data.message || "Something went wrong");
        }
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.maincontainer}>
      <View
        style={{
          width: "100%",
          borderColor: "#BAD2FB",
          borderBottomWidth: 1,
          marginVertical: 10,
        }}
      />
      {/* Pricing */}
      <Text style={styles.heading}>Pricing</Text>
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="MSRP"
          value={
            AppUtils.getTextFieldValue(textField.msrp) || GetInventory?.msrp
          }
          onChangeText={(value) => handleInputChange("msrp", value)}
          keyboardType="numeric"
        />
        {errors.msrp && <Text style={styles.errorText}>{errors.msrp}</Text>}
      </View>
      {responseData?.msrp && responseData?.createdOn && (
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text style={styles.booktext}>
            {AppUtils.convertDateMonth(responseData?.createdOn)}
          </Text>
          <Text style={styles.booktext}>{responseData?.msrp}</Text>
        </View>
      )}
      {/* <Text style={styles.heading}>Internet Price</Text> */}
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="Internet Price"
          value={AppUtils.getTextFieldValue(textField.internetPrice)}
          onChangeText={(value) => handleInputChange("internetPrice", value)}
          keyboardType="numeric"
        />
        {errors.internetPrice && (
          <Text style={styles.errorText}>{errors.internetPrice}</Text>
        )}
      </View>
      {responseData?.internetPrice && (
        <Text style={styles.booktext}>${responseData?.internetPrice}</Text>
      )}
      <RadioButton2
        values={[{ id: 1, label: "Default" }]}
        onChange={handleChange}
        selected={selectedPriceId}
        type="internetPrice"
      />
      {/* <Text style={styles.heading}>Retail Price</Text> */}
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="Retail Price"
          value={AppUtils.getTextFieldValue(textField.retailPrice)}
          onChangeText={(value) => handleInputChange("retailPrice", value)}
          keyboardType="numeric"
        />
        {errors.retailPrice && (
          <Text style={styles.errorText}>{errors.retailPrice}</Text>
        )}
      </View>

      <RadioButton2
        values={[{ id: 2, label: "Default" }]}
        onChange={handleChange}
        selected={selectedPriceId}
        type="retailPrice"
      />
      {/* <Text style={styles.heading}>Sticker Price</Text> */}
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="Sticker Price"
          value={AppUtils.getTextFieldValue(textField.stickerPrice)}
          onChangeText={(value) => handleInputChange("stickerPrice", value)}
          keyboardType="numeric"
        />
        {errors.stickerPrice && (
          <Text style={styles.errorText}>{errors.stickerPrice}</Text>
        )}
      </View>
      <RadioButton2
        values={[{ id: 3, label: "Default" }]}
        onChange={handleChange}
        selected={selectedPriceId}
        type="stickerPrice"
      />
      <TouchableOpacity
        style={{ justifyContent: "center", alignItems: "center" }}
        onPress={saveValution}
      >
        <Text
          style={{
            backgroundColor: AppColors.blue,
            color: "white",
            fontFamily: "LatoBold",
            paddingHorizontal: 25,
            paddingVertical: 10,
            borderRadius: 8,
          }}
        >
          Save
        </Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={saveBookValus}>
        <Text style={styles.bookvalue}>VinAudit Book Value</Text>
      </TouchableOpacity>
      {/* Book */}
      <Text style={styles.heading}>Book</Text>
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="Book Name"
          value={AppUtils?.getTextFieldValue(textField.bookName)}
          onChangeText={(value) => handleInputChange("bookName", value)}
        />
        {errors.bookName && (
          <Text style={styles.errorText}>{errors.bookName}</Text>
        )}
      </View>
      {responseData?.bookValidFrom && responseData?.bookValidTo && (
        <Text style={styles.booktext}>
          Valid: {AppUtils.convertDateMonth(responseData?.bookValidFrom)} -{" "}
          {AppUtils.convertDateMonth(responseData?.bookValidTo)}
        </Text>
      )}
      {/* <Text style={styles.heading}>Internet Price</Text> */}
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="Low"
          value={AppUtils.getTextFieldValue(textField.low)}
          onChangeText={(value) => handleInputChange("low", value)}
          keyboardType="numeric"
        />
        {errors.low && <Text style={styles.errorText}>{errors.low}</Text>}
      </View>
      {responseData?.lowBook && (
        <Text style={styles.booktext}>{responseData?.lowBook}</Text>
      )}
      <RadioButton2
        values={[{ id: 1, label: "Default" }]}
        onChange={handleChangeBook}
        selected={selectedBookId}
        type="Low"
      />
      {/* <Text style={styles.heading}>Retail Price</Text> */}
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="Mid"
          value={AppUtils.getTextFieldValue(textField.mid)}
          onChangeText={(value) => handleInputChange("mid", value)}
          keyboardType="numeric"
        />
        {errors.mid && <Text style={styles.errorText}>{errors.mid}</Text>}
      </View>
      {responseData?.midBook && (
        <Text style={styles.booktext}>{responseData?.midBook}</Text>
      )}
      <RadioButton2
        values={[{ id: 2, label: "Default" }]}
        onChange={handleChangeBook}
        selected={selectedBookId}
        type="Mid"
      />
      {/* <Text style={styles.heading}>Sticker Price</Text> */}
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="High"
          value={AppUtils.getTextFieldValue(textField.high)}
          onChangeText={(value) => handleInputChange("high", value)}
          keyboardType="numeric"
        />
        {errors.high && <Text style={styles.errorText}>{errors.high}</Text>}
      </View>
      {responseData?.highBook && (
        <Text style={styles.booktext}>{responseData?.highBook}</Text>
      )}
      <RadioButton2
        values={[{ id: 3, label: "Default" }]}
        onChange={handleChangeBook}
        selected={selectedBookId}
        type="High"
      />
      <TouchableOpacity
        style={{ justifyContent: "center", alignItems: "center" }}
        onPress={saveValutionBook}
      >
        <Text
          style={{
            backgroundColor: AppColors.blue,
            color: "white",
            fontFamily: "LatoBold",
            paddingHorizontal: 25,
            paddingVertical: 10,
            borderRadius: 8,
          }}
        >
          Save
        </Text>
      </TouchableOpacity>

      <View style={{ marginVertical: 10 }}>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate("ValutionPricingHistory", { id: id })
          }
        >
          <View
            style={[
              styles.showbar,
              {
                backgroundColor: "white",
                marginHorizontal: 10,
                borderRadius: 10,
                marginTop: 5,
              },
            ]}
          >
            <Text
              style={[
                styles.showbartext,
                {
                  color: "rgba(16, 9, 66, 0.37)",
                },
              ]}
            >
              Pricing History
            </Text>
            <Text>›</Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => navigation.navigate("ValutionBookHistory", { id: id })}
        >
          <View
            style={[
              styles.showbar,
              {
                backgroundColor: "white",
                marginHorizontal: 10,
                borderRadius: 10,
                marginTop: 5,
              },
            ]}
          >
            <Text
              style={[
                styles.showbartext,
                {
                  color: "rgba(16, 9, 66, 0.37)",
                },
              ]}
            >
              Book History
            </Text>
            <Text>›</Text>
          </View>
        </TouchableOpacity>
      </View>
      <View style={{ justifyContent: "flex-end" }}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => handleNextStep()}
        >
          <Text style={styles.btntext}>NEXT</Text>
        </TouchableOpacity>
      </View>
      {loading && <Indicator />}
    </View>
  );
};

const styles = StyleSheet.create({
  maincontainer: {
    flex: 1,
    width: "100%",
    height: undefined,
  },
  headingtext: {
    fontSize: 18,
    lineHeight: 27,
    color: "black",
    fontFamily: "LatoBold",
  },
  subtext: {
    fontSize: 16,
    color: "#4285F4",
    fontFamily: "LatoMedium",
    paddingTop: 10,
    lineHeight: 19,
  },
  heading: {
    color: "#28043D",
    fontSize: 17,
    fontFamily: "LatoSemibold",
    paddingTop: 15,
    paddingBottom: 5,
    marginHorizontal: 10,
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
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 5,
    marginLeft: 10,
  },
  showbartext: {
    fontSize: 18,
    fontFamily: "LatoBold",
    color: "white",
  },
  showbar: {
    flexDirection: "row",
    height: 52,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginVertical: 2,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  bookvalue: {
    backgroundColor: "orange",
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginHorizontal: 10,
    color: "white",
    marginVertical: 10,
    alignSelf: "center",
    borderRadius: 10,
  },
  booktext: {
    marginHorizontal: 10,
    marginBottom: 5,
    fontSize: 16,
    color: AppColors.white,
    fontStyle: "italic",
    backgroundColor: AppColors.blue,
    fontWeight: "600",
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 5,
    borderRadius: 5,
  },
});

export default ValuationScreen;
