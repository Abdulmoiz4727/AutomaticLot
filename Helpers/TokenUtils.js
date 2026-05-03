// Your file with checkTokenExpiration
import AppUtils from "./AppUtils";
import { jwtDecode } from "jwt-decode";
import { Constants } from "../Controllers/Constant";
import { navigate } from "./NavigationService"; // Adjust the path accordingly

export const checkTokenExpiration = async () => {
  const token = await AppUtils.get(Constants.token);
  if (!token) {
    console.log("Token is expired or missing");
    await AppUtils.removeItemFromAsyncStore(Constants.token);
    await AppUtils.removeItemFromAsyncStore(Constants.Permissions);
    navigate("Auth");
    return true; // Token expired or invalid
  }

  try {
    const decodedToken = jwtDecode(token);
    // console.log("decodedToken", decodedToken);
    const currentTime = Date.now() / 1000;
    AppUtils.set(Constants.currentUser, decodedToken);
    const currentUser = await AppUtils.get(Constants.currentUser);
    // const permissions = currentUser.Permssions;
    const storePermission = currentUser.StorePermissions;
    // AppUtils.set(Constants.Permissions, permissions);
    AppUtils.set(Constants.storePermission, storePermission);
    AppUtils.set(Constants.defualtStore, currentUser.StoreId);
    AppUtils.set(Constants.defualtGroupId, currentUser.GroupId);
    if (decodedToken.exp < currentTime) {
      console.log("Token has expired");
      await AppUtils.removeItemFromAsyncStore(Constants.token);
      navigate("Auth");
      return true; // Token expired
    }

    // console.log("Token is still valid");
    return false; // Token is valid
  } catch (error) {
    console.error("Invalid token format", error);
    await AppUtils.removeItemFromAsyncStore(Constants.token);
    navigate("Auth");
    return true; // Token invalid
  }
};
