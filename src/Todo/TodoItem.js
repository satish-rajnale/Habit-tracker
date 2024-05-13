import {useContext, useRef, useState} from 'react';
import {Checkbox, Icon, Divider} from 'react-native-paper';
import {SwipeRow} from 'react-native-swipe-list-view';
import {StyleSheet, Text, View, Animated, Dimensions} from 'react-native';
import {ThemeContext} from '../../theme';

const TodoItem = ({todo, remove, toggle}) => {
  const {theme} = useContext(ThemeContext);
  const [checked, setChecked] = useState(false);

  const removeTodo = () => {
    remove(todo.id);
  };

  const toggleTodo = () => {
    toggle(todo.id);
    setChecked(!checked);
  };
  const animationIsRunning = useRef(false);

  const rowSwipeAnimatedValues = {[todo.id]: new Animated.Value(0)};
  const onSwipeValueChange = swipeData => {
    const {key, value} = swipeData;
    if (
      value < -(Dimensions.get('window').width / 1.9) &&
      !animationIsRunning.current
    ) {
      console.log('deleting the item');
      animationIsRunning.current = true;
      Animated.timing(rowSwipeAnimatedValues[todo.id], {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }).start(() => {
        removeTodo();
        animationIsRunning.current = false;
      });
    }
  };

  const [bgColor, setBgColor] = useState('black');
  return (
    <SwipeRow
      onRowDidOpen={() => {
        setBgColor('red');
      }}
      onRowDidClose={() => {
        setBgColor('black');
      }}
      disableRightSwipe={true}
      rightOpenValue={0}
      onSwipeValueChange={onSwipeValueChange}>
      {/* <View style={styles.deleteView}> */}
      {/* <Animated.View
          style={[
            styles.deleteText,
            {backgroundColor: bgColor},
            {
              transform: [
                {
                  scale: rowSwipeAnimatedValues[todo.id].interpolate({
                    inputRange: [45, 90],
                    outputRange: [0, 1],
                    extrapolate: 'clamp',
                  }),
                },
              ],
            },
          ]}> */}
      {/* <TouchableOpacity
          style={styles.deleteTouchable}
          onPress={() =>
            Alert.alert(
              'Delete Task?',
              `Are you sure you want to delete the task "${todo.text}"?`,
              [
                {
                  text: 'Cancel',
                  style: 'cancel',
                },
                {
                  text: 'OK',
                  onPress: () => removeTodo(),
                },
              ],
              {cancelable: false},
            )
          }> */}
      {/* <Text style={{backgroundColor: bgColor}}>
          <Icon source="delete-outline" size={30} color="white" />
        </Text> */}
      {/* </TouchableOpacity> */}
      {/* </Animated.View> */}
      {/* </View> */}
      <View></View>
      <View>
        <Checkbox.Item
          rippleColor={theme.values.colors.highlight}
          label={todo.text}
          status={todo.completed ? 'checked' : 'unchecked'}
          onPress={toggleTodo}
          style={{
            width: '90%',
            paddingLeft: 0,
            alignSelf: 'center',
            borderRadius: 5,
            backgroundColor: todo.completed
              ? theme.name == 'dark'
                ? theme.values.colors.tabBackground
                : '#d4d3cf'
              : theme.name == 'dark'
              ? '#797a7a'
              : theme.values.colors.tabBackground,
            marginVertical: 5,
          }}
          position="leading"
          labelStyle={{
            textAlign: 'left',
            color: todo.completed ? '#797a7a' : theme.values.colors.text,
            paddingLeft: 2,
            fontSize: 18,
          }}
          labelVariant="titleLarge"
          color="#eb5e28"
          uncheckedColor="#eb5e28"
        />
      </View>
    </SwipeRow>
  );
};

const styles = StyleSheet.create({
  deleteView: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    flex: 1,
  },
  deleteTouchable: {
    backgroundColor: '#eb5e28',
    height: '100%',
    justifyContent: 'center',
  },
  deleteText: {
    backgroundColor: '#eb5e28',
    color: 'white',
    flex: 1,
    fontWeight: '700',
    textAlign: 'center',
    fontSize: 16,
    width: 50,
  },
});

export default TodoItem;
