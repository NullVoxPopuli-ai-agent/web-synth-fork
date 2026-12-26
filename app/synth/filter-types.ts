/** The names of the filters, as Serum 2 writes them */
const signs = ["P", "N"];
const cuts = ["", "L6", "H6", "HL6"];

export const FILTER_TYPES: readonly string[] = [
  ...["MgL6", "MgL12", "MgL18", "MgL24"],
  ...["LadderMg", "LadderAcid", "LadderEMS", "DirtyMg", "ZDF_A", "French", "German"],
  ...["L6", "L12", "L18", "L24", "H6", "H12", "H18", "H24"],
  ...["B12", "B24", "P12", "P24", "N12", "N24"],
  ...["LH6", "LH12", "LB12", "LP12", "LN12", "HB12", "HP12", "HN12"],
  ...["BP12", "BN12", "PP12", "PN12", "NN12"],
  ...["LBH12", "LBH24", "LPH12", "LPH24", "LNH12", "LNH24", "BPN12", "BPN24"],
  ...["Comb", "Flange"].flatMap((kind) =>
    cuts.flatMap((cut) => signs.map((sign) => `${kind}${cut}${sign}`)),
  ),
  "Comb2",
  ...["Phase12", "Phase24", "Phase36", "Phase48", "Phase48L6", "Phase48H6", "Phase48HL6"].flatMap(
    (kind) => signs.map((sign) => `${kind}${sign}`),
  ),
  ...signs.map((sign) => `FlangePhase12HL6${sign}`),
  ...["LEQ6", "LEQ12", "BEQ12", "HEQ6", "HEQ12"],
  ...["RM", "RMT", "SampHold", "SampHoldN"],
  ...["Combs", "Allpasses", "Reverb1", "Diffuser"],
  ...["FormantONE", "FormantTWO", "FormantTWB"],
  ...["BandReject", "ADD_BASS", "DJMixer", "PZ_SVF"],
  ...["DistComb1LP", "DistComb1BP", "DistComb2LP", "DistComb2BP"],
  ...["Scream", "Scream3LP", "ScreamBP", "Wsp", "Exp", "ExpBPF"],
];

export const FILTER_GROUPS: readonly [label: string, test: RegExp][] = [
  ["Ladder", /^(MgL|Ladder|DirtyMg|ZDF|French|German)/],
  ["Low / high / band", /^[LHBPN]\d+$/],
  ["Two filters", /^[LHBPN]{2}\d+$/],
  ["Morph", /^(LBH|LPH|LNH|BPN)\d+$/],
  ["Comb and flange", /^(Comb|Flange(?!Phase)|DistComb|Allpasses)/],
  ["Phase", /Phase/],
  ["EQ", /EQ\d/],
  ["Misc", /./],
];
