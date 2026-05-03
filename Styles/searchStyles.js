import { Dimensions, StyleSheet } from 'react-native';
import { useFonts } from '../useFonts';
import AppColors from '../Designables/AppColors';
export default searchStyles = StyleSheet.create({
    searchContainer: {
        flexDirection: 'row',
        backgroundColor: "#EDF3FE",
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#BAD2FB',
        height: 57,
        paddingHorizontal: 16,
    },
    icon: {
        width: 20, // Adjust icon width as needed
        height: 20, // Adjust icon height as needed
        marginRight: 10, // Adjust margin as needed
    },
    input: {
        flex: 1,
        height: '100%', // Take full height of the search container
        fontSize: 16,
        fontFamily: "LatoRegular",
        color: '#000000',
    },
    buttonIcon: {
        width: '100%',
        height: '100%',
        //  resizeMode: 'contain',
    },
});