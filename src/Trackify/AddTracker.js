import React, {useContext, useEffect} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  FlatList,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// import AppComponent from '../AppComponent';
import LoaderScreen from '../Components/LoaderScreen';
import {useFocusEffect} from '@react-navigation/native';

// import {ScrollView} from '@react-navigation/native';
// import objToQueryString from '../functions/objToQueryString';
import TrackerScreenStyle from './Style/TrackerScreenStyle';
import AddTrackerStyle from './Style/AddTrackerStyle';
import Icon from 'react-native-vector-icons/FontAwesome6';

import {Appbar, Modal, Portal} from 'react-native-paper';
import {ThemeContext} from '../../theme';
import CustomColorPicker from './CustomColorPicker';
const deviceHeight = Dimensions.get('window').height;
const deviceWidth = Dimensions.get('window').width;
export default function AddTracker(props) {
  const {theme} = useContext(ThemeContext);
  const [state, setState] = React.useState({
    allTracks: [],
    trackId: null,
    track: {
      id: 0,
      title: '',
      selectedPlan: '',
      donePercent: 0,
      markedDates: [],
      icon_name: null,
      icon_color: null,
    },
    idCount: 0,
    selectedPlanOption: '',
    loading: true,
  });

  useFocusEffect(
    React.useCallback(() => {
      const params = props.route.params;
      if (!params?.id) {
        idCount();
      }
      state.focusListener = null;
      //   return () => props.navigation.goBack();
    }, [props]),
  );

  const idCount = async () => {
    try {
      // const idCount = await AsyncStorage.getItem('idCount');
      let idCountParse = Number(Math.random() * 1000);
      console.log('idCountParse', idCountParse);
      const allTracks = await AsyncStorage.getItem('allTracks');
      let allTracksParse = JSON.parse(allTracks);
      if (idCountParse && idCountParse != 'undefined') {
        setState({
          ...state,
          idCount: idCountParse,
          allTracks: allTracksParse,
          loading: false,
        });
      } else {
        setState({
          ...state,
          loading: false,
        });
      }
    } catch (err) {
      alert(err);
    }
  };

  useEffect(() => {
    setState({...state, loading: true});
    getTrackData();
  }, []);

  const getTrackData = async () => {
    try {
      const params = props.route.params;
      const track = await AsyncStorage.getItem('allTracks');
      let trackParse = JSON.parse(track);
      if (params?.id) {
        const selectedTrack = trackParse.find(i => i.id == params.id);
        if (selectedTrack) {
          console.log('setting state', selectedTrack);
          setState({
            ...state,
            track: selectedTrack,
            trackId: params.id,
            loading: false,
          });
        }
      }
    } catch (err) {
      alert(err);
    }
  };

  const saveTrack = async () => {
    try {
      const allTracks = await AsyncStorage.getItem('allTracks');
      let tracks = JSON.parse(allTracks);
      const updatedTracks = tracks.map(i => {
        if (i.id == state.trackId) {
          i = state.track;
          console.log('updating track', i);
        }
        return i;
      });
      await AsyncStorage.setItem('allTracks', JSON.stringify(updatedTracks));
      props.navigation.goBack();
    } catch (err) {
      alert(err);
    }
  };

  const addTrack = async () => {
    if (state.track.title != '' && state.track.selectedPlan != '') {
      try {
        let ids = state.idCount;
        ids += 1;
        console.log('text', state);
        let track = state.track;
        track.id = ids;
        setState({
          ...state,
          track: track,
        });

        let allTracks;
        allTracks = state.allTracks;
        allTracks.push(state.track);
        setState({
          ...state,
          allTracks: allTracks,
        });
        console.log('altracks', allTracks);
        await AsyncStorage.setItem('allTracks', JSON.stringify(allTracks));
        await AsyncStorage.setItem('idCount', JSON.stringify(ids));
        idCount();
        props.navigation.goBack();
      } catch (err) {
        alert(err);
      }
    } else {
      Alert.alert(
        'Warning',
        'Fill all fields',
        [{text: 'Cancel', style: 'cancel'}],
        {cancelable: false},
      );
    }
  };

  const planOptions = () => {
    let returnPlanOptions = [];
    let planOptions = [
      {
        name: 'Everyday',
      },
      {
        name: 'Only weekdays',
      },
      {
        name: 'Only weekends',
      },
    ];

    planOptions.forEach(item => {
      let styleCheck;
      let styleButton;
      if (state.track.selectedPlan === item.name) {
        styleCheck = [
          AddTrackerStyle.checkPlan,
          AddTrackerStyle.selectedCheckPlan,
        ];
        styleButton = [
          AddTrackerStyle.checkButton,
          AddTrackerStyle.selectedCheckButton,
        ];
      } else {
        styleCheck = AddTrackerStyle.checkPlan;
        styleButton = AddTrackerStyle.checkButton;
      }
      returnPlanOptions.push(
        <TouchableOpacity
          key={item.name}
          style={[
            styleButton,
            {backgroundColor: theme.values.colors.sectionsBackground},
          ]}
          onPress={() => {
            let track = state.track;
            track.selectedPlan = item.name;
            setState({
              ...state,
              track: track,
            });
          }}>
          <View
            style={[
              styleCheck,
              {
                backgroundColor:
                  state.track.selectedPlan === item.name
                    ? theme.values.colors.sectionsBackground
                    : theme.values.colors.background,
              },
            ]}>
            {state.track.selectedPlan === item.name && (
              <Icon name={'check'} size={25} color="#32a852" />
            )}
          </View>
          <Text
            style={{
              ...AddTrackerStyle.planText,
              color: theme.values.colors.text,
            }}>
            {item.name}
          </Text>
        </TouchableOpacity>,
      );
    });

    return returnPlanOptions;
  };

  console.log('updateds tstate', state.trackId, state.track);
  const [open, setOpen] = React.useState(false);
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

  if (state.loading === true) {
    return <LoaderScreen text="Loading..." />;
  } else {
    return (
      <>
        <Appbar.Header
          style={{backgroundColor: theme.values.colors.tabBackground}}>
          <Appbar.BackAction
            color={theme.values.colors.text}
            onPress={() => props.navigation.goBack()}
          />
          <Appbar.Content
            titleStyle={{fontSize: 18, fontWeight: 'bold'}}
            color={theme.values.colors.text}
            title={state.trackId ? 'Edit Habit' : 'New Habit'}
          />
          <Appbar.Action
            icon="check"
            color={theme.values.colors.highlight}
            onPress={() => {
              if (state.trackId) {
                saveTrack();
              } else {
                addTrack();
              }
            }}
          />
        </Appbar.Header>
        <View
          style={{
            backgroundColor: theme.values.colors.background,
            flex: 1,
            paddingHorizontal: 10,
          }}>
          {/* <SafeAreaView
            style={{
              backgroundColor: theme.values.colors.tabBackground,
              height: 50,
            }}>
            <TouchableOpacity
              style={TrackerScreenStyle.backButton}
              onPress={() => props.navigation.goBack()}>
              <Image
                source={require('../../assets/back.png')}
                style={TrackerScreenStyle.imageBack}
              />
            </TouchableOpacity>
            <View style={TrackerScreenStyle.trackTitle}>
              <Text style={TrackerScreenStyle.trackTitleText}>Your habit</Text>
            </View>
          </SafeAreaView> */}
          <ScrollView 
            style={AddTrackerStyle.block}
            contentContainerStyle={{padding: 20}}>
            {/* Icon Selection */}
            <View style={{marginBottom: 30, alignItems: 'center'}}>
              <TouchableOpacity
                style={{
                  width: 120,
                  height: 120,
                  backgroundColor: state.track.icon_color 
                    ? `${state.track.icon_color}20` 
                    : theme.values.colors.sectionsBackground,
                  borderRadius: 24,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginBottom: 20,
                  shadowColor: '#000',
                  shadowOffset: {width: 0, height: 4},
                  shadowOpacity: 0.1,
                  shadowRadius: 8,
                  elevation: 4,
                }}
                onPress={() => setOpen(true)}>
                <Icon
                  name={state.track.icon_name ?? 'circle'}
                  color={state.track.icon_color ?? theme.values.colors.text}
                  size={50}
                />
              </TouchableOpacity>
              <TextInput
                style={{
                  ...AddTrackerStyle.inputTrackTitle,
                  backgroundColor: theme.values.colors.sectionsBackground,
                  color: theme.values.colors.text,
                  borderRadius: 12,
                  padding: 16,
                  fontSize: 18,
                  fontWeight: '600',
                }}
                placeholder={'Habit Name'}
                placeholderTextColor={'#9c9b9a'}
                value={state.track.title}
                onChangeText={text => {
                  let track = state.track;
                  track.title = text;
                  setState({...state, track: track});
                }}
              />
            </View>

            {/* Color Theme Selector */}
            <View style={{marginBottom: 30}}>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: theme.values.colors.text,
                  marginBottom: 16,
                }}>
                Color Theme
              </Text>
              <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 12}}>
                {['#8950f2', '#2ecc71', '#f0c30f', '#A8E6CF', '#E8D5FF', '#FFB6C1', '#FFE66D', '#95E1D3', '#1a5f3f'].map((color) => (
                  <TouchableOpacity
                    key={color}
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 25,
                      backgroundColor: color,
                      borderWidth: state.track.icon_color === color ? 3 : 0,
                      borderColor: theme.values.colors.highlight,
                    }}
                    onPress={() => {
                      setState({
                        ...state,
                        track: {...state.track, icon_color: color},
                      });
                    }}
                  />
                ))}
              </View>
            </View>

            {/* Frequency Selection */}
            <View style={{marginBottom: 30}}>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: theme.values.colors.text,
                  marginBottom: 16,
                }}>
                Frequency
              </Text>
              {planOptions()}
            </View>
          </ScrollView>

          <Portal>
            <Modal
              visible={open}
              onDismiss={hideModal}
              contentContainerStyle={containerStyle}>
              <ScrollView contentContainerStyle={{alignItems: 'center'}}>
                <ScrollView
                  contentContainerStyle={{
                    alignItems: 'center',
                    height: deviceHeight / 3,
                  }}>
                  <FlatList
                    data={[
                      'check',
                      'glass-water',
                      'dumbbell',
                      'envelope',
                      'utensils',
                      'anchor',
                      'apple-whole',
                      'arrow-trend-up',
                      'arrows-to-dot',
                      'atom',
                      'award',
                      'bahai',
                      'basketball',
                      'bed',
                      'bolt',
                      'bone',
                      'book-bookmark',
                      'bowl-food',
                      'brain',
                      'broom',
                      'bullseye',
                      'burger',
                      'calendar-check',
                      'camera',
                      'cart-shopping',
                      'crown',
                      'dharmachakra',
                      'fire',
                      'folder-closed',
                      'gem',
                      'guitar',
                      'headphones',
                      'heart',
                      'indian-rupee-sign',
                      'mug-hot',
                      'om',
                      'palette',
                      'person-swimming',
                      'person-running',
                      'dog',
                      'prescription-bottle-medical',
                      'yin-yang',
                      'window-maximize',
                      'volleyball',
                      'video',
                    ]}
                    numColumns={5}
                    renderItem={({item, index}) => {
                      return (
                        <TouchableOpacity
                          style={{
                            backgroundColor:
                              state.track.icon_name == item
                                ? theme.values.colors.highlight
                                : theme.values.colors.tabBackground,
                            padding: 5,
                            margin: 5,
                            width: 45,
                            height: 45,
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: 5,
                          }}
                          key={item + index}
                          onPress={() =>
                            setState({
                              ...state,
                              track: {...state.track, icon_name: item},
                            })
                          }>
                          <Icon
                            name={item}
                            color={theme.values.colors.text}
                            size={30}
                          />
                        </TouchableOpacity>
                      );
                    }}
                  />
                </ScrollView>

                <CustomColorPicker
                  onColorChange={val => {
                    console.log('color', val);
                    setState({
                      ...state,
                      track: {...state.track, icon_color: val},
                    });
                  }}
                />
                <TouchableOpacity
                  onPress={() => setOpen(false)}
                  style={{
                    backgroundColor: theme.values.colors.tabBackground,
                    padding: 5,
                    margin: 5,
                    width: 100,
                    height: 45,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 5,
                  }}>
                  <Text style={{color: theme.values.colors.text}}>Done</Text>
                </TouchableOpacity>
              </ScrollView>
            </Modal>
          </Portal>
        </View>
      </>
    );
  }
}
