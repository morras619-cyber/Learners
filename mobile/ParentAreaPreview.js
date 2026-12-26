/**
 * The parent area with a made-up family, for a preview build only (EXPO_PUBLIC_PREVIEW_TOOLS=1).
 * Only DiaryPreviewLauncher.js opens it, and no store build contains that file.
 */
import React from "react";
import ParentArea from "./ParentArea";
const { sampleParent } = require("./parentSample.cjs");
const source = sampleParent();
export default function ParentAreaPreview({ onClose }) {
  return <ParentArea source={source} sample onClose={onClose} />;
}
