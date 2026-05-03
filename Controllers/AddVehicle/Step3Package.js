import {
  Text,
  View,
  TouchableOpacity,
  StyleSheet,
  Image,
  TextInput,
} from "react-native";
import React, { useState, useEffect } from "react";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import RadioButton from "../../Designables/RadioButton";
import AppColors from "../../Designables/AppColors";
import appStyles from "../../Styles/appStyles";
import DropDownNew from "../../Helpers/DropDownNew";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";
import CustomTextArea from "../../Designables/CustomTextArea";
import Indicator from "../../Helpers/Indicator";
import CustomDatePicker from "../../Helpers/CustomDatePicker";
import { launchCamera } from "react-native-image-picker";

const Step3Package = ({
  response,
  setTextField,
  setDropDown,
  textField,
  dropDown,
  setRadioBtn,
  radiobtn,
  loading,
}) => {
  const [selectDate, setSelectDate] = useState("");
  const [isEmissionDone, setIsEmissionDone] = useState(false);
  const result = response;
  const [selectedBuyerType, setSelectedBuyerType] = useState(
    response.buyerIsVendor
  );
  const handleDropDownChange = (value, type) => {
    console.log(`the field is ${value} & type is ${type} `);
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };
  const handleEmissionChange = (value, type) => {
    setRadioBtn((prev) => ({ ...prev, [type]: value }));
    if (value === "No") {
      setIsEmissionDone(false);
    } else {
      setIsEmissionDone(true);
    }
  };
  const handleChange = (value, id, type) => {
    console.log("value", id);
    setRadioBtn((prev) => ({ ...prev, [type]: id }));
    setSelectedBuyerType(id);
  };
  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };
  return (
    <View style={{ marginBottom: 100 }}>
      <Text style={styles.text}>Emission Done:</Text>
      <View style={styles.radioMain}>
        <RadioButton
          values={[
            { id: true, label: "Yes" },
            { id: false, label: "No" },
          ]}
          defaultId={result.emissionDone}
          onChange={(newValue) =>
            handleEmissionChange(newValue, "emissionDone")
          }
        />
      </View>
      <View
        style={[
          styles.ListBox,
          { backgroundColor: isEmissionDone ? "white" : "#ECECEC" },
        ]}
      >
        <CustomDatePicker
          label="Emission Date"
          defaultDateString={result?.emissionDate}
          onConfirm={(dateTime) => {
            setSelectDate(moment(dateTime).format("MM/DD/YYYY"));
          }}
          disabled={!isEmissionDone}
        />
      </View>
      <DropDownNew
        label="Emission State"
        type={"emissionType"}
        defaultId={AppUtils.emissionType}
        onSelectionChange={(value) =>
          handleDropDownChange(value, "emissionType")
        }
        data={AppUtils.get(Constants.emissionType)}
        disabled={!isEmissionDone}
      />
      <View
        style={{
          width: "100%",
          borderColor: "#BAD2FB",
          borderBottomWidth: 1,
          marginVertical: 30,
        }}
      />
      <Text style={styles.text}>Buyer:</Text>
      <View style={styles.radioMain}>
        <RadioButton
          values={[
            { id: true, label: "Employee" },
            { id: false, label: "Vendor" },
          ]}
          defaultId={result?.buyerIsVendor}
          onChange={handleChange}
          type={"buyer"}
        />
      </View>
      {selectedBuyerType === true ? (
        <DropDownNew
          label="Employee"
          type="buyerId"
          defaultId={AppUtils.buyerId}
          onSelectionChange={(value) => handleDropDownChange(value, "buyerId")}
          data={AppUtils.get(Constants.EmployeeBDC)}
        />
      ) : (
        <DropDownNew
          label="Buyer Name"
          type="buyerId"
          defaultId={response?.buyerId || 186}
          onSelectionChange={(value) => handleDropDownChange(value, "buyerId")}
          data={AppUtils.get(Constants.vendor)}
        />
      )}
      <DropDownNew
        label="Assign All Leads"
        type="responsibleEmpId"
        defaultId={AppUtils.responsibleEmpId}
        onSelectionChange={(value) =>
          handleDropDownChange(value, "responsibleEmpId")
        }
        data={AppUtils.get(Constants.EmployeeBDC)}
      />
      <View style={appStyles.fieldBox}>
        <CustomOutlinedTextField
          label="CR Annoucements"
          value={AppUtils.getTextFieldValue(textField.crAnnoucementField)}
          onChangeText={(value) =>
            handleChangeText("crAnnoucementField", value)
          }
        />
      </View>
      <View style={appStyles.notesBox}>
        <CustomTextArea
          label="Buyer Notes"
          value={AppUtils.getTextFieldValue(textField.notesField)}
          onChangeText={(value) => handleChangeText("notesField", value)}
        />
      </View>
      {/* {loading && <Indicator />} */}
    </View>
  );
};
const styles = StyleSheet.create({
  text: {
    fontSize: 18,
    color: AppColors.purple,
    opacity: 0.5,
    fontFamily: "LatoRegular",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  textinput: {
    fontSize: 18,
    color: AppColors.purple,
    opacity: 0.5,
    fontFamily: "LatoRegular",
  },
  ListBox: {
    borderWidth: 0.5,
    borderColor: "gray",
    borderRadius: 10,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 15,
    marginVertical: 10,
    marginHorizontal: 10,
  },
  line: {
    borderWidth: 0.5,
    height: 40,
    marginHorizontal: 10,
  },
  noteBox: {
    borderWidth: 1,
    borderColor: "gray",
    borderRadius: 10,
    height: 150,
    paddingHorizontal: 20,
    marginVertical: 10,
    paddingVertical: 10,
    marginHorizontal: 20,
  },
  DateListBox: {
    borderWidth: 0.5,
    borderColor: "gray",
    borderRadius: 10,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 15,
    marginVertical: 10,
    marginHorizontal: 10,
  },
});

export default Step3Package;
