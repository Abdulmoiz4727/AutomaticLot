import * as Print from "expo-print";
import * as FileSystem from "expo-file-system";
import * as IntentLauncher from "expo-intent-launcher";
import * as Sharing from "expo-sharing";
import * as MediaLibrary from "expo-media-library";
import { Alert, Platform, LogBox } from "react-native";
import BuyerGuideDocument from "./BuyerGuideDocument.js";

// Ignore the specific warning about media library permissions
LogBox.ignoreLogs(['Due to changes in Androids permission requirements, Expo Go can no longer provide full access to the media library']);

class PDFGenerator {
  static async generateBuyerGuidePDF(stickerData, answers = {}, warranty = {}, DocumentComponent = BuyerGuideDocument) {
    try {
      console.log("Requesting permissions...");
      console.log("stickerData",stickerData)
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Storage permission is required to generate the PDF.");
        return null;
      }

      // Use the provided document component to generate HTML
      console.log("Generating HTML template...");
      const htmlContent = DocumentComponent.generateHTML(stickerData, answers, warranty);
      
      if (!htmlContent) {
        throw new Error("Failed to generate HTML template");
      }

      console.log("Generating PDF...");
      const { uri } = await Print.printToFileAsync({
        html: htmlContent,
        base64: false,
      });

      console.log("PDF generated at:", uri);

      const pdfFileName = `BuyersGuide_${Date.now()}.pdf`;
      const pdfPath = `${FileSystem.documentDirectory}${pdfFileName}`;

      // Ensure the directory exists before moving the file
      const dirInfo = await FileSystem.getInfoAsync(FileSystem.documentDirectory);
      if (!dirInfo.exists) {
        console.log("Creating document directory...");
        await FileSystem.makeDirectoryAsync(FileSystem.documentDirectory, { intermediates: true });
      }

      await FileSystem.moveAsync({
        from: uri,
        to: pdfPath,
      });

      console.log("PDF moved to:", pdfPath);
      Alert.alert("PDF Generated", `Saved at: ${pdfPath}`);

      if (Platform.OS === "android") {
        await this.openPDF(pdfPath);
      } else {
        await Sharing.shareAsync(pdfPath, {
          UTI: "com.adobe.pdf",
          mimeType: "application/pdf",
        });
      }

      return pdfPath;
    } catch (error) {
      console.error("PDF Generation Error:", error);
      Alert.alert(
        "Error",
        `Failed to generate PDF: ${error.message}\n\nMake sure you have enough storage space and permissions.`
      );
      return null;
    }
  }

  static async openPDF(pdfPath) {
    try {
      if (Platform.OS === "android") {
        console.log("Opening PDF at:", pdfPath);
        const contentUri = await FileSystem.getContentUriAsync(pdfPath);
        console.log("Generated Content URI:", contentUri);

        await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
          data: contentUri,
          flags: 1,
          type: "application/pdf",
        });
      } else {
        await Sharing.shareAsync(pdfPath, {
          UTI: "com.adobe.pdf",
          mimeType: "application/pdf",
        });
      }
    } catch (error) {
      console.error("PDF Opening Error:", error);
      // Fallback to sharing if viewing fails
      try {
        await Sharing.shareAsync(pdfPath, {
          mimeType: "application/pdf",
        });
      } catch (sharingError) {
        Alert.alert("Error", "Unable to open PDF. Try sharing it instead.");
      }
    }
  }
}

export default PDFGenerator;
