import React, { useEffect, useState } from "react"
import { Text, View, Image, SafeAreaView, FlatList, StyleSheet } from "react-native"
import appStyles from "../Styles/appStyles";
import { Constants } from "./Constant";
import { HttpClient } from './HttpClient';
import { objectToFormData } from "./Login";
const Home = () => {
  // const data = [
  //   { id: '1', title: 'Item 1', image: require('../assets/sofa2.png'), price: "$40", category: "office" },
  //   { id: '2', title: 'Item 2', image: require('../assets/sofa2.png'), price: "$20", category: "House" },
  //   { id: '3', title: 'Item 3', image: require('../assets/sofa2.png'), price: "$10", category: "Shop" },
  //   { id: '4', title: 'Item 4', image: require('../assets/sofa2.png'), price: "$15", category: "Cabin" },
  //   // Add more items as needed
  // ];
  const [data, setData] = useState([]);
  useEffect(() => {
    const apiCall = async () => {

      const apiUrl = "";
      const params = {
        accessToken: "elAwQ0llS3RJOEFsZGRoOUJVc2ZrNjhWSnlHQUJTNURRSVlTNERyejRndHZTaEltajY5bHVrZDNmREJvVWREZw==",
        lang: "en",
        //  is_popular: true,
        action: Constants.getProductsList,
      };
      const formData = objectToFormData(params);
      HttpClient(
        {
          url: apiUrl,
          method: "POST",
          // headers: {"Accept": 'application/json'},
          data: formData,
        }, true
      )
        .then((result) => {

          if (result.data.status === 200) {
            // Handle successful login
            const userData = result.data.data;
            const accessToken = userData.accessToken;
            setData(userData)
            //  console.warn(userData)
          } else {
            //   console.warn("Success")
            console.log(result.data.message)
            // Handle unsuccessful login
            // console.log('Login Failed', result.data.message);
          }
        })
        .catch((error) => {
          console.log('API Error:', error);
          // Handle the error, show an alert, etc.
        });
    }
    apiCall()
  }, []);
  const renderItem = ({ item }) => (
    // <View style={styles.itemContainer}>
    //   {/* <View style={styles.column}> */}

    <View style={styles.item}>
      <View style={styles.imageView}>
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.image} onError={() => console.log('Error loading image')} />
        ) : (
          <Image source={require('../assets/sofa2.png')} style={styles.image} />
        )}
      </View>
      <View style={styles.discountView}>
        <Text style={styles.discountText}>50% Discount</Text>
      </View>
      <View style={styles.bottomTextView}>
        <Text style={styles.category}>{item.category}</Text>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.price}>${item.price}</Text>
      </View>
    </View>

    //  </View>
    //  </View>
  );
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View testID="main" style={[appStyles.whiteBG, { marginLeft: 24, marginRight: 24 }]}>
        <View testID="TopHeader" style={{ height: 46, marginTop: 50, flexDirection: "row", backgroundColor: "#fff" }}>

          <Image
            source={require('../assets/user.png')}
            style={{ width: 40, height: 40, marginLeft: 0, marginRight: 12 }}
          />
          <View testID="Inner Text" >
            <Text style={appStyles.headingTextBlack}>Hi Andy</Text>
            <Text style={appStyles.greyText}>Good morning</Text>
          </View>
        </View>
        <Text style={[appStyles.headingTextBlack, { fontSize: 32, marginTop: 24 }]}>Find Everything Essential Near By</Text>
        <View testID="Yellow" style={{ height: 180, marginTop: 50, backgroundColor: "#FFB600", borderRadius: 10, flexDirection: "row", marginBottom: 24 }}>
          <Text style={{ marginLeft: 12, width: 100, alignItems: "center", justifyContent: "center", marginTop: 30 }}>
            <Text style={{ fontSize: 20, fontWeight: "bold", color: "#fff", lineHeight: 26 }}>Discover </Text>
            <Text style={{ fontSize: 14, color: "#fff", lineHeight: 12 }}>Our categories near you</Text>
          </Text>
          <Image
            source={require('../assets/sofa1.png')}
            style={{ height: 180, width: 200, marginTop: 12, marginLeft: 60 }}
          />
        </View>
        {makeCollectionView()}
      </View>
    </SafeAreaView>
  )

  function makeCollectionView() {
    return (
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        numColumns={2} // Set number of columns as needed
        contentContainerStyle={styles.flatListContainer}
      />
    );
  }
};

const styles = StyleSheet.create({
  itemContainer: {

    flexDirection: 'row', // Arrange columns horizontally
    justifyContent: 'space-between', // Distribute space evenly between columns
    marginHorizontal: 8, // Adjust outer container's margin
    // marginBottom: 20, // Add bottom margin to create space between rows
    // marginTop: 24,
    // padding: 0
  },
  itemContainerOdd: {
    flexDirection: 'row', // Arrange columns horizontally
    justifyContent: 'flex-start', // Align items at the beginning of the row
  },
  item: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: '#fff',

    //  marginBottom: 10,
    paddingHorizontal: 8,
    height: 230,
    borderRadius: 12, // Add border radius to the outer container
    overflow: 'hidden',
  },
  flatListContainer: {
    paddingHorizontal: 0, // Add horizontal padding to the FlatList container
    //  marginBottom: 20,
  },
  column: {
    flex: 1, // Each column occupies equal space
    marginHorizontal: 4, // Adjust spacing between columns
  },
  imageView: {
    backgroundColor: '#E0E0E0',
    width: '100%',
    // height: 144,
    borderRadius: 12,
  },
  image: {
    width: '100%',
    height: 144,
    resizeMode: "contain",
  },
  discountView: {
    position: 'absolute',
    top: 8,
    left: 12,
    backgroundColor: '#007bff',
    padding: 5,
    borderTopLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  discountText: {
    color: '#ffffff',
    fontSize: 12,
  },
  category: {
    color: '#000000',
    fontSize: 14,
    marginTop: 0,
  },
  title: {
    marginTop: 0,
    color: '#000',
    fontSize: 16,
    fontWeight: 'bold',
  },
  price: {
    color: '#000000',
    fontSize: 14,
    fontWeight: 'bold',
    // marginTop: 5,
  },
  bottomTextView: {
    backgroundColor: '#FFFFFF00', // Set background color to white
    padding: 0,
    borderRadius: 0,
    marginTop: -10, // Push the text to the bottom
  },
});

export default Home
