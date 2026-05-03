import React, { useEffect, useState } from 'react';
import { Text, View, TextInput, TouchableOpacity } from 'react-native';
import appStyles from '../Styles/appStyles';

const Welcome = ({ navigation }) => {


    const [email, setEmail] = useState("mnaqashkhalid@gmail.com")
    const textfieldCreate = (name) => {
        return (
            <Text style={[appStyles.textfieldTop, { marginTop: 50 }]}>{name}</Text>
            // Add your logic or actions here based on the message

        );
    };
    const handleButtonPress = () => {
        // Add your logic or actions when the button is pressed

        if (!email) {
            console.warn("Required all fields")
            return false
        }
        navigation.navigate('Login');

    }


    return (

        designHandle()
    );

    function designHandle() {
        return (
            <View style={appStyles.yellowBG}>
                <Text style={appStyles.headingText}>Welcome Back</Text>
                <Text style={appStyles.normalText}>We missed you</Text>
                {/* radius view */}
                <View style={appStyles.radiusBG}>
                    {/* textfield view */}
                    <View >
                        {textfieldCreate("Email")}
                        <TextInput style={[appStyles.textfield, { marginTop: 20 }]}
                            value={email}
                            onChangeText={(text) => setEmail(text)}

                            placeholder="Enter your email"
                        />
                    </View>
                    


                    {/* button  */}
                    <TouchableOpacity
                        style={appStyles.yellowButton}
                        onPress={handleButtonPress}>
                        <View style={appStyles.buttonContainer}>
                            <Text style={appStyles.buttonText}>Continue with Email</Text>
                        </View>
                    </TouchableOpacity>

                </View>
            </View>
        )
    }


}



export default Welcome