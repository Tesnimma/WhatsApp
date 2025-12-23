import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
  ImageBackground,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { auth, db } from "../../firebaseConfig";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref as dbRef, set } from "firebase/database";
import { useNavigation } from "@react-navigation/native"; 
import { PINK } from "../../constants/COLOR";

export default function CreateAccount() {
  const navigation = useNavigation(); 
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    pseudo: "",
    phone: "",
    profileImage: "",
  });
  const [confirmPassword, setConfirmPassword] = useState("");
  const [secureTextEntry, setSecureTextEntry] = useState(true);
  const [secureTextEntry2, setSecureTextEntry2] = useState(true);

  const handleSignup = () => {
    if (
      !formData.email ||
      !formData.password ||
      !formData.name ||
      !formData.pseudo ||
      !formData.phone
    ) {
      Alert.alert("Missing Information", "Please fill out all fields.");
      return;
    }

    if (formData.password !== confirmPassword) {
      Alert.alert("Password Mismatch", "Passwords do not match.");
      return;
    }

    createUserWithEmailAndPassword(auth, formData.email, formData.password)
      .then((userCredential) => {
        const userId = userCredential.user.uid;

        set(dbRef(db, `users/${userId}`), {
          name: formData.name,
          email: formData.email,
          pseudo: formData.pseudo,
          phone: formData.phone,
          profileImage: formData.profileImage || "",
          isActive: true,
        })
          .then(() => {
            Alert.alert(
              "Account Created",
              "Your account has been created successfully."
            );
            navigation.navigate("LoginScreen"); 
          })
          .catch((error) => {
            console.error("Error saving user data:", error);
            Alert.alert(
              "Error",
              "Could not save user data. Please try again."
            );
          });
      })
      .catch((error) => {
        console.error("Error signing up:", error);
        Alert.alert("Error", error.message);
      });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require("../../assets/images/bgwhatsapp.jpg")}
        blurRadius={3}
        style={styles.image}
        resizeMode="cover"
      >
        <View style={styles.formContainer}>
          <Text style={styles.title}>Create an Account</Text>

          <View style={styles.inputContainer}>
            <MaterialIcons
              name="person"
              size={24}
              color={PINK.dark}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Name"
              placeholderTextColor={PINK.textLight}
              value={formData.name}
              onChangeText={(text) =>
                setFormData({ ...formData, name: text })
              }
            />
          </View>

          <View style={styles.inputContainer}>
            <MaterialIcons
              name="account-circle"
              size={24}
              color={PINK.dark}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Pseudo"
              placeholderTextColor={PINK.textLight}
              value={formData.pseudo}
              onChangeText={(text) =>
                setFormData({ ...formData, pseudo: text })
              }
            />
          </View>

          <View style={styles.inputContainer}>
            <MaterialIcons
              name="email"
              size={24}
              color={PINK.dark}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={PINK.textLight}
              keyboardType="email-address"
              autoCapitalize="none"
              value={formData.email}
              onChangeText={(text) =>
                setFormData({ ...formData, email: text })
              }
            />
          </View>

          <View style={styles.inputContainer}>
            <MaterialIcons
              name="phone"
              size={24}
              color={PINK.dark}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Phone Number"
              placeholderTextColor={PINK.textLight}
              keyboardType="phone-pad"
              value={formData.phone}
              onChangeText={(text) =>
                setFormData({ ...formData, phone: text })
              }
            />
          </View>

          <View style={styles.inputContainer}>
            <MaterialIcons
              name="lock"
              size={24}
              color={PINK.dark}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={PINK.textLight}
              secureTextEntry={secureTextEntry}
              value={formData.password}
              onChangeText={(text) =>
                setFormData({ ...formData, password: text })
              }
            />
            <TouchableOpacity
              onPress={() => setSecureTextEntry(!secureTextEntry)}
              style={styles.eyeIcon}
            >
              <MaterialIcons
                name={secureTextEntry ? "visibility-off" : "visibility"}
                size={24}
                color={PINK.dark}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <MaterialIcons
              name="lock"
              size={24}
              color={PINK.dark}
              style={styles.inputIcon}
            />
            <TextInput
              style={styles.input}
              placeholder="Confirm Password"
              placeholderTextColor={PINK.textLight}
              secureTextEntry={secureTextEntry2}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
            />
            <TouchableOpacity
              onPress={() => setSecureTextEntry2(!secureTextEntry2)}
              style={styles.eyeIcon}
            >
              <MaterialIcons
                name={secureTextEntry2 ? "visibility-off" : "visibility"}
                size={24}
                color={PINK.dark}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.loginButton} onPress={handleSignup}>
            <Text style={styles.loginButtonText}>Sign Up</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.goBackButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.goBackButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  image: { justifyContent: "center", flex: 1, width: "100%", height: "100%" },
  formContainer: {
    marginHorizontal: 20,
    backgroundColor: "rgba(255,240,245,0.95)", 
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  title: { fontSize: 28, fontWeight: "bold", color: PINK.textDark, marginBottom: 30, textAlign: "center" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: PINK.light,
    borderRadius: 12,
    marginBottom: 15,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: PINK.primary,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, height: 50, color: PINK.textDark, fontSize: 16 },
  eyeIcon: { padding: 10 },
  loginButton: {
    backgroundColor: PINK.primary,
    borderRadius: 12,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  loginButtonText: { color: "#FFF", fontSize: 18, fontWeight: "bold" },
  goBackButton: {
    backgroundColor: PINK.light,
    borderRadius: 12,
    height: 50,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 10,
  },
  goBackButtonText: { color: PINK.dark, fontSize: 16, fontWeight: "bold" },
});
