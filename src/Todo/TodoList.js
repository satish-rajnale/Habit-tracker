import {ScrollView, StyleSheet, View} from 'react-native';
import {Text, Divider, SegmentedButtons, useTheme} from 'react-native-paper';
import {useEffect, useState} from 'react';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';
import uuid from 'react-native-uuid';
import MainScreenStyle from '../Main/Style/MainScreenStyle';
import AsyncStorage from '@react-native-async-storage/async-storage';
const initialTodos = [];

const FILTER_MAP = {
  All: () => true,
  Active: todo => !todo.completed,
  Completed: todo => todo.completed,
};

const TodoList = () => {
  const theme = useTheme();
  const [todos, setTodos] = useState(initialTodos);
  const [filter, setFilter] = useState('Active');

  const removeTodo = id => {
    setTodos(prevTodos => {
      return prevTodos.filter(t => t.id !== id);
    });
  };

  useEffect(() => {
    async function loadTodos() {
      const storedTodos = await AsyncStorage.getItem('todos');
      if (storedTodos) {
        setTodos(JSON.parse(storedTodos));
      }
    }
    loadTodos();
  }, []);

  const addTodo = async text => {
    const newList = [
      ...todos,
      {
        text: text,
        id: uuid.v4(),
        completed: false,
      },
    ];
    setTodos(newList);
    await AsyncStorage.setItem('todos', JSON.stringify(newList));
  };

  const toggleTodo = id => {
    setTodos(prevTodos => {
      return prevTodos.map(todo => {
        if (todo.id === id) {
          return {...todo, completed: !todo.completed};
        } else {
          return todo;
        }
      });
    });
  };

  const taskList = todos
    .filter(FILTER_MAP[filter])
    .map(todo => (
      <TodoItem
        todo={todo}
        key={todo.id}
        remove={removeTodo}
        toggle={toggleTodo}
      />
    ));

  const buttonStyles = {
    checkedColor: 'red',
    uncheckedColor: "white"
  };

  return (
    <View style={MainScreenStyle.onlyBody}>
      <Text style={{...styles.heading, color: theme.colors.text}}>
        what's on the docket for today?
      </Text>
      <TodoForm addTodo={addTodo} />
      {todos.length !== 0 ? (
        <ScrollView style={{marginTop: 10}}>{taskList}</ScrollView>
      ) : (
        <ScrollView style={{paddingTop: 50}}>
          <Text
            variant="titleLarge"
            style={{textAlign: 'center', color: theme.colors.text}}>
            your list is empty
          </Text>
        </ScrollView>
      )}
      <Divider horizontalInset={true} />
      <View style={styles.bottomBtns}>
        <SegmentedButtons
          value={filter}
          onValueChange={setFilter}
          textColor="red"
          theme={{
            colors: {
              secondaryContainer: '#236e2d',
            },
          }}
          buttons={[
            {
              value: 'All',
              label: 'All',
              ...buttonStyles,
            },
            {
              value: 'Active',
              label: 'Active',
              ...buttonStyles,
            },
            {
              value: 'Completed',
              label: 'Completed',
              ...buttonStyles,
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  heading: {
    marginBottom: 10,
    paddingTop: 10,
    paddingBottom: 10,
    paddingHorizontal: 15,
    fontSize: 20,
    backgroundColor: '#eb5e28',
  },
  bottomBtns: {
    justifyContent: 'center',
    paddingTop: 20,
    paddingBottom: 10,
    paddingHorizontal: 15,
  },
});

export default TodoList;
