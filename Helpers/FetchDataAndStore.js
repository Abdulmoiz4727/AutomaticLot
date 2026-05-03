import AppUtils from "./AppUtils";
import {
  fetchDataGetApi,
  fetchDataPostApi,
  fetchDataWithHeader,
} from "../Controllers/Api";
import { API, Constants } from "../Controllers/Constant";

// import jwtDecode from "jwt-decode";

// Common function to fetch data and store it
const FetchDataAndStore = async (apiEndpoint, params, storageKey) => {
  try {
    const token = AppUtils.get(Constants.token);

    if (!token) {
      console.log("No token found.");
      return null;
    }

    const response = await fetchDataGetApi(apiEndpoint, params, token);
    if (response.status === 200) {
      const responseData = response.data;
      // console.log(`${apiEndpoint}`,responseData )

      if (responseData && responseData.data) {
        const formattedData = responseData.data.map((item) => ({
          key: item.id.toString(),
          value: item.name,
        }));

        AppUtils.set(storageKey, formattedData);
      }
      return responseData; // Return the fetched data
    } else {
      console.log(`${apiEndpoint}`, response.data.message);
      return null;
    }
  } catch (error) {
    console.log(`Error fetching data from ${apiEndpoint}:`, error);
    return null;
  }
};

export default FetchDataAndStore;

export const FetchDataAndStoreWithPost = async (
  apiEndpoint,
  params,
  storageKey
) => {
  try {
    const token = AppUtils.get(Constants.token);

    if (!token) {
      console.log("No token found.");
      return null; // Return null or an appropriate response if no token is found
    }

    const response = await fetchDataWithHeader(apiEndpoint, params, token);

    if (response.status === 200) {
      //   console.log("99999999999",response)
      const responseData = response.data;
      if (apiEndpoint === API.GetVendorList) {
        // console.log("the vendor response", responseData)
      }
      if (responseData && responseData.data) {
        const formattedData = responseData.data.map((item) => ({
          key: item.id.toString(),
          value: item.name,
        }));

        AppUtils.set(storageKey, formattedData);
      }
      return responseData;
    } else {
      console.log(response.data.message);
      return null;
    }
  } catch (error) {
    console.log(`Error fetching data from ${apiEndpoint}:`, error);
    return null;
  }
};


