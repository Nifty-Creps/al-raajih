import { Image } from "expo-image";
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { WebView } from "react-native-webview";

/** Native version of the silent looping hero video (see hero-video.web.tsx). */
export function HeroVideo({ id, width, height, onPlaying, sound = false, zoom = 1.18, paused = false }: { id: string; width: number; height: number; onPlaying?: (playing: boolean) => void; sound?: boolean; zoom?: number; paused?: boolean }) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(false);
  const report = useRef(onPlaying);
  report.current = onPlaying;
  useEffect(() => () => report.current?.(false), []);
  const view = useRef<React.ComponentRef<typeof WebView>>(null);
  useEffect(() => {
    const func = sound ? "unMute" : "mute";
    view.current?.injectJavaScript(`try{document.getElementById('v').contentWindow.postMessage(JSON.stringify({event:'command',func:'${func}',args:[]}),'*')}catch(_){};true;`);
  }, [sound]);
  useEffect(() => {
    const func = paused ? "pauseVideo" : "playVideo";
    view.current?.injectJavaScript(`try{document.getElementById('v').contentWindow.postMessage(JSON.stringify({event:'command',func:'${func}',args:[]}),'*')}catch(_){};true;`);
  }, [paused]);
  const scale = zoom;
  const w = Math.max(width, (height * 16) / 9) * scale;
  const h = (w * 9) / 16;
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:#0B0E10;height:100%;overflow:hidden}iframe{position:fixed;inset:0;width:100%;height:100%;border:0;pointer-events:none}</style></head><body><iframe id="v" src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&loop=1&playlist=${id}&controls=0&modestbranding=1&playsinline=1&rel=0&disablekb=1&iv_load_policy=3&fs=0&cc_load_policy=0&enablejsapi=1" allow="autoplay; encrypted-media"></iframe><script>var f=document.getElementById('v'),on=false;function l(){f.contentWindow.postMessage(JSON.stringify({event:'listening',id:'hero'}),'*');f.contentWindow.postMessage(JSON.stringify({event:'command',func:'unloadModule',args:['captions']}),'*');f.contentWindow.postMessage(JSON.stringify({event:'command',func:'setOption',args:['captions','track',{}]}),'*')}[300,700,1200,2000,3000,4500,6000,8000,10000,13000,16000,20000,30000].forEach(function(t){setTimeout(l,t)});addEventListener('message',function(e){if(e.source!==f.contentWindow)return;try{var m=JSON.parse(e.data);var s=m&&m.info&&m.info.playerState;if(typeof s!=='number')return;var n=s===1||(s===3&&on);if(n!==on){on=n;window.ReactNativeWebView.postMessage(n?'1':'0')}}catch(_){}})</script></body></html>`;
  return (
    <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, overflow: "hidden", backgroundColor: "#0B0E10" }}>
      <Image source={{ uri: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` }} style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }} contentFit="cover" transition={400} />
      {still ? null : (
        <View style={{ position: "absolute", left: (width - w) / 2, top: (height - h) / 2, width: w, height: h, opacity: shown ? 1 : 0 }}>
          <WebView
            ref={view}
            source={{ html, baseUrl: "https://www.al-raajih.com" }}
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            scrollEnabled={false}
            onMessage={(e) => {
              const on = e.nativeEvent.data === "1";
              setShown(on);
              report.current?.(on);
            }}
            style={{ flex: 1, backgroundColor: "transparent" }}
          />
        </View>
      )}
    </View>
  );
}
