import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import appStyles from "../../Styles/appStyles";
import AppColors from "../../Designables/AppColors";
import AppUtils from "../../Helpers/AppUtils";
import { API, Constants } from "../Constant";
import { useIsFocused } from "@react-navigation/native";
import { fetchDataGetApi, fetchDataWithHeader } from "../Api";
import EmptyListMessage from "../../Helpers/EmptyListMessage";
import DropDownNew from "../../Helpers/DropDownNew";
import CustomOutlinedTextField from "../../Designables/CustomOutlinedTextField";

const SocialMedia = ({ id }) => {
  const isFocused = useIsFocused();
  const [loading, setLoading] = useState(false);

  // Social Media States
  const [smData, setSmData] = useState([]);
  const [smLoading, setSmLoading] = useState(false);
  const [smLoadingMore, setSmLoadingMore] = useState(false);
  const [smCurrentPage, setSmCurrentPage] = useState(1);
  const [smTotalPages, setSmTotalPages] = useState(1);

  // Inventory States
  const [invData, setInvData] = useState([]);
  const [invLoading, setInvLoading] = useState(false);
  const [invLoadingMore, setInvLoadingMore] = useState(false);
  const [invCurrentPage, setInvCurrentPage] = useState(1);
  const [invTotalPages, setInvTotalPages] = useState(1);

  const [mediaModal, setMediaModal] = useState(false);
  const [inventoryModal, setInventoryModal] = useState(false);
  const [textField, setTextField] = useState({
    inventoryUrl: "",
    mediaUrl: "",
  });
  const [dropDown, setDropDown] = useState({
    inventoryVender: "",
    mediaVendor: "",
  });
  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };

  const handleChangeText = (field, value) => {
    setTextField((prev) => ({ ...prev, [field]: value }));
  };
  useEffect(() => {
    if (isFocused) {
      const fetchData = async () => {
        const token = await AppUtils.get(Constants.token);
        fetchSocialDataHistory(token, 1);
        fetchInventoryDataHistory(token, 1);
        getvendor34();
        getvendor35();
      };
      fetchData();
    }
  }, [isFocused]);
  const getvendor34 = async () => {
    console.log("callbackworking");
    const token = AppUtils.get(Constants.token);
    const data = await fetchDataWithHeader(API.GetVendorList, [34], token);
    if (data) {
      const response = data.data.data;

      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.GetVendor34, transformedModuleData);
    }
  };
  const getvendor35 = async () => {
    console.log("callbackworking");
    const token = AppUtils.get(Constants.token);
    const data = await fetchDataWithHeader(API.GetVendorList, [35], token);
    if (data) {
      const response = data.data.data;

      const transformedModuleData =
        response.map((item) => ({
          key: item.id,
          value: item.name,
        })) || [];
      AppUtils.set(Constants.GetVendor35, transformedModuleData);
    }
  };
  // Fetch Social Media
  const fetchSocialDataHistory = async (token, page) => {
    try {
      const requestBody = {
        inventoryId: id,
        pageNumber: page,
        pageSize: 10,
      };

      if (page === 1) setSmLoading(true);
      else setSmLoadingMore(true);

      const response = await fetchDataGetApi(
        API.GetAllSocialMediaLinks,
        requestBody,
        token
      );

      if (response?.success && response.status === 200) {
        const res = response.data;
        if (page === 1) setSmData(res?.items || []);
        else setSmData((prev) => [...prev, ...(res?.items || [])]);

        setSmCurrentPage(res.pageIndex || 1);
        setSmTotalPages(res.totalPages || 1);
      } else {
        alert(response?.data?.message || "Something went wrong");
      }
    } catch (error) {
      console.log("Error fetching social media:", error);
    } finally {
      if (page === 1) setSmLoading(false);
      else setSmLoadingMore(false);
    }
  };

  const handleLoadMoreSm = useCallback(async () => {
    if (smCurrentPage < smTotalPages && !smLoading) {
      const token = await AppUtils.get(Constants.token);
      fetchSocialDataHistory(token, smCurrentPage + 1);
    }
  }, [smCurrentPage, smTotalPages, smLoading]);

  // Fetch Inventory History
  const fetchInventoryDataHistory = async (token, page) => {
    try {
      const requestBody = {
        inventoryId: id,
        pageNumber: page,
        pageSize: 10,
      };

      if (page === 1) setInvLoading(true);
      else setInvLoadingMore(true);

      const response = await fetchDataGetApi(
        API.getAllInventoryHistoryLinks,
        requestBody,
        token
      );

      if (response?.success && response.status === 200) {
        const res = response.data;
        if (page === 1) setInvData(res?.items || []);
        else setInvData((prev) => [...prev, ...(res?.items || [])]);

        setInvCurrentPage(res.pageIndex || 1);
        setInvTotalPages(res.totalPages || 1);
      } else {
        alert(response?.data?.message || "Something went wrong");
      }
    } catch (error) {
      console.log("Error fetching inventory history:", error);
    } finally {
      if (page === 1) setInvLoading(false);
      else setInvLoadingMore(false);
    }
  };

  const handleLoadMoreInv = useCallback(async () => {
    if (invCurrentPage < invTotalPages && !invLoading) {
      const token = await AppUtils.get(Constants.token);
      fetchInventoryDataHistory(token, invCurrentPage + 1);
    }
  }, [invCurrentPage, invTotalPages, invLoading]);

  const saveMediaLink = async () => {
    if (!textField.mediaUrl) {
      Alert.alert("Error", "Please enter a URL");
      return;
    }
    savMediaeDataFromApi();
  };

  const savMediaeDataFromApi = async () => {
    const token = AppUtils.get(Constants.token);
    try {
      const requestBody = {
        id: 0,
        inventoryId: id,
        urlLink: textField.mediaUrl,
        vendorId: dropDown.mediaVendor,
      };
      setLoading(true);
      console.log("ghd", requestBody);
      //   return;
      const response = await fetchDataWithHeader(
        API.AddSocialMediaLink,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const result = response.data;
          Alert.alert("Success", result.message, [
            {
              text: "OK",
            },
          ]);
          setMediaModal(false);
          fetchSocialDataHistory(token, 1);
        } else {
          Alert.alert("Error", response.data.message);
        }
      } else {
        Alert.alert("Error", response?.error || "Something went wrong");
      }
    } catch (error) {
      console.log("Error saving data:", error);
      Alert.alert("Error", "Failed to save condition report");
    } finally {
      setLoading(false);
    }
  };
  const saveInventoryLink = async () => {
    if (!textField.inventoryUrl) {
      Alert.alert("Error", "Please enter a URL");
      return;
    }
    saveDataFromApi();
  };

  const saveDataFromApi = async () => {
    const token = AppUtils.get(Constants.token);
    try {
      const requestBody = {
        id: 0,
        inventoryId: id,
        urlLink: textField.inventoryUrl,
        vendorId: dropDown.inventoryVender,
      };
      setLoading(true);
      console.log("ghd", requestBody);
      // return;
      const response = await fetchDataWithHeader(
        API.AddInventoryHistoryLink,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const result = response.data;
          Alert.alert("Success", result.message, [
            {
              text: "OK",
            },
          ]);
          setInventoryModal(false);
          fetchInventoryDataHistory(token, 1);
        } else {
          Alert.alert("Error", response.data.message);
        }
      } else {
        Alert.alert("Error", response?.error || "Something went wrong");
      }
    } catch (error) {
      console.log("Error saving data:", error);
      Alert.alert("Error", "Failed to save condition report");
    } finally {
      setLoading(false);
    }
  };
  return (
    <View>
      {/* Social Media Section */}
      <TouchableOpacity onPress={() => setMediaModal(true)}>
        <Text style={styles.btn}>Add Social Media Link</Text>
      </TouchableOpacity>
      <Text style={styles.subheading}>Social Media Links</Text>
      <View style={styles.dashboardTable}>
        <FlatList
          data={smData}
          renderItem={({ item, index }) => (
            <NoteHistory key={index} value={item} />
          )}
          keyExtractor={(item, index) => index.toString()}
          onEndReached={handleLoadMoreSm}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={EmptyListMessage}
          ListFooterComponent={
            smLoadingMore ? (
              <ActivityIndicator style={{ margin: 10 }} size="small" />
            ) : null
          }
        />
      </View>

      {/* Inventory History Section */}
      <TouchableOpacity onPress={() => setInventoryModal(true)}>
        <Text style={styles.btn}>Add Inventory History</Text>
      </TouchableOpacity>
      <Text style={styles.subheading}>Inventory History</Text>
      <View style={styles.dashboardTable}>
        <FlatList
          data={invData}
          renderItem={({ item, index }) => (
            <NoteHistory key={index} value={item} />
          )}
          keyExtractor={(item, index) => index.toString()}
          onEndReached={handleLoadMoreInv}
          onEndReachedThreshold={0.5}
          ListEmptyComponent={EmptyListMessage}
          ListFooterComponent={
            invLoadingMore ? (
              <ActivityIndicator style={{ margin: 10 }} size="small" />
            ) : null
          }
        />
      </View>
      <Modal visible={mediaModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.header}>Add Social Link</Text>

            {/* Vendor Dropdown */}
            <DropDownNew
              label="Vender"
              type={"mediaVendor"}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "mediaVendor")
              }
              data={AppUtils.get(Constants.GetVendor34)}
            />
            {/* URL Input */}
            <View style={[appStyles.fieldBox, { height: 58 }]}>
              <CustomOutlinedTextField
                label="Url Link*"
                // value={textField.reporttitle}
                onChangeText={(value) => handleChangeText("mediaUrl", value)}
              />
            </View>

            {/* Buttons */}
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setMediaModal(false)}
              >
                <Text style={styles.cancelText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={saveMediaLink}>
                <Text style={styles.saveText}>SAVE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <Modal visible={inventoryModal} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.header}>Add History Link</Text>

            {/* Vendor Dropdown */}
            <DropDownNew
              label="Vender"
              type={"inventoryVender"}
              onSelectionChange={(value) =>
                handleDropDownChange(value, "inventoryVender")
              }
              data={AppUtils.get(Constants.GetVendor35)}
            />
            {/* URL Input */}

            <View style={[appStyles.fieldBox, { height: 58 }]}>
              <CustomOutlinedTextField
                label="Url Link*"
                // value={textField.reporttitle}
                onChangeText={(value) =>
                  handleChangeText("inventoryUrl", value)
                }
              />
            </View>
            {/* Buttons */}
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setInventoryModal(false)}
              >
                <Text style={styles.cancelText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={saveInventoryLink}
              >
                <Text style={styles.saveText}>SAVE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const NoteHistory = ({ value }) => (
  <View style={styles.box}>
    <Text style={styles.heading}>
      VendorName : <Text style={styles.name}>{value.VendorName}</Text>
    </Text>
    <Text style={styles.heading}>
      Added By : <Text style={styles.name}>{value.AddedName}</Text>
    </Text>
    <Text style={styles.heading}>
      Url Link : <Text style={styles.name}>{value.UrlLink}</Text>
    </Text>
  </View>
);

const styles = StyleSheet.create({
  btn: {
    backgroundColor: AppColors.blue,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: "white",
    fontFamily: "LatoBold",
    alignSelf: "flex-end",
    borderRadius: 10,
  },
  box: {
    marginVertical: 5,
    padding: 10,
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 10,
  },
  heading: {
    fontFamily: "LatoRegular",
    color: AppColors.purple,
    lineHeight: 20,
  },
  name: {
    fontFamily: "LatoBold",
    color: AppColors.purple,
    lineHeight: 20,
  },
  subheading: {
    fontFamily: "LatoBold",
    color: AppColors.purple,
    lineHeight: 20,
    paddingVertical: 10,
  },
  dashboardTable: {
    marginBottom: 20,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    elevation: 5,
  },
  header: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#2c2c54",
  },
  label: {
    fontSize: 14,
    color: "#555",
    marginTop: 10,
    marginBottom: 5,
  },
  dropdownWrapper: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
  },
  dropdown: {
    height: 40,
    width: "100%",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
    paddingHorizontal: 10,
    height: 40,
    marginBottom: 15,
    backgroundColor: "#f2f6fc",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },
  cancelBtn: {
    flex: 1,
    marginRight: 10,
    backgroundColor: "#ff4d4d",
    borderRadius: 5,
    padding: 12,
    alignItems: "center",
  },
  saveBtn: {
    flex: 1,
    marginLeft: 10,
    backgroundColor: "#4285f4",
    borderRadius: 5,
    padding: 12,
    alignItems: "center",
  },
  cancelText: {
    color: "#fff",
    fontWeight: "bold",
  },
  saveText: {
    color: "#fff",
    fontWeight: "bold",
  },
});

export default SocialMedia;
