// ImageCache.js
import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "react-native";

// Helper function to convert Blob to Base64
const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

// Function to fetch and cache image
const fetchAndCacheImage = async (uri) => {
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    const base64 = await blobToBase64(blob);

    try {
      await AsyncStorage.setItem(uri, base64);
    } catch (storageError) {
      // Silently handle storage errors and return the fetched image
      console.log("Storage error, falling back to direct image:", storageError);
      return uri;
    }

    return `data:image/jpeg;base64,${base64}`;
  } catch (error) {
    console.log("Image fetch error, falling back to original URI:", error);
    return uri;
  }
};

// Component for displaying cached image
const CachedImage = ({ uri, style }) => {
  const [image, setImage] = React.useState(uri);
  const [retryCount, setRetryCount] = React.useState(0);

  React.useEffect(() => {
    const loadImage = async () => {
      try {
        // Try to get from cache first
        let cachedImage = null;
        try {
          cachedImage = await AsyncStorage.getItem(uri);
        } catch (storageError) {
          // Silently handle storage read errors
          console.log("Cache read error:", storageError);
        }

        if (cachedImage) {
          setImage(`data:image/jpeg;base64,${cachedImage}`);
        } else if (retryCount < 2) {
          // Limit retry attempts
          const result = await fetchAndCacheImage(uri);
          setImage(result);
        }
      } catch (error) {
        console.log("Image loading error:", error);
        // On error, fall back to original URI
        setImage(uri);
      }
    };

    loadImage();
  }, [uri, retryCount]);

  return (
    <Image
      source={{ uri: image }}
      style={style}
      onError={() => {
        // If image fails to load, increment retry count and fall back to original URI
        setRetryCount((prev) => prev + 1);
        setImage(uri);
      }}
    />
  );
};

export default CachedImage;
