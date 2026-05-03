// ApiRequest.js

import axios from "axios";
import { baseUrl } from "./Constant";
import AppUtils from "../Helpers/AppUtils";
import { checkTokenExpiration } from "../Helpers/TokenUtils";
import { Constants } from "expo-barcode-scanner";

import qs from "qs";

const BASE_URL = baseUrl;

export const fetchDataWithHeader = async (
  endpoint,
  requestBody,
  authToken = AppUtils.get(Constants.token)
) => {
  const isExpired = await checkTokenExpiration();
  if (isExpired) return;

  try {
    const response = await axios.post(`${BASE_URL}/${endpoint}`, requestBody, {
      headers: {
        Authorization: `Bearer ${authToken}`, // Add your authorization token here
      },
      timeout: 20000,
    });
    return {
      success: true,
      data: response.data,
      status: response.status,
    };
  } catch (error) {
    return handleError(error,endpoint);
  }
};
const handleError = (error,endpoint) => {
  if (error.response) {
    console.log("Server error in api:---------- ", endpoint);
    console.log("Server error: ", error.response.data);
    return {
      success: false,
      error: error.response.data.message || "Server error",
      status: error.response.status,
    };
  } else if (error.request) {
    console.log("No response received:", error.request);
    return {
      success: false,
      error: "No response received",
    };
  } else {
    console.log("Request error:", error.message);
    return {
      success: false,
      error: "Request error",
    };
  }
};
export const postDataWithImage = async (
  endpoint,
  formData,
  authToken = null
) => {
  const isExpired = await checkTokenExpiration();
  //if (isExpired) return { success: false, error: "Token expired" };
  if (isExpired) return;
  const config = {
    headers: {
      Authorization: authToken ? `Bearer ${authToken}` : undefined,
      "Content-Type": "multipart/form-data",
    },
  };

  try {
    const response = await axios.post(
      `${BASE_URL}/${endpoint}`,
      formData,
      config
    );

    return {
      success: true,
      data: response.data,
      status: response.status,
    };
  } catch (error) {
    console.log("📡 Posting to endpoint:", endpoint);
    return handleError(error,endpoint);
  }
};

export const fetchDataGetApi = async (
  endpoint,
  params = {},
  authToken = null
) => {
  const isExpired = await checkTokenExpiration();
  if (isExpired) return;
  try {
    const fullUrl = `${BASE_URL}/${endpoint}?${qs.stringify(params)}`;
    const response = await axios.get(fullUrl, {
      headers: {
        Authorization: authToken ? `Bearer ${authToken}` : undefined, // Add your authorization token if provided
      },
    });

    return {
      success: true,
      data: response.data,
      status: response.status,
    };
  } catch (error) {
    return handleError(error,endpoint);
  }
};
export const fetchDataPostApi = async (
  endpoint,
  params = {},
  authToken = null
) => {
  const isExpired = await checkTokenExpiration();
  if (isExpired) return;
  try {
    const formData = params;
    const response = await axios.post(`${BASE_URL}/${endpoint}`, formData, {
      headers: {
        Authorization: authToken ? `Bearer ${authToken}` : undefined,
        "Content-Type": "multipart/form-data", // Set content type to form data
      },
    });
    return {
      success: true,
      data: response.data,
      status: response.status,
    };
  } catch (error) {
    return handleError(error,endpoint);
  }
};

export const fetchData = async (endpoint, requestBody) => {
  try {
    const response = await axios.post(`${BASE_URL}/${endpoint}`, requestBody);
    return {
      success: true,
      data: response.data,
      status: response.status,
    };
  } catch (error) {
    handleError(error,endpoint);
  }
};

// Replace with your API base URL

export const ApiRequest = async (endpoint, method = "POST", data = null) => {
  const apiUrl = "http://15.204.199.78/furney/api/server.php";
  const requestBody = {
    password: 123456,
    email: "mnaqashkhalid@gmail.com",
    action: "user/login",
    platform: "ios",
  };

  let result = fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });
  result = result.JSON;
  console.warn(result);
};

function loginUser(email, password) {
  const apiUrl = "http://15.204.199.78/furney/api/server.php";
  const requestBody = {
    password: password,
    email: email,
    action: "user/login",
    platform: "ios",
  };

  fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  })
    .then((response) => response.json())
    .then((result) => {
      console.log("API Response:", result);
      // Handle the result here, check for success, etc.
    })
    .catch((error) => {
      console.log("API Error:", error);
      // Handle the error, show an alert, etc.
    });
}
