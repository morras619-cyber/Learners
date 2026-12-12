import React from 'react';
import {ImageBackground,View,Text,StyleSheet,useWindowDimensions} from 'react-native';
import Mascot from './Mascot';
export default function AdventureHeader({title,subtitle,buddy}){
 const {width,fontScale}=useWindowDimensions();
 const stacked=width<340||fontScale>1.3;
 return <View style={[s.row,stacked&&{flexDirection:'column'}]}>
 <Mascot source={buddy} style={[s.buddy,stacked&&{width:110,height:120}]}/>
 <View style={[s.signWrap,stacked&&{width:'100%',flex:0}]}><ImageBackground source={require('./assets/adventure/wood.webp')} imageStyle={{borderRadius:18}} style={s.sign}><Text accessibilityRole="header" style={s.title}>{title}</Text></ImageBackground><Text style={s.grade}>{subtitle}</Text></View>
 </View>;
}
const s=StyleSheet.create({row:{flexDirection:'row',alignItems:'center',gap:4,minHeight:155},buddy:{width:'36%',height:160},signWrap:{flex:1,minWidth:0,alignItems:'stretch'},sign:{backgroundColor:'#985B32',borderWidth:3,borderColor:'#DDA66A',borderRadius:18,padding:12,minHeight:88,justifyContent:'center'},title:{fontFamily:'NunitoSans_800ExtraBold',fontSize:25,color:'#FFF7E6',textAlign:'center',textShadowColor:'#583319',textShadowOffset:{width:0,height:2},textShadowRadius:3},grade:{alignSelf:'center',marginTop:4,backgroundColor:'#FFE2A8',borderColor:'#C88A43',borderWidth:2,borderRadius:12,paddingHorizontal:16,paddingVertical:5,color:'#193C38',fontFamily:'NunitoSans_800ExtraBold',textAlign:'center',fontSize:15}});
