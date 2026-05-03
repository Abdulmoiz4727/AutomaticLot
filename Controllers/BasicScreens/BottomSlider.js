import React, { useState } from "react";
import { StyleSheet, Text, View, TouchableOpacity } from "react-native";
import AppColors from "../../Designables/AppColors";
import { LogBox } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const BottomSlider = () => {
  LogBox.ignoreLogs([
    "Warning: This synthetic event is reused for performance reasons. If you're seeing this, you're accessing the property `nativeEvent` on a released/nullified synthetic event. This is set to null. If you must keep the original synthetic event around, use event.persist(). See https://reactjs.org/link/event-pooling for more information.",
  ]);
  return (
    <SafeAreaView>
      <View
        style={{
          paddingHorizontal: 10,
          paddingVertical: 20,
          justifyContent: "center",
          alignItems: "center",
          height: 500,
        }}
      >
        <TouchableOpacity>
          <Text style={styles.btn}>Window Sticker</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Text style={styles.btn}>Inventory Sticker</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Text style={styles.btn}>BG AS-IS - PrePrinted Back</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  btn: {
    color: "white",
    backgroundColor: AppColors.blue,
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginVertical: 10,
    borderRadius: 10,
    fontFamily: "LatoBold",
    fontSize: 16,
  },
});
export default BottomSlider;
