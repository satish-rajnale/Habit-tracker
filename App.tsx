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
import EditTracker from './src/Trackify/EditTracker';
import NavigationService from './src/route/NavigationService';
import AppRoutingStack from './src/route/AppRoutingStack';

const Stack = createStackNavigator();
// const AppContainer = createNativeStackNavigator();
import React from 'react';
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
import Settings from './src/settings';
import AsyncStorage from '@react-native-async-storage/async-storage';

mobileAds()
  .initialize()
  .then(adapterStatuses => {
    // Initialization complete!
  });
function App() {
  const isDarkMode = useColorScheme() === 'dark';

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
    }
    loadSettings();
  }, []);

  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="BottomStack"
          screenOptions={{
            headerShown: false,
            // headerMode: 'screen',
            // headerTintColor: 'white',
            // headerStyle: {backgroundColor: 'tomato'},
          }}>
          <Stack.Screen
            name="BottomStack"
            component={BottomStack}
            // options={{
            //   title: 'Awesome app',
            // }}
          />
          <Stack.Screen name="MainScreen" component={MainScreen} />
          <Stack.Screen name="TrackerScreen" component={TrackerScreen} />
          <Stack.Screen name="AddTracker" component={AddTracker} />
          <Stack.Screen name="UpdateCounter" component={UpdateCounter} />
          <Stack.Screen name="EditTracker" component={EditTracker} />
          <Stack.Screen name="CounterHistory" component={CounterHistory} />
          {/* <Stack.Screen name="Settings" component={Settings} /> */}
          {/* 
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={backgroundStyle.backgroundColor}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={backgroundStyle}>
        <NavigationContainer
          ref={(navigatorRef: any) => {
            NavigationService.setTopLevelNavigator(navigatorRef);
          }}
        >
        <Header />
        </NavigationContainer>
      </ScrollView>
    </SafeAreaView> */}
        </Stack.Navigator>
      </NavigationContainer>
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
