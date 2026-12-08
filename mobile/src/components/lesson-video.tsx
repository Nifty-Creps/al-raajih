import { useState } from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";
import { Poster, type LessonVideoProps } from "./lesson-video.shared";

export { formatClock } from "./lesson-video.shared";

/** Edge-to-edge YouTube lesson player that reports progress and the end of the video. */
export function LessonVideo({ id, title, autoplay = false, start = 0, onProgress, onEnded }: LessonVideoProps) {
  const [playing, setPlaying] = useState(autoplay);
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#000;height:100%;overflow:hidden}#p,iframe{position:fixed;inset:0;width:100%;height:100%;border:0}</style></head><body><div id="p"></div>
<script>function post(m){window.ReactNativeWebView&&window.ReactNativeWebView.postMessage(JSON.stringify(m))}
function onYouTubeIframeAPIReady(){new YT.Player('p',{videoId:${JSON.stringify(id)},host:'https://www.youtube-nocookie.com',playerVars:{playsinline:1,rel:0,modestbranding:1,autoplay:1,start:${Math.floor(start)}},events:{onReady:function(e){setInterval(function(){try{post({type:'time',t:e.target.getCurrentTime(),d:e.target.getDuration()})}catch(_){}} ,4000)},onStateChange:function(e){if(e.data===0)post({type:'ended'})}}})}</script>
<script src="https://www.youtube.com/iframe_api"></script></body></html>`;
  return (
    <View style={{ aspectRatio: 16 / 9, width: "100%", backgroundColor: "#000" }}>
      {playing ? (
        <WebView
          source={{ html, baseUrl: "https://www.al-raajih.com" }}
          allowsInlineMediaPlayback
          allowsFullscreenVideo
          mediaPlaybackRequiresUserAction={false}
          onMessage={(e) => {
            try {
              const m = JSON.parse(e.nativeEvent.data) as { type: string; t?: number; d?: number };
              if (m.type === "time" && m.t != null) onProgress?.(m.t, m.d ?? 0);
              if (m.type === "ended") onEnded?.();
            } catch {
              /* ignore */
            }
          }}
          style={{ flex: 1, backgroundColor: "#000" }}
        />
      ) : (
        <Poster id={id} title={title} start={start} onPlay={() => setPlaying(true)} />
      )}
    </View>
  );
}

