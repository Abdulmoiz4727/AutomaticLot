const images = {
  tab1: require("../assets/tabBar/tab1.png"),
  tab2: require("../assets/tabBar/tab2.png"),
  tab3: require("../assets/tabBar/tab3.png"),
  tab4: require("../assets/tabBar/tab4.png"),
  lock: require("../assets/lock.png"),
  header: require("../assets/header.png"),
  headerPlus: require("../assets/headerPlus.png"),
  scan1: require("../assets/scan1.png"),
  print: require("../assets/print.png"),
  rightArrow: require("../assets/rightVector.png"),
  Dashboard: require("../assets/moreIcons/icon1.png"),
  Inventory: require("../assets/moreIcons/tab2.png"),
  ManageAppraisal: require("../assets/moreIcons/icon3.png"),
  Audits: require("../assets/moreIcons/icon7.png"),
  Reports: require("../assets/moreIcons/icon8.png"),
  TitlesScreen: require("../assets/moreIcons/icon2.png"),
  Project: require("../assets/moreIcons/icon10.png"),
  Task: require("../assets/moreIcons/icon11.png"),
  LogOut: require("../assets/moreIcons/icon14.png"),
  CheckInScan: require("../assets/moreIcons/tab3.png"),
  // Add more images as needed
};

export const getImage = (imageName) => {
  return images[imageName];
};
