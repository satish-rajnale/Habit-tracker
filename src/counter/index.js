import React, {useContext} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Dimensions} from 'react-native';
import {Portal, Text} from 'react-native-paper';
import {Button, Modal, Menu, Icon} from 'react-native-paper';
import {useFocusEffect} from '@react-navigation/native';
import {Appbar} from 'react-native-paper';
import BannerAdContainer from '../Ads/BannerAd';
import {ThemeContext} from '../../theme';
const deviceWidth = Dimensions.get('window').width;
const deviceHeight = Dimensions.get('window').height;
export default function Counters(props) {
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

  //   const [counter, setCounter] = React.useState(0);
  //   const [lifetime, setlifetime] = React.useState(0);
  const [todayDate, setTodayDate] = React.useState(0);
  const [allCounters, setAllCounters] = React.useState(null);
  useFocusEffect(
    React.useCallback(() => {
      //   loadCounter();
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
      async function loadCounter() {
        let counters = await AsyncStorage.getItem('counters');

        if (counters) {
          counters = JSON.parse(counters);
          setAllCounters(counters);
        } else {
          counters = {
            4386.280413750609: {data: {'2024-05-10': 0}, title: 'Burpees'},
            6806.059531549886: {data: {}, title: 'Boxing combos'},
            8547.698599972367: {data: {}, title: '50m Sprints'},
          };
          setAllCounters(counters);
          await AsyncStorage.setItem("counters", JSON.stringify(counters));
        }
      }
      loadCounter();
      let data = String(new Date().yyyymmdd());
      setTodayDate(data);

      //   return () => props.navigation.goBack();
    }, [props]),
  );

  //   const loadCounter = async () => {
  //     try {
  //       let counters = await AsyncStorage.getItem('counters');
  //       let currCounter = 0;
  //       if (counters) {
  //         let data = String(new Date().yyyymmdd());
  //         console.log('data', data);
  //         let trackParse = JSON.parse(counters);
  //         const total = Object.values(trackParse).reduce((a, v) => a + v, 0);
  //         if (trackParse[data]) {
  //           currCounter = trackParse[data];
  //         } else {
  //           trackParse[data] = currCounter;
  //         }
  //         setCounter(currCounter);
  //         setlifetime(total);
  //         await AsyncStorage.setItem('counters', JSON.stringify(trackParse));
  //       } else {
  //         let data = String(new Date().yyyymmdd());
  //         console.log('data', data);
  //         counters = {};
  //         setCounter(currCounter);
  //         counters[data] = currCounter;
  //         await AsyncStorage.setItem('counters', JSON.stringify(counters));
  //       }
  //     } catch (err) {
  //       alert(err);
  //     }
  //   };

  //   const updateCounter = async value => {
  //     try {
  //       Vibration.vibrate(100);
  //       const currCounter = counter + value;
  //       let counters = await AsyncStorage.getItem('counters');
  //       if (counters) {
  //         let data = String(new Date().yyyymmdd());
  //         console.log('data', data);
  //         let trackParse = JSON.parse(counters);
  //         trackParse[data] = currCounter;
  //         setCounter(currCounter);
  //         await AsyncStorage.setItem('counters', JSON.stringify(trackParse));
  //       }
  //     } catch (err) {
  //       alert(err);
  //     }
  //   };
  const [visible, setVisible] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState('');
  const containerStyle = {
    backgroundColor: theme.values.colors.background,
    margin: 20,
    padding: 20,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  };
  const showModal = () => setOpen(true);
  const hideModal = () => setOpen(false);
  const openMenu = () => setVisible(true);

  const closeMenu = () => setVisible(false);

  const createCounter = async () => {
    if (!title || title.trim() == '') {
      console.error('sdasdasdasd');
      alert('Please enter valid title!');
    }
    let counters = await AsyncStorage.getItem('counters');
    const id = Math.random() * 10000;
    console.log('uuid ', id);
    counters = counters ? JSON.parse(counters) : {};
    counters[id] = {title: title, data: {}};
    setAllCounters(counters);
    await AsyncStorage.setItem('counters', JSON.stringify(counters));
    setOpen(false);
    setTitle('');
  };
  console.log(allCounters);
  return (
    <>
      <Appbar.Header
        style={{backgroundColor: theme.values.colors.tabBackground}}>
        <Appbar.Content color={theme.values.colors.text} title="Counters" />
        <Appbar.Action
          icon="plus"
          color={theme.values.colors.text}
          onPress={showModal}
        />
        {/* <Menu
          visible={visible}
          onDismiss={closeMenu}
          anchor={<Appbar.Action icon="dots-vertical" onPress={openMenu} />}>
          <Menu.Item
            onPress={() => {
              setVisible(false);
              props.navigation.navigate('Settings');
            }}
            title="Settings"
          />
        </Menu> */}
      </Appbar.Header>
      <View style={{flex: 1, backgroundColor: theme.values.colors.background}}>
        <Portal>
          <Modal
            visible={open}
            onDismiss={hideModal}
            contentContainerStyle={containerStyle}>
            <TextInput
              label="Title"
              value={title}
              placeholder="Enter your counter title"
              placeholderTextColor={'#b5b5b5'}
              style={{
                backgroundColor: theme.values.colors.tabBackground,
                color: theme.values.colors.text,
                padding: 7,
                marginBottom: 10,
                width: '100%',
              }}
              onChangeText={text => setTitle(text)}
            />
            <Button
              elevation={9}
              style={{
                padding: 2,
                backgroundColor: theme.values.colors.tabBackground,
                color: theme.values.colors.text,
                width: 200,
              }}
              onPress={createCounter}>
              <Text style={{color: theme.values.colors.text}}>
                Create Counter
              </Text>
            </Button>
          </Modal>
        </Portal>
        <ScrollView>
          <View
            style={{
              padding: 10,
              height: '100%',
              alignItems: 'center',
            }}>
            {allCounters ? (
              Object.keys(allCounters).map(counterId => (
                <TouchableOpacity
                  key={counterId}
                  onPress={() =>
                    props.navigation.navigate('UpdateCounter', {
                      id: counterId,
                      title: allCounters[counterId]['title'],
                    })
                  }
                  style={{
                    backgroundColor: theme.values.colors.sectionsBackground,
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
                    <View>
                      <Text
                        style={{fontSize: 20, color: theme.values.colors.text}}>
                        {allCounters[counterId]['title'] ?? 'Counter'}
                      </Text>
                      <Text style={{color: theme.values.colors.text}}>
                        Today's count:{' '}
                        {allCounters[counterId]['data'][todayDate] ?? 0}
                      </Text>
                    </View>
                    <Icon
                      color={theme.values.colors.text}
                      source={'chevron-right'}
                      size={30}
                    />
                  </View>
                </TouchableOpacity>
              ))
            ) : (
              <Text
                style={{
                  alignSelf: 'center',
                  height: deviceHeight - 150,
                  textAlign: 'center',
                  textAlignVertical: 'center',
                  fontSize: 18,
                  fontWeight: 'bold',
                }}>
                No counters found. Please create one!
              </Text>
            )}
          </View>
        </ScrollView>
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
