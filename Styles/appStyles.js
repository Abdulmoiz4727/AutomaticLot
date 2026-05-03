import React from "react";
import { Dimensions, StyleSheet } from "react-native";
import { useFonts } from "../useFonts";
import AppColors from "../Designables/AppColors";
export default appStyles = StyleSheet.create({
  item: {
    fontSize: 24,
    color: "orange",
    //  flex: 1,

    margin: 3,
    textAlign: "center",
    backgroundColor: "blue",
    width: 131,
    height: 131,
    textAlignVertical: "center",
  },
  scroll: {
    backgroundColor: "#fff",
    // marginTop:70
  },
  container: {
    flex: 1,
    position: "relative",
  },
  overlay: {
    position: "absolute",
    backgroundColor: "rgba(255, 255, 255, 1)",
  },
  image: {
    height: 144,
    resizeMode: "cover",
  },
  bgImage: {
    flex: 1,
    resizeMode: "cover",
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  collectionViewItem: {
    flex: 1,
    flexDirection: "column",
    backgroundColor: "#F3F6FD",
    padding: 20,
    marginVertical: 8,
    marginHorizontal: 16,
    alignItems: "center",
  },
  yellowBG: {
    flex: 1,
    backgroundColor: "#FFB600",
    width: "100%",
  },
  whiteBG: {
    flex: 1,
    backgroundColor: "#fff",
    // width: '100%'
  },
  safeArea: {
    flex: 1,
    backgroundColor: "#000",

    // width: '100%'
  },

  dashboardCollection: {
    backgroundColor: "#fff",
    height: "auto",
    padding: 8,
    borderWidth: 0.5,
    borderColor: "#4285F4",
    borderRadius: 8,
    maxWidth: Dimensions.get("screen").width,
    minWidth: Dimensions.get("screen").width - 48,
    marginRight: 12,
    marginBottom: 20,
    //  justifyContent:"space-between",
  },
  dashboardTable: {
    backgroundColor: "#fff",
    height: "auto",
    padding: 0,
    borderWidth: 0,
    borderColor: "#4285F4",
    borderRadius: 8,
    //  minWidth: Dimensions.get("screen").width - 48,
    marginRight: 0,
    marginBottom: 20,

    //  justifyContent:"space-between",
  },
  collectionBox: {
    backgroundColor: "#fff",
    minWidth: "48%",
    borderWidth: 0.5,
    borderRadius: 8,
    padding: 8,

    borderColor: "#4285F4",
  },
  topBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  cellBox: {
    //  flexDirection: "column",
    //  justifyContent: "space-between",
    // marginLeft: 8,
    // marginRight: 8,
    // marginBottom: 8,
    //  height: 'auto',
    // gap: 16,
  },
  tableBox: {
    flex: 0.5,
    backgroundColor: "#fff",
    minWidth: "40%",
    borderWidth: 0.5,
    borderRadius: 8,
    padding: 8,
    flexDirection: "column",
    // marginRight: 8,
    // marginLeft: 8,
    borderColor: "#4285F4",
    // marginTop:0,
    // marginBottom:0,
    //  height: 64,
  },
  radiusBG: {
    backgroundColor: "#fff",
    width: "100%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
    marginTop: 48,
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
  },
  mainContainer: {
    position: "absolute",
    alignSelf: "center",
    marginTop: "50%", // Adjust as needed
    paddingHorizontal: 20,
    // height: 260,
    paddingVertical: 20,
    width: "80%",
    backgroundColor: "white", // Full white color without opacity
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  headingText: {
    textAlign: "center",
    color: "#fff",
    fontWeight: "bold",
    fontSize: 24,
    marginTop: 76,
  },
  headingTextBlack: {
    textAlign: "left",
    color: "#000",
    fontSize: 20,
    // fontFamily: "TextBold",
    fontFamily: "LatoBold",
  },
  greyText: {
    textAlign: "left",
    color: "#78828A",
    fontWeight: "normal",
    fontSize: 12,
  },
  purpleLato: {
    color: "#28043D",
    fontSize: 13,
    // marginTop: 4,
    fontFamily: "LatoRegular",
  },
  normalLato: {
    color: "#28043D",
    fontSize: 18,

    fontFamily: "LatoRegular",
  },
  boldLato: {
    color: "#28043D",
    fontSize: 20,
    //   marginTop: 8,
    fontFamily: "LatoBold",
  },
  mediumLato: {
    color: "#28043D",
    fontSize: 14,
    fontFamily: "LatoMedium",
    textAlign: "Left",
  },
  blackLato: {
    color: "#28043D",
    fontSize: 20,

    fontFamily: "LatoBlack",
  },
  normalText: {
    color: "#535353",
    fontSize: 10,
    textAlign: "center",
    marginTop: 8,
    fontFamily: "TextRegular",
  },
  textfieldTop: {
    color: "#707980",
    fontSize: 12,
    textAlign: "left",
    marginLeft: 24,
    marginTop: 24,
  },
  tableIcon: {
    width: 80,
    height: 109,
    borderRadius: 8,
  },
  documnetIcon: {
    width: 15,
    height: 15,
    marginLeft: 16,
  },
  blueBullet: {
    height: 32,
    backgroundColor: AppColors.lightBlue,
    borderRadius: 16,
    borderColor: AppColors.blue,
    borderWidth: 0.5,
    flexDirection: "row",
    alignItems: "center",
  },
  darkBlueBullet: {
    height: 32,
    backgroundColor: AppColors.blue,
    borderRadius: 16,
    justifyContent: "center",
  },
  textTableContainer: {
    flexDirection: "column",
    marginHorizontal: 8,
    marginTop: 4,
    flex: 1,
    gap: 5,
  },
  emptyFlatlist: {
    marginLeft: 16,
    marginTop: 5,
    fontFamily: "LatoRegular",
    fontSize: 14,
    color: AppColors.purple,
  },
  emptyListView: {
    justifyContent: "center",
    alignItems: "center",
    width: 380,
    paddingVertical: 50,
  },
  tableInnerContainer: {
    flexDirection: "row",
    alignItems: "center", // Aligns items vertically
    // justifyContent: "flex-start", // Distributes space evenly between items
    paddingTop: 10, // Adjust as needed
    gap: 5,
    width: "65%",
  },
  contentContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  textfield: {
    backgroundColor: "#F6F8FE",
    borderRadius: 24,
    height: 50,
    marginTop: 24,
    marginLeft: 24,
    marginRight: 24,
    paddingLeft: 16,
  },
  blueButton: {
    backgroundColor: "#356CF0",
    color: "#fff",
    borderRadius: 8,
    textAlign: "center",
    height: 50,
    marginTop: 24,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    //  paddingVertical: 10,
    //   paddingHorizontal: 20,
  },
  buttonContainer: {
    // justifyContent: 'center',
    // alignItems: 'center',
    // justifyContent:"center"
  },
  buttonText: {
    color: "#fff",
    // marginTop: 10,
    fontFamily: "LatoSemibold",
    //  justifyContent: 'center',
    fontWeight: "400",
    fontSize: 16,
  },
  container: {
    flex: 1,
    backgroundColor: "yellow",
    padding: 20,
    marginTop: 0,
    marginLeft: 20,
  },

  bigBlue: {
    color: "blue",
    fontWeight: "bold",
    fontSize: 18,
  },
  red: {
    color: "red",
  },
  customFont: {
    fontFamily: "Helvetica", // Replace with the actual font family name
    fontSize: 18,
    fontWeight: "bold",
  },
  btntext: {
    color: "white",
    fontSize: 14,
    fontFamily: "LatoSemibold",
    paddingBottom: 3,
  },
  header: {
    borderBottomColor: "#BAD2FB",
    flexDirection: "row",
    alignItems: "center",
    height: 50,
    borderBottomWidth: 2,
    paddingHorizontal: 20,
  },
  headingtext: {
    fontSize: 18,
    lineHeight: 27,
    color: "black",
    paddingLeft: 10,
    fontFamily: "LatoBold",
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.5)", // Adjust the opacity for transparency
    top: 200,
    // justifyContent: "center",
    alignItems: "center",
    flex: 1,
  },
  fieldBox: {
    marginVertical: 10,
    marginHorizontal: 10,
  },
  notesBox: {
    marginVertical: 10,
    height: 50,
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  boxValue: {
    fontSize: 18,
    fontFamily: "LatoBold",
    color: AppColors.purple,
  },
  boxLabel: {
    fontSize: 15,
    fontFamily: "LatoRegular",
    color: AppColors.purple,
  },
  emptyFlatlist: {
    marginTop: 5,
    fontFamily: "LatoRegular",
    fontSize: 14,
    color: AppColors.purple,
  },
  lightLbl: {
    color: "rgba(40, 4, 61, 1)",
    fontFamily: "LatoLight",
    fontSize: 15,
    opacity: 0.6,
    textAlign: "left",
  },
});
