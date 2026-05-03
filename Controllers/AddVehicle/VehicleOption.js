import { StyleSheet, Text, View, TouchableOpacity, Alert } from "react-native";
import React, { useEffect, useState } from "react";
import AntDesign from "react-native-vector-icons/AntDesign";
import AppColors from "../../Designables/AppColors";
import Step1Basic from "./Step1Basic";
import Step2Engine from "./Step2Engine";
import Step3Package from "./Step3Package";
import appStyles from "../../Styles/appStyles";
import { fetchDataGetApi, fetchDataWithHeader } from "../../Controllers/Api";
import { API, Constants } from "../../Controllers/Constant";
import AppUtils from "../../Helpers/AppUtils";
import { useIsFocused } from "@react-navigation/native";
import Step4Warranty from "./Step4Warranty";

const VehicleOption = ({ navigation, route, handleNextStep }) => {
  const [currentView, setCurrentView] = useState("basic");
  const [responseData, setResponseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const isFocused = useIsFocused();
  const [textField, setTextField] = useState({
    vinField: "",
    yearfield: "",
    makeField: "",
    modalField: "",
    cylinderField: "",
    engineField: "",
    oemExterior: "",
    oemInterior: "",
    scannedField: "",
    mannualField: "",
    trimField: "",
    milesInField: "",
    milesOutFiles: "",
    crAnnoucementField: "",
    customTrimField: "",
    notesField: "",
    seriesField: "",
    certifying_Company_Name: "",
    certified_Miles: "",
    certified_Term: "",
  });
  const [dropDown, setDropDown] = useState({
    storeId: "",
    bodyTypeId: "",
    doors: "",
    extColorId: "",
    intColorId: "",
    interiorTypeId: "",
    transmissionId: "",
    driveTrainId: "",
    vehicleFamilyId: "",
    uniCode: "",
    emissionType: "",
    buyerId: "",
    responsibleEmpId: "",
    fuelTypeId: "",
    bodyTypeId_2: "",
    bodySize: "",
    certifiedBy: "",
  });
  const [radiobtn, setRadioBtn] = useState({
    availability: "",
    buyCategory: "",
    luxuryVehicle: "",
    milesExempt: "",
    warrantyActive: "",
    serviceDemo: "",
    rental: "",
    floorDemo: "",
    // otherDemo: "",
    leasable: "",
    emissionDone: "",
    buyer: "",
  });
  const [switchbtn, setSwitchBtn] = useState({
    keyAvailable: "",
    isCPO: "",
    inop: "",
    milesInUnit: "",
    milesOutUnit: "",
    driveable: "",
    isTPCertified: "",
  });
  const [selectDateCertified, setSelectDateCertified] = useState("");
  const [signChecked, setSignCheck] = useState(false);
  const [selectedMilesIn, setSelectedMilesIn] = useState(selectedMilesIn || 2);
  const [selectedMilesOut, setSelectedMilesOut] = useState("2");
  const token = AppUtils.get(Constants.token);
  const id = route.params?.id || "";
  const [reloadInventory, setReloadInventory] = useState(false);
  useEffect(() => {
    if (id !== "0") {
      InventoryFetch(id);
    }
    if (isFocused) {
      InventoryFetch(id);
    }
  }, [id, isFocused, reloadInventory]);

  const InventoryFetch = async (currentId) => {
    try {
      const params = { id: currentId };

      if (!token) {
        console.log("No token found.");
        return null;
      }
      setLoading(true);
      const response = await fetchDataGetApi(API.GetInventory, params, token);
      if (response.status === 200) {
        const result = response.data.data;
        // console.log("------Initial Data", result);
        setResponseData(result);
        AppUtils.set(Constants.DOMdays, result.daysOnMarket);
        setTextField({
          cylinderField: result.cylinders,
          engineField: result.engine,
          oemColorDescField: result.oemColor,
          oemExterior: result.oemExterior,
          oemInterior: result.oemInterior,
          mannualField: result.actualLocation,
          trimField: result.trim,
          milesInField: result.milesIn,
          milesOutFiles: result.milesOut,
          responsibleField: result.responsibleEmpId,
          crAnnoucementField: result.crAnnoucement,
          customTrimField: result.customTrim,
          notesField: result.buyNotes,
          seriesField: result.seriesNum,
          certifying_Company_Name: result.certifying_Company_Name,
          certified_Miles: result.certified_Miles,
          certified_Term: result.certified_Term,
        });
        (AppUtils.storeId = result.storeId),
          (AppUtils.bodyTypeId = result.bodyTypeId),
          (AppUtils.doors = result.doors),
          (AppUtils.extColorId = result.extColorId),
          (AppUtils.intColorId = result.intColorId),
          (AppUtils.interiorTypeId = result.interiorTypeId),
          (AppUtils.transmissionId = result.transmissionId),
          (AppUtils.driveTrainId = result.driveTrainId),
          (AppUtils.vehicleFamilyId = result.vehicleFamilyId),
          (AppUtils.uniCode = result.uniCode),
          (AppUtils.emissionType = result.emissionType),
          (AppUtils.buyerId = result.buyerId),
          (AppUtils.gasLevel = result.gasLevel),
          (AppUtils.responsibleEmpId = result.responsibleEmpId),
          (AppUtils.fuelTypeId = result.fuelTypeId),
          (AppUtils.msrp = result.msrp),
          setDropDown({
            storeId: result.storeId,
            bodyTypeId: result.bodyTypeId,
            doors: result.doors,
            extColorId: result.extColorId,
            intColorId: result.intColorId,
            interiorTypeId: result.interiorTypeId,
            transmissionId: result.transmissionId,
            driveTrainId: result.driveTrainId,
            vehicleFamilyId: result.vehicleFamilyId,
            uniCode: result.uniCode,
            emissionType: result.emissionType,
            buyerId: result.buyerId,
            responsibleEmpId: result.responsibleEmpId,
            fuelTypeId: result.fuelTypeId,
            bodyTypeId_2: result.bodyTypeId_2,
            certifiedBy: result.certifiedBy,
          });
        setRadioBtn({
          availability: result.availablityId,
          Category: result.buyCategory,
          luxuryVehicle: result.isLuxury,
          milesExempt: result.milesExempt,
          warrantyActive: result.warrantyActive,
          serviceDemo: result.isServiceDemo,
          rental: result.isRental,
          floorDemo: result.isFloorDemo,
          otherDemo: result.isOtherDemo,
          leasable: result.isLeasable,
          emissiondone: result.emissionDone,
          buyer: result.buyerIsVendor,
        });
        setSwitchBtn({
          keyAvailable: result.keyAvailable,
          isCPO: result.isCPO,
          milesInUnit: result.milesInUnit,
          milesOutUnit: result.milesOutUnit,
          driveable: result.driveable,
          isTPCertified: result.isTPCertified,
        });
      } else {
        console.log(response.data.message);
        setLoading(false);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
      setLoading(false);
    }
  };

  const saveInventory = async () => {
    // handleNextStep();
    saveDataApi(token, id);
  };

  const saveDataApi = async (token, id) => {
    const result = responseData;
    let updatedValue = textField.milesInField;
    if (typeof updatedValue === "string" && updatedValue.includes(".")) {
      updatedValue = Math.ceil(parseFloat(updatedValue)).toString();
    }
    try {
      const requestBody = {
        vin: result.vin,
        year: result.year,
        make: result.make,
        model: result.model,
        milesInUnit: selectedMilesIn,
        milesOutUnit: selectedMilesOut,
        milesIn: updatedValue,
        milesOut: textField.milesOutFiles,
        bodyTypeId: dropDown.bodyTypeId,
        bodyTypeId_2: dropDown.bodyTypeId_2,
        store:
          (await AppUtils.get(Constants.getStores)).find(
            (store) => store.key === AppUtils.get(Constants.defualtStore)
          )?.value || "ROS",
        storeId: dropDown.storeId,
        isNotDecoded: false,
        actualLocation: textField.mannualField,
        address: null,
        checkInDate: result?.checkInDate || null,
        trim: textField.trimField,
        seriesNum: textField.seriesField,
        customTrim: textField.customTrimField,
        milesExempt: signChecked,
        transmissionId: dropDown.transmissionId,
        doors: dropDown.doors,
        cylinders: textField.cylinderField,
        extColorId: dropDown.extColorId,
        intColorId: dropDown.intColorId,
        oemExterior: textField.oemExterior,
        oemInterior: textField.oemInterior,
        fuelTypeId: dropDown.fuelTypeId,
        driveTrainId: dropDown.driveTrainId,
        engine: textField.engineField,
        availablityId: radiobtn.availability,
        buyerIsVendor: radiobtn.buyer,
        buyerId: dropDown.buyerId,
        buyNotes: textField.notesField,
        warrantyProvider: "",
        warrantyInfoSource: "",
        driveable: switchbtn.driveable,
        emissionDate: null,
        warrantyActive: radiobtn.warrantyActive,
        isFloorDemo: radiobtn.floorDemo,
        isOtherDemo: radiobtn.otherDemo,
        isServiceDemo: radiobtn.serviceDemo,
        isRental: radiobtn.rental,
        isLeasable: radiobtn.leasable,
        isCPO: switchbtn.isCPO,
        emissionDone: radiobtn.emissionDone,
        emissionType: dropDown.emissionType,
        keyAvailable: switchbtn.keyAvailable,
        odoScale: null,
        oemColor: textField.oemColorDescField,
        roofColorId: null,
        roofDetailId: null,
        sunRoof: false,
        uniCode: dropDown.uniCode,
        vehicleFamilyId: dropDown.vehicleFamilyId,
        isInsecpted: false,
        buyCategory: radiobtn.buyCategory,
        isLuxury: radiobtn.luxuryVehicle,
        id: id,
        interiorTypeId: dropDown.interiorTypeId,
        responsibleEmpId: dropDown.responsibleEmpId,
        msrp: "",
        crAnnoucement: textField.crAnnoucementField,
      };
      setLoading(true);
      console.log("requestBody", requestBody);
      // return;
      const response = await fetchDataWithHeader(
        API.UpdateInventory,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const result = response.data;
          Alert.alert("Alert", result.message, [
            {
              text: "OK",
              onPress: () => {
                handleNextStep();
              },
            },
          ]);
        } else {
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
  return (
    <View style={appStyles.whiteBG}>
      <View style={{ flex: 1 }}>
        <TouchableOpacity
          onPress={() => setCurrentView(currentView == "basic" ? "" : "basic")}
        >
          <View
            style={[
              styles.showbar,
              {
                backgroundColor:
                  currentView == "basic" ? "#4285F4" : "rgba(16, 9, 66, 0.2)",
              },
            ]}
          >
            <Text
              style={[
                styles.showbartext,
                {
                  color:
                    currentView == "basic" ? "white" : "rgba(16, 9, 66, 0.37)",
                },
              ]}
            >
              Basic Info
            </Text>
            <AntDesign
              name={currentView == "basic" ? "caretup" : "caretdown"}
              size={15}
              color={currentView == "basic" ? "white" : "rgba(16, 9, 66, 0.37)"}
            />
          </View>
        </TouchableOpacity>
        {currentView == "basic" && responseData && (
          <Step1Basic
            response={responseData}
            setTextField={setTextField}
            setDropDown={setDropDown}
            textField={textField}
            dropDown={dropDown}
            loading={loading}
            radiobtn={radiobtn}
            setRadioBtn={setRadioBtn}
            switchbtn={switchbtn}
            setSwitchBtn={setSwitchBtn}
            id={id}
            navigation={navigation}
            route={route}
            selectedMilesIn={selectedMilesIn}
            setSelectedMilesIn={setSelectedMilesIn}
            selectedMilesOut={selectedMilesOut}
            setSelectedMilesOut={selectedMilesOut}
            signChecked={signChecked}
            setSignCheck={setSignCheck}
            setSelectDateCertified={setSelectDateCertified}
            onChangeReload={() => setReloadInventory((prev) => !prev)}
          />
        )}

        <TouchableOpacity
          onPress={() =>
            setCurrentView(currentView == "second" ? "" : "second")
          }
        >
          <View
            style={[
              styles.showbar,
              {
                backgroundColor:
                  currentView == "second" ? "#4285F4" : "rgba(16, 9, 66, 0.2)",
              },
            ]}
          >
            <Text
              style={[
                styles.showbartext,
                {
                  color:
                    currentView == "second" ? "white" : "rgba(16, 9, 66, 0.37)",
                },
              ]}
            >
              Engine & Vehicle
            </Text>
            <AntDesign
              name={currentView == "second" ? "caretup" : "caretdown"}
              size={15}
              color={
                currentView == "second" ? "white" : "rgba(16, 9, 66, 0.37)"
              }
            />
          </View>
        </TouchableOpacity>
        {currentView == "second" && responseData && (
          <Step2Engine
            response={responseData}
            setTextField={setTextField}
            setDropDown={setDropDown}
            textField={textField}
            dropDown={dropDown}
            loading={loading}
            radiobtn={radiobtn}
            setRadioBtn={setRadioBtn}
            id={id}
          />
        )}
        <TouchableOpacity
          onPress={() => setCurrentView(currentView == "third" ? "" : "third")}
        >
          <View
            style={[
              styles.showbar,
              {
                backgroundColor:
                  currentView == "third" ? "#4285F4" : "rgba(16, 9, 66, 0.2)",
              },
            ]}
          >
            <Text
              style={[
                styles.showbartext,
                {
                  color:
                    currentView == "third" ? "white" : "rgba(16, 9, 66, 0.37)",
                },
              ]}
            >
              Additional Details
            </Text>
            <AntDesign
              name={currentView == "third" ? "caretup" : "caretdown"}
              size={15}
              color={currentView == "third" ? "white" : "rgba(16, 9, 66, 0.37)"}
            />
          </View>
        </TouchableOpacity>
        {currentView == "third" && responseData && (
          <Step3Package
            response={responseData}
            setTextField={setTextField}
            setDropDown={setDropDown}
            textField={textField}
            dropDown={dropDown}
            radiobtn={radiobtn}
            setRadioBtn={setRadioBtn}
            loading={loading}
          />
        )}
        <TouchableOpacity
          onPress={() => setCurrentView(currentView == "forth" ? "" : "forth")}
        >
          <View
            style={[
              styles.showbar,
              {
                backgroundColor:
                  currentView == "forth" ? "#4285F4" : "rgba(16, 9, 66, 0.2)",
              },
            ]}
          >
            <Text
              style={[
                styles.showbartext,
                {
                  color:
                    currentView == "forth" ? "white" : "rgba(16, 9, 66, 0.37)",
                },
              ]}
            >
              Warranty
            </Text>
            <AntDesign
              name={currentView == "forth" ? "caretup" : "caretdown"}
              size={15}
              color={currentView == "forth" ? "white" : "rgba(16, 9, 66, 0.37)"}
            />
          </View>
        </TouchableOpacity>
        {currentView == "forth" && responseData && (
          <Step4Warranty id={id} navigation={navigation} />
        )}
      </View>

      <View>
        <TouchableOpacity style={styles.button} onPress={saveInventory}>
          <Text style={styles.btntext}>SAVE AND NEXT</Text>
        </TouchableOpacity>
      </View>
      {/* </SafeAreaView> */}
    </View>
  );
};
const styles = StyleSheet.create({
  showbartext: {
    fontSize: 18,
    fontFamily: "LatoBold",
    color: AppColors.white,
  },
  showbar: {
    flexDirection: "row",
    height: 52,
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    marginVertical: 5,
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
});

export default VehicleOption;
