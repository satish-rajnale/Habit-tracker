import React, {useContext, useEffect} from 'react';
import {
  View,
  SafeAreaView,
  ScrollView,
  Image,
  ImageBackground,
  TouchableOpacity,
  Alert,
  TextInput,
  StyleSheet,
  Vibration,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Dimensions} from 'react-native';
import {Text, Menu} from 'react-native-paper';
import Sound from 'react-native-sound';
import {useFocusEffect} from '@react-navigation/native';
import {Appbar} from 'react-native-paper';
import {Asset} from 'expo-asset';
import {ThemeContext} from '../../theme';

const deviceWidth = Dimensions.get('window').width;
export default function CounterHistory(props) {
  const {theme} = useContext(ThemeContext);

  const [state, setState] = React.useState({
    allTracks: [],
    track: {
      id: 0,
      title: '',
      selectedPlan: '',
      donePercent: 0,
      markedDates: [],
    },
    idCount: 0,
    selectedPlanOption: '',
    loading: true,
  });
  const [sound, setSound] = React.useState(null);
  useEffect(() => {
    const loadSoundFile = async () => {
      try {
        const asset = Asset.fromModule(
          require('../../assets/shooting-sound.mp3'),
        );
        await asset.downloadAsync();
        const inSound = new Sound(asset.uri, Sound.MAIN_BUNDLE, error => {
          if (error) {
            console.log('Failed to load the sound', error);
            return;
          }
          // Loaded successfully
          console.log('Sound loaded successfully');
        });
        setSound(inSound);
        console.log('Sound file loaded successfully');
      } catch (error) {
        console.log('Failed to load sound file', error);
      }
    };

    loadSoundFile();
    return () => {
      // Cleanup code if needed
    };
  }, []);
  // useEffect(() => {
  //   const inSound = new Sound(require('../../assets/shooting-sound.mp3'), Sound.MAIN_BUNDLE, error => {
  //     if (error) {
  //       console.log('Failed to load the sound', error);
  //       return;
  //     }
  //     // Loaded successfully
  //     console.log('Sound loaded successfully');
  //   });
  //   setSound(inSound);

  //   return () => {
  //     // Release the sound when the component unmounts
  //     inSound.release();
  //   };
  // }, []);

  const playSound = () => {
    // Play the sound
    sound.play(success => {
      if (success) {
        console.log('Sound played successfully');
      } else {
        console.log('Failed to play the sound');
      }
    });
  };

  const [counterData, setCounterData] = React.useState(null);
  const [lifetime, setlifetime] = React.useState(0);
  const [todayDate, setTodayDate] = React.useState(0);
  const [counterId, setCounterId] = React.useState(null);
  const [CounterTitle, setCounterTitle] = React.useState(null);
  useFocusEffect(
    React.useCallback(() => {
      loadCounter();
      state.focusListener = null;
      Date.prototype.yyyymmdd = function () {
        let mm = new Date().getMonth() + 1;
        let dd = new Date().getDate();
        return [
          new Date().getFullYear(),
          (mm > 9 ? '' : '0') + mm,
          (dd > 9 ? '' : '0') + dd,
        ].join('-');
      };
      let data = String(new Date().yyyymmdd());
      setTodayDate(data);
      //   return () => props.navigation.goBack();
    }, [props]),
  );

  const loadCounter = async () => {
    try {
      const params = props.route.params;
      setCounterTitle(params.title);
      setCounterId(params.id);
      let counters = await AsyncStorage.getItem('counters');
      if (counters) {
        let trackParse = JSON.parse(counters);
        const total = Object.values(trackParse[params.id]['data'] ?? {}).reduce(
          (a, v) => a + v,
          0,
        );
        if (trackParse[params.id]['data']) {
          setCounterData(trackParse[params.id]);
        }
        setlifetime(total);
      }
    } catch (err) {
      alert(err);
    }
  };

  const clearHistory = async () => {
    let counters = await AsyncStorage.getItem('counters');
    let trackParse = JSON.parse(counters);
    trackParse[counterId]['data'] = {};
    await AsyncStorage.setItem('counters', JSON.stringify(trackParse));
    // calculateTotal();
    setCounterData(null);
    setVisible(false);
  };

  const [visible, setVisible] = React.useState(false);

  const openMenu = () => setVisible(true);

  const closeMenu = () => setVisible(false);
  return (
    <>
      <Appbar.Header
        style={{backgroundColor: theme.values.colors.tabBackground}}>
        <Appbar.BackAction
          color={theme.values.colors.text}
          onPress={() => props.navigation.goBack()}
        />
        <Appbar.Content color={theme.values.colors.text} title={CounterTitle} />

        <Menu
          contentStyle={{
            backgroundColor: theme.values.colors.tabBackground,
            color: theme.values.colors.text,
          }}
          visible={visible}
          onDismiss={closeMenu}
          anchor={
            <Appbar.Action
              color={theme.values.colors.text}
              icon="dots-vertical"
              onPress={openMenu}
            />
          }>
          <Menu.Item
            titleStyle={{color: theme.values.colors.text}}
            onPress={clearHistory}
            title="Clear history"
          />
        </Menu>
      </Appbar.Header>
      <View
        style={{
          padding: 10,
          backgroundColor: theme.values.colors.background,
          height: '100%',
          alignItems: 'center',
        }}>
        {counterData ? (
          Object.keys(counterData['data']).map(dateStr => (
            <TouchableOpacity
              key={dateStr}
              style={{
                backgroundColor: theme.values.colors.tabBackground,
                padding: 20,
                width: deviceWidth - 50,
                borderRadius: 10,
                marginVertical: 5,
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                <Text style={{fontSize: 20, color: theme.values.colors.text}}>
                  Day : {dateStr}
                </Text>
                <Text style={{fontSize: 40, color: theme.values.colors.text}}>
                  {counterData['data'][dateStr] ?? 0}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <Text>No history for the counter!</Text>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  normalText: {
    fontSize: 20,
    color: '#a6a3a2',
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
