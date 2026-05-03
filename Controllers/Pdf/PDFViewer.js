import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity, Text, Alert, ActivityIndicator, Dimensions } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { WebView } from 'react-native-webview';

const PDFViewer = ({ route, navigation }) => {
  const { htmlContent, title, documentType } = route.params;
  const [isLoading, setIsLoading] = useState(true);
  const [pdfUri, setPdfUri] = useState(null);

  React.useEffect(() => {
    generatePDF();
  }, []);

  const generatePDF = async () => {
    if (!htmlContent) {
      Alert.alert("Error", "No document content provided");
      navigation.goBack();
      return;
    }

    try {
      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
        base64: false
      });
      setPdfUri(uri);
    } catch (error) {
      console.error('Error generating PDF:', error);
      Alert.alert('Error', 'Failed to generate document');
    }
  };

  const handlePrint = async () => {
    if (!pdfUri) {
      Alert.alert('Error', 'Document not ready for printing');
      return;
    }

    Alert.alert(
      "Print Options",
      `Choose an option for ${title || documentType || 'Document'}`,
      [
        {
          text: "Print",
          onPress: async () => {
            try {
              await Print.printAsync({ uri: pdfUri });
            } catch (error) {
              console.error('Error printing:', error);
              Alert.alert('Error', 'Failed to print document');
            }
          }
        },
        {
          text: "Share",
          onPress: async () => {
            try {
              if (!(await Sharing.isAvailableAsync())) {
                Alert.alert("Error", "Sharing is not available on this device");
                return;
              }
              await Sharing.shareAsync(pdfUri, {
                mimeType: 'application/pdf',
                dialogTitle: `Share ${title || documentType || 'Document'}`
              });
            } catch (error) {
              console.error('Error sharing:', error);
              Alert.alert('Error', 'Failed to share document');
            }
          }
        },
        {
          text: "Cancel",
          style: "cancel"
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>{title || documentType || 'Document'}</Text>
      </View>
      <View style={styles.webviewContainer}>
        <WebView
          source={{ html: htmlContent }}
          style={styles.webview}
          onLoadStart={() => setIsLoading(true)}
          onLoadEnd={() => setIsLoading(false)}
          scalesPageToFit={true}
          bounces={false}
          scrollEnabled={true}
          showsVerticalScrollIndicator={true}
          originWhitelist={['*']}
          javaScriptEnabled={true}
          domStorageEnabled={true}
        />
        {isLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#4285F4" />
            <Text style={styles.loadingText}>Loading preview...</Text>
          </View>
        )}
      </View>
      <TouchableOpacity style={styles.printButton} onPress={handlePrint}>
        <Text style={styles.printButtonText}>Print / Share</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    padding: 15,
    backgroundColor: '#f8f8f8',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  webviewContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    position: 'relative',
  },
  webview: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  printButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    backgroundColor: '#4285F4',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  printButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default PDFViewer; 