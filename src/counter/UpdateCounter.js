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
import {Button, Menu, Modal, Portal, Text, Icon} from 'react-native-paper';
import Sound from 'react-native-sound';
import {useFocusEffect} from '@react-navigation/native';
import {Appbar} from 'react-native-paper';
import {Asset} from 'expo-asset';
import {ThemeContext} from '../../theme';
import BannerAdContainer from '../Ads/BannerAd';

const deviceWidth = Dimensions.get('window').width;
export default function UpdateCounter(props) {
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

  const [settings, setSettings] = React.useState({
    vibrate: true,
  });

  React.useEffect(() => {
    async function loadSettings() {
      let savedSettings = await AsyncStorage.getItem('settings');
      savedSettings = JSON.parse(savedSettings);
      console.log('savedSettings', savedSettings);
      setSettings(savedSettings);
    }
    loadSettings();
  }, []);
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

  const [counter, setCounter] = React.useState(0);
  const [lifetime, setlifetime] = React.useState(0);
  const [todayDate, setTodayDate] = React.useState(0);
  const [modalOpen, setModalOpen] = React.useState(false);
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
      let currCounter = 0;
      if (counters) {
        let data = String(new Date().yyyymmdd());
        console.log('data', data);
        let trackParse = JSON.parse(counters);
        const total = Object.values(trackParse[params.id]['data'] ?? {}).reduce(
          (a, v) => a + v,
          0,
        );
        if (
          trackParse[params.id]['data'] &&
          trackParse[params.id]['data'][data]
        ) {
          currCounter = trackParse[params.id]['data'][data];
        } else {
          trackParse[params.id]['data'][data] = currCounter;
        }
        setCounter(currCounter);
        setlifetime(total);
        // trackParse[params.id]['data']["2024-04-29"] = 20
        // trackParse[params.id]['data']["2024-04-25"] = 10
        // trackParse[params.id]['data']["2024-04-22"] = 15
        // trackParse[params.id]['data']["2024-04-21"] = 20
        await AsyncStorage.setItem('counters', JSON.stringify(trackParse));
      } else {
        // let data = String(new Date().yyyymmdd());
        // console.log('data', data);
        // counters = {};
        // setCounter(currCounter);
        // counters[data] = currCounter;
        // await AsyncStorage.setItem('counters', JSON.stringify(counters));
      }
    } catch (err) {
      alert(err);
    }
  };

  const resetToday = async () => {
    setCounter(0);
    let counters = await AsyncStorage.getItem('counters');
    let trackParse = JSON.parse(counters);
    trackParse[counterId]['data'][todayDate] = 0;
    await AsyncStorage.setItem('counters', JSON.stringify(trackParse));
    calculateTotal();
    setVisible(false);
  };

  const DeleteCounter = async () => {
    let counters = await AsyncStorage.getItem('counters');
    let trackParse = JSON.parse(counters);

    delete trackParse[counterId];
    await AsyncStorage.setItem('counters', JSON.stringify(trackParse));
    props.navigation.goBack();
    setVisible(false);
  };

  const calculateTotal = async () => {
    let counters = await AsyncStorage.getItem('counters');
    let trackParse = JSON.parse(counters);
    const total = Object.values(trackParse[counterId]['data'] ?? {}).reduce(
      (a, v) => a + v,
      0,
    );
    setlifetime(total);
  };

  const updateCounter = async value => {
    try {
      if (settings.vibrate) {
        Vibration.vibrate(100);
      }
      const currCounter = counter + value;
      if (currCounter == 0) {
        playSound();
      }
      let counters = await AsyncStorage.getItem('counters');
      if (counters) {
        let trackParse = JSON.parse(counters);
        trackParse[counterId]['data'][todayDate] = currCounter;
        setCounter(currCounter);
        await AsyncStorage.setItem('counters', JSON.stringify(trackParse));
        console.log(trackParse);
      }
    } catch (err) {
      alert(err);
    }
  };
  const [visible, setVisible] = React.useState(false);

  const openMenu = () => setVisible(true);

  const closeMenu = () => setVisible(false);
  const containerStyle = {
    backgroundColor: theme.values.colors.background,
    margin: 20,
    padding: 20,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  };
  const updateCounterTitle = async () => {
    if (!CounterTitle || CounterTitle.trim() == '') {
      console.error('sdasdasdasd');
      alert('Please enter valid title!');
    }
    let counters = await AsyncStorage.getItem('counters');
    counters = JSON.parse(counters);

    counters[counterId]['title'] = CounterTitle;
    await AsyncStorage.setItem('counters', JSON.stringify(counters));
    setModalOpen(false);
  };
  return (
    <>
      <Appbar.Header
        style={{backgroundColor: theme.values.colors.tabBackground}}>
        <Appbar.BackAction
          color={theme.values.colors.text}
          onPress={() => props.navigation.goBack()}
        />
        <Appbar.Content title={CounterTitle} color={theme.values.colors.text} />

        <Menu
          visible={visible}
          contentStyle={{
            backgroundColor: theme.values.colors.tabBackground,
            color: theme.values.colors.text,
          }}
          style={{
            backgroundColor: theme.values.colors.tabBackground,
            color: theme.values.colors.text,
          }}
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
            onPress={() => {
              setModalOpen(true);
              closeMenu();
            }}
            title="Rename counter"
          />
          <Menu.Item
            titleStyle={{color: theme.values.colors.text}}
            onPress={resetToday}
            title="Reset today"
          />
          <Menu.Item
            titleStyle={{color: theme.values.colors.text}}
            onPress={() => {
              props.navigation.navigate('CounterHistory', {
                id: counterId,
                title: CounterTitle,
              });
              setVisible(false);
            }}
            title="View history"
          />

          <Menu.Item
            titleStyle={{color: theme.values.colors.text}}
            onPress={DeleteCounter}
            title="Delete"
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
        <Text style={{fontSize: 16, color: theme.values.colors.text}}>
          {' '}
          Current session date: {todayDate}
        </Text>
        <Text style={{fontSize: 54, color: theme.values.colors.text}}>
          {counter}
        </Text>
        <View style={{flexDirection: 'row', alignItems: 'center', padding: 2}}>
          <Text style={styles.normalText}>Today : </Text>
          <Text style={styles.normalText}>{counter}</Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            padding: 2,
            marginBottom: 10,
          }}>
          <Text style={styles.normalText}>LifeTime : </Text>
          <Text style={styles.normalText}>{lifetime}</Text>
        </View>
        <TouchableOpacity
          style={{
            width: deviceWidth / 4,
            height: deviceWidth / 4,
            backgroundColor: '#f2683a',
            borderRadius: 999,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 10,
          }}
          onPress={() => updateCounter(-1)}>
          <Icon source="minus" size={20} />
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            width: deviceWidth / 1.5,
            height: deviceWidth / 1.5,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#f2683a',
            borderRadius: 999,
          }}
          onPress={() => updateCounter(1)}>
          <Icon source="plus" size={20} />
        </TouchableOpacity>
        <Portal>
          <Modal
            visible={modalOpen}
            onDismiss={() => {
              setModalOpen(false);
              closeMenu();
            }}
            contentContainerStyle={containerStyle}>
            <TextInput
              label="Title"
              value={CounterTitle}
              placeholder="Enter your counter title"
              style={{
                backgroundColor: theme.values.colors.tabBackground,
                color: theme.values.colors.text,
                padding: 7,
                marginBottom: 10,
                borderRadius: 10,
                width: '100%',
              }}
              onChangeText={text => setCounterTitle(text)}
            />
            <Button
              style={{
                padding: 2,
                backgroundColor: '#f2683a',
                color: theme.values.colors.text,
                width: 150,
                marginTop: 20,
                borderRadius: 10,
              }}
              onPress={updateCounterTitle}>
              <Text style={{color: theme.values.colors.text}}>Save</Text>
            </Button>
          </Modal>
        </Portal>
        <BannerAdContainer />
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
