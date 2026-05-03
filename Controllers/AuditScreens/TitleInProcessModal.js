import React, { useState } from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";
import AppUtils from "../../Helpers/AppUtils";
import { Constants } from "../Constant";
import { fetchDataGetApi } from "../Api";
import { API } from "../Constant";
import Indicator from "../../Helpers/Indicator";
const TitleInProgressModal = ({
  visible,
  onClose,
  auditData,
  resetDataWhenDelete,
  screen,
  setVinModal,
  setIsAuditInProcess,
  onOpenScanner,
  navigation,
  handleScanResult,
}) => {
  // console.log({auditData})
  const apiEndpoint =
    screen === "inventory"
      ? API.DeleteInventoryAudit
      : screen === "title"
      ? API.DeleteTitleAudit
      : API.DeleteKeyAudit;
  const [loading, setLoading] = useState(false);
  const deleteAuditApi = async () => {
    const token = await AppUtils.get(Constants.token);
    try {
      const requestBody = {
        auditSummaryId: auditData.auditSummaryId,
      };

      setLoading(true);
      const response = await fetchDataGetApi(apiEndpoint, requestBody, token);
      //   console.log("The delete response is",response)
      if (response?.success) {
        if (response.status === 200) {
          resetDataWhenDelete();
          onClose();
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
  const handleContinuePress = () => {
    onClose();
    setVinModal(true);
    setIsAuditInProcess(true);
    if (onOpenScanner) {
      onOpenScanner();
    }
  };
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text style={styles.title}>Audit In Progress</Text>
            <TouchableOpacity style={styles.skipButton} onPress={onClose}>
              <Text style={styles.skipbuttonText}>Skip</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.subtitle}>
            An active open Inventory Audit is going on for this store, until
            that Audit is completed, cannot perform a New Audit.
          </Text>
          <View style={styles.table}>
            <View style={styles.tableRow}>
              <Text style={styles.tableHeader}>Audit Id</Text>
              <Text style={styles.tableHeader}>Started By</Text>
              <Text style={styles.tableHeader}>Started On</Text>
              <Text style={styles.tableHeader}>Completed On</Text>
            </View>
            <View style={styles.tableRow}>
              <Text style={styles.tableCell}>{auditData.auditSummaryId}</Text>
              <Text style={styles.tableCell}>{auditData.auditedName}</Text>
              <Text style={styles.tableCell}>
                {AppUtils.convertDateMonth(auditData.startedOn)}
              </Text>
              <Text style={styles.tableCell}>
                {auditData.completedOn === null
                  ? "N/A"
                  : AppUtils.convertDateMonth(auditData.completedOn)}
              </Text>
            </View>
          </View>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.abandonButton}
              onPress={deleteAuditApi}
            >
              <Text style={styles.buttonText}>Abandon Audit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.continueButton}
              onPress={handleContinuePress}
            >
              <Text style={styles.buttonText}>Continue</Text>
            </TouchableOpacity>
          </View>
        </View>
        {loading && <Indicator />}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalView: {
    width: "90%",
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  title: {
    fontSize: 20,
    fontFamily: "LatoBold",
    marginBottom: 10,
    flex: 1,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 20,
    fontFamily: "LatoRegular",
    textAlign: "center",
  },
  table: {
    width: "100%",
    marginBottom: 20,
  },
  tableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  tableHeader: {
    fontSize: 14,
    fontFamily: "LatoBold",
    flex: 1,
    textAlign: "center",
  },
  tableCell: {
    fontSize: 14,
    flex: 1,
    fontFamily: "LatoRegular",
    textAlign: "center",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  abandonButton: {
    justifyContent: "center",
    backgroundColor: "red",
    borderRadius: 5,
    padding: 10,
    flex: 1,
    marginRight: 5,
  },
  skipButton: {
    justifyContent: "center",
    //  backgroundColor: 'grey',
    borderRadius: 5,
    padding: 10,
    // flex: 1,
    marginHorizontal: 5,
  },
  continueButton: {
    justifyContent: "center",
    backgroundColor: "blue",
    borderRadius: 5,
    padding: 10,
    flex: 1,
    marginLeft: 5,
  },
  buttonText: {
    color: "white",
    fontFamily: "LatoRegular",
    textAlign: "center",
  },
  skipbuttonText: {
    color: "#333333",
    fontFamily: "LatoRegular",
    fontSize: 16,
    textAlign: "center",
  },
});

export default TitleInProgressModal;
