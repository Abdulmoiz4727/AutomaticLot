import React from 'react';
import { StyleSheet, Text, View, SectionList } from 'react-native';



const SectionListView = () => {

    const users = [
        {
            id: 1,
            name: 'Anil',
            data: ["PHP", "React js", "Angular"]
        },
        {
            id: 2,
            name: "Peter",
            data: ["Java", "JS", "HTML"]
        },
        {
            id: 3,
            name: "Bruce",
            data: ["C", "C++", "Python"]
        },
        {
            id: 4,
            name: "Tony",
            data: ["CSS", "Bootstrap", "HTML"]
        }
    ]


    return (
        <View>
            <Text style= {{fontSize: 31}}> Section List  </Text>
            <SectionList 
            sections={users}
           renderItem={({item}) => <Text style= {{fontSize:20}}>
            {item}
           </Text>}
           renderSectionHeader={({section:{name}})=>(
            <Text style={{fontSize:25,color: 'red'}} >{name}</Text>
    )}
            />
        </View>
    );
}

export default SectionListView