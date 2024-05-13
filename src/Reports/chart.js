import AsyncStorage from '@react-native-async-storage/async-storage';
import {useContext, useEffect, useRef, useState} from 'react';
import {FlatList, PanResponder, TouchableOpacity} from 'react-native';
import {Animated, Text, View} from 'react-native';
import {PieChart} from 'react-native-gifted-charts';
import React from 'react';
import {SafeAreaView, StyleSheet} from 'react-native';
import {ThemeContext} from '../../theme';
import {Dimensions} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome6';
import {useFocusEffect} from '@react-navigation/native';

const deviceHeight = Dimensions.get('window').height;
const deviceWidth = Dimensions.get('window').width;

const SegmentedHabits = ({buttons, onHabitPress, activeHabit, theme}) => {
  //   const [value, setValue] = React.useState('');
  return (
    <View>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{paddingHorizontal: 20}}
        // value={value}
        // onValueChange={setValue}
        renderItem={({item}) => (
          <TouchableOpacity
            onPress={() => onHabitPress(item.id)}
            style={{
              backgroundColor:
                activeHabit.id == item.id
                  ? theme.values.colors.highlight
                  : '#232B5D',
              padding: 10,
              margin: 5,
              elevation: 10,
              height: 40,
              borderRadius: 10,
              flexDirection: 'row',
            }}
            key={item.id}>
            <Icon
              name={item.icon_name ?? 'circle'}
              color={item.icon_color ?? theme.values.colors.highlight}
              size={20}></Icon>
            <Text style={{color: '#fff', marginLeft: 5}}>{item.title}</Text>
          </TouchableOpacity>
        )}
        data={buttons}
      />
    </View>
  );
};

