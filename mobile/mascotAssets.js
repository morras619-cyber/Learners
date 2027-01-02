const poses = {
  lion: {
    full: require("./assets/mascots/optimised/lion.webp"),
    neutral: require("./assets/mascots/optimised/lion-neutral.webp"),
    excited: require("./assets/mascots/optimised/lion-excited.webp"),
  },
  rhino: {
    full: require("./assets/mascots/optimised/rhino.webp"),
    neutral: require("./assets/mascots/optimised/rhino-neutral.webp"),
    excited: require("./assets/mascots/optimised/rhino-excited.webp"),
  },
  elephant: {
    full: require("./assets/mascots/optimised/elephant.webp"),
    neutral: require("./assets/mascots/optimised/elephant-neutral.webp"),
    excited: require("./assets/mascots/optimised/elephant-excited.webp"),
  },
  fox: {
    full: require("./assets/mascots/optimised/fox.webp"),
    neutral: require("./assets/mascots/optimised/fox-neutral.webp"),
    excited: require("./assets/mascots/optimised/fox-excited.webp"),
  },
  giraffe: {
    full: require("./assets/mascots/optimised/giraffe.webp"),
    neutral: require("./assets/mascots/optimised/giraffe-neutral.webp"),
    excited: require("./assets/mascots/optimised/giraffe-excited.webp"),
  },
  owl: {
    full: require("./assets/mascots/optimised/owl.webp"),
    neutral: require("./assets/mascots/optimised/owl-neutral.webp"),
    excited: require("./assets/mascots/optimised/owl-excited.webp"),
  },
  panda: {
    full: require("./assets/mascots/optimised/panda.webp"),
    neutral: require("./assets/mascots/optimised/panda-neutral.webp"),
    excited: require("./assets/mascots/optimised/panda-excited.webp"),
  },
  penguin: {
    full: require("./assets/mascots/optimised/penguin.webp"),
    neutral: require("./assets/mascots/optimised/penguin-neutral.webp"),
    excited: require("./assets/mascots/optimised/penguin-excited.webp"),
  },
  rabbit: {
    full: require("./assets/mascots/optimised/rabbit.webp"),
    neutral: require("./assets/mascots/optimised/rabbit-neutral.webp"),
    excited: require("./assets/mascots/optimised/rabbit-excited.webp"),
  },
  zebra: {
    full: require("./assets/mascots/optimised/zebra.webp"),
    neutral: require("./assets/mascots/optimised/zebra-neutral.webp"),
    excited: require("./assets/mascots/optimised/zebra-excited.webp"),
  },
};
export const buddies = Object.fromEntries(
  Object.entries(poses).map(([id, pose]) => [id, pose.full]),
);

// Resolve by the existing full-body image source, preserving the selected companion.
export function mascotExpression(source, expression = "full") {
  const pose = Object.values(poses).find((item) => item.full === source);
  return pose ? (Object.hasOwn(pose, expression) ? pose[expression] : pose.full) : source;
}
