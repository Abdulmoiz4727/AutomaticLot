import { NavigationContainer, useNavigation } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createStackNavigator } from "@react-navigation/stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Login from "./Controllers/Login";
import SplashScreen from "./Controllers/SplashScreen";
import Routes from "./Controllers/Routes";
import Task from "./Controllers/Dashboard/Task";
import Project from "./Controllers/Dashboard/Project";
import AddProjects from "./Controllers/Dashboard/AddProjects";
// Add Vehicle Screen
import AddInventory from "./Controllers/AddVehicle/AddInventory";
import VehicleOption from "./Controllers/AddVehicle/VehicleOption";
import CheckinBasic from "./Controllers/BasicScreens/CheckinBasic";
import CheckoutBasic from "./Controllers/BasicScreens/CheckoutBasic";
import KeyScreen from "./Controllers/AddVehicle/KeyScreen";
import CostScreen from "./Controllers/AddVehicle/CostScreen";
import AddCostScreen from "./Controllers/AddVehicle/AddCostScreen";
import AddVender from "./Controllers/AddVehicle/AddVender";
import OptionScreen from "./Controllers/AddVehicle/OptionScreen";
import ValutionScreen from "./Controllers/AddVehicle/ValutionScreen";
import AddConditionReport from "./Controllers/AddVehicle/AddConditionReport";
import UpdateVehicleMain from "./Controllers/AddVehicle/UpdateVehicleMain";
import TiresWheels from "./Controllers/AddVehicle/ConditionReportScreens/Tires";
import Titles from "./Controllers/AddVehicle/Titles";
import CostList from "./Controllers/AddVehicle/InventoryTitles/CostList";
import TaskList from "./Controllers/AddVehicle/InventoryTitles/TaskList";
import ProjectList from "./Controllers/AddVehicle/InventoryTitles/ProjectList";
import Photo from "./Controllers/AddVehicle/Photo";
import Files from "./Controllers/AddVehicle/Files";
import Marketing from "./Controllers/AddVehicle/Marketing";
import Statistics from "./Controllers/AddVehicle/Statistics";
// Dashboard
import InventoryListDashboard from "./Controllers/Dashboard/InventoryListDashboard";
import AuditListDashboard from "./Controllers/Dashboard/AuditListDashboard";
import TitleListDashboard from "./Controllers/Dashboard/TitleListDashboard";
import ProjectListDashboard from "./Controllers/Dashboard/ProjectListDashboard";
import TaskListDashboard from "./Controllers/Dashboard/TaskListDashboard";
import BarCodeScanner from "./Controllers/Dashboard/BarCodeScanner";

// Titles Screen
import AddTitle from "./Controllers/AddVehicle/TitleScreen/AddTitle";
import Status from "./Controllers/AddVehicle/TitleScreen/Status";
import AddTransfer from "./Controllers/AddVehicle/TitleScreen/AddTransfer";
import CreateTask from "./Controllers/AddVehicle/TitleScreen/CreateTask";
import TitleImage from "./Controllers/AddVehicle/TitleScreen/TitleImage";
import TitleDelete from "./Controllers/AddVehicle/TitleScreen/TitleDelete";
// ConditionReportScreen
import UpdateConditionReports from "./Controllers/AddVehicle/ConditionReportScreens/UpdateConditionReports";
import AddKey from "./Controllers/AddVehicle/ConditionReportScreens/AddKey";
// MORE SCREENS
import ManageAppraisal from "./Controllers/MoreScreens/ManageAppraisal";
import AddAppraisal from "./Controllers/MoreScreens/AddAppraisal";
import CheckIn from "./Controllers/CheckIn";
import InvStatsScreen from "./Controllers/MoreScreens/InvStatsScreen";
import BuyListScreen from "./Controllers/MoreScreens/BuyListScreen";
import AddBuyList from "./Controllers/MoreScreens/AddBuyList";
import InventoryAudit from "./Controllers/AuditScreens/InventoryAudit";
import TitlesScreen from "./Controllers/MoreScreens/TitlesScreen";
import SettingsScreen from "./Controllers/MoreScreens/SettingsScreen";
// AUDIT SCREENS
import InventoryAuditSummary from "./Controllers/AuditScreens/InventoryAuditSummary";
import KeyAudit from "./Controllers/AuditScreens/KeyAudit";
import AuditCheckInSurvay from "./Controllers/AuditScreens/AuditCheckInSurvay";
import KeySummary from "./Controllers/AuditScreens/KeySummary";
import TitleAudit from "./Controllers/AuditScreens/TitleAudit";
import TitleSummary from "./Controllers/AuditScreens/TitleSummary";
import ConfirmationScreen from "./Controllers/AuditScreens/ConfirmationScreen";
import ProcessInventoryAudit from "./Controllers/AuditScreens/ProcessInventoryAudit";
import ProcessKeyAudit from "./Controllers/AuditScreens/ProcessKeyAudit";
import ProcessTitleAudit from "./Controllers/AuditScreens/ProcessTitleAudit";
// Reports Screen
import AuditReport from "./Controllers/Reports/AuditReport";
import CrReport from "./Controllers/Reports/CrReport";
// Admin Screen
import CrTemplate from "./Controllers/Admin/CrTemplate";
import AddTemplate from "./Controllers/Admin/AddTemplate";
//import { AppProvider } from "./Helpers/AppContext";

