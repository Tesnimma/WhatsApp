import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";

export default function AddContact() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Add a New Contact</Text>

      <TextInput
        style={styles.input}
        placeholder="Full Name"
        placeholderTextColor="#aa6f85"
      />

      <TextInput
        style={styles.input}
        placeholder="Phone Number"
        placeholderTextColor="#aa6f85"
      />

      <TouchableOpacity style={styles.button}>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8c9d4",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#7a3c4b",
    marginBottom: 40,
  },
  input: {
    width: "100%",
    height: 50,
    backgroundColor: "#ffe6ec",
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 20,
    fontSize: 16,
    color: "#7a3c4b",
    borderWidth: 1,
    borderColor: "#f2a2b6",
  },
  button: {
    width: "100%",
    height: 50,
    backgroundColor: "#ff9bb8",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});
