import { showMessage } from "react-native-flash-message"
import {
  View,
  TouchableOpacity,
  Text,
} from 'react-native';
{/* Create Event Button */}
export const CreateEventScreen = () => {
  return (
    <View style={styles.loginButton}>
    <TouchableOpacity
      style={styles.buttonTouchableOpacity}
      onPress={() => {
        showMessage({
        message: "Success",
        description: "The Event has been created",
        type: "success",
      });
      Actions.HomeScreen()
      }}>
      <Text style={styles.btnTextWhite}>Create Event</Text>
    </TouchableOpacity>
  </View>
  );
};