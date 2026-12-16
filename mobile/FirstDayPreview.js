import React, { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
const payload = require("./firstDayPreviewPayload.json");
const MARKER = "WRAGGIES_FIRST_DAY_PREVIEW_ONLY";
export default function FirstDayPreview() {
  const [error,setError]=useState(false);
  const prepared=typeof payload.html==="string"&&payload.html.length>1000;
  return <SafeAreaProvider><SafeAreaView style={styles.safe}>
    <Text style={styles.brand}>Wraggies!</Text>
    <Text testID={MARKER} style={styles.notice}>FIRST-DAY PLAYTEST · NO SAVED LEARNER DATA</Text>
    {!prepared||error?<View style={styles.error}><Text>Preview unavailable. Reopen Expo Go after the preview build is prepared.</Text></View>:
    <WebView source={{html:payload.html}} style={styles.web}
      originWhitelist={["*"]} onShouldStartLoadWithRequest={r=>r.url==="about:blank"}
      javaScriptEnabled domStorageEnabled={false} incognito cacheEnabled={false}
      sharedCookiesEnabled={false} thirdPartyCookiesEnabled={false}
      allowFileAccess={false} allowFileAccessFromFileURLs={false} allowUniversalAccessFromFileURLs={false}
      mixedContentMode="never" javaScriptCanOpenWindowsAutomatically={false}
      setSupportMultipleWindows={false} allowsLinkPreview={false}
      onError={()=>setError(true)} onHttpError={()=>setError(true)} onContentProcessDidTerminate={()=>setError(true)} />}
  </SafeAreaView></SafeAreaProvider>;
}
const styles=StyleSheet.create({safe:{flex:1,backgroundColor:"#075353"},brand:{fontSize:23,fontWeight:"800",color:"#FFF7E6",textAlign:"center",paddingVertical:8},notice:{fontSize:10,fontWeight:"600",color:"#FFF7E6",textAlign:"center",paddingBottom:7},web:{flex:1,backgroundColor:"#FFF7E6"},error:{flex:1,padding:20,justifyContent:"center",backgroundColor:"#FFF7E6"}});
