import {ScrollView, StyleSheet, View} from 'react-native';
import {Text, Divider, SegmentedButtons} from 'react-native-paper';
import {useState} from 'react';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';
import uuid from 'react-native-uuid';
import MainScreenStyle from '../Main/Style/MainScreenStyle';
const initialTodos = [];

const FILTER_MAP = {
  All: () => true,
  Active: todo => !todo.completed,
  Completed: todo => todo.completed,
};

const TodoList = () => {
  const [todos, setTodos] = useState(initialTodos);
  const [filter, setFilter] = useState('All');

  const removeTodo = id => {
    setTodos(prevTodos => {
      return prevTodos.filter(t => t.id !== id);
    });
  };

  const addTodo = text => {
    setTodos(prevTodos => {
      return [
        ...prevTodos,
        {
          text: text,
          id: uuid.v4(),
          completed: false,
        },
      ];
    });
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

  return (
    <View style={MainScreenStyle.onlyBody}>
      <Text  style={styles.heading}>
        what's on the docket for today?
      </Text>
      <TodoForm addTodo={addTodo} />
      {todos.length !== 0 ? (
        <ScrollView style={{marginTop: 10}}>{taskList}</ScrollView>
      ) : (
        <ScrollView style={{paddingTop: 50}}>
          <Text variant="titleLarge" style={{textAlign: 'center'}}>
            your list is empty
          </Text>
        </ScrollView>
      )}
      <Divider horizontalInset={true} />
      <View style={styles.bottomBtns}>
        <SegmentedButtons
          value={filter}
          onValueChange={setFilter}
          theme={{
            colors: {
              secondaryContainer: '#f7b9a1',
            },
          }}
          buttons={[
            {
              value: 'All',
              label: 'All',
            },
            {
              value: 'Active',
              label: 'Active',
            },
            {
              value: 'Completed',
              label: 'Completed',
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
    fontSize:20,
    backgroundColor: '#eb5e28',
    color: 'white',
  },
  bottomBtns: {
    justifyContent: 'center',
    paddingTop: 20,
    paddingBottom: 10,
    paddingHorizontal: 15,
  },
});

export default TodoList;
