// ReviewManager.js
import React, { useEffect, useState,useRef } from "react";
import { View, Text, Button, Platform, Linking, ActivityIndicator, Alert,TouchableOpacity,StyleSheet,Animated } from "react-native";
import InAppReview from "react-native-in-app-review";
import axios from "axios";

import { BASE_URL } from "../store/url";
import {AuthStore} from '../store/auth';


const ANDROID_PACKAGE = "com.followuplead"; // Replace with your Android package
const IOS_APP_ID = "6569246660"; // Replace with your App Store ID

const ReviewManager = ({ phoneNumber }) => {
  const [loading, setLoading] = useState(true);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);

  const {
    state: {customConfig,jwt},
  } = AuthStore;



  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Infinite blinking animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.3, // fade out
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,   // fade in
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);



  useEffect(() => {
    checkReviewStatus();
  }, []);

  // 1️⃣ Check if user already reviewed
  const checkReviewStatus = async () => {
    try {
      // Example API call:
      // const res = await axios.post(`${BASE_URL}/user/review/status`, { phone: phoneNumber });
      // setAlreadyReviewed(res.data.reviewed === true);
    } catch (err) {
      console.log("API error:", err);
    }
   // setAlreadyReviewed(false);
    setLoading(false);
  };

  // 2️⃣ Open App Store / Play Store page (fallback)
  const openStorePage = () => {
    const url =
      Platform.OS === "android"
        ? `market://details?id=${ANDROID_PACKAGE}`
        : `itms-apps://apps.apple.com/app/id${IOS_APP_ID}?action=write-review`;

    Linking.openURL(url).catch((err) => console.log("Store error:", err));
  };

  // 3️⃣ Notify backend of review attempt
  const notifyReviewToApi = async () => {
    try {
      await axios.post(`${BASE_URL}/user/review/attempt`, {
        phone: phoneNumber,
        attempt: true,
      });
    } catch (err) {
      console.log("API error:", err);
    }
  };

  // 4️⃣ Mark user as reviewed
  const updateUserReviewedStatus = async () => {
    try {
      const params = JSON.stringify({
        "jwt": jwt,
        });
         axios.post(`${BASE_URL}/addreview`, params,customConfig).then(response => {
          if(response.data.status===200){
            console.log(response.data)
            setAlreadyReviewed(true)
            setLoad(false);
        }
      })
    
  } catch (err) {
    console.log(err);
    setLoad(false);
  }
  };

  // 5️⃣ Trigger In-App Review flow
  const startReviewFlow = async () => {
    if (alreadyReviewed) {
      Alert.alert("Thank you!", "You already reviewed our app.");
      return;
    }

    // Notify backend of attempt
   // notifyReviewToApi();

    if (Platform.OS === "android") {
      if (InAppReview.isAvailable()) {
        try {
          const flowFinished = await InAppReview.RequestInAppReview();
          console.log("In-App Review result:", flowFinished);

          // Google may block popup in dev builds → fallback
          if (!flowFinished) {
            openStorePage();
          }
        } catch (err) {
          console.log("In-App Review error:", err);
          openStorePage();
        }
      } else {
        openStorePage();
      }
    } else {
      // iOS always shows popup in TestFlight / App Store
      try {
        await InAppReview.RequestInAppReview();
      } catch (err) {
        console.log("iOS In-App Review error:", err);
        openStorePage();
      }
    }

    // Update backend that user attempted review
       updateUserReviewedStatus();
  };

  if (loading) return <ActivityIndicator size="large" />;

  return (
  <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={startReviewFlow} activeOpacity={0.8}>
       <Animated.Text style={[styles.text, alreadyReviewed ? {} : {opacity: opacity}]}>
          {alreadyReviewed ? "Reviewed..." : "Leave a Review"}
        </Animated.Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    marginVertical: 2,
  },
  button: {
    backgroundColor: "#4a90e2",      // nice blue color
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 8,                 // rounded corners
    shadowColor: "#000",              // shadow (iOS)
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,                     // shadow (Android)
  },
  text: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
    textAlign: "center",
  },
});


export default ReviewManager;
