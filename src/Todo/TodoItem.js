import {useState} from 'react';
import {Checkbox, Icon, Divider} from 'react-native-paper';
import {SwipeRow} from 'react-native-swipe-list-view';
import {
  Alert,
  TouchableOpacity,
  StyleSheet,
  Text,
  View,
  Animated,
} from 'react-native';

const TodoItem = ({todo, remove, toggle}) => {
  const [checked, setChecked] = useState(false);

  const removeTodo = () => {
    remove(todo.id);
  };

  const toggleTodo = () => {
    toggle(todo.id);
    setChecked(!checked);
  };
  const rowSwipeAnimatedValues = {[todo.id]: new Animated.Value(0)};
  const onSwipeValueChange = swipeData => {
    const {value} = swipeData;
    rowSwipeAnimatedValues[todo.id].setValue(Math.abs(value));
  };
  return (
    <SwipeRow onSwipeValueChange={onSwipeValueChange} rightOpenValue={-50}>
      <View style={styles.deleteView}>
        <Animated.View
          style={[
            styles.deleteText,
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
          ]}>
          <TouchableOpacity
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
            }>
            <Text style={styles.deleteText}>
              <Icon source="delete-outline" size={30} color="white" />
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
      <View style={{width: 400}}>
        <Checkbox.Item
          label={todo.text}
          status={todo.completed ? 'checked' : 'unchecked'}
          onPress={toggleTodo}
          style={{width: '100%'}}
          position="leading"
          labelStyle={{textAlign: 'left', paddingLeft: 10}}
          labelVariant="titleLarge"
          color="#eb5e28"
          uncheckedColor="#eb5e28"
        />
        <Divider horizontalInset />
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
    color: 'white',
    fontWeight: '700',
    textAlign: 'center',
    fontSize: 16,
    width: 50,
  },
});

export default TodoItem;
