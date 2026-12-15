// Asset gate: replace the nulls with static requires after the two exact approved crops are uploaded.
// Do not show an incomplete newspaper or substitute a generic illustration.
export const newspaperArtwork = Object.freeze({ boardEn: null, bottleGarden: null });
export const newspaperReady = Boolean(newspaperArtwork.boardEn && newspaperArtwork.bottleGarden);
