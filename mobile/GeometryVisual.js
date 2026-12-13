import React from "react";
import { View, Text } from "react-native";
const { shapes, anglePoint, edges, sideLabels, transformPoints } = require("./visualGeometry.cjs");
const ink = "#193C38";
const teal = "#105B56";
const coral = "#E98270";
function Segment({ a, b, color = ink, thickness = 2 }) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  return <View style={{ position: "absolute", left: a[0], top: a[1]-thickness/2, width: Math.hypot(dx,dy), height: thickness, backgroundColor: color, transformOrigin: "left center", transform: [{rotate: Math.atan2(dy,dx)*180/Math.PI+"deg"}] }} />;
}
function Outline({ points, color = ink }) {
  return edges(points).map(([a,b],i)=><Segment key={i} a={a} b={b} color={color} />);
}
function Mark({ x,y,color=ink }) {
  return <View style={{position:"absolute",left:x-3,top:y-3,width:6,height:6,borderRadius:3,backgroundColor:color}} />;
}
function Frame({ children, width=240, height=190 }) {
  return <View style={{width,height,alignSelf:"center",position:"relative"}}>{children}</View>;
}
function Ring({ color=ink, thickness=2 }) {
  return <View style={{position:"absolute",left:35,top:15,width:130,height:130,borderRadius:65,borderWidth:thickness,borderColor:color}} />;
}
export default function GeometryVisual({ v }) {
  if(v.kind==="shape"){
    if(v.shape==="circle")return <Frame width={200} height={160}><Ring color={teal}/></Frame>;
    const points=shapes[v.shape];
    if(!points)return null;
    return <Frame><View style={{position:"absolute",left:20,top:15,width:200,height:160}}>
      <Outline points={points} color={teal}/>
      {v.shape==="rightTriangle" && <><Segment a={[40,130]} b={[55,130]}/><Segment a={[55,130]} b={[55,145]}/></>}
      {sideLabels(v.shape,v.sideLabels).map(({label,x,y},i)=><Text key={i} style={{position:"absolute",left:x-28,top:y-9,width:56,textAlign:"center",fontSize:12,color:ink}}>{label}</Text>)}
    </View></Frame>;
  }
  if(v.kind==="angle"){
    if(!Number.isFinite(v.degrees)||v.degrees<0||v.degrees>360)return null;
    const origin=[100,80], end=anglePoint(v.degrees);
    const points=Array.from({length:Math.max(2,Math.ceil(v.degrees/8)+1)},(_,i)=>anglePoint(v.degrees*i/Math.max(1,Math.ceil(v.degrees/8)),24));
    return <Frame width={200} height={160}>
      <Segment a={origin} b={[165,80]} thickness={3}/><Segment a={origin} b={end} thickness={3}/>
      {v.degrees===90?<><Segment a={[116,80]} b={[116,64]} color={coral}/><Segment a={[116,64]} b={[100,64]} color={coral}/></>:points.slice(1).map((p,i)=><Segment key={i} a={points[i]} b={p} color={coral}/>)}
      <Mark x={100} y={80}/>
    </Frame>;
  }
  if(v.kind==="circle"){
    if(!["centre","radius","diameter","circumference","chord"].includes(v.part))return null;
    const line=v.part==="radius"?[[100,80],[146,34]]:v.part==="diameter"?[[35,80],[165,80]]:v.part==="chord"?[[44,112],[156,112]]:null;
    return <Frame width={200} height={160}><Ring color={v.part==="circumference"?coral:ink} thickness={v.part==="circumference"?5:2}/>{line&&<Segment a={line[0]} b={line[1]} color={coral} thickness={4}/>}<Mark x={100} y={80} color={v.part==="centre"?coral:ink}/></Frame>;
  }
  if(v.kind==="transform"){
    if(!["translation","rotation","reflection"].includes(v.move))return null;
    const {before,after}=transformPoints(v.move);
    return <Frame width={230} height={170}><Outline points={before} color={teal}/><Outline points={after} color={coral}/>
      {v.move==="reflection"&&Array.from({length:13},(_,i)=><Segment key={i} a={[115,20+i*10]} b={[115,25+i*10]} color={ink}/>)}
      {v.move==="rotation"&&<Mark x={95} y={120} color={coral}/>}
      {v.move==="translation"&&<><Segment a={[80,60]} b={[128,80]} color={coral}/><Segment a={[128,80]} b={[118,68]} color={coral}/><Segment a={[128,80]} b={[113,82]} color={coral}/></>}
    </Frame>;
  }
  if(v.kind==="lines"){
    const arrow=(x,y,dir)=><><Segment a={[x,y]} b={[x-12*dir,y-7]}/><Segment a={[x,y]} b={[x-12*dir,y+7]}/></>;
    if(v.lines==="parallel")return <Frame width={200} height={120}>{[35,90].map(y=><React.Fragment key={y}><Segment a={[20,y]} b={[180,y]}/>{arrow(180,y,1)}{arrow(20,y,-1)}</React.Fragment>)}</Frame>;
    if(v.lines==="perpendicular")return <Frame width={200} height={150}><Segment a={[20,120]} b={[180,120]}/><Segment a={[100,15]} b={[100,120]}/><Segment a={[100,104]} b={[116,104]} color={coral}/><Segment a={[116,104]} b={[116,120]} color={coral}/></Frame>;
    if(!["segment","ray","line"].includes(v.lines))return null;
    return <Frame width={200} height={80}><Segment a={[30,40]} b={[170,40]}/>{v.lines==="line"?arrow(30,40,-1):<Mark x={30} y={40}/>} {v.lines==="segment"?<Mark x={170} y={40}/>:arrow(170,40,1)}</Frame>;
  }
  return null;
}
