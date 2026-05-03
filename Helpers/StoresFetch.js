import AppUtils from "./AppUtils";
import { fetchDataGetApi } from "../Controllers/Api";
import { API, Constants } from "../Controllers/Constant";
import FetchDataAndStore, {
  FetchDataAndStoreWithPost,
} from "./FetchDataAndStore";
import CommonApi from "./CommonApi";
import AsyncStorage from "@react-native-async-storage/async-storage";
const fetchAllData = async () => {
  // Create a map of fetch functions for easier management
  const fetchTasks = {
    bodyTypes: FetchDataAndStore(API.GetBodyTypes, {}, "bodyType"),
    interiorColors: FetchDataAndStore(
      API.GetInteriorColors,
      {},
      "interiorColors"
    ),
    exteriorColors: FetchDataAndStore(
      API.GetExteriorColors,
      {},
      "exteriorColors"
    ),
    interiorTypes: FetchDataAndStore(API.GetInteriorTypes, {}, "interiorTypes"),
    vehicleFamily: FetchDataAndStore(API.GetVehicleFamily, {}, "VehicleFamily"),
    transmissions: FetchDataAndStore(API.GetTransmissions, {}, "Transmissions"),
    driveTrains: FetchDataAndStore(API.GetDriveTrains, {}, "DriveTrains"),
    countries: FetchDataAndStore(API.GetCountries, {}, "Countries"),
    emissionStates: FetchDataAndStore(API.GetStates, {}, "emissionType"),
    customTags: FetchDataAndStore(API.GetCustomTags, {}, Constants.customTags),
    getStores: FetchDataAndStore(
      API.GetStores,
      { groupId: 1 },
      Constants.getStores
    ),
    vendorList: FetchDataAndStore(
      API.GetVendorList,
      { category: AppUtils.get(Constants.vendor), removeOptionAll: true },
      Constants.vendor
    ),
    tireBrandList: FetchDataAndStore(
      API.GetTireBrandList,
      {},
      Constants.BrandList
    ),
    // components: FetchDataAndStoreWithPost(
    //   API.GetAllNewCRComponentByCategoryId,
    //   {},
    //   Constants.components
    // ),
    // Template: FetchDataAndStore(
    //   API.GetAllCRTemplateDropDown,
    //   { storeId: AppUtils.get(Constants.defualtStore), removeOptionAll: true },
    //   Constants.Template
    // ),
    employeeData: CommonApi(
      API.GetEmployee,
      { storeId: AppUtils.get(Constants.defualtStore), removeOptionAll: true },
      Constants.Employee
    ),
    employeeDataByBDC: CommonApi(
      API.GetEmployeeByBDCPermission,
      { storeId: AppUtils.get(Constants.defualtStore), removeOptionAll: true },
      Constants.EmployeeBDC
    ),
  };

  return Promise.all(Object.values(fetchTasks));
};
const StoresFetch = async () => {
  const EmployeeVendorId = await AsyncStorage.getItem(
    Constants.EmployeeVendorId
  );
  try {
    const params = {
      empId: EmployeeVendorId,
      empVenId: EmployeeVendorId,
    };
    //console.log("Store params are",params)
    const token = AppUtils.get(Constants.token);
    if (!token) {
      console.log("No token found.");
      return null;
    }
    // const response = await fetchDataGetApi(API.GetStores, {}, token);
    const response = await fetchDataGetApi(
      API.GetStoresByEmployeeId,
      params,
      token
    );
    if (response.status === 200) {
      const responseDataVal = response.data;
      console.log("Store fetch", response.status);

      // Fetch all data concurrently
      await fetchAllData();

      // Save stores data

      if (responseDataVal && responseDataVal.data) {
        const formattedData = [
          { key: null, value: "All Stores" },
          ...responseDataVal.data.map((item) => ({
            key: item.id.toString(),
            value: item.storeCode,
          })),
        ];
        // console.log("Store data is",formattedData)
        AppUtils.set(Constants.stores, formattedData);
      }

      return responseDataVal;
    } else {
      console.log("Failed to fetch store list:", response.data.message);
      return null;
    }
  } catch (error) {
    console.log("Error fetching data:", error);
    return null;
  }
};

export default StoresFetch;
