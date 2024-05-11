import { useState } from "react";
import { TextInput } from "react-native-paper";
import { View } from "react-native";

const TodoForm = ({ addTodo, theme }) => {
    const [text, setText] = useState('');

    const handleSubmit = (e) => {
        if (text) {
            e.preventDefault();
            addTodo(text);
            setText('');
        }
    };

    return (
        <View style={{paddingHorizontal: 20}}>
            <TextInput 
                label='Add a task'
                value={text}
                mode="outlined"
                textColor={theme.values.colors.text}
                style={{backgroundColor: theme.values.colors.tabBackground, color: theme.values.colors.text}}
                activeOutlineColor={theme.values.colors.highlight}
                onChangeText={text => setText(text)}
                right={
                    <TextInput.Icon 
                        icon='plus-box' 
                        onPress={handleSubmit}
                        iconColor={theme.values.colors.highlight}
                    />}
                onSubmitEditing={handleSubmit}
            />
        </View>
        
    )

}

export default TodoForm;