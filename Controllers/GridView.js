import React from 'react';
import { StyleSheet, Text, View, Button, Image ,FlatList,ScrollView} from 'react-native';



const GridView = () => {

  const users = [
    {
      id: 1,
      name: "Anil",
      email: "abc@test.com"
    },
    {
      id: 2,
      name: "Sam",
      email: "abc@test.com"
    },
    {
      id: 3,
      name: "Peter",
      email: "abc@test.com"
    }, {
      id: 1,
      name: "Anil",
      email: "abc@test.com"
    },
    {
      id: 2,
      name: "Sam",
      email: "abc@test.com"
    },
    {
      id: 3,
      name: "Peter",
      email: "abc@test.com"
    },{
      id: 2,
      name: "Sam",
      email: "abc@test.com"
    },
    {
      id: 3,
      name: "Peter",
      email: "abc@test.com"
    }
  ]


  return (
    <View>
      <Text style={{ fontSize: 31, marginTop: 50 }}>Grid with Dynamic Data</Text>
     
      <View style={{ flex: 1, flexDirection: "row", flexWrap: 'wrap' }} >
      {/* <ScrollView style={{marginBottom: 50}}> */}
        {
           users.map((item)=> <Text style={styles.item} >{item.name} </Text>)
          
        }
      
        {/* </ScrollView > */}
    </View>
    </View>
  );
};


const styles = StyleSheet.create({
  item: 
  {
    fontSize: 24,
    color: 'orange',
  //  flex: 1,
  
    margin: 3,
    textAlign: 'center',
    backgroundColor : 'blue',
    width: 131,
    height: 131,
    textAlignVertical : 'center',

  },
  container: {
    flex: 1,
    padding: 20,
    marginTop: 100,
    marginLeft: 20,
  },
  bigBlue: {
    color: 'blue',
    fontWeight: 'bold',
    fontSize: 18

  },
  red: {
    color: 'red',
  },
  customFont: {
    fontFamily: "Helvetica", // Replace with the actual font family name
    fontSize: 18,
    fontWeight: 'bold',
  }
});


export default GridView;
