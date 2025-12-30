/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import MainScreen from './src/Main/MainScreen';
import TrackerScreen from './src/Trackify/TrackerScreen';
import AddTracker from './src/Trackify/AddTracker';
import * as SplashScreen from 'expo-splash-screen';
const Stack = createStackNavigator();
// const AppContainer = createNativeStackNavigator();
import React, {useState, useContext, useEffect} from 'react';
import {
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';

import {
  Colors,
  DebugInstructions,
  Header,
  LearnMoreLinks,
  ReloadInstructions,
} from 'react-native/Libraries/NewAppScreen';
import BottomStack from './src/BottomNavigation';
import {PaperProvider} from 'react-native-paper';
import UpdateCounter from './src/counter/UpdateCounter';
import mobileAds from 'react-native-google-mobile-ads';
import CounterHistory from './src/counter/CounterHistory';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import {DefaultTheme, ThemeProvider} from 'react-native-paper';
import {ThemeProvider, ThemeContext} from './theme';
import WelcomeScreen from './src/Onboarding/WelcomeScreen';
import HabitSelectionScreen from './src/Onboarding/HabitSelectionScreen';

mobileAds()
  .initialize()
  .then(adapterStatuses => {
    // Initialization complete!
  });
SplashScreen.preventAutoHideAsync();
StatusBar.setBackgroundColor('#000');
setTimeout(async () => {
  await SplashScreen.hideAsync();
}, 1500); // Wait for 5 seconds (adjust as needed)
function App() {
  const mobileDefaultTheme = useColorScheme() === 'dark';
  const [isDarkMode, setIsDarkMode] = useState(mobileDefaultTheme);
  const [isOnboardingComplete, setIsOnboardingComplete] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const backgroundStyle = {
    backgroundColor: isDarkMode ? Colors.darker : Colors.lighter,
  };
  
  React.useEffect(() => {
    async function loadSettings() {
      let savedSettings: any = await AsyncStorage.getItem('settings');
      if (!savedSettings) {
        savedSettings = {vibrate: true};
        await AsyncStorage.setItem('settings', JSON.stringify(savedSettings));
      }
      
      // Check onboarding status
      const onboardingStatus = await AsyncStorage.getItem('onboardingCompleted');
      setIsOnboardingComplete(onboardingStatus === 'true');
      setIsLoading(false);
    }
    loadSettings();
  }, []);

  if (isLoading) {
    return null; // Or a loading screen
  }

  return (
    <PaperProvider>
      <ThemeProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName={isOnboardingComplete ? "BottomStack" : "Welcome"}
            screenOptions={{
              headerShown: false,
            }}>
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="HabitSelection" component={HabitSelectionScreen} />
            <Stack.Screen
              name="BottomStack"
              component={BottomStack}
            />
            <Stack.Screen name="MainScreen" component={MainScreen} />
            <Stack.Screen name="TrackerScreen" component={TrackerScreen} />
            <Stack.Screen name="AddTracker" component={AddTracker} />
            <Stack.Screen name="UpdateCounter" component={UpdateCounter} />
            <Stack.Screen name="CounterHistory" component={CounterHistory} />
          </Stack.Navigator>
        </NavigationContainer>
      </ThemeProvider>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  sectionContainer: {
    marginTop: 32,
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '600',
  },
  sectionDescription: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: '400',
  },
  highlight: {
    fontWeight: '700',
  },
});

export default App;
