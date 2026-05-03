import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert
} from 'react-native';
import { RadioButton } from 'react-native-paper';
import PDFGenerator from '../Pdf/GeneratePDF';

const BuyerGuideScreen = ({ navigation, route }) => {
  const [warranty, setWarranty] = useState(route.params?.initialWarranty || {
    warranty: 1,
    warrantyType: 1,
    nonDealerWarranty: 1,
    contract: 1,
    laborCoverage: '',
    partsCoverage: '',
    systemsCovered: '',
    duration: ''
  });

  const [vehicleInfo] = useState({
    dealer: "DEMO DEALER",
    address: "123 Main Street",
    phone: "(555) 555-5555",
    email: "demo@dealer.com",
    vin: "1HGCM82633A123456",
    year: "2023",
    make: "Honda",
    model: "Accord",
    mileage: "50,000"
  });

  // Example data (you should replace this with actual data from your app)
  const stickerData = [
    {
      storeAddress: "123 Main St",
      storeName: "Auto Store",
      storeCity: "New York",
      openRo: "123",
      closeRo: "456",
      vin: "1HGCM82633A123456",
      vehicleLink: "https://example.com/vehicle",
      mileage: "50000",
      make: "Honda",
      model: "Accord",
      year: "2023",
      trim: "Sport"
    }
  ];

  const answers = {
    "vehicleId": [
      {
        questionId: 1,
        question: "Sample Question",
        answer: "Sample Answer"
      }
    ]
  };

  const handleWarrantyChange = (field, value) => {
    setWarranty(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleGeneratePDF = async () => {
    try {
      navigation.navigate('UpdateVehicleMain', {
        updatedWarranty: warranty
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to generate PDF');
      console.error('PDF Generation Error:', error);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <Text style={styles.mainTitle}>BUYER'S GUIDE</Text>
        <Text style={styles.subtitle}>IMPORTANT: Spoken promises are difficult to enforce. Ask the dealer to put all promises in writing. Keep this form.</Text>
      </View>

      {/* Vehicle Information Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>VEHICLE INFORMATION</Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>DEALER NAME: </Text>
          <Text style={styles.value}>{vehicleInfo.dealer}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>ADDRESS: </Text>
          <Text style={styles.value}>{vehicleInfo.address}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>VIN: </Text>
          <Text style={styles.value}>{vehicleInfo.vin}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>YEAR: </Text>
          <Text style={styles.value}>{vehicleInfo.year}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>MAKE: </Text>
          <Text style={styles.value}>{vehicleInfo.make}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>MODEL: </Text>
          <Text style={styles.value}>{vehicleInfo.model}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>MILEAGE: </Text>
          <Text style={styles.value}>{vehicleInfo.mileage}</Text>
        </View>
      </View>

      {/* Warranty Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>WARRANTIES FOR THIS VEHICLE</Text>
        
        <RadioButton.Group
          onValueChange={value => handleWarrantyChange('warranty', Number(value))}
          value={warranty.warranty.toString()}
        >
          <View style={styles.warrantyOption}>
            <RadioButton value="1" />
            <View style={styles.warrantyContent}>
              <Text style={styles.warrantyTitle}>AS IS - NO DEALER WARRANTY</Text>
              <Text style={styles.warrantyDescription}>
                THE DEALER DOES NOT PROVIDE ANY WARRANTY FOR ANY REPAIRS AFTER SALE.
              </Text>
            </View>
          </View>

          <View style={styles.warrantyOption}>
            <RadioButton value="2" />
            <View style={styles.warrantyContent}>
              <Text style={styles.warrantyTitle}>DEALER WARRANTY</Text>
              <RadioButton.Group
                onValueChange={value => handleWarrantyChange('warrantyType', Number(value))}
                value={warranty.warrantyType.toString()}
              >
                <View style={styles.subWarrantyOption}>
                  <RadioButton value="1" />
                  <Text>FULL WARRANTY</Text>
                </View>
                <View style={styles.subWarrantyOption}>
                  <RadioButton value="2" />
                  <Text>LIMITED WARRANTY</Text>
                </View>
              </RadioButton.Group>

              {warranty.warrantyType === 2 && (
                <View style={styles.warrantyDetails}>
                  <View style={styles.inputRow}>
                    <Text style={styles.inputLabel}>% of Labor Cost: </Text>
                    <TextInput
                      style={styles.input}
                      value={warranty.laborCoverage}
                      onChangeText={value => handleWarrantyChange('laborCoverage', value)}
                      keyboardType="numeric"
                      placeholder="e.g., 50"
                    />
                  </View>
                  <View style={styles.inputRow}>
                    <Text style={styles.inputLabel}>% of Parts Cost: </Text>
                    <TextInput
                      style={styles.input}
                      value={warranty.partsCoverage}
                      onChangeText={value => handleWarrantyChange('partsCoverage', value)}
                      keyboardType="numeric"
                      placeholder="e.g., 50"
                    />
                  </View>
                  <View style={styles.inputRow}>
                    <Text style={styles.inputLabel}>Systems Covered: </Text>
                    <TextInput
                      style={styles.input}
                      value={warranty.systemsCovered}
                      onChangeText={value => handleWarrantyChange('systemsCovered', value)}
                      placeholder="Engine, Transmission, etc."
                      multiline
                    />
                  </View>
                  <View style={styles.inputRow}>
                    <Text style={styles.inputLabel}>Duration: </Text>
                    <TextInput
                      style={styles.input}
                      value={warranty.duration}
                      onChangeText={value => handleWarrantyChange('duration', value)}
                      placeholder="e.g., 90 days or 3,000 miles"
                    />
                  </View>
                </View>
              )}
            </View>
          </View>
        </RadioButton.Group>
      </View>

      {/* Non-Dealer Warranties Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>NON-DEALER WARRANTIES FOR THIS VEHICLE</Text>
        
        <RadioButton.Group
          onValueChange={value => handleWarrantyChange('nonDealerWarranty', Number(value))}
          value={warranty.nonDealerWarranty.toString()}
        >
          <View style={styles.warrantyOption}>
            <RadioButton value="1" />
            <View style={styles.warrantyContent}>
              <Text style={styles.warrantyTitle}>MANUFACTURER'S WARRANTY STILL APPLIES</Text>
              <Text style={styles.warrantyDescription}>
                The manufacturer's original warranty has not expired on some components of the vehicle.
              </Text>
            </View>
          </View>

          <View style={styles.warrantyOption}>
            <RadioButton value="2" />
            <View style={styles.warrantyContent}>
              <Text style={styles.warrantyTitle}>MANUFACTURER'S USED VEHICLE WARRANTY APPLIES</Text>
            </View>
          </View>

          <View style={styles.warrantyOption}>
            <RadioButton value="3" />
            <View style={styles.warrantyContent}>
              <Text style={styles.warrantyTitle}>OTHER USED VEHICLE WARRANTY APPLIES</Text>
            </View>
          </View>
        </RadioButton.Group>
      </View>

      {/* Service Contract Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>SERVICE CONTRACT</Text>
        <RadioButton.Group
          onValueChange={value => handleWarrantyChange('contract', Number(value))}
          value={warranty.contract.toString()}
        >
          <View style={styles.warrantyOption}>
            <RadioButton value="1" />
            <Text>A service contract is available at an extra charge</Text>
          </View>
          <View style={styles.warrantyOption}>
            <RadioButton value="0" />
            <Text>A service contract is not available</Text>
          </View>
        </RadioButton.Group>
      </View>

      {/* Disclaimer Section */}
      <View style={styles.section}>
        <Text style={styles.disclaimer}>
          PRE PURCHASE INSPECTION: ASK THE DEALER IF YOU MAY HAVE THIS VEHICLE INSPECTED BY YOUR MECHANIC EITHER ON OR OFF THE LOT.
        </Text>
        <Text style={styles.disclaimer}>
          SEE THE BACK OF THIS FORM for important additional information, including a list of major defects that may occur in used motor vehicles.
        </Text>
      </View>

      {/* Buttons */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={handleGeneratePDF}>
          <Text style={styles.buttonText}>Generate PDF</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.button, styles.cancelButton]} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
  },
  header: {
    marginBottom: 20,
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    padding: 15,
    borderRadius: 10,
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: '#444',
  },
  section: {
    marginBottom: 25,
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    paddingBottom: 5,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  label: {
    fontWeight: 'bold',
    width: 100,
  },
  value: {
    flex: 1,
  },
  warrantyOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
    backgroundColor: 'white',
    padding: 10,
    borderRadius: 5,
  },
  warrantyContent: {
    flex: 1,
    marginLeft: 10,
  },
  warrantyTitle: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  warrantyDescription: {
    fontSize: 12,
    color: '#666',
  },
  subWarrantyOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 20,
    marginTop: 10,
  },
  warrantyDetails: {
    marginLeft: 20,
    marginTop: 10,
    backgroundColor: '#f9f9f9',
    padding: 10,
    borderRadius: 5,
  },
  inputRow: {
    marginBottom: 15,
  },
  inputLabel: {
    marginBottom: 5,
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    padding: 10,
    backgroundColor: 'white',
  },
  disclaimer: {
    fontSize: 12,
    color: '#666',
    marginBottom: 10,
    fontStyle: 'italic',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    marginBottom: 40,
  },
  button: {
    backgroundColor: '#4285F4',
    padding: 15,
    borderRadius: 5,
    minWidth: 120,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#666',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default BuyerGuideScreen; 