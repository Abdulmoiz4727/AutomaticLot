import { StyleSheet, Text, View, TouchableOpacity, Image } from "react-native";
import React, { useState } from "react";
import appStyles from "../../Styles/appStyles";

const AuditsCard = ({ auditsData }) => {
  const [showBottomBox, setShowBottomBox] = useState(false);

  const hideAndShowView = () => {
    setShowBottomBox(!showBottomBox);
  };
  return (
    <View testID="CollectionView" style={appStyles.dashboardCollection}>
      <TopCollectionView
        showBottomBox={showBottomBox}
        auditsData={auditsData}
      />
      <View style={[styles.buttonContainer, { marginLeft: -3 }]}>
        <TouchableOpacity style={styles.button} onPress={hideAndShowView}>
          <Image
            source={require("../../assets/filterDown.png")}
            style={styles.buttonIcon}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const TopCollectionView = ({ auditsData, showBottomBox }) => {
  return (
    <>
      <Text style={appStyles.boldLato}>Audits</Text>
      <View testID="mainBox" style={{ marginTop: 16, marginBottom: 8 }}>
        <View testID="topBox" style={appStyles.topBox}>
          {auditsData &&
            auditsData.data &&
            auditsData.data.map((item, index) => {
              if (index < 4 || showBottomBox) {
                return (
                  <BoxHandle
                    key={index}
                    index={index}
                    value={item.count}
                    label={item.status}
                  />
                );
              }
              return null;
            })}
        </View>
      </View>
    </>
  );
};

const BoxHandle = ({ value = 0, label, index, inventoryData }) => {
  return (
    <TouchableOpacity
      key={index}
      onPress={() => handleButtonClick(index)}
      testID={`box${index}`}
      style={appStyles.collectionBox}
    >
      <View>
        <View style={styles.contentContainer}>
          <View>
            <Text style={styles.boxValue}>{value}</Text>
            <Text style={styles.boxLabel}>{label}</Text>
          </View>
          <Image
            source={require("../../assets/rightArrow.png")}
            style={styles.rightIcon}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  rightIcon: {
    width: 20,
    height: 20,
  },
  buttonContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: -20,
  },
  button: {
    width: 24,
    height: 24,
  },
  buttonIcon: {
    width: "100%",
    height: "100%",
  },
});

export default AuditsCard;
