import { MaterialIcons } from "@expo/vector-icons";
import { signInWithEmailAndPassword } from "firebase/auth";

import { useState, useRef, useEffect } from "react";
import {
  Alert,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { PINK } from "../../constants/COLOR";
import { auth } from "../../firebaseConfig";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Checkbox from "expo-checkbox";

export default function LoginScreen() {
  const navigation = useNavigation();

  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");

  const pwdRef = useRef();
  const [secureTextEntry, setSecureTextEntry] = useState(true);

  const [rememberMe, setRememberMe] = useState(false);

  useEffect(() => {
    const loadCredentials = async () => {
      const savedEmail = await AsyncStorage.getItem("savedEmail");
      const savedPwd = await AsyncStorage.getItem("savedPwd");

      if (savedEmail && savedPwd) {
        setEmail(savedEmail);
        setPwd(savedPwd);
        setRememberMe(true);
      }
    };
    loadCredentials();
  }, []);

  const handleLogin = () => {
  if (!email || !pwd) {
    Alert.alert("Missing Information", "Please enter both email and password.");
    return;
  }

  signInWithEmailAndPassword(auth, email, pwd)
    .then(async () => {
      if (rememberMe) {
        await AsyncStorage.setItem("savedEmail", email);
        await AsyncStorage.setItem("savedPwd", pwd);
      } else {
        await AsyncStorage.removeItem("savedEmail");
        await AsyncStorage.removeItem("savedPwd");
      }

      navigation.navigate("Home");
    })
    .catch((error) => {
      Alert.alert("Error", error.message);
    });
};


  const handleCreateAccount = () => {
    navigation.navigate("CreateAccount");
  };

  return (
    <SafeAreaView style={styles.container}>
      <ImageBackground
        source={require("../../assets/images/bgwhatsapp.jpg")}
        blurRadius={3}
        style={styles.image}
        resizeMode="cover"
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboardView}
        >
          <View style={styles.formContainer}>
            <Text style={styles.title}>Welcome Back</Text>

            <View style={styles.inputContainer}>
              <MaterialIcons name="email" size={24} color="#d6336c" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#b5838d"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                onSubmitEditing={() => pwdRef.current.focus()}
                blurOnSubmit={false}
              />
            </View>

            <View style={styles.inputContainer}>
              <MaterialIcons name="lock" size={24} color="#d6336c" style={styles.inputIcon} />
              <TextInput
                ref={pwdRef}
                style={styles.input}
                placeholder="Password"
                placeholderTextColor="#b5838d"
                secureTextEntry={secureTextEntry}
                value={pwd}
                onChangeText={setPwd}
              />
              <TouchableOpacity
                onPress={() => setSecureTextEntry(!secureTextEntry)}
                style={styles.eyeIcon}
              >
                <MaterialIcons
                  name={secureTextEntry ? "visibility-off" : "visibility"}
                  size={24}
                  color="#d6336c"
                />
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 10 }}>
              <Checkbox
                value={rememberMe}
                onValueChange={setRememberMe}
                color={rememberMe ? PINK.primary : undefined}
              />
              <Text style={{ marginLeft: 10, color: PINK.textDark, fontSize: 16 }}>
                Remember Me
              </Text>
            </View>

            <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
              <Text style={styles.loginButtonText}>Sign In</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleCreateAccount}
              style={styles.createAccountButton}
            >
              <Text style={styles.createAccountText}>
                Don't have an account?{" "}
                <Text style={styles.createAccountTextBold}>Sign Up</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </ImageBackground>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1, justifyContent: "center" },
  image: {
    justifyContent: "center",
    flex: 1,
    width: "100%",
    height: "100%",
  },
  formContainer: {
    marginHorizontal: 20,
    backgroundColor: "rgba(255, 240, 245, 0.95)",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: PINK.textDark,
    marginBottom: 30,
    textAlign: "center",
  },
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
  createAccountButton: { marginTop: 20, alignItems: "center" },
  createAccountText: { color: PINK.textLight, fontSize: 16 },
  createAccountTextBold: { color: PINK.dark, fontWeight: "bold" },
});
