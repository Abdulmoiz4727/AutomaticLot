import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  Keyboard,
  ScrollView,
} from "react-native";
import React, { useEffect, useState } from "react";
import AntDesign from "react-native-vector-icons/AntDesign";
import StepIndicator from "react-native-step-indicator";
import appStyles from "../../../Styles/appStyles";
import { SafeAreaView } from "react-native-safe-area-context";
import BackArrow from "../../../Helpers/BackArrow";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Checkin from "./Checkin";
import KeyInfo from "./KeyInfo";
import TiresWheelsNew from "./TiresWheelsNew";
import TiresWheelsOld from "./Tires";
import Exterior from "./Exterior";
import Interior from "./Interior";
import Mechanical from "./Mechanical";
import Glass from "./Glass";
import Accessory from "./Accessory";
import AppColors from "../../../Designables/AppColors";

const UpdateConditionReports = ({ navigation, route }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [responseData, setResponseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const labels = [
    "Checkin",
    // "Keyinfo",
    "Tires & Wheels",
    "Exterior",
    "Interior",
    "Mechnical",
    "Glass",
    "Accessory",
  ];

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <Checkin
            navigation={navigation}
            route={route}
            handleNextStep={handleNextStep}
          />
        );
      // case 1:
      //   return (
      //     <KeyInfo
      //       navigation={navigation}
      //       route={route}
      //       handleNextStep={handleNextStep}
      //     />
      //   );
      case 1:
        return (
          <TiresWheelsNew
            navigation={navigation}
            route={route}
            handleNextStep={handleNextStep}
          />
        );
      case 2:
        return (
          <Exterior
            navigation={navigation}
            route={route}
            handleNextStep={handleNextStep}
          />
        );
      case 3:
        return (
          <Interior
            navigation={navigation}
            route={route}
            handleNextStep={handleNextStep}
          />
        );
      case 4:
        return (
          <Mechanical
            navigation={navigation}
            route={route}
            handleNextStep={handleNextStep}
          />
        );
      case 5:
        return (
          <Glass
            navigation={navigation}
            route={route}
            handleNextStep={handleNextStep}
          />
        );
      case 6:
        return (
          <Accessory
            navigation={navigation}
            route={route}
            handleNextStep={handleNextStep}
          />
        );
      // Add cases for additional steps
      default:
        return null;
    }
  };
  const handleNextStep = () => {
    if (currentStep < labels.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };
  const totalLabelWidth = labels.length * 80;
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={styles.headerContainer}>
        <View style={{ marginHorizontal: 10 }}>
          <BackArrow />
        </View>
        <Text style={appStyles.headingtext}>Condition Report</Text>
      </View>
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          // contentContainerStyle={{ width: totalLabelWidth }}
        >
          <View
            style={{
              width: totalLabelWidth,
              backgroundColor: AppColors.lightBlue,
            }}
          >
            <StepIndicator
              labels={labels}
              currentPosition={currentStep}
              stepCount={labels.length}
              customStyles={customStyles}
              onPress={setCurrentStep}
            />
          </View>
        </ScrollView>
      </View>
      <View
        style={{
          width: "100%",
          borderColor: "#BAD2FB",
          borderBottomWidth: 2,
          paddingVertical: 5,
          backgroundColor: AppColors.lightBlue,
        }}
      />
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        onPress={() => Keyboard.dismiss()}
      >
        {renderStepContent()}
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

const customStyles = {
  stepIndicatorSize: 25,
  currentStepIndicatorSize: 25,
  separatorStrokeWidth: 2,
  currentStepStrokeWidth: 2,
  stepStrokeCurrentColor: "#4285F4",
  stepStrokeWidth: 4,
  stepStrokeFinishedColor: "#75DB1B",
  stepStrokeUnFinishedColor: "#B3B3B3",
  separatorFinishedColor: "#75DB1B",
  separatorUnFinishedColor: "#B3B3B3",
  stepIndicatorFinishedColor: "#75DB1B",
  stepIndicatorUnFinishedColor: "#B3B3B3",
  stepIndicatorCurrentColor: "white",
  stepIndicatorLabelFontSize: 12,
  currentStepIndicatorLabelFontSize: 12,
  stepIndicatorLabelCurrentColor: "white",
  stepIndicatorLabelFinishedColor: "#75DB1B",
  stepIndicatorLabelUnFinishedColor: "#B3B3B3",
  labelColor: "#B3B3B3",
  labelSize: 13,
  currentStepLabelColor: "#4285F4",
  labelWidth: 90,
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 0,
    paddingVertical: 10,
    backgroundColor: AppColors.lightBlue,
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

export default UpdateConditionReports;
