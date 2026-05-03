import * as Font from "expo-font";

export const useFonts = async () => {
  await Font.loadAsync({
    TextBold: require("./assets/fonts/Montserrat-Bold.ttf"),
    TextRegular: require("./assets/fonts/Montserrat-Regular.ttf"),
    TextMedium: require("./assets/fonts/Montserrat-Medium.ttf"),
    LatoRegular: require("./assets/fonts/Lato-Regular.ttf"),
    LatoBold: require("./assets/fonts/Lato-Bold.ttf"),
    LatoBlack: require("./assets/fonts/Lato-Black.ttf"),
    LatoMedium: require("./assets/fonts/Lato-Medium.ttf"),
    LatoSemibold: require("./assets/fonts/Lato-Semibold.ttf"),
    LatoLight: require("./assets/fonts/Lato-Light.ttf"),
  });
};
