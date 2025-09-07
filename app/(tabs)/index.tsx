import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, SafeAreaView, ActivityIndicator, StatusBar } from 'react-native';
import database from '@react-native-firebase/database';

// Define a type for our data for better code quality with TypeScript
interface GridData {
  solar_generation_watts: number;
  battery_percentage: number;
  consumption_watts: number;
  grid_status: string;
}

export default function DashboardScreen() {
  const [gridData, setGridData] = useState<GridData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const reference = database().ref('/microgrid_data/latest_readings');

    const onValueChange = reference.on('value', snapshot => {
      console.log('Data from Firebase: ', snapshot.val());
      const data = snapshot.val();
      if (data) {
        setGridData(data);
        setError(null);
      } else {
        setError("Waiting for initial data from the microgrid...");
      }
      setLoading(false);
    }, (error) => {
      console.error("Firebase Read Error:", error);
      setError("Failed to connect to Firebase. Check your configuration.");
      setLoading(false);
    });

    // Cleanup listener when the component is unmounted
    return () => reference.off('value', onValueChange);
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#00ff00" />
        <Text style={styles.loadingText}>Connecting to Microgrid...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Text style={styles.title}>Live Microgrid Status</Text>
      
      {error && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.card}>
        <Text style={styles.label}>☀️ Solar Generation</Text>
        <Text style={styles.value}>{gridData?.solar_generation_watts || 0} W</Text>
      </View>
      
      <View style={styles.card}>
        <Text style={styles.label}>🔋 Battery Level</Text>
        <Text style={styles.value}>{gridData?.battery_percentage || 0} %</Text>
      </View>
      
      <View style={styles.card}>
        <Text style={styles.label}>⚡ Consumption</Text>
        <Text style={styles.value}>{gridData?.consumption_watts || 0} W</Text>
      </View>
      
      <View style={[styles.card, gridData?.grid_status === 'alert' ? styles.alertCard : styles.normalCard]}>
        <Text style={styles.label}>🚨 Grid Status</Text>
        <Text style={styles.value}>{gridData?.grid_status || 'N/A'}</Text>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 40,
  },
  card: {
    backgroundColor: '#1E1E1E',
    borderRadius: 15,
    padding: 25,
    width: '90%',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 5,
  },
  label: {
    fontSize: 18,
    color: '#B0B0B0',
  },
  value: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 5,
    textAlign: 'right',
  },
  alertCard: {
    backgroundColor: '#8B0000', // Dark Red
  },
  normalCard: {
    backgroundColor: '#006400', // Dark Green
  },
  loadingText: {
    marginTop: 10,
    color: '#FFFFFF',
  },
  errorText: {
    color: '#FF6347', // Tomato Red
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  }
});
