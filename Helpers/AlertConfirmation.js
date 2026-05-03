// alertUtils.js

import { Alert } from 'react-native';

// Define a utility function for showing alerts


export const AlertConfirmation = (title, message, onConfirm, onCancel) => {
    Alert.alert(
        title || 'Confirmation',
        message || 'Are you sure you want to proceed?',
        [
            {
                text: 'Cancel',
                onPress: onCancel,
                style: 'cancel',
            },
            {
                text: 'OK',
                onPress: onConfirm,
            },
        ],
        { cancelable: false }
    );
};

export const showAlert = (title, message, okAct) => {
    Alert.alert(
        title || 'Notice', // Default title
        message || 'Something happened.', // Default message
        [
            {
                text: 'OK',
                onPress: okAct || (() => console.log('OK Pressed')), // Action for "OK"
            },
        ],
        { cancelable: false }
    );
};