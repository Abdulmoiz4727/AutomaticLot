import { View, ActivityIndicator } from "react-native";
import React from "react";
import appStyles from "../Styles/appStyles";

const Indicator = () => {
  return (
    <View style={appStyles.loadingContainer}>
      <ActivityIndicator size={40} />
    </View>
  );
};

export default Indicator;
