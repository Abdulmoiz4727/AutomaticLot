// NOTE: All REST-API config will be declare here.
import axios from "axios";
//import React from "react";
//import { getCookieRaw } from "./cookieHandler";
// import { getCookie } from "../utils/cookieHandler";
const SERVER_URL = "http://15.204.199.78/furney/api/server.php";

// POSTGRES CLIENT
export const HttpClient = async (data, isFile, download) => {
 // const token = getCookieRaw("token");

  const fetchCC = axios.create({
    baseURL: SERVER_URL,
  });

  let body = {};
  let params = {};

  if (data.method === "GET") {
    params = {
      ...data.params,
      ...data.data,
    };
  } else {
    params = {
      ...data.params,
    };
    body = isFile
      ? data
      : {
          data: JSON.stringify(data.data),
        };
  }

  const downloadable = {};

  if (download) {
    downloadable.responseType = "blob";
  }

  const headers = {
    Accept: "application/json",
    "Content-Type": isFile ? "multipart/form-data" : "application/json",
    ...data.headers,
  };

//   if (token) {
//     headers.Authorization = `Bearer ${token}`;
//   }

  try {
    const response = await fetchCC(data.url, {
      method: data.method,
      ...body,
      ...downloadable,
      params,
      headers,
    });
    return response;
  } catch (err) {
    throw err?.response?.data || err?.response || err;
  }
};

//export const UserContext = React.createContext();