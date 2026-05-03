// components/EmptyListMessage.js
import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import appStyles from '../Styles/appStyles';
const EmptyListMessage = () => (
  <View
    style={{
      justifyContent: 'center',
      alignItems: 'center',
      width: 380,
      paddingVertical: 50,
    }}
  >
    <Ionicons name="file-tray-outline" size={30} color="gray" />
    <Text style={appStyles.emptyFlatlist}>No data found</Text>
  </View>
);

export default EmptyListMessage;
