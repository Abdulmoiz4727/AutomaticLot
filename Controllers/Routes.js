// Example of Splash, Login and Sign Up in React Native
// https://aboutreact.com/react-native-login-and-signup/

import React, { useState, useEffect } from "react";
import { Image } from "react-native";
import { createStackNavigator } from "@react-navigation/stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
// Import Screens
import Dashboard from "./Dashboard";
import Inventory from "./Inventory";
import CheckIn from "./CheckIn";
import More from "./More";
import CustomTabBar from "../Helpers/CustomTabBar";
import AppUtils from "../Helpers/AppUtils";
import { Constants } from "./Constant";
const Stack = createStackNavigator();

//const Drawer = createDrawerNavigator();
const Tab = createBottomTabNavigator();
// const homeScreenStack = ({navigation}) => {
//   return (
//     <Stack.Navigator initialRouteName="Dashboard">
//       <Stack.Screen
//         name="Dashboard"
//         component={Dashboard}
//         options={{
//           title: 'Home', //Set Header Title
//           headerLeft: () => (
//             <NavigationDrawerHeader navigationProps={navigation} />
//           ),
//           headerStyle: {
//             backgroundColor: '#307ecc', //Set Header color
//           },
//           headerTintColor: '#fff', //Set Header text color
//           headerTitleStyle: {
//             fontWeight: 'bold', //Set Header text style
//           },
//         }}
//       />
//     </Stack.Navigator>
//   );
// };

/*const settingScreenStack = ({navigation}) => {
  return (
    <Stack.Navigator
      initialRouteName="SettingsScreen"
      screenOptions={{
        headerLeft: () => (
          <NavigationDrawerHeader navigationProps={navigation} />
        ),
        headerStyle: {
          backgroundColor: '#307ecc', //Set Header color
        },
        headerTintColor: '#fff', //Set Header text color
        headerTitleStyle: {
          fontWeight: 'bold', //Set Header text style
        },
      }}>
      <Stack.Screen
        name="SettingsScreen"
        component={SettingsScreen}
        options={{
          title: 'Settings', //Set Header Title
        }}
      />
    </Stack.Navigator>
  );
};*/

const Routes = (props) => {
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPermissions = async () => {
      const perms = await AppUtils.get(Constants.Permissions);
      // console.log("permission is", perms);
      setPermissions(perms);
      setLoading(false);
    };
    fetchPermissions();
  }, []);

  if (loading) return null; // or show <ActivityIndicator />
  // console.log("Allow Permissions------------------", permissions);
  return (
    <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} />}>
      {permissions?.includes("Dashboard") && (
        <Tab.Screen
          name="Dashboard"
          component={Dashboard}
          options={{
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <Image
                source={
                  focused
                    ? require("../assets/tabBar/tab1.png")
                    : require("../assets/tabBar/tab1.png")
                }
                style={{ width: 20, height: 20 }}
              />
            ),
          }}
        />
      )}
      {permissions?.includes("ViewInvList") && (
        <Tab.Screen
          name="Inventory"
          component={Inventory}
          options={{
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <Image
                source={
                  focused
                    ? require("../assets/tabBar/tab2S.png")
                    : require("../assets/tabBar/tab2.png")
                }
                style={{ width: 20, height: 20 }}
              />
            ),
          }}
        />
      )}
      {permissions?.includes("ViewCheckinList") && (
        <Tab.Screen
          name="Check In/Scan"
          component={CheckIn}
          options={{
            headerShown: false,
            tabBarIcon: ({ focused }) => (
              <Image
                source={
                  focused
                    ? require("../assets/tabBar/tab3S.png")
                    : require("../assets/tabBar/tab3.png")
                }
                style={{ width: 20, height: 20 }}
              />
            ),
          }}
        />
      )}
      <Tab.Screen
        name="More"
        component={More}
        options={{
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <Image
              source={
                focused
                  ? require("../assets/tabBar/tab4S.png")
                  : require("../assets/tabBar/tab4.png")
              }
              style={{ width: 20, height: 20 }}
            />
          ),
        }}
      />
    </Tab.Navigator>
    /* <Drawer.Navigator
      drawerContentOptions={{
        activeTintColor: '#cee1f2',
        color: '#cee1f2',
        itemStyle: {marginVertical: 5, color: 'white'},
        labelStyle: {
          color: '#d8d8d8',
        },
      }}
      screenOptions={{headerShown: false}}
      drawerContent={CustomSidebarMenu}>
      <Drawer.Screen
        name="homeScreenStack"
        options={{drawerLabel: 'Home Screen'}}
        component={homeScreenStack}
      />
      <Drawer.Screen
        name="settingScreenStack"
        options={{drawerLabel: 'Setting Screen'}}
        component={settingScreenStack}
      />
    </Drawer.Navigator>
    */
  );
};

export default Routes;
