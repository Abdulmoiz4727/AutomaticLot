import AppUtils from "./AppUtils";
import { fetchDataGetApi } from "../Controllers/Api";
import { API, Constants } from "../Controllers/Constant";

const CommonApi = async (apiEndpoint, params, storageKey) => {
  try {
    const token = AppUtils.get(Constants.token);

    if (!token) {
      console.log("No token found.");
      return null;
    }

    const response = await fetchDataGetApi(apiEndpoint, params, token);

    if (response.status === 200) {
      const responseData = response.data;
      //  console.log(`${apiEndpoint} response data:`, responseData);

      let formattedData = [];

      // Handle specific case for employee data
      if (apiEndpoint === API.GetEmployeeByBDCPermission) {
        formattedData = responseData.map((item) => ({
          key: item.id.toString(),
          value: item.name,
        }));
        // console.log("Formatted employee data:", formattedData);
      } else if (responseData?.data) {
        // Handle other endpoints generically
        formattedData = responseData.data.map((item) => ({
          key: item.id.toString(),
          value: item.name,
        }));
      }

      // Save formatted data to storage
      if (formattedData.length > 0) {
        AppUtils.set(storageKey, formattedData);
      }
      //  console.log("The save employee", AppUtils.get(Constants.Employee));
      return responseData; // Return the fetched data
    } else {
      console.log(`${apiEndpoint} error: ${response.data.message}`);
      return null;
    }
  } catch (error) {
    console.log(`Error fetching data from ${apiEndpoint}:`, error);
    return null;
  }
};

export default CommonApi;
