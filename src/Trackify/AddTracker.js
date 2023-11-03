import React from 'react';
import {
    View,
    Text,
    SafeAreaView,
    ScrollView,
    Image,
    ImageBackground,
    TouchableOpacity,
    Alert,
    TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// import AppComponent from '../AppComponent';
import LoaderScreen from '../Components/LoaderScreen';
// import AppHeader from '../Components/AppHeader';
import {useFocusEffect} from '@react-navigation/native';

// import {ScrollView} from '@react-navigation/native';
// import objToQueryString from '../functions/objToQueryString';
import MainScreenStyle from "../Main/Style/MainScreenStyle";
import TrackerScreenStyle from "./Style/TrackerScreenStyle";
import AddTrackerStyle from "./Style/AddTrackerStyle";

const GLOBALS = require('../settings/Globals');

export default function AddTracker (props){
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

    useFocusEffect(
        React.useCallback(() => {
          idCount();
          state.focusListener = null;
        //   return () => props.navigation.goBack();
        }, [props]),
        
      );


    const idCount = async() => {
        try{
            const idCount = await AsyncStorage.getItem('idCount');
            let idCountParse = Number(idCount);
            const allTracks = await AsyncStorage.getItem('allTracks');
            let allTracksParse = JSON.parse(allTracks);
            if(idCountParse && idCountParse != 'undefined'){
                setState({
                    ...state,
                    idCount: idCountParse,
                    allTracks: allTracksParse,
                    loading: false,
                });
            }
            setState({
                ...state,
                loading: false,
            });

        } catch (err){
            alert(err);
        }
    };

    const addTrack = async() => {
        if(state.track.title != '' && state.track.selectedPlan != ''){
            try{
                let ids = state.idCount;
                ids += 1;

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

                await AsyncStorage.setItem('allTracks', JSON.stringify(allTracks));
                await AsyncStorage.setItem('idCount', JSON.stringify(ids));
                idCount();
                props.navigation.navigate('MainScreen');
            } catch(err){
                alert(err);
            }
        } else {
            Alert.alert(
                'Warning',
                'Fill all fields',
                [
                    { text: 'Cancel', style: 'cancel',},
                ], {cancelable: false},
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

        planOptions.forEach((item)=>{
            let styleCheck;
            let styleButton;
            if(state.track.selectedPlan === item.name){
                styleCheck = [AddTrackerStyle.checkPlan,AddTrackerStyle.selectedCheckPlan];
                styleButton = [AddTrackerStyle.checkButton,AddTrackerStyle.selectedCheckButton];
            } else{
                styleCheck = AddTrackerStyle.checkPlan;
                styleButton = AddTrackerStyle.checkButton;
            }
            returnPlanOptions.push(
                <TouchableOpacity
                    style={styleButton}
                    onPress={()=>{
                        let track = state.track;
                        track.selectedPlan = item.name;
                        setState({
                            ...state,
                            track: track
                        });
                    }}
                >
                    <View style={styleCheck}/>
                    <Text style={AddTrackerStyle.planText}>{item.name}</Text>
                </TouchableOpacity>
            );
        });

        return returnPlanOptions;
    };

    renderPage = () => {
        if(state.loading === true){
            return <LoaderScreen text="Loading..."/>;
        } else{
            return(
                <View style={MainScreenStyle.body}>
                    <SafeAreaView style={TrackerScreenStyle.headerContainer}>
                        <TouchableOpacity style={TrackerScreenStyle.backButton} onPress={()=> props.navigation.navigate('MainScreen')}>
                            <Image source={require('../../assets/back.png')} style={TrackerScreenStyle.imageBack} />
                        </TouchableOpacity>
                        <View style={TrackerScreenStyle.trackTitle}>
                            <Text style={TrackerScreenStyle.trackTitleText}>Your habit</Text>
                        </View>
                    </SafeAreaView>
                    <ScrollView style={AddTrackerStyle.block} >
                    {/* keyboardShouldPersistTaps='always' */}
                        <View style={{marginBottom:30}}>
                            <TextInput
                                style={AddTrackerStyle.inputTrackTitle}
                                placeholder={'Track Name'}
                                placeholderTextColor = {'rgba(255,255,255,0.6)'}
                                value={state.track.title}
                                onChangeText={(text)=> {
                                    let track = state.track;
                                    track.title = text;
                                    setState({...state, track: track});
                                }}
                            />
                        </View>
                        <View>
                            <Text style={AddTrackerStyle.textPlan}>Select your plan</Text>
                            {planOptions()}
                        </View>
                    </ScrollView>
                    <SafeAreaView style={AddTrackerStyle.bottomButton}>
                        <TouchableOpacity style={TrackerScreenStyle.addTrackButton} onPress={()=>addTrack()}>
                            <Text style={TrackerScreenStyle.actionButtonText}>Make your best</Text>
                        </TouchableOpacity> 
                    </SafeAreaView>
                </View>
            );
        }
    };
    return renderPage();

}
