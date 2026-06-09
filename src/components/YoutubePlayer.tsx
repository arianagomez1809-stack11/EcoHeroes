// Versión MÓVIL (iOS/Android) — usa react-native-webview
import { StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";

interface Props {
  videoId: string;
  onLoad?: () => void;
}

export default function YoutubePlayer({ videoId, onLoad }: Props) {
  const url = `https://www.youtube.com/embed/${videoId}?playsinline=1&rel=0`;

  return (
    <View style={styles.wrapper}>
      <WebView
        source={{ uri: url }}
        style={styles.webview}
        onLoad={onLoad}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        javaScriptEnabled
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  webview: {
    flex: 1,
  },
});