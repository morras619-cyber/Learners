import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Circle, Path, G } from "react-native-svg";
// Equal wholes, clockwise from twelve. The same keyed wedge moves between circles.
const point = (cx, r, a) => [cx + r * Math.sin(a), 56 - r * Math.cos(a)];
export default function Sectors({ frame, next, t }) {
  const models = frame.comparisonObjects ?? frame.objects;
  const liquid = models[0].kind === "liquid";
  const width = 112 * models.length;
  const wedges = [];
  const bases = models.map((o, row) => {
    const cx = 56 + 112 * row;
    const slots = o.slots.map((piece, i) => {
      const angle = (2 * Math.PI) / o.parts,
        start = angle * i;
      const target = o.id + ".part." + i;
      const active = frame.action.from === target;
      const role = frame.attention.find((g) => g.targets.includes(target))?.role;
      const focus = role === "focus",
        hold = role === "hold";
      const d = liquid
        ? "M" + (cx - 35) + " " + (102 - (92 * i) / o.parts) + " h70 v-" + 92 / o.parts + " h-70 Z"
        : "M" +
          cx +
          " 56 L" +
          point(cx, 46, start).join(" ") +
          " A46 46 0 0 1 " +
          point(cx, 46, start + angle).join(" ") +
          " Z";
      const [x, y] = point(cx, 30, start + angle / 2);
      if (piece)
        wedges.push(
          <G key={piece} onPress={active ? next : undefined}>
            <Path
              d={d}
              fill={hold ? "#E3D9FF" : focus ? "#FFCE55" : liquid ? "#48BDEC" : "#F29E38"}
              strokeDasharray={hold ? "4 2" : undefined}
              stroke={hold ? "#70529A" : focus ? "#824100" : "#FFF5CE"}
              strokeWidth={hold || focus ? 3 : 1.5}
            />
            {!liquid && <Circle cx={x} cy={y} r={5} fill="#BB412B" />}
          </G>,
        );
      return (
        <Path
          key={target}
          d={d}
          fill={liquid ? "#E9F8FF" : "#FFF4D6"}
          stroke="#B5986E"
          strokeWidth={1}
        />
      );
    });
    return (
      <G key={o.id}>
        {liquid ? (
          <Path
            d={"M" + (cx - 37) + " 8 v96 h74 v-96"}
            stroke="#075353"
            strokeWidth={3}
            fill="none"
          />
        ) : (
          <Circle cx={cx} cy={56} r={51} fill="#BA672B" />
        )}
        {slots}
      </G>
    );
  });
  return (
    <View>
      <Svg width="100%" height={152} viewBox={"0 0 " + width + " 112"}>
        {bases}
        {wedges}
      </Svg>
      <View style={styles.labels}>
        {models.map((o) => (
          <Text key={o.id} style={styles.name}>
            {o.label + " · " + o.slots.filter(Boolean).length + "/" + o.parts}
            {frame.action.from?.startsWith(o.id + ".") ? " · " + t("Move", "Skuif") : ""}
          </Text>
        ))}
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  labels: { flexDirection: "row" },
  name: { flex: 1, textAlign: "center", color: "#075353", fontFamily: "NunitoSans_700Bold" },
});
