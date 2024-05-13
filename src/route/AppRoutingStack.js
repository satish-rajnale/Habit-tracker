import { createStackNavigator, TransitionPreset} from '@react-navigation/stack';
import { createSwitchNavigator } from '@react-navigation/native';

import MainScreen from '../Main/MainScreen';
import AddTracker from '../Trackify/AddTracker';
import TrackerScreen from '../Trackify/TrackerScreen';

const AppStack = createStackNavigator(
    {
        MainScreen: MainScreen,
        AddTracker: AddTracker,
        TrackerScreen: TrackerScreen,
    },
    // {
    //     transitionConfig: () => TransitionPreset.NoAnimation,
    // }
);

export default createSwitchNavigator(
    {
        App: AppStack,
    },
    {
        initialRouteName: 'App',
    }
);
