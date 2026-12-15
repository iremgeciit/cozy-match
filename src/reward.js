import { Alert, Platform } from "react-native";

export const offer = "Son 3 hamleyi geri al";

export function reward() {
  if (Platform.OS === "web") {
    return Promise.resolve(
      window.confirm("Son 3 hamle geri alınsın mı?")
    );
  }

  return new Promise(resolve => {
    Alert.alert(
      "İkinci şans",
      "Son 3 hamle geri alınsın mı?",
      [
        {
          text: "Vazgeç",
          onPress: () => resolve(false),
        },
        {
          text: "Devam et",
          onPress: () => resolve(true),
        },
      ],
      {
        cancelable: true,
        onDismiss: () => resolve(false),
      }
    );
  });
}