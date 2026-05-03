import React from 'react';
import { StyleSheet, View, Image, FlatList, Dimensions, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import CachedImage from '../../Helpers/CachedImage';
import { color } from 'react-native-elements/dist/helpers';
const Slideshow = ({ route }) => {
    const { images, initialIndex } = route.params;
    const navigation = useNavigation();
    const { width, height } = Dimensions.get('window');

    const renderImage = ({ item }) => (
           route.params.screen === "Files" ? (
                    <CachedImage uri={item}
                        style={styles.image}
                    />
           )
            : (
                <CachedImage uri={item.ImagePath}
                    style={styles.image}
                />
            )
        );

    const handleClose = () => {
        navigation.goBack(); // Navigate back to the previous screen
    };

    return (
        <View style={styles.container}>
            <FlatList
                data={images}
                renderItem={renderImage}
                keyExtractor={(item) => item.Id}
                horizontal
                pagingEnabled
                initialScrollIndex={initialIndex}
                getItemLayout={(data, index) => (
                    { length: width, offset: width * index, index }
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'black',
    },
    image: {
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
        resizeMode: 'contain',
    },
    closeButton: {
        position: 'absolute',
        top: 40,
        right: 20,
        zIndex: 1, // Ensure close button is above the overlay
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'transparent',
        zIndex: 0, // Overlay behind the close button
    },
});

export default Slideshow;
