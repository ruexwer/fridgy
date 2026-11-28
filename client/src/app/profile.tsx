import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet, StatusBar, Image, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePickImage } from '@/hooks/use-pick-image';
import { 
  useFonts, 
  Manrope_300Light,
  Manrope_400Regular,
  Manrope_600SemiBold,
  Manrope_700Bold
} from '@expo-google-fonts/manrope';

export  default function ProfileScreen(){
      let [fontsLoaded] = useFonts({
        Manrope_300Light,
        Manrope_400Regular,
        Manrope_600SemiBold,
        Manrope_700Bold,
    });
    const { imageUri, pickImage } = usePickImage();
    if (!fontsLoaded) {
        return null;
    }
    return (
        <SafeAreaView style ={styles.safeArea}>
                <StatusBar hidden={false}/>
                <View style={styles.container}>
                    <Image style={styles.logo} source={require("../../assets/img/logo.png")}/>
                    <View style={styles.info}>
                        <Pressable
                            onPress={pickImage}
                            style={({ pressed }) => [styles.avatarWrapper, pressed && styles.pressed]}
                            accessibilityRole="button"
                            accessibilityLabel="Выбрать фото из галереи"
                        >
                            <Image
                                style={styles.avatar}
                                source={imageUri ? { uri: imageUri } : require("../../assets/img/User.jpg")}
                            />
                            <View style={styles.avatarBadge}>
                                <Ionicons name="camera" size={14} color="#ffffff" />
                            </View>
                        </Pressable>
                        <Text style={styles.name}>Students</Text>
                        <Text style={styles.email}>students@example.com</Text>
                    </View>
               </View>
        </SafeAreaView> 
    );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 10,
    backgroundColor: '#F6FAFC'
  },
  logo: {
    width: 65,
    height: 52,
  },
  info: {
    backgroundColor: '#ffffff',
    borderRadius: 22,
    paddingBottom: 30,
    paddingTop: 30,
    alignItems: 'center',

  },
  avatarWrapper: {
    width: 80,
    height: 80,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 26,
  },
  avatarBadge: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#168CE1',
    borderWidth: 2,
    borderColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
  name: {
    fontFamily: 'Manrope_700Bold',
    fontSize: 24,
    color: '#222222',
  },    
  email: {
    fontFamily: 'Manrope_400Regular',
    fontSize: 14,
    color: '#9a9a9b',
  },
});
