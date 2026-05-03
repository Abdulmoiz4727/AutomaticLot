import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Image,
  ScrollView,
  PanResponder,
  borderColor,
  SectionList,
  Modal,
} from "react-native";
import React, { useState, useEffect } from "react";
import AppColors from "../../Designables/AppColors";
import { SafeAreaView } from "react-native-safe-area-context";
import Checkbox from "expo-checkbox";
import appStyles from "../../Styles/appStyles";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import { fetchDataGetApi, fetchDataWithHeader } from "../Api";
import { API } from "../Constant";
import { useIsFocused } from "@react-navigation/native";
import Indicator from "../../Helpers/Indicator";
import CustomSegmentedControl from "../../Designables/CustomSegmentedControl";
import Entypo from "@expo/vector-icons/Entypo";
import CostList from "./InventoryTitles/CostList";
import TaskList from "./InventoryTitles/TaskList";
import ProjectList from "./InventoryTitles/ProjectList";
import AntDesign from "@expo/vector-icons/AntDesign";
import CustomModal from "../../Designables/CustomModal";
import CustomTextArea from "../../Designables/CustomTextArea";

const Titles = ({ route, navigation, handleNextStep }) => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [responseHistory, setResponseHistory] = useState([]);
  const [dataVal, setDataVal] = useState([]);
  const [preSaleTitle, setPreSaleTitle] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [titlesList, setTitlesList] = useState("1");
  const isFocused = useIsFocused();
  const id = route.params?.id || "";
  const titleStatus = dataVal?.titleStatus;
  useEffect(() => {
    const fetchTokenAndData = async () => {
      const token = await AppUtils.get(Constants.token);
      setToken(token);
      fetchDataFromApi();
    };
    if (isFocused) {
      fetchTokenAndData();
      fetchDataFromApi();
    }
  }, [isFocused]);

  const fetchDataFromApi = async () => {
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        invId: id,
        pageNumber: 1,
        pageSize: 10,
      };
      const history = {
        id: id,
        loading: false,
      };
      const activeId = {
        invId: id,
      };
      setLoading(true);

      const [response, response1, response2] = await Promise.all([
        fetchDataGetApi(API.GetPreSaleTitleList, requestBody, token),
        fetchDataGetApi(API.GetPreSaleTitleHistory, history, token),
        fetchDataGetApi(API.GetPreSaleTitleActiveIdByInvId, activeId, token),
      ]);

      if (response?.success && response1?.success && response2?.success) {
        if (
          response.status === 200 &&
          response1.status === 200 &&
          response2.status === 200
        ) {
          const responseDataVal = response.data.preSaleTitles;
          const responseDataHistory = response1.data.data;
          const responseDataActiveId = response2;
          setResponseData(responseDataVal);
          setDataVal(responseDataVal.items);
          setPreSaleTitle(responseDataActiveId.data);
          // console.log("responseDataHistory", responseDataVal);
          // setResponseHistory(responseDataHistory);
          const flattenedData = responseDataHistory.flatMap((item) =>
            item.entries.map((entry) => ({ ...entry, date: item.date }))
          );
          // setResponseHistory(responseDataHistory);
          const sections = responseDataHistory.map((item) => ({
            title: item.date || "",
            data: item.entries || [],
          }));
          setResponseHistory(sections);
          return;
        } else {
          console.log(
            "Response data is null or undefined. Skipping AsyncStorage storage."
          );
          alert(response.data.message);
          setLoading(false);
        }
      } else {
        console.log("Response error:", response?.error || response1?.error);
        setLoading(false);
      }
    } catch (error) {
      setLoading(false);
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  const handleNavigation = () => {
    handleNextStep();
  };
  const segmentValues = ["Title List", "Cost", "Tasks List", "Projects List"];
  const handleSelect = (index) => {
    setSelectedIndex(index);
    switch (index) {
      case 0:
        setTitlesList("1");
        break;
      case 1:
        setTitlesList("2");
        break;
      case 2:
        setTitlesList("3");
        break;
      case 3:
        setTitlesList("4");
        break;
      default:
        console.log("This is default");
    }
  };
  return (
    <View style={appStyles.whiteBG}>
      <View style={{ flex: 1 }}>
        <View
          testID="download"
          style={{
            flexDirection: "row",
            alignSelf: "flex-end",
            marginHorizontal: 10,
          }}
        >
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("AddCostScreen", {
                id: route.params?.id,
                isFromTitleCost: true,
              })
            }
          >
            <View
              style={{
                backgroundColor: AppColors.blue,
                alignItems: "center",
                borderRadius: 5,
                paddingHorizontal: 10,
                paddingVertical: 5,
              }}
            >
              <Text
                style={{
                  color: "white",
                  fontFamily: "LatoSemibold",
                  fontSize: 15,
                }}
              >
                Add Cost
              </Text>
            </View>
          </TouchableOpacity>
          {!["2", "3", "4"].includes(titlesList) && (
            <>
              {preSaleTitle && preSaleTitle.data > 0 ? (
                <View
                  style={{
                    backgroundColor: "#ECECEC",
                    alignItems: "center",
                    borderRadius: 5,
                    paddingHorizontal: 10, // corrected typo from "lengthaddingHorizontal"
                    paddingVertical: 5,
                    marginLeft: 10,
                  }}
                >
                  <Text
                    style={{
                      color: "white",
                      fontFamily: "LatoSemibold",
                      fontSize: 15,
                    }}
                  >
                    Add New Title
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate("AddTitle", {
                      id: route.params?.id,
                    })
                  }
                >
                  <View
                    style={{
                      backgroundColor: AppColors.blue,
                      alignItems: "center",
                      borderRadius: 5,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      marginLeft: 10,
                    }}
                  >
                    <Text
                      style={{
                        color: "white",
                        fontFamily: "LatoSemibold",
                        fontSize: 15,
                      }}
                    >
                      Add New Title
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
        <View style={styles.segmentedControlContainer}>
          <CustomSegmentedControl
            values={segmentValues}
            onSelect={handleSelect}
            selectedIndex={selectedIndex}
          />
        </View>
        {titlesList === "1" && (
          <View testID="checkInView" style={{}}>
            {dataVal && dataVal.length > 0 ? (
              <FlatList
                data={dataVal}
                renderItem={({ item, index }) => (
                  <CheckInCell
                    key={index}
                    index={index}
                    value={item}
                    responseData={responseData}
                    navigation={navigation}
                    token={token} // Pass token to CheckInCell
                    setDataVal={setDataVal} // Pass setDataVal to CheckInCell
                    id={id}
                    preSaleTitle={preSaleTitle}
                    fetchDataFromApi={fetchDataFromApi}
                  />
                )}
                keyExtractor={(item, index) => index.toString()}
                horizontal={false}
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
              />
            ) : (
              <View
                style={{
                  marginHorizontal: 10,
                  flexDirection: "row",
                  justifyContent: "center",
                }}
              >
                <TouchableOpacity
                  // onPress={() => navigation.navigate("AddTitle")}
                  onPress={() =>
                    navigation.navigate("AddTitle", {
                      id: id,
                    })
                  }
                >
                  <Text
                    style={{
                      color: AppColors.blue,
                      borderBottomColor: AppColors.blue,
                      borderBottomWidth: 1,
                      marginHorizontal: 10,
                      fontFamily: "LatoSemibold",
                      fontSize: 15,
                    }}
                  >
                    Add Title
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() =>
                    navigation.navigate("Status", {
                      id: id,
                      titleStatus: titleStatus,
                    })
                  }
                >
                  <Text
                    style={{
                      color: AppColors.blue,
                      borderBottomColor: AppColors.blue,
                      borderBottomWidth: 1,
                      marginHorizontal: 10,
                      fontFamily: "LatoSemibold",
                      fontSize: 15,
                    }}
                  >
                    Status Update
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
        {/* <Cost/> */}
        {titlesList === "2" && (
          <CostList route={route} navigation={navigation} />
        )}
        {titlesList === "3" && (
          <TaskList navigation={navigation} route={route} isFromTitle={false} />
        )}
        {titlesList === "4" && <ProjectList navigation={navigation} />}
        <HorizentallLine />
        {dataVal && dataVal.length > 0 ? (
          <View
            style={{
              marginHorizontal: 10,
              marginVertical: 10,
              borderColor: AppColors.border,
              borderWidth: 1,
              borderRadius: 10,
              padding: 20,
            }}
          >
            <Text
              style={{
                fontFamily: "LatoBold",
                fontSize: 20,
              }}
            >
              History
            </Text>
            {/* <FlatList
              data={responseHistory}
              ListHeaderComponent={() => (
                <View>
                  <Text
                    style={{
                      fontFamily: "LatoBold",
                      fontSize: 20,
                      padding: 20,
                    }}
                  >
                    {uniqueAddedOnDates}
                  </Text>
                </View>
              )}
              renderItem={({ item, index }) => (
                <History key={index} index={index} value={item} />
              )}
            /> */}
            <SectionList
              sections={responseHistory}
              keyExtractor={(item, index) => `${item.id}-${index}`}
              renderItem={({ item, index }) => (
                <History key={index} index={index} value={item} />
              )}
              renderSectionHeader={({ section: { title } }) => (
                <View style={styles.headerContainer}>
                  <Text
                    style={{
                      fontFamily: "LatoBold",
                      fontSize: 15,
                      padding: 20,
                    }}
                  >
                    {AppUtils.convertDateMonth(title)}
                  </Text>
                </View>
              )}
            />
          </View>
        ) : null}
      </View>
      <TouchableOpacity style={styles.button} onPress={handleNavigation}>
        <Text style={styles.btntext}>SAVE AND NEXT</Text>
      </TouchableOpacity>
      {loading && <Indicator />}
    </View>
  );
};
const HorizentallLine = () => {
  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: AppColors.border,
        flex: 1,
        marginVertical: 10,
      }}
    />
  );
};
const CheckInCell = ({
  index,
  value,
  navigation,
  id,
  token,
  preSaleTitle,
  fetchDataFromApi,
}) => {
  // const [checked, setChecked] = useState(true);
  const [checked, setChecked] = useState(!value.isCancelled);
  const [foundvisible, setFoundvisible] = useState(false);
  const [repairvisible, setRepairvisible] = useState(false);
  const titleId = value.id;
  const status = value.stateName;
  const damage = value.isDamaged;
  const missing = value.isMissing;
  const cancel = value.isCancelled;
  const tStatus = value.transferStatus;
  const titleStatus = value.titleStatus;
  const invId = id;
  useEffect(() => {
    setChecked(!value.isCancelled);
  }, [value.isCancelled]);
  const handleCheckboxChange = (value) => {
    setChecked(value);
  };
  const getStatusText = (titleStatus) => {
    if (damage === true) {
      return "Damaged";
    } else if (missing === true) {
      return "Missing";
    } else {
      switch (titleStatus) {
        case 1:
          return "never checked in";
        case 2:
          return "missing";
        case 3:
          return "Checked Out";
        case 4:
          return "checked In";
        case 5:
          return "floored";
        default:
          return "Unknown Status"; // Fallback for unknown status codes
      }
    }
  };
  const getStatuscolor = (titleStatus) => {
    if (damage === true) {
      return "red";
    } else if (missing === true) {
      return "red";
    } else {
      switch (titleStatus) {
        case 0:
          return AppColors.purple;
        case 1:
          return AppColors.purple;
        case 2:
          return "#FFD300";
        case 3:
          return "#F7CF1D";
        case 4:
          return "#008ECC";
        case 5:
          return "#008ECC";
        case 6:
          return "#008ECC";
        default:
          return "Unknown Status"; // Fallback for unknown status codes
      }
    }
  };
  const getStatusbackgroundcolor = (titleStatus) => {
    if (damage === true) {
      return "#ECECEC";
    } else if (missing === true) {
      return "#ECECEC";
    } else {
      switch (titleStatus) {
        case 0:
          return "#ECECEC";
        case 1:
          return "#ECECEC";
        case 2:
          return "#FAFAD2";
        case 3:
          return "#FAFAD2";
        case 4:
          return "#ECECEC";
        case 5:
          return "#ECECEC";
        case 6:
          return "#ECECEC";
        default:
          return "Unknown Status"; // Fallback for unknown status codes
      }
    }
  };
  const gettransferText = (transferStatus) => {
    switch (transferStatus) {
      case 0:
        return "Start Transfer";
      case 1:
        return "Pending";
      case 2:
        return "Delayed";
      case 3:
        return "Complete";
      case 4:
        return "No Transfer";
      case 6:
        return "Document Require";
      default:
        return "Unknown Status"; // Fallback for unknown status codes
    }
  };
  const gettransfercolor = (transferStatus) => {
    switch (transferStatus) {
      case 0:
        return AppColors.purple;
      case 1:
        return "red";
      case 2:
        return "#FFD300";
      case 3:
        return "green";
      case 4:
        return "#008ECC";
      case 6:
        return "#008ECC";
      default:
        return "Unknown Status"; // Fallback for unknown status codes
    }
  };
  const gettransferbackgroundcolor = (transferStatus) => {
    switch (transferStatus) {
      case 0:
        return "#ECECEC";
      case 1:
        return "#ECECEC";
      case 2:
        return "#FAFAD2";
      case 3:
        return "#ECECEC";
      case 4:
        return "#ECECEC";
      case 6:
        return "#ECECEC";
      default:
        return "Unknown Status"; // Fallback for unknown status codes
    }
  };
  const [loading, setLoading] = useState();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [triggeredBy, setTriggeredBy] = useState(null);
  const segmentValues = ["Missing", "Damage", "Other"];
  const handleSelect = (index) => {
    console.log(index);
    setSelectedIndex(index);
  };
  const saveMissing = async () => {
    let isMissing = false;
    let isDamaged = false;
    let isCancel = false;
    await fetchDataCancel(token, { isMissing, isDamaged, isCancel });
  };

  const fetchDataCancel = async (token, { isMissing, isDamaged, isCancel }) => {
    try {
      const requestBody = {
        description: "",
        invId: invId,
        isCancel: isCancel,
        isDamaged: isDamaged,
        isMissing: isMissing,
        status: titleStatus,
        titleId: titleId,
      };
      setLoading(true);
      console.log("Request Body:", requestBody);
      // return;
      const response = await fetchDataWithHeader(
        API.UpdatePreSaleTitleStatus,
        requestBody,
        token
      );

      if (response?.success) {
        if (response.status === 200) {
          const responseDataVal = response.data;
          setRepairvisible(false);
          setFoundvisible(false);
          fetchDataFromApi();
        } else {
          console.error("Response data is invalid.");
          alert(response?.data?.message || "Unknown error occurred");
        }
      } else {
        console.error("API response error:", response?.error);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };
  const [showActions, setShowActions] = useState();
  const handleDropDown = () => {
    setShowActions(!showActions);
  };
  return (
    <View style={{ marginHorizontal: 10, marginVertical: 5 }}>
      <View
        style={{
          flexDirection: "row",
          backgroundColor: AppColors.lightBlue,
          borderColor: AppColors.border,
          borderWidth: 1,
          height: 50,
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 10,
          borderTopLeftRadius: 10,
          borderTopRightRadius: 10,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            alignContent: "center",
          }}
        >
          <Text style={[appStyles.boldLato, { fontSize: 16 }]}>Act By/On:</Text>
          <Text
            style={[
              appStyles.boldLato,
              {
                fontSize: 16,
                color: AppColors.blue,
                paddingLeft: 5,
                textDecorationLine: cancel === true ? "line-through" : "",
              },
            ]}
          >
            {value.addedName} {AppUtils.convertDate(value.addedOn)}
          </Text>
        </View>
        {cancel === false && tStatus != 3 && (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("TitleDelete", {
                titleId: titleId,
                invId: invId,
                status: status,
              })
            }
          >
            {/* <Entypo name="cross" size={24} color="red" /> */}
            <Text
              style={{ color: "red", fontSize: 14, fontFamily: "LatoBold" }}
            >
              CANCEL
            </Text>
          </TouchableOpacity>
        )}
      </View>
      <View
        style={{
          borderColor: AppColors.border,
          borderWidth: 1,
          padding: 16,
          borderBottomLeftRadius: 10,
          borderBottomRightRadius: 10,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            marginTop: 4,
            alignItems: "center",
            alignContent: "center",
          }}
        >
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            NO:
          </Text>

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("AddTitle", {
                titleId: titleId,
                preSaleid: preSaleTitle.data,
              })
            }
          >
            <Text
              style={{
                fontFamily: "LatoMedium",
                color: AppColors.blue,
                height: 24,
                paddingLeft: 5,
                textDecorationLine: cancel === true ? "line-through" : "",
              }}
            >
              {value.number || <Text> Add Number</Text>}
            </Text>
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: "row" }}>
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            State:
          </Text>
          <Text
            style={[
              appStyles.purpleLato,
              {
                opacity: 1,
                fontFamily: "LatoMedium",
                height: 24,
                textDecorationLine: cancel === true ? "line-through" : "",
              },
            ]}
          >
            {value.stateName}
          </Text>
          {missing === true && cancel !== true && (
            <Text
              style={[
                appStyles.purpleLato,
                {
                  opacity: 1,
                  fontFamily: "LatoMedium",
                  height: 24,
                  marginLeft: 20,
                },
              ]}
            >
              Title is missing
            </Text>
          )}
          {damage === true && cancel !== true && (
            <Text
              style={[
                appStyles.purpleLato,
                {
                  opacity: 1,
                  fontFamily: "LatoMedium",
                  height: 24,
                  marginLeft: 20,
                },
              ]}
            >
              Title is damaged
            </Text>
          )}
          {cancel === true && (
            <Text
              style={[
                appStyles.purpleLato,
                {
                  opacity: 1,
                  fontFamily: "LatoMedium",
                  height: 24,
                  marginLeft: 20,
                },
              ]}
            >
              Reorder
            </Text>
          )}
        </View>
        <Text
          style={[
            appStyles.purpleLato,
            {
              opacity: 1,
              fontFamily: "LatoMedium",
              height: 24,
              textDecorationLine: cancel === true ? "line-through" : "",
            },
          ]}
        >
          Type: {value.status} | Current Owner: {value.lastOwner}
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 5,
          }}
        >
          <Text
            style={[
              appStyles.purpleLato,
              { opacity: 1, fontFamily: "LatoMedium", height: 24 },
            ]}
          >
            Action:
          </Text>
          <TouchableOpacity
            style={{
              flexDirection: "row",
              backgroundColor: "lightgray",
              alignItems: "center",
              marginHorizontal: 10,
              paddingHorizontal: 5,
              paddingVertical: 3,
              borderRadius: 10,
            }}
            onPress={() =>
              navigation.navigate("TitleImage", {
                titleId: titleId,
                invId: invId,
              })
            }
          >
            <Entypo name="attachment" size={13} color="black" />
            <Text style={appStyles.purpleLato}>{value.attachmentCount}</Text>
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Checkbox
            value={checked}
            onValueChange={(value) => handleCheckboxChange(value)}
            color={checked ? AppColors.blue : "gray"}
            style={{ borderRadius: 5, marginRight: 5 }}
            disabled={cancel}
          />
          <Text
            style={[
              appStyles.mediumLato,
              {
                fontFamily: "LatoMedium",
                color: "black",
              },
            ]}
          >
            Status:
          </Text>
          {titleStatus === 5 ? (
            <Text
              style={[
                appStyles.mediumLato,
                {
                  fontFamily: "LatoMedium",
                  color: getStatuscolor(value.titleStatus),
                  backgroundColor: getStatusbackgroundcolor(value.titleStatus),
                  paddingHorizontal: 10,
                  marginHorizontal: 10,
                  paddingVertical: 3,
                  borderRadius: 10,
                },
              ]}
            >
              {getStatusText(value.titleStatus)}
            </Text>
          ) : (
            <TouchableOpacity
              onPress={() => {
                if (missing) {
                  setTriggeredBy("missing");
                  handleDropDown();
                } else if (damage) {
                  setTriggeredBy("damage");
                  handleDropDown();
                } else {
                  navigation.navigate("Status", {
                    titleStatus: value.titleStatus,
                    titleId: titleId,
                    invId: invId,
                  });
                }
              }}
              style={{ alignItems: "center" }}
            >
              {checked && (
                <Text
                  style={[
                    appStyles.mediumLato,
                    {
                      fontFamily: "LatoMedium",
                      color: getStatuscolor(value.titleStatus),
                      backgroundColor: getStatusbackgroundcolor(
                        value.titleStatus
                      ),
                      paddingHorizontal: 10,
                      marginHorizontal: 10,
                      paddingVertical: 3,
                      borderRadius: 10,
                    },
                  ]}
                >
                  {getStatusText(value.titleStatus)}
                </Text>
              )}

              {checked && showActions && (
                <>
                  {missing && (
                    <View style={styles.actionContainer}>
                      <TouchableOpacity
                        onPress={() => {
                          setFoundvisible(true);
                          setShowActions(false);
                        }}
                      >
                        <Text style={styles.dropDowntext}>Found Title</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {damage && (
                    <View style={styles.actionContainer}>
                      <TouchableOpacity
                        onPress={() => {
                          setRepairvisible(true);
                          setShowActions(false);
                        }}
                      >
                        <Text style={styles.dropDowntext}>Fix Title</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </>
              )}
            </TouchableOpacity>
          )}
          {missing === true && cancel != true && (
            <TouchableOpacity
              onPress={() => {
                setTriggeredBy("Found"), setFoundvisible(true);
              }}
            >
              <Text
                style={{
                  color: "green",
                  fontFamily: "LatoBold",
                  marginLeft: 15,
                }}
              >
                Found
              </Text>
            </TouchableOpacity>
          )}
          {damage === true && cancel != true && (
            <TouchableOpacity
              onPress={() => {
                setTriggeredBy("fix"), setRepairvisible(true);
              }}
            >
              <Text
                style={{
                  color: "green",
                  fontFamily: "LatoBold",
                  marginLeft: 15,
                }}
              >
                Fix/Repair
              </Text>
            </TouchableOpacity>
          )}
        </View>
        <View
          style={{ flexDirection: "row", alignItems: "center", marginTop: 5 }}
        >
          <Text
            style={[
              appStyles.mediumLato,
              {
                fontFamily: "LatoMedium",
              },
            ]}
          >
            TransferStatus:
          </Text>
          {tStatus === 3 ? (
            <Text
              style={[
                appStyles.mediumLato,
                {
                  fontFamily: "LatoMedium",
                  color: AppColors.green,
                  backgroundColor: "#ececec",
                  marginLeft: 15,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 10,
                },
              ]}
            >
              Complete
            </Text>
          ) : checked ? (
            <TouchableOpacity
              onPress={() => {
                if (value.number === null) {
                  alert("Title number is missing");
                  return;
                }
                navigation.navigate("AddTransfer", {
                  titleId: titleId,
                  invId: invId,
                });
              }}
            >
              <Text
                style={[
                  appStyles.mediumLato,
                  {
                    fontFamily: "LatoMedium",
                    color: gettransfercolor(value.transferStatus),
                    backgroundColor: "#ECECEC",
                    paddingHorizontal: 10,
                    marginHorizontal: 10,
                    paddingVertical: 3,
                    borderRadius: 10,
                  },
                ]}
              >
                {gettransferText(value.transferStatus)}
              </Text>
            </TouchableOpacity>
          ) : (
            <Text
              style={[
                appStyles.mediumLato,
                {
                  fontFamily: "LatoMedium",
                  color: AppColors.purple,
                  marginLeft: 5,
                },
              ]}
            >
              Start Transfer
            </Text>
          )}
        </View>
      </View>
      {/* Found Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={foundvisible}
        onRequestClose={() => setFoundvisible(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 15,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
          }}
        >
          <View
            style={{
              backgroundColor: AppColors.lightBlue,
              padding: 20,
              borderRadius: 15,
              width: "100%",
            }}
          >
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={[appStyles.headingtext, { marginLeft: -10 }]}>
                {triggeredBy === "missing" ? "Found Title" : "Mark as Found"}
              </Text>
              <TouchableOpacity onPress={() => setFoundvisible(false)}>
                <AntDesign name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>
            <Text
              style={{
                color: AppColors.purple,
                fontFamily: "LatoRegular",
                marginVertical: 5,
              }}
            >
              {triggeredBy === "missing"
                ? "Did you find the key?"
                : "Are you want to mark as found this title?"}
            </Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "flex-end",
                alignItems: "center",
                marginVertical: 10,
              }}
            >
              <TouchableOpacity onPress={() => setFoundvisible(false)}>
                <Text
                  style={{
                    borderWidth: 1,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    fontFamily: "LatoRegular",
                    borderRadius: 8,
                  }}
                >
                  No
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveMissing}>
                <Text
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    fontFamily: "LatoSemibold",
                    borderRadius: 8,
                    marginLeft: 10,
                    backgroundColor:
                      triggeredBy === "missing"
                        ? AppColors.blue
                        : AppColors.green,
                    color: "white",
                  }}
                >
                  Yes, Found
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {/* Damaged Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={repairvisible}
        onRequestClose={() => setRepairvisible(false)}
      >
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 15,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
          }}
        >
          <View
            style={{
              backgroundColor: AppColors.lightBlue,
              padding: 20,
              borderRadius: 15,
              width: "100%",
            }}
          >
            <View
              style={{ flexDirection: "row", justifyContent: "space-between" }}
            >
              <Text style={[appStyles.headingtext, { marginLeft: -10 }]}>
                {triggeredBy === "damage" ? "Fix Title" : "Mark as Fix"}
              </Text>
              <TouchableOpacity onPress={() => setRepairvisible(false)}>
                <AntDesign name="close" size={24} color="black" />
              </TouchableOpacity>
            </View>
            <Text
              style={{
                color: AppColors.purple,
                fontFamily: "LatoRegular",
                marginVertical: 5,
              }}
            >
              {triggeredBy === "damage"
                ? "Did you find the key?"
                : "Are you want to mark as fix this title?"}
            </Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "flex-end",
                alignItems: "center",
                marginVertical: 10,
              }}
            >
              <TouchableOpacity onPress={() => setRepairvisible(false)}>
                <Text
                  style={{
                    borderWidth: 1,
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    fontFamily: "LatoRegular",
                    borderRadius: 8,
                  }}
                >
                  No
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveMissing}>
                <Text
                  style={{
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    fontFamily: "LatoSemibold",
                    borderRadius: 8,
                    marginLeft: 10,
                    backgroundColor:
                      triggeredBy === "damage"
                        ? AppColors.blue
                        : AppColors.green,
                    color: "white",
                  }}
                >
                  Yes, Fixed
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};
const History = ({ index, value, responseData }) => {
  const getStatusText = (titleStatus) => {
    switch (titleStatus) {
      case 1:
        return "never checked in";
      case 2:
        return "missing";
      case 3:
        return "check Out";
      case 4:
        return "checked In";
      case 5:
        return "floored";
      default:
        return "Unknown Status"; // Fallback for unknown status codes
    }
  };
  const getStatusBackgroundColor = (titleStatus) => {
    switch (titleStatus) {
      case 1:
        return "#FCA510"; // Never checked in
      case 2:
        return "#FCA510"; // Missing
      case 4:
        return "green"; // Checked in
      case 5:
        return "gray"; // Floored
      case 6:
        return "#FCA510"; // Never checked in
      case 7:
        return "#FCA510"; // Never checked in
      default:
        return "transparent"; // Default color for unknown status
    }
  };
  return (
    <View key={index}>
      <View style={{ paddingHorizontal: 20, flexDirection: "row" }}>
        <Text style={{ fontFamily: "LatoRegular", lineHeight: 25 }}>
          {AppUtils.convertTime(value.addedOn)}
        </Text>
        <View
          style={{
            backgroundColor: AppColors.lightBlue,
            borderRadius: 10,
            height: 28,
            width: 28,
            alignItems: "center",
            justifyContent: "center",
            marginHorizontal: 5,
          }}
        >
          <AntDesign name="profile" size={20} color={AppColors.blue} />
        </View>
        <View>
          <Text style={{ fontFamily: "LatoBold", lineHeight: 25 }}>
            {value.description}
          </Text>
          <Text style={{ fontFamily: "LatoRegular" }}>
            By {value.addedName}
          </Text>
        </View>
      </View>
    </View>
  );
};
const HandleButtonClick = ({ value, index, id, navigation }) => {
  // const id = value.id;
  // console.log("id", id);
  // return;
  navigation.navigate("AddTitle", {
    id: id,
  });
};
const styles = StyleSheet.create({
  addcostbtn1: {
    backgroundColor: "gray",
    width: 144,
    height: 46,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },
  addtitlebtn: {
    backgroundColor: AppColors.blue,
    width: 144,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
  },
  textTableContainer: {
    flexDirection: "row",
    marginHorizontal: 11,
    flex: 1,
    marginVertical: 23,
  },
  topContent: {
    backgroundColor: AppColors.lightBlue,
    height: 60,
    borderTopStartRadius: 16,
    borderTopEndRadius: 16,
  },
  topBlueBox: {
    flexDirection: "row",
    height: 60,
    justifyContent: "space-between",
    alignItems: "center",
    marginHorizontal: 15,
  },
  bottomBlueBox: {
    flexDirection: "row",
    height: 36,
    marginLeft: 11,
    alignItems: "center",
  },
  InnerButtonImg: {
    width: 20,
    height: 20,
    marginHorizontal: 18,
    marginVertical: 20,
  },
  buttonBoxMain: {
    flexDirection: "row",
    justifyContent: "flex-end",
    flex: 1,
  },
  buttonBox: {
    flexDirection: "row",
  },
  lightLbl: {
    color: "rgba(40, 4, 61, 1)",
    fontFamily: "LatoLight",
    fontSize: 15,
    opacity: 0.6,
    textAlign: "center",
  },
  button: {
    height: 62,
    backgroundColor: "#4285F4",
    justifyContent: "center",
    alignItems: "center",
  },
  btntext: {
    color: "white",
    fontSize: 14,
    lineHeight: 16,
  },
  dropDowntext: {
    color: AppColors.purple,
    fontFamily: "LatoRegular",
    fontSize: 12,
  },
  actionContainer: {
    backgroundColor: "#F5F5F5",
    padding: 10,
    width: 80,
    borderRadius: 10,
    marginVertical: 10,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    position: "relative",
  },
});
export default Titles;
