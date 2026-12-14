# LC2.6 responsive foundation

Native app targets Android and iOS phones and tablets. The existing responsive website remains a separate frontend sharing the backend, accounts, entitlements, curriculum and progress. Parent web access is required; learner web scope is undecided.
Logical width rules: <340 one column, 340–599 two, 600–899 three, >=900 four. Large accessibility text uses one column. Learning Centre measures its grid and caps content width at 1100. Heading stacks for narrow widths or enlarged text. Navigation accounts for bottom safe-area insets. Existing background cover cropping and mascot art are preserved.
CI already exports both Android and iOS and runs node tests. Geometry tests are not rendered UI tests. Physical Android, tablet, landscape, bilingual and accessibility verification remain required. Home and other screens need the LC2.7 audit. No native binary or website redesign is delivered by this milestone.
