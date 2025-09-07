import React, { useState, useEffect } from 'react';
import { Stack } from 'expo-router';
import firebase from '@react-native-firebase/app';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';

// This is the root of your app. We will ensure Firebase is
// initialized here before rendering any other screens.
export default function RootLayout() {
  const [isFirebaseReady, setFirebaseReady] = useState(false);
  const [error, setError] = useState<string | null>(null); // New state for handling errors

  useEffect(() => {
    // This function will actively try to initialize Firebase
    const initializeFirebase = async () => {
      try {
        // Check if the default app is already initialized.
        if (firebase.apps.length === 0) {
          console.log("Firebase not initialized. Actively attempting to initialize...");
          // Actively initialize the app. The configuration is automatically
          // read from your google-services.json by the native module.
          await firebase.initializeApp();
          console.log("Firebase initialized successfully via initializeApp().");
        } else {
          console.log("Firebase was already initialized.");
        }
        setFirebaseReady(true);
      } catch (e: any) {
        // If the active initialization fails, it's a critical error.
        console.error("Firebase initialization error:", e);
        setError(`A critical error occurred during Firebase initialization. Please check the terminal logs for details. Message: ${e.message}`);
      }
    };

    initializeFirebase();
  }, []); // The empty dependency array ensures this runs only once.


  // While Firebase is initializing, show a loading screen.
  if (!isFirebaseReady && !error) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#00ff00" />
        <Text style={styles.text}>Initializing Firebase...</Text>
      </View>
    );
  }

  // If there was an error during initialization, display it.
  if (error) {
    return (
        <View style={styles.container}>
            <Text style={styles.errorTitle}>Connection Error</Text>
            <Text style={styles.text}>{error}</Text>
        </View>
    );
  }

  // Once Firebase is ready and there are no errors, render the rest of the app.
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}

// Added a StyleSheet for better organization and clarity
const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#121212',
        padding: 20,
    },
    text: {
        color: 'white',
        marginTop: 15,
        textAlign: 'center',
    },
    errorTitle: {
        color: '#FF6347', // Tomato Red
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
    }
});

