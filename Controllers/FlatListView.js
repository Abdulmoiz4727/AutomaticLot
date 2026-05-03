import React from 'react';
import { StyleSheet, Text, View, Button, Image ,FlatList,ScrollView} from 'react-native';



const FlatListView = () => {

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
      <Text style={{ fontSize: 31, marginTop: 50 }}>collection view style</Text>
     
      {/* <View style={{ flex: 1, flexDirection: "row", flexWrap: 'wrap' }} > */}
     
      {/* <ScrollView style={{marginBottom: 50}}> */}
      <FlatList
        data = {users}
        renderItem =  {({item})=> <UserData item = {item} data1 = "ac"/>}
        />
     

      
        {/* </ScrollView > */}
        </View>
    
  );
};
const UserData = (props) => {
  const item= props.item;
  return (
  <View style={styles.box}>
  <Text style={styles.item} >{item.name}</Text>
  <Text style={styles.item}>{item.email}</Text>
  </View>
  )
}

const styles = StyleSheet.create({
  item: 
  {
    fontSize: 20,
    color: 'orange',
    flex: 1,
    margin: 2,
    // textAlign: 'center',
    // backgroundColor : 'blue',
    // width: 131,
    // height: 131,
    // textAlignVertical : 'center',

  },
  box: {
    flexDirection : 'row',
    borderWidth: 1,
    borderColor: "orange",
    marginBottom: 10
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


export default FlatListView;