import Slideshow from "./Controllers/AddVehicle/Slideshow";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { TouchableOpacity } from "react-native";
import QRCodeScanner from "./Controllers/Dashboard/QRCodeScanner";
import { setNavigator } from "./Helpers/NavigationService";
import BuyerGuideScreen from "./Controllers/Pdf/BuyerGuideScreen";
import InventoryScanner from "./Controllers/Dashboard/InventoryScanner";
import PDFViewer from "./Controllers/Pdf/PDFViewer";
import BasicLocation from "./Controllers/AddVehicle/BasicLocation";
import ScanLocation from "./Controllers/AddVehicle/ScanLocation";
import ValutionPricingHistory from "./Controllers/AddVehicle/ValutionPricingHistory";
import ValutionBookHistory from "./Controllers/AddVehicle/ValutionBookHistory";
import AddNotes from "./Controllers/AddVehicle/TitleScreen/AddNotes";
import SocialMedia from "./Controllers/AddVehicle/SocialMedia";
import Step4AddWarrenty from "./Controllers/AddVehicle/Step4AddWarrenty";
// import UpdateConditionReports from "./Controllers/AddVehicle/ConditionReportScreens/UpdateConditionReports";
const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const Auth = () => {
  // Stack Navigator for Login and Sign up Screen
  return (
    <Stack.Navigator initialRouteName="Login">
      <Stack.Screen
        name="Login"
        component={Login}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

//eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJqdGkiOiI5MjRkYWRmMy0yOTkzLTQ5MzMtYjUxZS03NGY1MmU5YzkzNGIiLCJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9zaWQiOiIxNiIsImh0dHA6Ly9zY2hlbWFzLm1pY3Jvc29mdC5jb20vd3MvMjAwOC8wNi9pZGVudGl0eS9jbGFpbXMvcm9sZSI6IjAiLCJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9lbWFpbGFkZHJlc3MiOiJqb25haWQubWFsaWtAZ21haWwuY29tIiwiU3RvcmVJZCI6IjQiLCJHcm91cElkIjoiMSIsIlBlcm1zc2lvbnMiOlsiVmlld1VzZXJzIiwiVmlld0Rhc2hib2FyZCJdLCJleHAiOjE3MTU5MDkwOTIsImlzcyI6Imh0dHBzOi8vdGVzdC5jb20iLCJhdWQiOiJodHRwczovL3Rlc3QuY29tIn0.Cu5k-RPSw3tljR16eKgxCuhpgPKsRAAQgvmbVhYcut0

export default function App() {
  // for logout logics uncomment the below line
  //  removeItemFromAsyncStorage('token')
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer
        ref={(nav) => {
          setNavigator(nav);
        }}
      >
        <AppNavigator />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
const AppNavigator = () => {
  return (
    <Stack.Navigator initialRouteName="SplashScreen">
      {/* SplashScreen which will come once for 5 Seconds */}
      <Stack.Screen
        name="SplashScreen"
        component={SplashScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Auth"
        component={Auth}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Routes"
        component={Routes}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Task"
        component={Task}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Project"
        component={Project}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddProjects"
        component={AddProjects}
        options={{ headerShown: false }}
      />
      {/* Dashboardlists */}
      <Stack.Screen
        name="InventoryListDashboard"
        component={InventoryListDashboard}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AuditListDashboard"
        component={AuditListDashboard}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TitleListDashboard"
        component={TitleListDashboard}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProjectListDashboard"
        component={ProjectListDashboard}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TaskListDashboard"
        component={TaskListDashboard}
        options={{ headerShown: false }}
      />
      {/* ADD VEHICLES SCREEN */}
      <Stack.Screen
        name="AddInventory"
        component={AddInventory}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="QRCodeScanner"
        component={QRCodeScanner}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="InventoryScanner"
        component={InventoryScanner}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="BarCodeScanner"
        component={BarCodeScanner}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="VehicleOption"
        component={VehicleOption}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="BasicLocation"
        component={BasicLocation}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ScanLocation"
        component={ScanLocation}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CheckinBasic"
        component={CheckinBasic}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CheckoutBasic"
        component={CheckoutBasic}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Step4AddWarrenty"
        component={Step4AddWarrenty}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="KeyScreen"
        component={KeyScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CostScreen"
        component={CostScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddCostScreen"
        component={AddCostScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddVender"
        component={AddVender}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="OptionScreen"
        component={OptionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ValutionScreen"
        component={ValutionScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ValutionPricingHistory"
        component={ValutionPricingHistory}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ValutionBookHistory"
        component={ValutionBookHistory}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="UpdateVehicleMain"
        component={UpdateVehicleMain}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddConditionReport"
        component={AddConditionReport}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="UpdateConditionReports"
        component={UpdateConditionReports}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddKey"
        component={AddKey}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TiresWheels"
        component={TiresWheels}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Titles"
        component={Titles}
        options={{ headerShown: false }}
      />
      {/* TitlesList Screen */}
      <Stack.Screen
        name="CostList"
        component={CostList}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TaskList"
        component={TaskList}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProjectList"
        component={ProjectList}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TitleImage"
        component={TitleImage}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TitleDelete"
        component={TitleDelete}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Photo"
        component={Photo}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SocialMedia"
        component={SocialMedia}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Slideshow"
        component={Slideshow}
        //   options={{ headerShown: false }}
        options={({ navigation }) => ({
          presentation: "modal",
          //headerShown: false, // Hide the default header
          headerLeft: () => null,
          headerRight: () => (
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <MaterialCommunityIcons
                name="close"
                size={24}
                color="black"
                style={{ marginRight: 10 }}
              />
            </TouchableOpacity>
          ),
        })}
      />
      <Stack.Screen
        name="Files"
        component={Files}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Marketing"
        component={Marketing}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Statistics"
        component={Statistics}
        options={{ headerShown: false }}
      />
      {/* Title Screen */}
      <Stack.Screen
        name="AddTitle"
        component={AddTitle}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Status"
        component={Status}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddTransfer"
        component={AddTransfer}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddNotes"
        component={AddNotes}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CreateTask"
        component={CreateTask}
        options={{ headerShown: false }}
      />
      {/* MORE MENU SCREEN */}
      <Stack.Screen
        name="ManageAppraisal"
        component={ManageAppraisal}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddAppraisal"
        component={AddAppraisal}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CheckIn"
        component={CheckIn}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="InvStatsScreen"
        component={InvStatsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="BuyListScreen"
        component={BuyListScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddBuyList"
        component={AddBuyList}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="InventoryAudit"
        component={InventoryAudit}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AuditCheckInSurvay"
        component={AuditCheckInSurvay}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TitlesScreen"
        component={TitlesScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="SettingsScreen"
        component={SettingsScreen}
        options={{ headerShown: false }}
      />
      {/* AUDIT SCREEN */}
      <Stack.Screen
        name="InventoryAuditSummary"
        component={InventoryAuditSummary}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="KeyAudit"
        component={KeyAudit}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="KeySummary"
        component={KeySummary}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TitleAudit"
        component={TitleAudit}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="TitleSummary"
        component={TitleSummary}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ConfirmationScreen"
        component={ConfirmationScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProcessInventoryAudit"
        component={ProcessInventoryAudit}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProcessKeyAudit"
        component={ProcessKeyAudit}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProcessTitleAudit"
        component={ProcessTitleAudit}
        options={{ headerShown: false }}
      />
      {/* Reports Screen */}
      <Stack.Screen
        name="AuditReport"
        component={AuditReport}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CrReport"
        component={CrReport}
        options={{ headerShown: false }}
      />
      {/* Admin */}
      <Stack.Screen
        name="CrTemplate"
        component={CrTemplate}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddTemplate"
        component={AddTemplate}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="BuyerGuide"
        component={BuyerGuideScreen}
        options={{
          title: "Buyer's Guide",
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="PDFViewer"
        component={PDFViewer}
        options={{
          title: "PDF Viewer",
          headerShown: true,
        }}
      />
    </Stack.Navigator>
  );
};
const removeItemFromAsyncStorage = async (key) => {
  try {
    await AsyncStorage.removeItem(key);
    console.log("Item removed successfully");
    AsyncStorage.clear();
  } catch (error) {
    console.log("Error removing item:", error);
  }
};
