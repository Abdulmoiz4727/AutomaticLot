import AsyncStorage from "@react-native-async-storage/async-storage";

class Singleton {
  constructor() {
    if (!Singleton.instance) {
      this._selectedData = {}; // Initialize selectedData as an empty object
      this._variables = {}; // Object to store other variables
      Singleton.instance = this;
    }
    return Singleton.instance;
  }

  // Method to set selected data based on the index
  setSelectedData(index, data) {
    this._selectedData[index] = data; // Save data at the specified index
  }

  // Method to get selected data based on the index
  getSelectedData(index) {
    return this._selectedData[index] || {}; // Return empty object if no data found
  }

  // Utility method to handle text field value retrieval
  getTextFieldValue = (field) => {
    return field !== null && field !== undefined && field !== ""
      ? field.toString()
      : "";
  };
}

// Export the singleton instance so it can be imported and used anywhere in your app
const TireUtils = new Singleton();
export default TireUtils;
