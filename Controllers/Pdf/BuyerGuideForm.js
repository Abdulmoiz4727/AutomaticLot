import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { RadioButton } from "react-native-paper";
import Checkbox from "expo-checkbox";
import GetCommonApi from "../../Helpers/GetCommonApi";
import { API } from "../Constant";
import moment from "moment";
import CustomTextArea from "../../Designables/CustomTextArea";
import appStyles from "../../Styles/appStyles";
const BuyerGuideForm = ({
  visible,
  onClose,
  onSave,
  initialWarranty,
  invId,
}) => {
  const [isActive, setIsActive] = useState(false);
  const [alreadyWarrantySet, isAlreadyWarrantySet] = useState(false);
  const [warranty, setWarranty] = useState(
    initialWarranty || {
      warranty: 1, // ⬅️ no default selection
      warrantyType: 1,
      nonDealerWarranty: 0,
      contract: 0,
      laborCoverage: "",
      partsCoverage: "",
      systemsCovered: "",
      duration: "",
    }
  );
  useEffect(() => {
    getWarrentyDetail();
  }, []);

  const getWarrentyDetail = async () => {
    const requestBody = {
      invId: invId,
      pageNumber: 1,
      pageSize: 10,
    };

    const response = await GetCommonApi(API.GetWarrantyList, requestBody);
    const responseItems = response?.items || [];
    console.log("warranty list", responseItems);

    if (!responseItems.length) {
      isAlreadyWarrantySet(false); // ❌ no warranty found
      return;
    }

    // Filter only active warranties
    const activeWarranties = responseItems.filter((item) => item.IsActive);
    if (activeWarranties.length) {
      isAlreadyWarrantySet(true); // ✅ already warranty set
    }
    // Decide which warranty to use
    let responseDataVal = null;
    if (activeWarranties.length === 1) {
      responseDataVal = activeWarranties[0]; // single active
    } else if (activeWarranties.length > 1) {
      responseDataVal = activeWarranties[0]; // latest active
    }
    console.log("activeWarranties.length", responseDataVal);
    if (responseDataVal) {
      // Format Expiration Date
      const expDate = responseDataVal?.ExpOn
        ? moment(responseDataVal.ExpOn).format("MM/DD/YYYY")
        : "N/A";

      // Warranty Type (Dealer Warranty)
      let warrantyTypeText = "N/A";
      if (responseDataVal?.WarrantyType === "1") warrantyTypeText = "Full";
      if (responseDataVal?.WarrantyType === "2") warrantyTypeText = "Limited";

      // Provider Type (Non-Dealer Warranty)
      let providerTypeText = "N/A";
      if (responseDataVal?.ProviderType === "1")
        providerTypeText = "Manufacturer";
      if (responseDataVal?.ProviderType === "2") providerTypeText = "3rd Party";
      if (responseDataVal?.ProviderType === "3") providerTypeText = "Other";

      setWarranty((prev) => ({
        ...prev,

        // Dealer Warranty Type
        warranty: 2,
        warrantyType: Number(
          responseDataVal?.WarrantyType ?? prev.warrantyType
        ),

        // Non-Dealer Warranty Type
        nonDealerWarranty: parseInt(
          responseDataVal?.ProviderType ?? prev.nonDealerWarranty,
          10
        ),

        // Systems Covered
        systemsCovered: `Provider Type: ${providerTypeText}\nProvider Name: ${
          responseDataVal?.ProviderName ?? "N/A"
        }\nDetails: ${responseDataVal?.PlanDetails ?? "N/A"}`,

        // Duration
        duration: `Expired On: ${expDate}\nMiles Limit: ${
          responseDataVal?.MilesLimit ?? "N/A"
        }`,
      }));
    }
  };

  const handleSave = () => {
    // if (alreadyWarrantySet) {
    //   console.log("Warranty already exists — not saving again.");
    //   onClose();
    //   return;
    // }
    const formattedWarranty = {
      ...warranty,
      warranty: Number(warranty.warranty),
      warrantyType: Number(warranty.warrantyType),
      nonDealerWarranty: Number(warranty.nonDealerWarranty),
      contract: Number(warranty.contract),
      laborCoverage: warranty.laborCoverage?.toString() || "",
      partsCoverage: warranty.partsCoverage?.toString() || "",
      systemsCovered: warranty.systemsCovered?.toString() || "",
      duration: warranty.duration?.toString() || "",
    };

    console.log("Saving warranty data:", formattedWarranty);

    onSave(formattedWarranty);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.modalContainer}
      >
        <View style={styles.modalContent}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={styles.title}>Buyer's Guide Form</Text>

            {/* WARRANTY TYPE */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>WARRANTY TYPE</Text>
              <RadioButton.Group
                onValueChange={(value) =>
                  setWarranty({ ...warranty, warranty: Number(value) })
                }
                value={
                  warranty.warranty === 0
                    ? undefined
                    : warranty.warranty.toString()
                }
              >
                <View style={styles.radioOption}>
                  <RadioButton.Android value="1" color="#4285F4" />
                  <Text style={styles.radioText}>
                    AS IS - NO DEALER WARRANTY
                  </Text>
                </View>
                <View style={styles.radioOption}>
                  <RadioButton.Android value="2" color="#4285F4" />
                  <Text style={styles.radioText}>DEALER WARRANTY</Text>
                </View>
              </RadioButton.Group>
            </View>

            {/* DEALER WARRANTY TYPE (only if Dealer Warranty chosen) */}
            {warranty.warranty === 2 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>DEALER WARRANTY TYPE</Text>

                <RadioButton.Group
                  onValueChange={(value) =>
                    setWarranty({ ...warranty, warrantyType: Number(value) })
                  }
                  value={warranty.warrantyType.toString()}
                >
                  <View style={styles.radioOption}>
                    <RadioButton.Android
                      value="1"
                      color="#4285F4"
                      disabled={!alreadyWarrantySet} // disable if no warranty set
                    />
                    <Text
                      style={[
                        styles.radioText,
                        !alreadyWarrantySet && { color: "#999" },
                      ]}
                    >
                      FULL WARRANTY
                    </Text>
                  </View>
                  <View style={styles.radioOption}>
                    <RadioButton.Android
                      value="2"
                      color="#4285F4"
                      disabled={!alreadyWarrantySet}
                    />
                    <Text
                      style={[
                        styles.radioText,
                        !alreadyWarrantySet && { color: "#999" },
                      ]}
                    >
                      LIMITED WARRANTY
                    </Text>
                  </View>
                </RadioButton.Group>

                <View style={styles.limitedWarrantyDetails}>
                  <View style={styles.inputRow}>
                    <Text style={styles.textAreaLbl}>Systems Covered</Text>

                    <CustomTextArea
                      label=""
                      value={warranty.systemsCovered}
                      onChangeText={(value) =>
                        setWarranty({ ...warranty, systemsCovered: value })
                      }
                    />
                  </View>
                  <View style={styles.inputRow}>
                    <Text style={styles.textAreaLbl}>Duration</Text>

                    <CustomTextArea
                      label=""
                      value={warranty.duration}
                      onChangeText={(value) =>
                        setWarranty({ ...warranty, duration: value })
                      }
                    />
                  </View>
                </View>
              </View>
            )}

            {/* NON-DEALER WARRANTIES */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>NON-DEALER WARRANTIES</Text>
              <RadioButton.Group
                onValueChange={(value) =>
                  setWarranty({ ...warranty, nonDealerWarranty: Number(value) })
                }
                value={
                  warranty.nonDealerWarranty === 0
                    ? undefined
                    : warranty.nonDealerWarranty.toString()
                }
              >
                <View style={styles.radioOption}>
                  <RadioButton.Android value="1" color="#4285F4" />
                  <Text style={styles.radioText}>
                    MANUFACTURER'S WARRANTY STILL APPLIES
                  </Text>
                </View>
                <View style={styles.radioOption}>
                  <RadioButton.Android value="2" color="#4285F4" />
                  <Text style={styles.radioText}>
                    MANUFACTURER'S USED VEHICLE WARRANTY
                  </Text>
                </View>
                <View style={styles.radioOption}>
                  <RadioButton.Android value="3" color="#4285F4" />
                  <Text style={styles.radioText}>
                    OTHER USED VEHICLE WARRANTY
                  </Text>
                </View>
              </RadioButton.Group>
            </View>

            {/* SERVICE CONTRACT */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>SERVICE CONTRACT</Text>
              <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                <Checkbox
                  value={warranty.contract === 1}
                  onValueChange={(val) =>
                    setWarranty({
                      ...warranty,
                      contract: val ? 1 : 0,
                    })
                  }
                  color="#4285F4"
                  style={{
                    marginRight: 8,
                    borderRadius: 3,
                    height: 18,
                    width: 18,
                  }}
                />

                <Text style={{ flex: 1, fontSize: 14, color: "#333" }}>
                  A service contract on this vehicle is available for an extra
                  charge. Ask for details about coverage, deductible, price, and
                  exclusions. If you buy a service contract within 90 days of
                  your purchase of this vehicle, implied warranties under your
                  state's laws may give you additional rights.
                </Text>
              </View>
            </View>

            {/* BUTTONS */}
            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.button} onPress={handleSave}>
                <Text style={styles.buttonText}>Save and Generate PDF</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={onClose}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
  },
  modalContent: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    margin: 20,
    maxHeight: "90%",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
  },
  radioOption: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    backgroundColor: "white",
    padding: 10,
    borderRadius: 8,
  },
  radioText: {
    fontSize: 14,
    color: "#333",
    marginLeft: 8,
    flex: 1,
  },
  limitedWarrantyDetails: {
    marginLeft: 20,
    marginTop: 10,
  },
  inputRow: {
    marginBottom: 10,
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    padding: 10,
    marginTop: 5,
    backgroundColor: "white",
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 20,
  },
  button: {
    backgroundColor: "#4285F4",
    padding: 15,
    borderRadius: 5,
    minWidth: 120,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#666",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  textAreaLbl: {
    fontSize: 14,
    fontFamily: "LatoMedium",
    textAlign: "Left",
  },
});

export default BuyerGuideForm;
