// Versión WEB — usa iframe nativo, nunca importa react-native-webview
import { StyleSheet, View } from "react-native";

interface Props {
  videoId: string;
  onLoad?: () => void;
}

export default function YoutubePlayer({ videoId, onLoad }: Props) {
  const url = `https://www.youtube.com/embed/${videoId}?playsinline=1&rel=0`;

  return (
    <View style={styles.wrapper}>
      <iframe
        src={url}
        style={{ width: "100%", height: "100%", border: "none" }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        onLoad={onLoad}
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
});