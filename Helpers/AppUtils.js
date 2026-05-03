import AsyncStorage from "@react-native-async-storage/async-storage";

class Singleton {
  constructor() {
    if (!Singleton.instance) {
      this._variables = {}; // Object to store variables
      Singleton.instance = this;
    }
    console.log("Singleton initialized");
    return Singleton.instance;
  }
  storeId = "";
  bodyTypeId = "";
  bodyTypeId_2 = "";
  bodySize = "";
  doors = "";
  extColorId = "";
  intColorId = "";
  interiorTypeId = "";
  transmissionId = "";
  driveTrainId = "";
  vehicleFamilyId = "";
  uniCode = "";
  emissionType = "";
  buyerId = "";
  vendor = "";
  gasLvlId = "";
  parkingAreaId = "";
  brandId = "";
  depthId = "";
  componentCatId = "";
  Template = "";
  countries = "";
  msrp = "";
  fuelTypeId = "";

  // Method to set a variable
  set(key, value) {
    this._variables[key] = value;
  }

  // Method to get a variable
  get(key) {
    return this._variables[key];
  }

  // Method to remove a variable
  async removeItemFromAsyncStore(key) {
    console.log("sadassaasd", key);
    if (key) {
      try {
        await AsyncStorage.removeItem(key);
        console.log("Item removed successfully");
        await AsyncStorage.clear();
      } catch (error) {
        console.log("Error removing item:", error);
      }
    }
  }
  formatDate(dateOrDateString, includeTime = false) {
    if (!dateOrDateString) return null;

    let date;
    if (typeof dateOrDateString === "string") {
      date = new Date(dateOrDateString);
    } else if (dateOrDateString instanceof Date) {
      date = dateOrDateString;
    } else {
      return null;
    }

    // Formatting options for date
    const options = {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    };

    // Formatting options for date and time
    if (includeTime) {
      options.hour = "2-digit";
      options.minute = "2-digit";
    }

    return date.toLocaleDateString("en-US", options);
  }
  convertDateOnly = (dateString) => {
    const [month, day, year] = dateString.split("-");
    return `${month}/${day}/${year}`;
  };
  findValueByKey = (array, keyToFind) => {
    if (Array.isArray(array)) {
      const foundItem = array.find((item) => item.key === keyToFind);
      return foundItem ? foundItem.value : null; // Return the value or null if not found
    } else {
      console.error("The provided array is invalid or not an array.");
      return null;
    }
  };

  convertDateTime(dateTimeStr) {
    // Create a Date object from the input string
    const date = new Date(dateTimeStr);

    // Get the day, month, and year parts
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
    const year = date.getFullYear();

    // Get the hours and minutes parts
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");

    // Return the formatted date-time string in "DD/MM/YYYY HH:MM" format
    return `${month}/${day}/${year} ${hours}:${minutes}`;
  }

