import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import React, { useState, useEffect, useCallback } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import BackArrow from "../../../Helpers/BackArrow";
import appStyles from "../../../Styles/appStyles";
import AppColors from "../../../Designables/AppColors";
import RadioButton from "../../../Designables/RadioButton";
import CustomOutlinedTextField from "../../../Designables/CustomOutlinedTextField";
import DropDownNew from "../../../Helpers/DropDownNew";
import AppUtils from "../../../Helpers/AppUtils";
import { API, Constants } from "../../Constant";
import { useIsFocused } from "@react-navigation/native";
import { fetchDataGetApi, fetchDataWithHeader } from "../../Api";
import EmptyListMessage from "../../../Helpers/EmptyListMessage";

const AddNotes = ({ route, navigation }) => {
  const [loading, setLoading] = useState(false);
  const [noteData, setNoteData] = useState([]);
  const isFocused = useIsFocused();
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  const [radiobtn, setRadioBtn] = useState({
    notetype: 2, // default TransferNotes
  });
  const [textField, setTextField] = useState({
    noteField: "",
  });
  const [dropdown, setDropDown] = useState({
    selectnotestype: "0", // default "All"
  });

  // Fetch when screen focused
  useEffect(() => {
    if (isFocused) {
      const fetchTokenAndData = async () => {
        const token = await AppUtils.get(Constants.token);
        fetchDataHistory(token, 1);
      };
      fetchTokenAndData();
    }
  }, [isFocused]);

  // Refetch when dropdown filter changes
  useEffect(() => {
    const fetchNotesByType = async () => {
      const token = await AppUtils.get(Constants.token);
      fetchDataHistory(token, 1);
    };
    fetchNotesByType();
  }, [dropdown.selectnotestype]);

  const fetchDataHistory = async (token, page) => {
    const invId = route.params.invId || 0;
    try {
      const requestBody = {
        notesTypes:
          dropdown.selectnotestype === "0" ? "" : dropdown.selectnotestype,
        inventoryId: invId,
        pageNumber: page,
        pageSize: 10,
        type: dropdown.selectnotestype === "0" ? "" : dropdown.selectnotestype,
      };
      console.log("vcbv", requestBody);
      // return;
      if (page === 1) setLoading(true);
      else setLoadingMore(true);

      const response = await fetchDataGetApi(
        API.GetInventoryTitleNotes,
        requestBody,
        token
      );

      if (response?.success && response.status === 200) {
        const responseDataVal = response.data;
        if (page === 1) {
          setNoteData(responseDataVal?.items || []);
        } else {
          setNoteData((prevData) => [
            ...prevData,
            ...(responseDataVal?.items || []),
          ]);
        }
        setCurrentPage(responseDataVal.pageIndex || 1);
        setTotalPages(responseDataVal.totalPages || 1);
      } else if (response?.status === 401) {
        AppUtils.removeItemFromAsyncStore();
        navigation.replace("Auth");
      } else {
        alert(response?.data?.message || "Something went wrong");
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      if (page === 1) setLoading(false);
      else setLoadingMore(false);
    }
  };

  const handleLoadMore = useCallback(() => {
    if (currentPage < totalPages && !loading) {
      fetchDataHistory(AppUtils.get(Constants.token), currentPage + 1);
    }
  }, [loading, currentPage, totalPages]);

  const handleChange = (value, id, type) => {
    setRadioBtn((prev) => ({ ...prev, [type]: id }));
  };

  const handleChangeText = (field, value) => {
    setTextField((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };

  const handleDropDownChange = (value, type) => {
    setDropDown((prevState) => ({
      ...prevState,
      [type]: value.key,
    }));
  };

  const notestype = [
    { key: "0", value: "All" },
    { key: "1", value: "CheckInOut" },
    { key: "2", value: "Transfer Notes" },
    { key: "3", value: "Reorder Notes" },
    { key: "4", value: "Audit Notes" },
  ];

  const saveNotes = () => {
    if (!textField.noteField) {
      Alert.alert("Alert", "Write the notes");
      return;
    }
    fetchDataFromApi();
  };

  const fetchDataFromApi = async () => {
    const token = await AppUtils.get(Constants.token);
    const invId = route.params?.invId || "0";
    const titleId = route.params?.titleId || "0";
    try {
      const requestBody = {
        invId: invId,
        notes: textField.noteField,
        notesType: radiobtn.notetype,
        titleId: titleId,
      };

      setLoading(true);
      const response = await fetchDataWithHeader(
        API.AddInventoryTitleNotes,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          Alert.alert("Alert", responseDataVal.message, [
            { text: "OK", onPress: () => navigation.goBack() },
          ]);
          fetchDataHistory(token, 1);
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          alert(response.data.message);
        }
      } else {
        console.log("Response error:", response?.error);
      }
    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  return (
    <SafeAreaView style={appStyles.whiteBG}>
      <View style={appStyles.header}>
        <BackArrow />
        <Text style={appStyles.headingtext}>Add Notes</Text>
      </View>
      <Text
        style={{
          fontFamily: "LatoBold",
          color: AppColors.purple,
          fontSize: 16,
          margin: 10,
        }}
      >
        Notes Type :
      </Text>
      <RadioButton
        values={[
          { id: 1, label: "CheckInOut" },
          { id: 2, label: "TransferNotes" },
          { id: 3, label: "ReorderNotes" },
          { id: 4, label: "AuditNotes" },
        ]}
        defaultId={2}
        onChange={handleChange}
        type={"notetype"}
      />
      <View style={{ marginHorizontal: 10, marginTop: 10, height: 57 }}>
        <CustomOutlinedTextField
          label="Write your note here"
          onChangeText={(value) => handleChangeText("noteField", value)}
        />
      </View>
      <TouchableOpacity
        style={[styles.addcostbtn, { alignSelf: "center" }]}
        onPress={saveNotes}
      >
        <Text
          style={{
            color: AppColors.white,
            fontSize: 14,
            fontFamily: "LatoSemibold",
          }}
        >
          Save Note
        </Text>
      </TouchableOpacity>
      <ScrollView>
        <DropDownNew
          label="Notes Type"
          type={"selectnotestype"}
          defaultId={0}
          onSelectionChange={(value) =>
            handleDropDownChange(value, "selectnotestype")
          }
          data={notestype}
        />
        <Text style={styles.history}>Notes History : </Text>
        <View testID="checkInView" style={styles.dashboardTable}>
          <FlatList
            data={noteData}
            renderItem={({ item, index }) => (
              <NoteHistory key={index} index={index} value={item} />
            )}
            keyExtractor={(item, index) => index.toString()}
            showsVerticalScrollIndicator={false}
            onEndReached={handleLoadMore}
            ListEmptyComponent={EmptyListMessage}
            onEndReachedThreshold={0.5}
            ListFooterComponent={
              loadingMore ? (
                <View style={{ alignItems: "center", marginVertical: 10 }}>
                  <ActivityIndicator size="small" color="#0000ff" />
                  <Text>Loading more...</Text>
                </View>
              ) : null
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};
const NoteHistory = ({ value }) => {
  const notestype = (value) => {
    switch (value) {
      case 1:
        return "CheckInOut";
      case 2:
        return "TransferNotes";
      case 3:
        return "ReorderNotes";
      case 4:
        return "AuditNotes";
      default:
        return "";
    }
  };
  return (
    <View style={styles.box}>
      <Text style={styles.name}>
        {value.AddedName} - {notestype(value.NotesType)}
      </Text>
      <Text style={styles.Notes}>{value.Notes}</Text>
    </View>
  );
};
const styles = StyleSheet.create({
  addcostbtn: {
    backgroundColor: AppColors.blue,
    width: 144,
    height: 46,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    alignSelf: "flex-end",
    marginHorizontal: 10,
    marginVertical: 10,
  },
  box: {
    marginHorizontal: 10,
    marginVertical: 5,
    padding: 10,
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 10,
  },
  name: {
    fontFamily: "LatoRegular",
    fontSize: 14,
    color: "gray",
    alignSelf: "flex-end",
    lineHeight: 24,
  },
  Notes: {
    fontSize: 16,
    fontFamily: "LatoMedium",
    lineHeight: 20,
    color: AppColors.purple,
  },
  history: {
    marginHorizontal: 16,
    marginVertical: 10,
    fontFamily: "LatoBold",
    fontSize: 16,
    color: AppColors.purple,
  },
});
export default AddNotes;
