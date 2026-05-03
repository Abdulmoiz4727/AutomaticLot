import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import RadioButton from "../../Designables/RadioButton";
import AppColors from "../../Designables/AppColors";
import appStyles from "../../Styles/appStyles";
import { SafeAreaView } from "react-native-safe-area-context";
import AntDesign from "react-native-vector-icons/AntDesign";
import DropDownNew from "../../Helpers/DropDownNew";
import AppUtils from "../../Helpers/AppUtils";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import Indicator from "../../Helpers/Indicator";
import GetCommonApi from "../../Helpers/GetCommonApi";
import { API, Constants } from "../Constant";
import Entypo from "@expo/vector-icons/Entypo";
import CustomModal from "../../Designables/CustomModal";
import { fetchDataGetApi } from "../Api";

const Step2Engine = ({
  response,
  setTextField,
  setDropDown,
  textField,
  dropDown,
  // loading,
  setRadioBtn,
  id,
}) => {
  const result = response;
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [dataVal, setDataVal] = useState([]);
  const token = AppUtils.get(Constants.token);

  //pagination hooks
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const gaslvl = [
    { key: "0", value: "0%" },
    { key: "5", value: "5%" },
    { key: "10", value: "10%" },
    { key: "15", value: "15%" },
    { key: "20", value: "20%" },
    { key: "30", value: "30%" },
    { key: "40", value: "40%" },
    { key: "50", value: "50%" },
    { key: "60", value: "60%" },
    { key: "70", value: "70%" },
    { key: "80", value: "80%" },
    { key: "90", value: "90%" },
    { key: "100", value: "100%" },
  ];
  const StructuralCode = [
    { key: "6", value: "Clean CFX, No Frame" },
    { key: "7", value: "Clean CFX, Frame Dmg" },
    { key: "8", value: "CFX Issue, No Frame" },
    { key: "9", value: "CFX Issue, Frame Dmg" },
  ];
  const handleChange = (value, id, type) => {
    setRadioBtn((prev) => ({ ...prev, [type]: id }));
  };
  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };
  useEffect(() => {
    getFuelTypesData();
    fetchFuelHistory(token, 1, id);
  }, []);
  const getFuelTypesData = async () => {
    const data = await GetCommonApi(API.GetFuelTypes, {}, "GetFuelTypes");
    if (data) {
      const response = data.data;
      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.GetFuelTypes, transformedModuleData);
    }
  };
  const fetchFuelHistory = async (token, page, id) => {
    try {
      const requestBody = {
        pageNumber: page,
        inventoryId: id,
        pageSize: 5,
      };
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetInventoryFuelHistory,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setResponseData(responseDataVal || null);
          if (page === 1) {
            setDataVal(responseDataVal?.items || []);
            console.log("djhgh", dataVal);
          } else {
            setDataVal((prevData) => [
              ...prevData, // Spread the previous data
              ...(responseDataVal?.items || []),
            ]);
          }
          var currentPage;
          currentPage = responseDataVal.pageIndex;
          setCurrentPage(currentPage);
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
      } else if (response.status === 401) {
        setLoading(false);
        AppUtils.removeItemFromAsyncStore();
        navigation.replace("Auth");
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
  const handleLoadMore = useCallback(() => {
    // console.log("has more record", responseData?.hasNextPage);
    // console.log("Callback", currentPage, totalPages);
    if (currentPage >= totalPages) {
      return;
    }
    if (!loading) {
      setLoading(true); // Set loading to true before making the API call
      fetchLocationHistory(token, currentPage + 1).finally(() => {
        setLoading(false); // Reset loading state after fetch
      });
    }
  }, [loading, currentPage, totalPages]);
  console.log("av", dropDown.fuelTypeId);
  return (
    <View style={{ marginVertical: 12 }}>
      <DropDownNew
        label="Fuel Type"
        tape={"fueltype"}
        defaultId={result?.fuelTypeId}
        onSelectionChange={(value) => handleDropDownChange(value, "fuelTypeId")}
        data={AppUtils.get(Constants.GetFuelTypes)}
      />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <View style={{ width: "85%" }}>
          <DropDownNew
            label="Fuel/EV Level"
            tape={"fueltype"}
            defaultId={result?.gasLevel}
            onSelectionChange={(value) =>
              handleDropDownChange(value, "fueltype")
            }
            data={gaslvl}
          />
        </View>
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <Entypo name="back-in-time" size={24} color="black" />
        </TouchableOpacity>
      </View>
      <CustomModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        title="Location History"
      >
        <View testID="checkInView" style={styles.dashboardTable}>
          {response && (
            <FlatList
              data={dataVal}
              renderItem={({ item, index }) => (
                <FuelHistory key={index} index={index} value={item} />
              )}
              keyExtractor={(item, index) => index.toString()}
              showsVerticalScrollIndicator={false}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.5}
              ListFooterComponent={
                loadingMore ? (
                  <View style={{ alignItems: "center", marginVertical: 10 }}>
                    <ActivityIndicator size="small" color="#0000ff" />
                    <Text>Loading more...</Text>
                  </View>
                ) : (
                  <View>
                    <Text>no Data</Text>
                  </View>
                )
              }
            />
          )}
        </View>
      </CustomModal>

      <DropDownNew
        label="Transmission"
        type={"transmissionId"}
        defaultId={AppUtils.transmissionId}
        onSelectionChange={(value) =>
          handleDropDownChange(value, "transmissionId")
        }
        data={AppUtils.get(Constants.Transmissions)}
      />
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="Cylinder"
          value={AppUtils.getTextFieldValue(textField.cylinderField)}
          onChangeText={(value) => handleChangeText("cylinderField", value)}
          backgroundColor={dropDown.fuelTypeId === 4 ? "#ECECEC" : "white"}
          editable={dropDown.fuelTypeId === 4 ? false : true}
        />
      </View>
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="Engine"
          value={AppUtils.getTextFieldValue(textField.engineField)}
          onChangeText={(value) => handleChangeText("engineField", value)}
        />
      </View>
      <DropDownNew
        label="Drive Train"
        type={"driveTrainId"}
        defaultId={AppUtils.driveTrainId}
        onSelectionChange={(value) =>
          handleDropDownChange(value, "driveTrainId")
        }
        data={AppUtils.get(Constants.DriveTrains)}
      />
      <DropDownNew
        label="Vehicle Family"
        type={"vehicleFamilyId"}
        defaultId={AppUtils.vehicleFamilyId}
        onSelectionChange={(value) =>
          handleDropDownChange(value, "vehicleFamilyId")
        }
        data={AppUtils.get(Constants.VehicleFamily)}
      />
      <DropDownNew
        label="Structural Dmg Code"
        tape={"uniCode"}
        defaultId={result?.uniCode}
        onSelectionChange={(value) => handleDropDownChange(value, "uniCode")}
        data={StructuralCode}
      />
      {/* <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="Actual Location"
          value={textField.scannedField}
          onChangeText={(value) => handleChangeText("scannedField", value)}
        />
      </View>
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="Location"
          value={AppUtils.getTextFieldValue(textField.mannualField)}
          onChangeText={(value) => handleChangeText("mannualField", value)}
        />
      </View> */}
      <View
        style={{
          width: "100%",
          borderColor: AppColors.border,
          borderBottomWidth: 1,
          marginVertical: 30,
        }}
      />
      {/* <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="Trim"
          value={AppUtils.getTextFieldValue(textField.trimField)}
          onChangeText={(value) => handleChangeText("trimField", value)}
        />
      </View> */}
      <Text style={styles.text}>Luxury Vehicle:</Text>
      <View style={styles.radioMain}>
        <RadioButton
          values={[
            { id: true, label: "Yes" },
            { id: false, label: "No" },
          ]}
          defaultId={result?.isLuxury}
          onChange={handleChange}
          type={"luxuryVehicle"}
        />
      </View>
      <Text style={styles.text}>Warranty Active:</Text>
      <View style={styles.radioMain}>
        <RadioButton
          values={[
            { id: true, label: "Yes" },
            { id: false, label: "No" },
          ]}
          defaultId={result?.warrantyActive}
          onChange={handleChange}
          type={"warrantyActive"}
        />
      </View>
      <Text style={styles.text}>Service Demo:</Text>
      <View style={styles.radioMain}>
        <RadioButton
          values={[
            { id: true, label: "Yes" },
            { id: false, label: "No" },
          ]}
          defaultId={result?.isServiceDemo}
          onChange={handleChange}
          type={"serviceDemo"}
        />
      </View>
      <Text style={styles.text}>Rental:</Text>
      <View style={styles.radioMain}>
        <RadioButton
          values={[
            { id: true, label: "Yes" },
            { id: false, label: "No" },
          ]}
          defaultId={result?.isRental}
          onChange={handleChange}
          type={"rental"}
        />
      </View>
      <Text style={styles.text}>Floor Demo:</Text>
      <View style={styles.radioMain}>
        <RadioButton
          values={[
            { id: true, label: "Yes" },
            { id: false, label: "No" },
          ]}
          defaultId={result?.isFloorDemo}
          onChange={handleChange}
          type={"floorDemo"}
        />
      </View>
      {/* <Text style={styles.text}>Other Demo:</Text>
      <View style={styles.radioMain}>
        <RadioButton
          values={[
            { id: 1, label: "Yes" },
            { id: 2, label: "No" },
          ]}
          defaultId={result.isOtherDemo}
          onChange={handleChange}
          type={"otherDemo"}
        />
      </View> */}
      <Text style={styles.text}>Leasable:</Text>
      <View style={styles.radioMain}>
        <RadioButton
          values={[
            { id: true, label: "Yes" },
            { id: false, label: "No" },
          ]}
          defaultId={result.isLeasable}
          onChange={handleChange}
          type={"leasable"}
        />
      </View>
      {loading && <Indicator />}
    </View>
  );
};
const FuelHistory = ({ index, value, navigation }) => {
  return (
    <View style={{ marginHorizontal: 10, marginVertical: 5 }}>
      <View
        style={{
          flexDirection: "row",
          backgroundColor: AppColors.lightBlue,
          borderColor: AppColors.border,
          borderWidth: 1,
          height: 50,
          alignItems: "center",
          paddingHorizontal: 15,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            marginTop: 4,
            alignItems: "center",
            alignContent: "center",
          }}
        >
          <Text style={[appStyles.boldLato, { fontSize: 16 }]}>Added By:</Text>
          <Text
            style={[
              appStyles.boldLato,
              { fontSize: 16, color: AppColors.blue, paddingLeft: 5 },
            ]}
          >
            {value.AddedName}
          </Text>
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
            marginTop: 4,
            alignItems: "center",
            alignContent: "center",
          }}
        >
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Added On :
          </Text>
          <Text
            style={{
              fontFamily: "LatoMedium",
              color: AppColors.blue,
              height: 24,
              paddingLeft: 5,
            }}
          >
            {AppUtils.convertDateMonth(value.CreatedOn)}
          </Text>
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Miles In:{value.MilesIn} {value.MilesInUnit}
        </Text>
        <Text
          style={[
            appStyles.purpleLato,
            { opacity: 1, fontFamily: "LatoMedium", height: 24 },
          ]}
        >
          Miles Out: {value.MilesOut} {value.MilesOutUnit}
        </Text>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  radioMain: {
    paddingVertical: 16,
  },
  text: {
    fontSize: 18,
    color: AppColors.purple,
    opacity: 0.5,
    fontFamily: "LatoRegular",
    marginHorizontal: 20,
  },
  textinput: {
    fontSize: 18,
    color: AppColors.purple,
    fontFamily: "LatoRegular",
  },
  ListBox: {
    borderWidth: 1,
    borderColor: "#C8C8C8",
    borderRadius: 10,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 20,
    marginVertical: 10,
    marginHorizontal: 15,
  },
  line: {
    borderWidth: 0.5,
    height: 40,
    marginHorizontal: 10,
  },
  dropDownMain: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 0,
  },
  dropDownFull: {
    marginVertical: 4,
  },
});

export default Step2Engine;