const TrackCHart = props => {
  const {theme} = useContext(ThemeContext);
  const [activeHabit, setActiveHabit] = useState({
    id: null,
    data: [],
  });

  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const currMonth = new Date().getMonth() + 1;

  console.log('ccurrMonth', currMonth, activeHabit);
  const colors = [
    '#5a5ae0',
    '#cc5ae8',
    '#009FFF',
    '#93FCF8',
    '#FFA5BA',
    '#BDB2FA',
    '#ed4426',
    '#5fed1c',
    '#5c0af5',
    '#f7cb05',
    '#13f0dd',
    '#dbd3d6',
  ];
  //   {
  //     value: 47,
  //     color: '#',
  //     gradientCenterColor: '#006DFF',
  //     focused: true,
  //   },
  //   {value: 40, color: '#', gradientCenterColor: '#3BE9DE'},
  //   {value: 16, color: '#', gradientCenterColor: '#8F80F3'},
  //   {value: 3, color: '#', gradientCenterColor: '#FF7F97'},
  const [habits, setHabits] = useState({});
  const [selectedMonth, setSelectedMonth] = useState(Number(currMonth));
  const [segmentedList, setSegmentedList] = useState([]);

  const renderDot = color => {
    return (
      <View
        style={{
          height: 10,
          width: 10,
          borderRadius: 5,
          backgroundColor: color,
          marginRight: 10,
        }}
      />
    );
  };

  useFocusEffect(
    React.useCallback(() => {
      async function getTrackerData() {
        let allTracks = await AsyncStorage.getItem('allTracks');
        if (allTracks) {
          allTracks = JSON.parse(allTracks);
          const allTracksDataByID = {};
          let singleId = null;
          const newList = [];

          allTracks.map(i => {
            newList.push({value: i.id, label: i.title});

            const obj = i.percentByMonth ?? {};
            if (!singleId) {
              singleId = i.id;
            }

            let values = Object.keys(obj).map(month => {
              return {
                value: i.percentByMonth[month],
                color: colors[month - 1],
                month: Number(month),
              };
            });
            allTracksDataByID[i.id] = i;
            values = values.sort((a, b) => a.month - b.month);
            allTracksDataByID[i.id]['data'] = values.length
              ? values
              : [{value: 100, color: '#8b8b8c'}];

            //   const obj = {color: i.icon_color};
            //   const currPercent = i?.percentByMonth?.[currMonth] ?? 1;
            //   obj['value'] = currPercent;
            //   return obj;
          });
          setHabits(allTracksDataByID);
          // const totalPerecnt = allTracksDataByID.reduce((a, v) => a + v.value, 0);
          // const reducedPercent = 100 - totalPerecnt;
          // console.log('reducedPercent', totalPerecnt, reducedPercent);
          // convertedByMonth.push({value: reducedPercent, color: '#8b8b8c'});
          // console.log('allTracksDataByID', allTracksDataByID);
          setSegmentedList(newList);
          setActiveHabit(allTracksDataByID[singleId]);
        }
      }
      getTrackerData();
    }, [props]),
  );

  const scaleValue = useRef(new Animated.Value(1)).current;

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (evt, gestureState) => {
      // Scale the view based on the distance moved
      Animated.spring(scaleValue, {
        toValue: 1 + gestureState.dx / 100, // Adjust the scaling factor as needed
        useNativeDriver: true,
      }).start();
    },
    onPanResponderRelease: () => {
      // Reset the scale when the touch is released
      Animated.spring(scaleValue, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    },
  });

  const renderLegendComponent = () => {
    const listMonthPercent = months.map((name, index) => {
      const currIndex = index + 1;
      return (
        <View
          key={name}
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            marginBottom: 10,
          }}>
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              width: 100,
            }}>
            {renderDot(colors[currIndex - 1])}
            <Text style={{color: 'white', width: 40}}>{name} - </Text>
            <Text style={{color: 'white', marginLeft: 1}}>
              {habits[activeHabit['id']]?.['percentByMonth']?.[currIndex] ?? 0}%
            </Text>
          </TouchableOpacity>
        </View>
      );
    });

    return listMonthPercent;
  };

  const onHabitPress = id => {
    setActiveHabit(habits[id]);
  };

  return (
    <View
      style={{
        paddingVertical: 40,
        backgroundColor: theme.values.colors.background,
        flex: 1,
      }}>
      <View style={{width: deviceWidth}}>
        <SegmentedHabits
          buttons={Object.values(habits)}
          theme={theme}
          activeHabit={activeHabit}
          onHabitPress={onHabitPress}
        />
      </View>

      <View
        style={{
          margin: 20,
          padding: 16,
          borderRadius: 20,
          backgroundColor: '#232B5D',
        }}>
        <View style={{flexDirection: 'row', alignSelf: 'center'}}>
          <Icon
            name={activeHabit.icon_name ?? 'circle'}
            color={activeHabit.icon_color ?? theme.values.colors.highlight}
            size={25}></Icon>
          <Text
            style={{
              color: 'white',
              marginLeft: 10,
              fontSize: 16,
              fontWeight: 'bold',
            }}>
            {activeHabit['title']}
          </Text>
        </View>

        <View style={{padding: 20, alignItems: 'center'}}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <View>{renderLegendComponent()}</View>
            <PieChart
              data={activeHabit['data']}
              isAnimated
              animationDuration={2000}
              focusOnPress
              showGradient
              radius={90}
              onPress={is => {
                console.log('issssssssssss', is);
                if (is.month) {
                  setSelectedMonth(Number(is.month));
                } else {
                  setSelectedMonth(Number(currMonth));
                }
              }}
              innerRadius={60}
              innerCircleColor={'#232B5D'}
              centerLabelComponent={() => {
                return (
                  <TouchableOpacity
                    style={{
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                    <Text
                      style={{
                        fontSize: 22,
                        color: 'white',
                        fontWeight: 'bold',
                      }}>
                      {habits[activeHabit['id']]?.['percentByMonth']?.[
                        Number(selectedMonth)
                      ] ?? 0}
                      %
                    </Text>
                    <Text style={{fontSize: 14, color: 'white'}}>
                      {months[selectedMonth - 1]}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default TrackCHart;
