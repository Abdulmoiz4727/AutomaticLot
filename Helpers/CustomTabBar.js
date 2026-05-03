import React from 'react';
import { Text, View, TouchableOpacity, StyleSheet, Image, Animated, PanResponder } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const CustomTabBar = ({ state, descriptors, navigation }) => {
  const focusedOptions = descriptors[state.routes[state.index].key].options;

  if (focusedOptions.tabBarVisible === false) {
    return null;
  }

  return (
    <View style={styles.tabBarContainer}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const isFocused = state.index === index;
        const tabName = options.title || route.name;
        const icon = options.tabBarIcon ? options.tabBarIcon({ focused: isFocused }) : null;

        const onPress = () => {
          if (!isFocused) {
            console.log("The route name is", route.name);
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            style={[
              styles.tabItem,
              isFocused ? styles.tabItemFocused : null
            ]}
            onPress={onPress}
          >
            {icon && React.cloneElement(icon, {
              style: [
                styles.icon,
                isFocused ? { tintColor: 'white' } : { tintColor: '#28043D' },
                icon.props.style,
              ],
            })}
            {isFocused && (
              <Text style={[styles.tabName, isFocused && styles.tabNameFocused]}>{tabName}</Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#E9F0FE',
    paddingVertical: 40,
    paddingHorizontal: 16,
    height: 60,
    shadowOpacity: 1.0,
    shadowRadius: 5.0,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 12,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    paddingHorizontal: 8,
    height: 30,
    minWidth: 120,
  },
  tabItemFocused: {
    backgroundColor: '#4285F4',
    borderRadius: 15,
  },
  icon: {
    width: 18,
    height: 18,
    margin: 8,
  },
  tabName: {
    color: 'white',
    fontSize: 11,
    fontFamily: 'LatoRegular',
    marginLeft: 8,
  },
  tabNameFocused: {
    color: 'white',
  },
});

export default CustomTabBar;
