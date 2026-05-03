// GetCommonApi.js
import AppUtils from "./AppUtils";
import { fetchDataGetApi } from "../Controllers/Api";
import { API, Constants } from "../Controllers/Constant";

const GetCommonApi = async (apiEndpoint, params, storageKey) => {
  try {
    const token = AppUtils.get(Constants.token);
    if (!token) {
      console.log("No token found.");
      return null;
    }

    const response = await fetchDataGetApi(apiEndpoint, params, token);
    if (response.status === 200) {
      const responseData = response.data;

      // Save the data to storage if required
      if (storageKey) {
        AppUtils.set(storageKey, responseData);
      }

      return responseData;
    } else {
      console.log(`${apiEndpoint} failed: ${response.data.message}`);
      return null;
    }
  } catch (error) {
    console.log(`Error fetching data from ${apiEndpoint}:`, error);
    return null;
  }
};

export default GetCommonApi;