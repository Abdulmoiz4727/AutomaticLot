import {
  borderColor,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import BackArrow from "../../Helpers/BackArrow";
import { SafeAreaView } from "react-native-safe-area-context";
import appStyles from "../../Styles/appStyles";
import AppColors from "../../Designables/AppColors";
import { CheckBox } from "react-native-elements";
import DropDownNew from "../../Helpers/DropDownNew";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import { useNavigation } from "@react-navigation/native";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import { fetchDataGetApi, fetchDataWithHeader } from "../Api";
import { API } from "../Constant";
import Indicator from "../../Helpers/Indicator";
const ExteriorOption = [
  { key: 35, value: "Windshield Pillar" },
  { key: 36, value: "Front Bumper" },
  { key: 37, value: "Front Bumper Cover" },
  { key: 38, value: "LF Bumper Cover" },
  { key: 39, value: "RF Bumper Cover" },
  { key: 40, value: "F Bumper Cover Center" },
  { key: 41, value: "F Bumper Cover Upper" },
  { key: 42, value: "F Bumper Cover Lower" },
  { key: 43, value: "F Bumper Cover L Center" },
  { key: 44, value: "F Bumper Cover R Center" },
];
const InteriorOption = [
  { key: 497, value: "Convertible Top" },
  { key: 498, value: "Wind-Draft Deflector" },
  { key: 499, value: "Wind-Draft Deflector Bag" },
  { key: 500, value: "Trunk Trim" },
  { key: 501, value: "Cargo Carpet" },
  { key: 502, value: "Cargo Mat" },
  { key: 503, value: "Cargo Net" },
  { key: 504, value: "Rear Sill Plate" },
  { key: 505, value: "Convertible Top Boot" },
  { key: 506, value: "Convertible Top Boot Bag" },
];
const MechanicalOption = [
  { key: 756, value: "Windshield Wiper " },
  { key: 757, value: "Left Wiper Blade " },
  { key: 758, value: "Left Wiper Arm" },
  { key: 759, value: "Right Wiper Arm" },
  { key: 760, value: "Right Wiper Blade" },
  { key: 761, value: "Impact Absorber" },
  { key: 762, value: "L Headlight Wiper" },
  { key: 763, value: "R Headlight Wiper" },
  { key: 764, value: "L Headlight Housing" },
  { key: 765, value: "L Headlamp Mounting Panel" },
];
const GlassOption = [
  { key: 477, value: "Windshield " },
  { key: 478, value: "Windshield w/Rain Sensor " },
  { key: 479, value: "Windshield Heated" },
  { key: 480, value: "Panoramic Roof" },
  { key: 481, value: "LF Window" },
  { key: 482, value: "LF Door" },
  { key: 483, value: "LF Vent" },
  { key: 484, value: "LR Window" },
  { key: 485, value: "RL Sliding Door Windowear" },
  { key: 486, value: "L Sliding Door" },
];
const AccessoryOption = [
  { key: 1, value: "Rear Camera" },
  { key: 2, value: "Stereo" },
  { key: 3, value: "CD Changer" },
  { key: 4, value: "Climate Control Panel" },
  { key: 5, value: "Audio/Visual" },
  { key: 6, value: "CD Player" },
  { key: 7, value: "Cassette Tape Player" },
  { key: 8, value: "Power Antenna" },
  { key: 9, value: "Radio" },
  { key: 10, value: "Radio Controls" },
];

const AddTemplate = ({ route }) => {
  const [responseData, setResponseData] = useState(null);
  const token = AppUtils.get(Constants.token);
  const [loading, setLoading] = useState(false);
  const id = route.params?.id || 0; // Default to '0' if id is not passed
  const navigation = useNavigation();
  const [dropDown, setDropDown] = useState([]);
  const [storeId, setStoreId] = useState(AppUtils.get(Constants.defualtStore));
  const [nameText, setNameText] = useState();
  const [selectedOptions, setSelectedOptions] = useState({
    exterior: Array(ExteriorOption.length).fill(false),
    interior: Array(InteriorOption.length).fill(false),
    mechanical: Array(MechanicalOption.length).fill(false),
    glass: Array(GlassOption.length).fill(false),
    accessory: Array(AccessoryOption.length).fill(false),
  });
  // const handleCheckboxChange = (section, index) => {
  //   const updatedOptions = { ...selectedOptions };
  //   updatedOptions[section][index] = !updatedOptions[section][index];
  //   setSelectedOptions(updatedOptions);
  // };
  console.log("the def id", id);
  useEffect(() => {
    if (id > 0) {
      GetCRTemplateById(id);
    }
  }, [id]);

  const GetCRTemplateById = async (currentId) => {
    try {
      const params = { id: currentId };

      if (!token) {
        console.log("No token found.");
        return;
      }
      setLoading(true);
      const response = await fetchDataGetApi(
        API.GetCRTemplateById,
        params,
        token
      );
      if (response.status === 200) {
        setLoading(false);
        const responseDataVal = response.data.data;
        setStoreId(responseDataVal.storeId);
        setNameText(responseDataVal.name);
        console.log("The response", JSON.stringify(responseDataVal, null, 1));

        setResponseData(responseDataVal);

        //   );
        setSelectedOptions((prevState) => ({
          exterior: ExteriorOption.map((option) =>
            responseDataVal?.details.some(
              (detail) => detail.componentIds.includes(option.key) || false
            )
          ),
          interior: InteriorOption.map((option) =>
            responseDataVal?.details.some(
              (detail) => detail.componentIds.includes(option.key) || false
            )
          ),
          mechanical: MechanicalOption.map((option) =>
            responseDataVal?.details.some(
              (detail) => detail.componentIds.includes(option.key) || false
            )
          ),
          glass: GlassOption.map((option) =>
            responseDataVal?.details.some(
              (detail) => detail.componentIds.includes(option.key) || false
            )
          ),
          accessory: AccessoryOption.map((option) =>
            responseDataVal?.details.some(
              (detail) => detail.componentIds.includes(option.key) || false
            )
          ),
          // interior: InteriorOption.map((option) =>
          //   responseDataVal?.details.includes(option.key)
          // ),
          // mechanical: MechanicalOption.map((option) =>
          //   responseDataVal.details.includes(option.key)
          // ),
          // glass: GlassOption.map((option) =>
          //   responseDataVal.details.includes(option.key)
          // ),
          // accessory: AccessoryOption.map((option) =>
          //   responseDataVal.details.includes(option.key)
          // ),
        }));
        // Update state with the default values
      } else {
        setLoading(false);
        console.log("Response error", response.data.message);
        AppUtils.removeItemFromAsyncStore(AppUtils.get(Constants.token));
      }
    } catch (error) {
      setLoading(false);
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveTemplate = async () => {
    if (!storeId || !nameText) {
      Alert.alert("Alert", " (*) Text field cannot be empty.");
      return;
    }
    fetchDataFromApi(token, id);
  };

  const fetchDataFromApi = async (token, id) => {
    const exteriorIds = ExteriorOption.filter(
      (_, index) => selectedOptions.exterior[index]
    ).map((option) => option.key);
    const interiorIds = InteriorOption.filter(
      (_, index) => selectedOptions.interior[index]
    ).map((option) => option.key);
    const mechanicalIds = MechanicalOption.filter(
      (_, index) => selectedOptions.mechanical[index]
    ).map((option) => option.key);
    const glassIds = GlassOption.filter(
      (_, index) => selectedOptions.glass[index]
    ).map((option) => option.key);
    const accessoryIds = AccessoryOption.filter(
      (_, index) => selectedOptions.accessory[index]
    ).map((option) => option.key);
    const detail = [
      { categoryId: 1, ComponentIds: exteriorIds },
      { categoryId: 2, ComponentIds: interiorIds },
      { categoryId: 3, ComponentIds: mechanicalIds },
      { categoryId: 5, ComponentIds: glassIds },
      { categoryId: 6, ComponentIds: accessoryIds },
    ];
    try {
      const requestBody = {
        id: id,
        name: nameText,
        storeId: storeId,
        detail: detail,
      };
      console.log("save parms", JSON.stringify(requestBody, null, 1));

      setLoading(true);
      const response = await fetchDataWithHeader(
        API.AddUpdateCrTemplate,
        requestBody,
        token
      );
      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          Alert.alert("Alert", responseDataVal.message, [
            {
              text: "OK",
              onPress: () => {
                navigation.goBack();
              },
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
  const handleCheckboxChange = (section, index) => {
    const updatedOptions = { ...selectedOptions };
    updatedOptions[section][index] = !updatedOptions[section][index];
    setSelectedOptions(updatedOptions);
  };
  return (
    <SafeAreaView style={styles.mainContainer}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Add Templates</Text>
      </View>
      <View style={styles.dropDownInner}>
        <View style={styles.dropDownContainer}>
          <View style={styles.textFieldContainer}>
            <CustomOutlinedTextField
              label="Name *"
              value={AppUtils.getTextFieldValue(nameText ?? "")}
              onChangeText={(value) => setNameText(value)}
            />
          </View>
        </View>
        <View style={styles.dropDownContainer}>
          <DropDownNew
            label="Store Name *"
            type={"store"}
            defaultId={storeId ?? AppUtils.get(Constants.defualtStore)}
            onSelectionChange={(value) => setStoreId(value)}
            data={AppUtils.get(Constants.getStores)}
          />
        </View>
      </View>
      {/* {responseData ? ( */}
      <ScrollView showsVerticalScrollIndicator={false}>
        <OptionScreen
          title="Exterior"
          options={ExteriorOption}
          selectedOptions={selectedOptions.exterior}
          onChange={(index) => handleCheckboxChange("exterior", index)}
        />
        <OptionScreen
          title="Interior"
          options={InteriorOption}
          selectedOptions={selectedOptions.interior}
          onChange={(index) => handleCheckboxChange("interior", index)}
        />
        <OptionScreen
          title="Mechanical"
          options={MechanicalOption}
          selectedOptions={selectedOptions.mechanical}
          onChange={(index) => handleCheckboxChange("mechanical", index)}
        />
        <OptionScreen
          title="Glass"
          options={GlassOption}
          selectedOptions={selectedOptions.glass}
          onChange={(index) => handleCheckboxChange("glass", index)}
        />
        <OptionScreen
          title="Accessory"
          options={AccessoryOption}
          selectedOptions={selectedOptions.accessory}
          onChange={(index) => handleCheckboxChange("accessory", index)}
        />
      </ScrollView>
      {/* ) : (
        <Indicator /> // Show loading indicator while data is being fetched
      )} */}
      <View
        style={{
          flexDirection: "row",
          marginHorizontal: 15,
          justifyContent: "center",
          marginVertical: 8,
          alignItems: "center",
        }}
      >
        <TouchableOpacity
          style={[styles.button, { backgroundColor: "red" }]}
          onPress={() => navigation.goBack()}
        >
          <Text
            style={[
              styles.btntext,
              { paddingVertical: 15, paddingHorizontal: 35 },
            ]}
          >
            CANCEL
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={saveTemplate}>
          <Text
            style={[
              styles.btntext,
              { paddingVertical: 15, paddingHorizontal: 48 },
            ]}
          >
            SAVE
          </Text>
        </TouchableOpacity>
      </View>
      {loading && <Indicator />}
    </SafeAreaView>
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
const OptionScreen = ({ title, options, selectedOptions, onChange }) => {
  return (
    <View style={{ marginVertical: 10, marginHorizontal: 15 }}>
      <Text style={{ fontSize: 25, fontFamily: "LatoBold", paddingBottom: 15 }}>
        {title}
      </Text>

      {options.map((option, index) => (
        <View
          key={option.key}
          style={{ flexDirection: "row", alignItems: "center" }}
        >
          <CheckBox
            checked={selectedOptions[index]}
            onPress={() => onChange(index)}
            //  onPress={() => handleCheckboxChange(index)}
            //  onPress={() => onChange(index)}
            checkedIcon="check-square"
            checkedColor="#4285F4"
            containerStyle={{ margin: 3, padding: 3 }}
            textStyle={{
              color: selectedOptions[index]
                ? "#4285F4"
                : "rgba(40, 4, 61, 0.6)",
            }}
          />
          <Text
            style={{
              color: selectedOptions[index]
                ? "#4285F4"
                : "rgba(40, 4, 61, 0.6)",
              fontFamily: selectedOptions[index] ? "LatoBold" : "LatoMedium",
            }}
          >
            {option.value}
          </Text>
        </View>
      ))}
    </View>
  );
};

const Exterior = ({ response, setSelectedOptions, selectedOptions }) => {
  // const [selectedOptions, setSelectedOptions] = useState(
  //   //  Array(InteriorOption.length).fill(false)
  //   ExteriorOption.map((option) => response?.details.some(detail => detail.componentIds.includes(option.key) || false))
  //   );
  // const handleCheckboxChange = (index) => {
  //   const newSelectedOptions = [...selectedOptions];
  //   newSelectedOptions[index] = !newSelectedOptions[index];
  //   setSelectedOptions(newSelectedOptions);
  // };
  const handleCheckboxChange = (section, index) => {
    const updatedOptions = { ...selectedOptions };
    updatedOptions[section][index] = !updatedOptions[section][index];
    setSelectedOptions(updatedOptions);
  };
  return (
    <View
      style={{
        borderColor: AppColors.border,
        borderWidth: 1,
        marginHorizontal: 15,
        borderRadius: 10,
        marginVertical: 10,
      }}
    >
      <Text style={{ padding: 15, fontSize: 25, fontFamily: "LatoBold" }}>
        Exterior
      </Text>
      <HorizentallLine />
      <View>
        {ExteriorOption.map((item, index) => (
          <View
            key={index}
            style={{ flexDirection: "row", alignItems: "center" }}
          >
            <CheckBox
              checked={selectedOptions[index]}
              onPress={() => handleCheckboxChange(1, index)}
              checkedIcon="check-square"
              checkedColor="#4285F4"
              containerStyle={{ margin: 3, padding: 3 }}
              textStyle={{
                color: selectedOptions[index]
                  ? "#4285F4"
                  : "rgba(40, 4, 61, 0.6)",
              }}
            />
            <Text
              style={[
                styles.text,
                {
                  color: selectedOptions[index]
                    ? "#4285F4"
                    : "rgba(40, 4, 61, 0.6)",
                  fontFamily: selectedOptions[index]
                    ? "LatoBold"
                    : "LatoMedium",
                },
              ]}
            >
              {item.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};
const Interior = ({ response }) => {
  const [selectedOptions, setSelectedOptions] = useState(
    //  Array(InteriorOption.length).fill(false)
    InteriorOption.map((option) =>
      response?.details.some(
        (detail) => detail.componentIds.includes(option.key) || false
      )
    )
  );
  const handleCheckboxChange = (index) => {
    const newSelectedOptions = [...selectedOptions];
    newSelectedOptions[index] = !newSelectedOptions[index];
    setSelectedOptions(newSelectedOptions);
  };
  return (
    <View
      style={{
        borderColor: AppColors.border,
        borderWidth: 1,
        marginHorizontal: 15,
        borderRadius: 10,
        marginVertical: 10,
      }}
    >
      <Text style={{ padding: 15, fontSize: 25, fontFamily: "LatoBold" }}>
        Interior
      </Text>
      <HorizentallLine />
      <View>
        {InteriorOption.map((item, index) => (
          <View
            key={index}
            style={{ flexDirection: "row", alignItems: "center" }}
          >
            <CheckBox
              checked={selectedOptions[index]}
              onPress={() => handleCheckboxChange(index)}
              checkedIcon="check-square"
              checkedColor="#4285F4"
              containerStyle={{ margin: 3, padding: 3 }}
              textStyle={{
                color: selectedOptions[index]
                  ? "#4285F4"
                  : "rgba(40, 4, 61, 0.6)",
              }}
            />
            <Text
              style={[
                styles.text,
                {
                  color: selectedOptions[index]
                    ? "#4285F4"
                    : "rgba(40, 4, 61, 0.6)",
                  fontFamily: selectedOptions[index]
                    ? "LatoBold"
                    : "LatoMedium",
                },
              ]}
            >
              {item.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};
const Mechanical = ({ response }) => {
  const [selectedOptions, setSelectedOptions] = useState(
    //  Array(MechanicalOption.length).fill(false)
    MechanicalOption.map((option) =>
      response?.details.some(
        (detail) => detail.componentIds.includes(option.key) || false
      )
    )
  );
  const handleCheckboxChange = (index) => {
    const newSelectedOptions = [...selectedOptions];
    newSelectedOptions[index] = !newSelectedOptions[index];
    setSelectedOptions(newSelectedOptions);
  };
  return (
    <View
      style={{
        borderColor: AppColors.border,
        borderWidth: 1,
        marginHorizontal: 15,
        borderRadius: 10,
        marginVertical: 10,
      }}
    >
      <Text style={{ padding: 15, fontSize: 25, fontFamily: "LatoBold" }}>
        Mechanical
      </Text>
      <HorizentallLine />
      <View>
        {MechanicalOption.map((item, index) => (
          <View
            key={index}
            style={{ flexDirection: "row", alignItems: "center" }}
          >
            <CheckBox
              checked={selectedOptions[index]}
              onPress={() => handleCheckboxChange(index)}
              checkedIcon="check-square"
              checkedColor="#4285F4"
              containerStyle={{ margin: 3, padding: 3 }}
              textStyle={{
                color: selectedOptions[index]
                  ? "#4285F4"
                  : "rgba(40, 4, 61, 0.6)",
              }}
            />
            <Text
              style={[
                styles.text,
                {
                  color: selectedOptions[index]
                    ? "#4285F4"
                    : "rgba(40, 4, 61, 0.6)",
                  fontFamily: selectedOptions[index]
                    ? "LatoBold"
                    : "LatoMedium",
                },
              ]}
            >
              {item.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};
const Glass = ({ response }) => {
  const [selectedOptions, setSelectedOptions] = useState(
    // Array(GlassOption.length).fill(false)
    GlassOption.map((option) =>
      response?.details.some(
        (detail) => detail.componentIds.includes(option.key) || false
      )
    )
  );
  const handleCheckboxChange = (index) => {
    const newSelectedOptions = [...selectedOptions];
    newSelectedOptions[index] = !newSelectedOptions[index];
    setSelectedOptions(newSelectedOptions);
  };
  return (
    <View
      style={{
        borderColor: AppColors.border,
        borderWidth: 1,
        marginHorizontal: 15,
        borderRadius: 10,
        marginVertical: 10,
      }}
    >
      <Text style={{ padding: 15, fontSize: 25, fontFamily: "LatoBold" }}>
        Glass
      </Text>
      <HorizentallLine />
      <View>
        {MechanicalOption.map((item, index) => (
          <View
            key={index}
            style={{ flexDirection: "row", alignItems: "center" }}
          >
            <CheckBox
              checked={selectedOptions[index]}
              onPress={() => handleCheckboxChange(index)}
              checkedIcon="check-square"
              checkedColor="#4285F4"
              containerStyle={{ margin: 3, padding: 3 }}
              textStyle={{
                color: selectedOptions[index]
                  ? "#4285F4"
                  : "rgba(40, 4, 61, 0.6)",
              }}
            />
            <Text
              style={[
                styles.text,
                {
                  color: selectedOptions[index]
                    ? "#4285F4"
                    : "rgba(40, 4, 61, 0.6)",
                  fontFamily: selectedOptions[index]
                    ? "LatoBold"
                    : "LatoMedium",
                },
              ]}
            >
              {item.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};
const Accessory = ({ response }) => {
  const [selectedOptions, setSelectedOptions] = useState(
    AccessoryOption.map((option) =>
      response?.details.some(
        (detail) => detail.componentIds.includes(option.key) || false
      )
    )
    // Array(AccessoryOption.length).fill(false)
  );
  const handleCheckboxChange = (index) => {
    const newSelectedOptions = [...selectedOptions];
    newSelectedOptions[index] = !newSelectedOptions[index];
    setSelectedOptions(newSelectedOptions);
  };
  return (
    <View
      style={{
        borderColor: AppColors.border,
        borderWidth: 1,
        marginHorizontal: 15,
        borderRadius: 10,
        marginVertical: 10,
      }}
    >
      <Text style={{ padding: 15, fontSize: 25, fontFamily: "LatoBold" }}>
        Accessory
      </Text>
      <HorizentallLine />
      <View>
        {MechanicalOption.map((item, index) => (
          <View
            key={index}
            style={{ flexDirection: "row", alignItems: "center" }}
          >
            <CheckBox
              checked={selectedOptions[index]}
              onPress={() => handleCheckboxChange(index)}
              checkedIcon="check-square"
              checkedColor="#4285F4"
              containerStyle={{ margin: 3, padding: 3 }}
              textStyle={{
                color: selectedOptions[index]
                  ? "#4285F4"
                  : "rgba(40, 4, 61, 0.6)",
              }}
            />
            <Text
              style={[
                styles.text,
                {
                  color: selectedOptions[index]
                    ? "#4285F4"
                    : "rgba(40, 4, 61, 0.6)",
                  fontFamily: selectedOptions[index]
                    ? "LatoBold"
                    : "LatoMedium",
                },
              ]}
            >
              {item.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  dropDownInner: {
    marginVertical: 4,
    justifyContent: "space-between",
    //  marginHorizontal: 8,
    flexDirection: "row",
    marginVertical: 0,
    marginHorizontal: 0,
  },
  dropDownContainer: {
    flex: 1,
    marginHorizontal: 0,
  },
  textFieldContainer: {
    marginVertical: 8,
    marginLeft: 10,
    flexDirection: "row",
    height: 50,
  },
  button: {
    height: 62,
    backgroundColor: AppColors.blue,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 15,
    marginHorizontal: 5,
  },
  btntext: {
    color: "white",
    fontSize: 16,
    lineHeight: 16,
    fontFamily: "LatoBold",
  },
  text: {
    fontSize: 16,
    fontFamily: "LatoMedium",
  },
});
export default AddTemplate;
