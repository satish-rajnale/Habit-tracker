import React from 'react';
import {
    View,
    Text,
    SafeAreaView,
    Image,
    TouchableOpacity,
    Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import AppComponent from '../AppComponent';
import LoaderScreen from '../Components/LoaderScreen';
// import AppHeader from '../Components/AppHeader';
import MainScreenStyle from './Style/MainScreenStyle';
import {ScrollView} from '@react-navigation/native';
import objToQueryString from '../functions/objToQueryString';
import { useFocusEffect } from '@react-navigation/native';

const GLOBALS = require('../settings/Globals');

export default function MainScreen (props){
    const [state, setState] = React.useState({
        allTracks: [],
        loading: true,
        focusListener: null
    });
        useFocusEffect(
            React.useCallback(() => {
                getData();
                state.focusListener = null;
              }, [props])
          )
        // const { navigation } = this.props;
        // this.focusListener = navigation.addListener('didFocus', () => {
        //     this.getData();
        // });
    
 const   getData = async() =>{
        try{
            const allTracks = await AsyncStorage.getItem('allTracks');
            let allTracksParse = JSON.parse(allTracks);
            allTracksParse = [{
                id: 1,
                title: 'SSSS',
                selectedPlan: 'High',
                donePercent: 0,
                markedDates: [],
            },]
            if(!(allTracksParse < 0)){
                setState({
                    allTracks: allTracksParse,
                    loading: false,
                });
            }
        } catch(err){
            alert(err);
        }
    };

  const  goToTrack = async(index) => {
        try{
            await AsyncStorage.setItem('index', JSON.stringify(index));
            props.navigation.navigate('TrackerScreen');
        } catch(err){
            alert(err);
        }
    };

  const tracksBlocks = () => {
        let returnTracks= [];

        if(state.allTracks != null){
            state.allTracks.forEach((item, index) => {
                let styleForItem;
                if(item.donePercent > 60 && item.donePercent <= 100){
                    styleForItem = MainScreenStyle.greenStyle;
                } if(item.donePercent <= 60 && item.donePercent > 20){
                    styleForItem = MainScreenStyle.yellowStyle;
                } if(item.donePercent <= 20) {
                    styleForItem = MainScreenStyle.redStyle;
                }

                returnTracks.push(
                    <TouchableOpacity onPress={()=> {
                        goToTrack(index);
                    }}>
                        <View style={MainScreenStyle.trackBlock}>
                            <View style={{flexDirection:'row',alignItems:'center'}}>
                                <Text style={MainScreenStyle.trackBlockTitle}>{item.title}</Text>
                                <Text style={[MainScreenStyle.trackBlockPercent,styleForItem]}>{item.donePercent}%</Text>
                            </View>
                            <View>
                                <Image source={require('../../assets/arrow.png')}  style={MainScreenStyle.trackArrow} />
                            </View>
                        </View>
                    </TouchableOpacity>
                );
            });
        } else {
            returnTracks.push(
                <View style={MainScreenStyle.emptyTextBlock}>
                    <Text style={MainScreenStyle.emptyText}>You haven't had any tracks yet.</Text>
                    <Text style={MainScreenStyle.emptyText}>Add one to start.</Text>
                </View>
            );
        }

        return returnTracks;
  }

   
        if(state.loading === true){
            return <LoaderScreen text="Loading..."/>;
        } else{
            return(
                <View style={MainScreenStyle.body}>
                    {/* <AppHeader navigation={this.props.navigation} /> */}
                    <View style={MainScreenStyle.container}>
                        <View style={MainScreenStyle.subtitle}>
                            <View style={{flex:1}}>
                                <Text style={MainScreenStyle.subtitleText}>Stay on track with your Trackify</Text>
                            </View>
                            <View style={{flex:1,alignItems:'flex-end'}}>
                                <TouchableOpacity style={MainScreenStyle.addButton} onPress={()=> this.props.navigation.navigate('AddTracker')}>
                                    <Image source={require('../../assets/plus.png')}  style={MainScreenStyle.addButtonText} />
                                </TouchableOpacity>
                            </View>
                        </View>
                        {tracksBlocks()}
                    </View>
                </View>
            );
        }

    }
    

