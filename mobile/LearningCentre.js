import React,{useState} from 'react';
import {View,Text,Pressable,StyleSheet,useWindowDimensions} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
const {previewSubjects}=require('./learningPreview.cjs');
const palette={teal:'#105B56',ink:'#193C38',muted:'#526D67'};
export default function LearningCentre({lang,grade,onSample}){
 const [selected,setSelected]=useState(null);
 const {width,fontScale}=useWindowDimensions();
 const t=(en,af)=>lang?af:en;
 const subjects=previewSubjects(grade);
 const active=subjects.find(x=>x.code===selected);
 return <View style={s.root}>
 <Text accessibilityRole="header" style={s.title}>{t('Learning Centre','Leersentrum')}</Text>
 <Text style={s.body}>{t('Grade','Graad')} {grade} · {t('Choose your subject','Kies jou vak')}</Text>
 <View style={s.notice}><Text style={s.body}>{t('Design preview — live curriculum not connected. Subject examples below are not a complete curriculum.','Ontwerpvoorskou — lewendige kurrikulum nie gekoppel nie. Vakvoorbeelde hieronder is nie ’n volledige kurrikulum nie.')}</Text></View>
 {subjects.length===0&&<Text style={s.body}>{t('No preview subjects for this grade yet.','Nog geen voorbeeldvakke vir hierdie graad nie.')}</Text>}
 {active?<View style={s.panel}><Pressable accessibilityRole="button" onPress={()=>setSelected(null)} style={s.action}><Text style={s.label}>{t('‹ All subjects','‹ Alle vakke')}</Text></Pressable><Text style={s.title}>{active.names[lang]}</Text><Text style={s.body}>{t('Topics, lessons and activities will appear here when connected to the curriculum.','Onderwerpe, lesse en aktiwiteite sal hier verskyn wanneer die kurrikulum gekoppel is.')}</Text>{active.code==='math'&&grade===6&&<Pressable accessibilityRole="button" onPress={onSample} style={s.action}><Text style={s.label}>{t('Try sample fractions activity','Probeer voorbeeldaktiwiteit oor breuke')}</Text></Pressable>}</View>:<View style={s.grid}>{subjects.map(item=><Pressable key={item.code} accessibilityRole="button" onPress={()=>setSelected(item.code)} style={[s.tile,{width:width<340||fontScale>1.35?'100%':'48%',backgroundColor:item.color}]}><View style={s.art}><Ionicons name={item.icon} size={52} color={palette.teal}/></View><Text style={s.label}>{item.names[lang]}</Text></Pressable>)}</View>}
 <View style={s.panel}><Text style={s.label}>{t('More ways to learn','Meer maniere om te leer')}</Text><Text style={s.body}>{t('Quick challenges, memory practice and classroom topics will appear when available from the learning system.','Vinnige uitdagings, geheue-oefening en klasonderwerpe sal verskyn wanneer die leerstelsel dit beskikbaar stel.')}</Text></View>
 </View>
}
const s=StyleSheet.create({root:{gap:14},title:{fontSize:28,fontFamily:'NunitoSans_800ExtraBold',color:palette.teal},body:{fontSize:15,lineHeight:22,color:palette.muted,fontFamily:'NunitoSans_400Regular'},notice:{padding:12,borderRadius:14,backgroundColor:'#FFF0CC'},grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',gap:12},tile:{minHeight:150,borderRadius:22,borderWidth:2,borderColor:'white',padding:12,alignItems:'center',justifyContent:'center',gap:10},art:{width:84,height:84,borderRadius:24,backgroundColor:'#FFFFFFB0',alignItems:'center',justifyContent:'center'},label:{fontSize:17,fontFamily:'NunitoSans_800ExtraBold',color:palette.ink,textAlign:'center'},panel:{padding:16,borderRadius:20,backgroundColor:'white',gap:12},action:{padding:14,minHeight:48,borderRadius:14,backgroundColor:'#FFB84D'}});
