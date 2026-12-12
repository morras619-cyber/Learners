import React,{useEffect,useRef,useState} from 'react';
import {Animated,View,Text,Pressable,Image,StyleSheet,useWindowDimensions} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useLearningMotion} from './LearningMotion';
const {geometry,indexAt}=require('./subjectCarousel.cjs');
export default function SubjectCarousel({subjects,art,lang,onOpen}){
 const [width,setWidth]=useState(0),[index,setIndex]=useState(0);
 const offset=useRef(new Animated.Value(0)).current;
 const float=useRef(new Animated.Value(0)).current;
 const list=useRef(null);
 const motion=useLearningMotion();
 const {fontScale}=useWindowDimensions();
 const {card,step,inset}=geometry(width);
 const t=(en,af)=>lang?af:en;
 useEffect(()=>{float.setValue(0);if(!motion)return;const a=Animated.loop(Animated.sequence([Animated.timing(float,{toValue:-3,duration:1600,useNativeDriver:true,isInteraction:false}),Animated.timing(float,{toValue:0,duration:1600,useNativeDriver:true,isInteraction:false})]));a.start();return()=>{a.stop();float.setValue(0)}},[motion,float]);
 useEffect(()=>{if(width){list.current?.scrollTo({x:index*step,animated:false});offset.setValue(index*step)}},[width,step,subjects.length]);
 const go=i=>{const next=Math.max(0,Math.min(subjects.length-1,i));setIndex(next);list.current?.scrollTo({x:next*step,animated:motion})};
 const settle=e=>setIndex(indexAt(e.nativeEvent.contentOffset.x,step,subjects.length));
 const arrow=(dir,label)=> <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{disabled:dir<0?index===0:index===subjects.length-1}} disabled={dir<0?index===0:index===subjects.length-1} onPress={()=>go(index+dir)} style={[s.arrow,(dir<0?index===0:index===subjects.length-1)&&{opacity:.35}]}><Ionicons name={dir<0?'chevron-back':'chevron-forward'} size={25} color="#105B56"/></Pressable>;
 return <View onLayout={e=>setWidth(e.nativeEvent.layout.width)} style={s.root}>
 {width>0&&<Animated.ScrollView ref={list} horizontal showsHorizontalScrollIndicator={false} snapToInterval={step} decelerationRate="fast" disableIntervalMomentum nestedScrollEnabled directionalLockEnabled contentContainerStyle={{paddingHorizontal:inset,gap:12,paddingVertical:10}} onScroll={Animated.event([{nativeEvent:{contentOffset:{x:offset}}}],{useNativeDriver:true})} scrollEventThrottle={16} onMomentumScrollEnd={settle} onScrollEndDrag={settle}>
 {subjects.map((item,i)=>{const range=[(i-1)*step,i*step,(i+1)*step];const scale=motion?offset.interpolate({inputRange:range,outputRange:[.91,1,.91],extrapolate:'clamp'}):1;const shift=motion?offset.interpolate({inputRange:range,outputRange:[9,0,-9],extrapolate:'clamp'}):0;return <Animated.View key={item.code} style={[s.card,{width:card,borderColor:item.color,transform:[{scale}]}]}>
 <Pressable accessibilityRole="button" accessibilityLabel={item.names[lang]} accessibilityHint={t('Open subject','Maak vak oop')} onPress={()=>i===index?onOpen(item):go(i)} style={s.press}>
 <View style={[s.artFrame,{height:Math.min(245,card*.72)}]}><Animated.View style={{flex:1,transform:[{translateX:shift},{translateY:i===index&&motion?float:0}]}}><Image source={art[item.code]} resizeMode="cover" style={{width:'100%',height:'100%'}}/></Animated.View></View>
 <Text style={[s.name,{fontSize:fontScale>1.3?18:22}]}>{item.names[lang]}</Text>
 <View style={s.cta}><Text style={s.ctaText}>{t('Explore subject','Verken vak')}</Text><Ionicons name="arrow-forward" size={20} color="white"/></View>
 </Pressable></Animated.View>})}
 </Animated.ScrollView>}
 <View style={s.controls}>{arrow(-1,t('Previous subject','Vorige vak'))}<View style={{flex:1,alignItems:'center',gap:6}}><View style={s.dots}>{subjects.map((item,i)=><Pressable key={item.code} accessibilityRole="button" accessibilityLabel={item.names[lang]} accessibilityState={{selected:index===i}} onPress={()=>go(i)} style={s.dotTouch}><View style={[s.dot,index===i&&s.activeDot]}/></Pressable>)}</View><Text accessibilityLiveRegion="polite" style={s.caption}>{index+1} / {subjects.length} · {t('Swipe to explore','Swiep om te verken')}</Text></View>{arrow(1,t('Next subject','Volgende vak'))}</View>
 </View>;
}
const s=StyleSheet.create({root:{gap:6},card:{backgroundColor:'#FFF7E6',borderWidth:3,borderRadius:24,elevation:3,shadowColor:'#694822',shadowOpacity:.2,shadowRadius:5,shadowOffset:{width:0,height:3}},press:{flex:1,padding:6,gap:12,justifyContent:'space-between'},artFrame:{overflow:'hidden',borderRadius:17,backgroundColor:'#FFF7E6'},name:{fontFamily:'NunitoSans_800ExtraBold',color:'#193C38',textAlign:'center',paddingHorizontal:6},cta:{backgroundColor:'#105B56',borderRadius:14,minHeight:48,padding:10,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:8},ctaText:{color:'white',fontFamily:'NunitoSans_800ExtraBold',fontSize:16,flexShrink:1,textAlign:'center'},controls:{flexDirection:'row',alignItems:'center',gap:4,backgroundColor:'#FFF7E6',borderRadius:18,padding:6},arrow:{width:44,height:44,borderRadius:22,backgroundColor:'#FFE4B2',alignItems:'center',justifyContent:'center'},dots:{flexDirection:'row',flexWrap:'wrap',justifyContent:'center'},dotTouch:{width:24,height:32,alignItems:'center',justifyContent:'center'},dot:{width:9,height:9,borderRadius:5,backgroundColor:'#A9B9B0'},activeDot:{backgroundColor:'#105B56',width:16},caption:{fontFamily:'NunitoSans_700Bold',color:'#105B56',fontSize:13,textAlign:'center'}});