  convertDate(dateTimeStr) {
    // Create a Date object from the input string
    const date = new Date(dateTimeStr);

    // Get the day, month, and year parts
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
    const year = date.getFullYear();

    // Get the hours and minutes parts
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");

    // Return the formatted date-time string in "DD/MM/YYYY HH:MM" format
    return `${month}/${day}/${year}`;
  }
  convertDateMonth(dateTimeStr) {
    // Create a Date object from the input string
    const date = new Date(dateTimeStr);

    // Get the day, month, and year parts
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
    const year = date.getFullYear();

    // Get the hours and minutes parts
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");

    // Return the formatted date-time string in "DD/MM/YYYY HH:MM" format
    return `${month}/${day}/${year}`;
  }
  convertTime(dateTimeStr) {
    const date = new Date(dateTimeStr);
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");
    return ` ${hours}:${minutes}`;
  }
  formatDateServer(dateTimeStr) {
    // Create a Date object from the input string
    const date = new Date(dateTimeStr);

    // Get the day, month, and year parts
    const day = date.getDate().toString().padStart(2, "0");
    const month = (date.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
    const year = date.getFullYear();

    // Get the hours and minutes parts
    const hours = date.getHours().toString().padStart(2, "0");
    const minutes = date.getMinutes().toString().padStart(2, "0");

    // Return the formatted date-time string in "DD/MM/YYYY HH:MM" format
    return `${year}-${month}-${day}`;
  }
  convertServerDate(dateStr) {
    const [day, month, year] = dateStr.split("/");

    // Return the formatted date-time string in "YYYY-MM-DD" format
    return `${year}-${month}-${day}`;
  }
  getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0"); // Months are 0-based, so we add 1
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };
  getTodayDateTime = () => {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, "0"); // Months are 0-based, so we add 1
    const day = String(today.getDate()).padStart(2, "0");
    const year = today.getFullYear();
    const hours = String(today.getHours()).padStart(2, "0");
    const minutes = String(today.getMinutes()).padStart(2, "0");
    return `${month}/${day}/${year} ${hours}:${minutes}`;
  };
  getTodayTime = () => {
    const today = new Date();
    const hours = String(today.getHours()).padStart(2, "0");
    const minutes = String(today.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  };
  getTodayDateMonth = () => {
    const today = new Date();
    const month = String(today.getMonth() + 1).padStart(2, "0"); // Months are 0-based, so we add 1
    const day = String(today.getDate()).padStart(2, "0");
    const year = today.getFullYear();
    return `${month}/${day}/${year}`;
  };
  getTomorrowDate = () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 2); // Add 1 day to today's date

    const month = String(tomorrow.getMonth() + 1).padStart(2, "0"); // Months are 0-based
    const day = String(tomorrow.getDate()).padStart(2, "0");
    const year = tomorrow.getFullYear();

    return `${month}/${day}/${year}`;
  };
  // getOneMonthOldDate() {
  //   // Get today's date
  //   const today = new Date();

  //   // Subtract one month from today's date
  //   today.setMonth(today.getMonth() - 1);

  //   // Get the day, month, and year parts
  //   const day = today.getDate().toString().padStart(2, "0");
  //   const month = (today.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
  //   const year = today.getFullYear();

  //   // Return the formatted date string in "YYYY-MM-DD" format
  //   return `${year}-${month}-${day}`;
  // }

  getOneMonthOldDate() {
    // Get today's date
    const today = new Date();

    // Extract the current year, month, and day
    const year = today.getFullYear();
    const month = today.getMonth(); // 0-based (0 = January, 11 = December)
    const day = today.getDate();

    // Calculate the previous month and year, considering the year boundary
    const previousMonth = month === 0 ? 11 : month - 1; // If January, set to December
    const previousYear = month === 0 ? year - 1 : year;

    // Create the one-month-old date
    const oneMonthOldDate = new Date(previousYear, previousMonth, day);

    // Check for overflow and adjust to the last valid day of the previous month if needed
    if (oneMonthOldDate.getMonth() !== previousMonth) {
      oneMonthOldDate.setDate(0); // Set to the last day of the previous month
    }

    // Format the date as "YYYY-MM-DD"
    const oldYear = oneMonthOldDate.getFullYear();
    const oldMonth = (oneMonthOldDate.getMonth() + 1)
      .toString()
      .padStart(2, "0");
    const oldDay = oneMonthOldDate.getDate().toString().padStart(2, "0");
    console.log("Calculated one-month-old date details:", {
      year: oldYear,
      month: oldMonth,
      day: oldDay,
      formattedDate: `${oldYear}-${oldMonth}-${oldDay}`,
    });
    return `${oldYear}-${oldMonth}-${oldDay}`;
  }

  getThreeMonthOldDate() {
    const today = new Date();
    const currentDay = today.getDate();
    today.setMonth(today.getMonth() - 3);
    if (today.getDate() !== currentDay) {
      // If not, set the date to the last day of the previous month
      today.setDate(0); // This sets the date to the last day of the previous month
    }
    const day = today.getDate().toString().padStart(2, "0");
    const month = (today.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
    const year = today.getFullYear();

    // Return the formatted date string in "YYYY-MM-DD" format
    return `${month}-${day}-${year}`;
  }
  getTwoMonthOldDate() {
    const today = new Date();
    const currentDay = today.getDate();
    today.setMonth(today.getMonth() - 2);
    if (today.getDate() !== currentDay) {
      // If not, set the date to the last day of the previous month
      today.setDate(0); // This sets the date to the last day of the previous month
    }
    const day = today.getDate().toString().padStart(2, "0");
    const month = (today.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
    const year = today.getFullYear();

    // Return the formatted date string in "YYYY-MM-DD" format
    return `${year}-${month}-${day}`;
  }
  getOneMonthOldDate() {
    const today = new Date();
    const currentDay = today.getDate();
    today.setMonth(today.getMonth() - 1);
    today.setDate(today.getDate() + 1);
    // if (today.getDate() !== currentDay) {
    //   // If not, set the date to the last day of the previous month
    //   today.setDate(0); // This sets the date to the last day of the previous month
    // }
    const day = today.getDate().toString().padStart(2, "0");
    const month = (today.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
    const year = today.getFullYear();

    // Return the formatted date string in "YYYY-MM-DD" format
    return `${year}-${month}-${day}`;
  }
  // getThreeMonthOldDate() {
  //   // Get today's date
  //   const today = new Date();

  //   // Subtract one month from today's date
  //   today.setMonth(today.getMonth() - 3);

  //   // Get the day, month, and year parts
  //   const day = today.getDate().toString().padStart(2, "0");
  //   const month = (today.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
  //   const year = today.getFullYear();

  //   // Return the formatted date string in "YYYY-MM-DD" format
  //   return `${year}-${month}-${day}`;
  // }
  getOneWeekOldDate() {
    const today = new Date();
    today.setDate(today.getDate() - 7); // Subtract 7 days (1 week)

    const day = today.getDate().toString().padStart(2, "0");
    const month = (today.getMonth() + 1).toString().padStart(2, "0"); // Months are 0-based, so we add 1
    const year = today.getFullYear();

    // Return the formatted date string in "YYYY-MM-DD" format
    return `${year}-${month}-${day}`;
  }
  getTextFieldValue = (field) => {
    return field !== null && field !== undefined && field !== ""
      ? field.toString()
      : "";
  };
}

// Export the singleton instance so it can be imported and used anywhere in your app
const AppUtils = new Singleton();
export default AppUtils;
