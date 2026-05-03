import React from 'react';
import { TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const BackArrow = ({ to }) => {
  const navigation = useNavigation();

  return (
    <TouchableOpacity
      onPress={() => {
        if (to) {
          navigation.navigate(to);
        } else {
          navigation.goBack();
        }
      }}
    >
      <Image
        source={require('../assets/VectorBack.png')}
        style={{ width: 23, height: 17, marginLeft: 0 }}
      />
    </TouchableOpacity>
  );
};

export default BackArrow;
