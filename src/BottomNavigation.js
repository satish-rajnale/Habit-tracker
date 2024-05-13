import * as React from 'react';
import {Text} from 'react-native-paper';
import MainScreen from './Main/MainScreen';
import Counters from './counter/index';
import {CommonActions} from '@react-navigation/native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {BottomNavigation} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import FeatherIcon from 'react-native-vector-icons/Feather';
import MainScreenStyle from './Main/Style/MainScreenStyle';
import Settings from './settings';
import TodoList from './Todo/TodoList';
import {ThemeContext} from '../theme';
import Reports from './Reports/index';
const Tab = createBottomTabNavigator();

const NotificationsRoute = () => (
  <Text
    style={{
      ...MainScreenStyle.body,
      alignItems: 'center',
      height: '100%',
      justifyContent: 'center',
      textAlign: 'center',
      textAlignVertical: 'center',
    }}>
    Coming soon
  </Text>
);

const BottomStack = props => {
  const {theme, setTheme} = React.useContext(ThemeContext);

  const [index, setIndex] = React.useState(0);
  const [routes] = React.useState([
    {
      key: 'music',
      title: 'Favorites',
      focusedIcon: 'heart',
      unfocusedIcon: 'heart-outline',
    },
    {key: 'counter', title: 'Counter', focusedIcon: 'timer-outline'},
    {key: 'recents', title: 'Recents', focusedIcon: 'history'},
    {
      key: 'notifications',
      title: 'Notifications',
      focusedIcon: 'bell',
      unfocusedIcon: 'bell-outline',
    },
  ]);

  const renderScene = BottomNavigation.SceneMap({
    music: () => MainScreen(props),
    counter: () => Counters(props),
    recents: NotificationsRoute,
    notifications: NotificationsRoute,
  });

  // React.useEffect(() => {
  //   async function loadTheme() {
  //     let themeApplied = (await AsyncStorage.getItem('theme')) ?? 'dark';
  //     if (themeApplied) {
  //       setIsDarkMode(themeApplied == 'dark');
  //       console.log('Setting them e applied: ', themeApplied);
  //       setTheme(themeApplied);
  //     }
  //   }
  //   loadTheme();
  // }, []);
  console.log('theme', theme);
  // <BottomNavigation
  //   navigationState={{ index, routes }}
  //   onIndexChange={setIndex}
  //   renderScene={renderScene}
  //   getLazy={()=>false}
  // />
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        headerStyle: {backgroundColor: theme.values.colors.tabBackground},
      }}
      tabBar={({navigation, state, descriptors, insets}) => (
        <BottomNavigation.Bar
          navigationState={state}
          safeAreaInsets={insets}
          activeColor={theme.values.colors.text}
          inactiveColor={'#9a9b9c'}
          activeIndicatorStyle={{
            backgroundColor: theme.values.colors.highlight,
          }}
          style={{
            backgroundColor: theme.values.colors.tabBackground,
          }}
          onTabPress={({route, preventDefault}) => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (event.defaultPrevented) {
              preventDefault();
            } else {
              navigation.dispatch({
                ...CommonActions.navigate(route.name, route.params),
                target: state.key,
              });
            }
          }}
          renderIcon={({route, focused, color}) => {
            const {options} = descriptors[route.key];
            if (options.tabBarIcon) {
              return options.tabBarIcon({focused, color, size: 24});
            }

            return null;
          }}
          getLabelText={({route}) => {
            const {options} = descriptors[route.key];
            const label =
              options.tabBarLabel !== undefined
                ? options.tabBarLabel
                : options.title !== undefined
                ? options.title
                : route.title;

            return label;
          }}
        />
      )}>
      <Tab.Screen
        name="MainScreen"
        component={MainScreen}
        options={{
          tabBarActiveTintColor: 'red',
          tabBarLabel: 'Habits',

          tabBarIcon: ({color, size}) => {
            return <Icon name="heart-outline" size={size} color={color} />;
          },
        }}
      />
      <Tab.Screen
        name="Counters"
        component={Counters}
        options={{
          tabBarLabel: 'Counters',
          tabBarIcon: ({color, size}) => {
            return <Icon name="timer-outline" size={size} color={color} />;
          },
        }}
      />
      <Tab.Screen
        name="Todo"
        component={TodoList}
        options={{
          tabBarLabel: 'Todo',
          tabBarIcon: ({color, size}) => {
            return <Icon name="pencil" size={size} color={color} />;
          },
        }}
      />
      <Tab.Screen
        name="Reports"
        component={Reports}
        options={{
          tabBarLabel: 'Reports',
          tabBarIcon: ({color, size}) => {
            return <Icon name="chart-pie" size={size} color={color} />;
          },
        }}
      />
      <Tab.Screen
        name="Settings"
        component={Settings}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({color, size}) => {
            return <FeatherIcon name="settings" size={size} color={color} />;
          },
        }}
      />
    </Tab.Navigator>
  );
};

export default BottomStack;
