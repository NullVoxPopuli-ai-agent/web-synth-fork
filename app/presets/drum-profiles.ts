export interface Profile {
  seconds: number;
  tones: number[];
  picture: string;
}

export const THIN_CRASH: Profile = {
  seconds: 2.4,
  tones: [
    120, 158, 257, 386, 420, 457, 481, 546, 564, 638, 678, 747, 773, 797, 834, 856, 889, 928, 950,
    1047, 1092, 1130, 1221, 1262, 1312, 1386, 1518, 1566, 1678, 1703, 1743, 1761, 1783, 1872, 2016,
    2182, 2245, 2286, 2383, 2608, 2786, 2960, 3132, 3289, 3367, 3483, 3578, 3698, 3816, 3931, 4070,
    4468, 4608, 5366, 5506, 5555, 5696, 5972, 6126, 6672, 6902, 7191, 7526, 7610, 7688, 8095, 9088,
    9212, 9422, 10063, 10453, 11280, 11725, 12121, 12636, 13610, 14111, 14515, 14869, 15048, 16889,
  ],
  picture:
    "kdcc74b9b645556342210000 lfee83caa105554432320001 mffgcd6b9833010000000000 njgihggfecb6541101100002 olhjeddbfffecbdedb7bcdc6 phlgceebdb98666433332320 oalghiacaa35544331100002 okkjhgdecccbaba998877779 rvsrqkmmqpnonooooommmmml wzuwwvvwuuwtussrrrrqqonl wwwwwtvttssssqoooonmklii vrssrqqopoponmmmmmllklig ttqsqrnppmolmnmllkkjhihe vqqpoonnoomnmmllkkjhiffc vsqrpmrqrrpnoponnnkkjihe qopoomnmnmmmllmmlklijiie tqoqqrssrqrrqqqoonnmllif tsssrsssssssrrqqppnmlljf wwwvwvvvvuutttssrqoolljf uvuuuustttsrqqqponmliifc xvvvutssssrrqqoonmkkigd9 xwvuvutsssrrqponmlkigda5 xuutttsssrqqponlkigec850 utsrrsrqqponmljihfda7410 qqrqpoonmlkkihfda8532210",
};
export const DARK_CRASH: Profile = {
  seconds: 2.6,
  tones: [
    78, 121, 168, 192, 215, 238, 274, 316, 385, 418, 483, 531, 588, 619, 655, 719, 753, 776, 888,
    914, 988, 1032, 1070, 1240, 1299, 1322, 1392, 1434, 1506, 1635, 1720, 1743, 1856, 1913, 1939,
    2019, 2202, 2474, 2524, 2547, 2579, 2609, 3137, 3288, 3333, 3480, 3515, 3523, 3553, 4308, 4349,
    4400, 4480, 4543, 4980, 5208, 5331, 5664, 5873, 5939, 6026, 6679, 7095, 7416, 7553, 7704, 7851,
    8970, 9127, 9698, 9846, 9944, 11181, 11431, 11730, 11909, 13766, 14195, 14537, 14692, 15030,
    15603,
  ],
  picture:
    "iikijijicgbaa64596183439 jjljjhjjijjijjhijhighhhf jjmjgijidcdd9ca9dba59abc kklkihhcgfedadedbbc9a695 kljlkmkmmmmllkkllkijiggd lklijmkllllkffgghfdfeccc llkilnpolkmkkkkkkhhfffeb loopomklljljjihhigffbccb joprqqmmnnmkjkihiiggfedb gvtvvwsttrpprrppmnlkmjie lwxvzyyywwutstsrrrpomlkg ntsuttssrrrqppoomlmjiggb gqrtsrsrqqpppnnomkjjhgfd jonrsstsroppppooolklljhf lmmqoqqttsrrsqqqsqnonmke kpqqopsrsrtuttsrqnopmkie kppprqsssuuuutssrrpnmkhe noqssttsuuuvvuuusrsomkhd psrtuttttuuvvututrqnljhc osrsuusrststtttsrqomkgd8 ppqrrrrrsrqrrrqpooljfc72 qqqpqoooonnmmmmkkhfda510 onoonnmmmlkiihhgdcb63000 mlmlkkjihgfecba753211100 ijjiihgfeca8643211212211",
};
export const CLASH: Profile = {
  seconds: 2.6,
  tones: [
    220, 427, 483, 510, 565, 599, 790, 829, 855, 913, 1056, 1081, 1108, 1113, 1170, 1199, 1263,
    1288, 1432, 1464, 1568, 1600, 1747, 1778, 1843, 1876, 1898, 1922, 2442, 2481, 2574, 2714, 2763,
    3256, 3345, 3424, 3471, 3501, 3729, 3798, 3833, 4078, 4387, 4451, 4782, 5094, 5161, 5457, 5726,
    5776, 6135, 6302, 6980, 7409, 7483, 7607, 8231, 8413, 8959, 10251, 10714, 10935, 11162, 11618,
    11713, 12048, 12282, 12400, 14141, 14487, 14943, 15129, 15580,
  ],
  picture:
    "fpmficfbbcedgfcc76673475 gqlfgbgdd78digdb87663254 grjeh8if9aa7687646565631 iskdggifd9b9887786255642 ktlcgifccedcdebb85445434 luvojigfecdcca6744345343 nvznkklhggddcb8997866542 otyqsopkmkhihhjgigfeedec optpsttqooqnkihfggdedcb8 lourttsvvurponnnlljiifgc gnsprttssrpoonmmljhfgefe jnqsrrqrrrspnllkjihgfccb llrrtrqpopnonkihihfdcb98 nnqrttuwtqtrqonnmkjhedb9 lnpqrssrsrpqnlmmmigddbb7 joruvwxwvttssqpmlkihfda7 kortuwtvxvvutspomkiigdd9 iptttwwwwvvuvuqomkjhfca6 jovuvvvvwwwvvtrpmljhfcb8 jotvtstuuuttsrpoljgfcb83 lpwvvututtsrrpnljhhdb861 kovuutttssqppnlkigec9420 kpwvvuvttsrponkheca63000 nryywuvtqpolkifc86400000 nqwxurtqnlkihfc832000000",
};
export const CHOKED: Profile = {
  seconds: 0.7,
  tones: [
    69, 70, 216, 424, 483, 513, 562, 601, 707, 836, 906, 929, 964, 1065, 1089, 1191, 1215, 1267,
    1291, 1388, 1406, 1431, 1456, 1487, 1748, 1778, 1842, 1870, 1893, 1916, 2452, 2487, 2549, 2577,
    2769, 3337, 3376, 3415, 3461, 3505, 3543, 3780, 3830, 3861, 4370, 4460, 4802, 5112, 5350, 5585,
    5593, 6082, 6215, 6688, 7006, 7533, 7902, 8243, 8357, 8816, 9097, 9729, 9866, 10243, 10742,
    11599, 11851, 11990, 12416, 13069, 14175, 14464, 14601, 14763, 15189,
  ],
  picture:
    "ljlrlljfgbadhhhcb6 mkmsmkiegbcgikjbb5 mlmtnhhdddecaaaa73 npmvnjffecdefifd83 oqmwnkaeecddccb841 psmxtkehkheccda961 qvpyxnillkieddfg80 rwqyxqmljkjjjhhga0 swuvtwrsrrssnlljd4 stnsttswvttsqqqog9 rmotrrsrsqqrrrqme7 nnpusvtppprssqplf6 kmrustnporqoqpmlf6 loousvtrrrrquqppg6 moqqsuqprspsspnnfa mnqqsussssttuutph8 imotuvttusuvstrng7 koqtvvtuutwuvxtoh7 hostvwvwvvvyvwuph6 opstvvutstrstsrpf5 ppputtvuttssrqple3 onquuvutssrrqpnlf2 noruvwwuttrrqomi90 lrtwzyxvsrqonljf30 lruxxyxtpnmlklka00",
};
export const SUSPENDED: Profile = {
  seconds: 2.8,
  tones: [
    110, 130, 174, 175, 220, 272, 328, 372, 431, 462, 576, 597, 658, 743, 768, 798, 846, 885, 910,
    933, 956, 1033, 1136, 1165, 1191, 1260, 1367, 1472, 1495, 1620, 1730, 1759, 1761, 1835, 1868,
    1901, 1942, 2337, 2358, 2455, 2538, 2562, 3129, 3233, 3272, 3352, 3410, 3608, 3669, 3876, 3922,
    4085, 4527, 4569, 4668, 5037, 5417, 5613, 5871, 5941, 6574, 6654, 7134, 7254, 7599, 8405, 8580,
    9184, 9294, 9666, 10143, 10510, 11221, 11777, 12033, 13832, 14062, 14094, 14597, 14736, 15693,
    16365,
  ],
  picture:
    "jjjhgcb35000446bhjd60d84 kijeeb9950003537ega30c56 legjihghcbaaacc9ei94bba9 mkkmkklkkkjkjjjijlhhhhgc nmlmiijiihifeefdfgbaaa78 oplmmlljjjjjijjhhhfedeca prpnlljjklljijigfgecbcbb prwxvuwvvvtrsrsqponmoolk pwxxuvxvttutsrqppooonkkj qxyxywwxwwwwttsqsrrpnnpm ovzwuxuwvuvvtvssqrqpqnom ksrquttrssqqpppqprpnmnlj mvtvvvusqssrsqqqrqpopmmk qqsrssttsssrqrqqppponnmi rqqprrrrrtqqrqrrpnnmmkjg sprttrttturssssttsroponk spstvuvwwuuvvvvvuutsrqpl vtwxzyyyxxxxxxxwvvvtrqol tqqtuvwwwwxwwwwwvuvrqqol oppsuwwxyxyxxyxwywussqnj knoorttvuvxywvuttsrpmlie ikjmopqsruutsstsrqomjhfa hkjiiiklnnpopppponmihd95 gomkiijjkmmnnnnlljjgd934 hmhfdefghjjllljjmhiea914",
};
export const HEAVY: Profile = {
  seconds: 2.8,
  tones: [
    114, 212, 272, 288, 327, 381, 406, 440, 536, 556, 597, 626, 742, 765, 821, 844, 881, 913, 983,
    1049, 1086, 1110, 1145, 1176, 1216, 1321, 1472, 1552, 1594, 1685, 1709, 1783, 1906, 2077, 2131,
    2203, 2219, 2260, 2363, 2418, 2739, 2798, 2825, 2880, 3404, 3451, 3713, 3937, 3978, 4238, 4425,
    4608, 4664, 4726, 4847, 4954, 5654, 5770, 6270, 6601, 6704, 7340, 7403, 7662, 7800, 8750, 9266,
    9844, 10181, 10568, 10925, 11462, 12013, 12510, 13048, 13433, 14119, 14271, 14424, 14655, 15140,
  ],
  picture:
    "jold9ceeb86466bfhhd2df5c knkeadfcb850117bdd909b19 likf9deda8a2437764113305 miigbegfebccddfgfd9abb83 nigfdde66332001102401005 oniljhidbda7425533605307 osqnnnnoljkjkjihghhheeea osrsqppqnnnlljjiiggdedca nvvwvuvvvsqqpnnpkkjiggd9 purutssrrqoonmmmjjiihgeb ttwwtstrtsustsrqppnnmmlg wvxywxtvututrssssqpoonlj wstvsqsrrpqqrqoqqnmlmkhg uttttssstussqqqppoomllkh wssstttttsrqqqrrqqpnnnlj vusttuuututtsrrqpoooomli urrtsttsttsttrrqqpnnnljh vttwywzzyzwxxxwwuutsqppk trstuvwxxwwwvvwuuusrppnl ppruuvvwxyyxxwwvutrqpnmh hnoqtuuvwwwvwvvuttrpnkje ejmprtuuwwvwvvutsrpnligb giijmoqstuuuuttsrpnlifb6 ekkjkoprttuuutrrqoljgc81 bgecdiklmnononlligfd9300",
};
export const CUP: Profile = {
  seconds: 2,
  tones: [
    66, 322, 349, 453, 489, 542, 572, 601, 623, 647, 680, 761, 785, 807, 851, 880, 906, 930, 955,
    1156, 1187, 1257, 1295, 1325, 1484, 1507, 1615, 1640, 1757, 1760, 1834, 1867, 1941, 2453, 2476,
    2513, 2537, 2562, 3130, 3179, 3266, 3357, 3413, 3814, 3885, 3921, 4088, 4133, 4566, 4673, 5037,
    5230, 5469, 5595, 6077, 6413, 6531, 6584, 7148, 7289, 7366, 8084, 8223, 9179, 9293, 9534, 9683,
    10256, 11253, 11370, 12238, 12474, 13682, 14187, 14308, 14458, 14620, 14886,
  ],
  picture:
    "f60000000000000000000000 g82000000000000000000000 ha3000000000000000000000 ic5110000000000000000000 jd6220000000000000000000 kb6300000000000000000000 nb8785132000000000000000 opnnnkommgmkijkijhfgefc9 ppjmllmhmjkkjiiiihggfeda rkklkkllllkklkkjjhggeeca rojmkjlkllkljkjjjihhhgfd smlhhgifghhhhggggggfeddb rnonmmmmlmmmlllkkkkjjihe mlkjikjijiihhhggfedccba9 mkffefgeffffefdddddccbb9 rnlmlllllkkjiggfeedccbb7 osrqrrqropoonnmmlkjhhfeb tutttttttrqqqpmnkkigedb8 uwuuuutssrqomnnlkhhfdb96 zwvurrqpqonmlkkjigddb873 ytsqpqpollljigfecb985300 rsqpnnmmlkihgfdca8741000 qqqpoomkjihgfdba86420000 svtrpomljigfeca853000000 psokifdb9742000000000000",
};
export const HIGH_BELL: Profile = {
  seconds: 2,
  tones: [
    272, 406, 437, 440, 536, 563, 598, 624, 743, 784, 830, 1084, 1113, 1145, 1174, 1472, 1551, 1601,
    1633, 1716, 2079, 2101, 2130, 2180, 2202, 2220, 2690, 2765, 2794, 2837, 3321, 3378, 3443, 3478,
    3570, 3941, 4221, 4381, 4425, 4436, 4614, 4808, 5155, 5399, 5654, 6593, 6647, 6804, 6940, 7200,
    7400, 7797, 8331, 8726, 9151, 9805, 10240, 10924, 11058, 11202, 11317, 11449, 11601, 12228,
    14239, 14439, 14651, 15751, 16674,
  ],
  picture:
    "i10000222004400000000000 j20000221000300000000000 k30000100000000000000000 l33000100000000000000000 m44000000000000000000000 nba833422000000000000000 pmmlkiijhe34410000000000 qppolmlkigbbed9673000000 rtrorpomlkgghd9943002000 tpmjommihhiggfeeddcba984 trqrrprqoqpnnmljjigffec9 uspmmppopopomomllmlikijd vrmjkjjighhggffeegfececb urmkmjmjkjkjiiihhggfeeca srpopnnnnmmmlmlllkkjjiig srpopoonnnmmmlllkjihgfd9 trmikhihgfeecceccba99974 vzzxwuutsrqoononnlkjigeb xzxwuuttrrqoonlljjigfdb7 xxvuutsrqponnmlkjigecb85 wwuusrqpnmlljjhgedba8520 twuttrqppnmmkkigeda85200 uwvvttsrqonlkihfdb852000 wywwtrpnlkigdb8410000000 uuroljfdb965310000000000",
};
export const PING: Profile = {
  seconds: 2.2,
  tones: [
    119, 166, 276, 315, 349, 352, 424, 446, 474, 509, 549, 564, 595, 644, 678, 742, 789, 847, 878,
    898, 929, 1065, 1088, 1157, 1192, 1221, 1259, 1283, 1423, 1515, 1595, 1652, 1697, 1793, 2018,
    2047, 2072, 2213, 2361, 2403, 2485, 2529, 2584, 3089, 3237, 3330, 3443, 3490, 3547, 3686, 4010,
    4373, 4423, 4566, 4690, 4796, 4864, 5588, 5799, 5958, 6071, 6994, 7098, 7213, 7438, 8290, 8782,
    9045, 9578, 9745, 10085, 10492, 11202, 11527, 11894, 12688, 13089, 14117, 14305, 14738, 15110,
    15941,
  ],
  picture:
    "fb97a7242200000000000000 gdb9c8363511000000000000 hecad8473300000000000000 ide9ecbb8752511000000000 jcf8e9ab7854231000000001 jgbcca9b6825344444436653 lccdc9a9b788778765665654 ljiklmlnomkhjjgiggfdbb96 ojmpqnmmonooonmmkhjhiige pnmpooonpnnmmlkljjkjjjge qnspnlonlnnklllkkjkjjjhd pnpqmnppnmpnnnmnlkjiihhf gmmkjjhiiigghggggffeebb8 rolkknollllkjjjiihhgfdca qmkljlkjljjjkjjjiiggfec9 plmkkjljmlllljkkkjhheec9 rooooonoonmlmllkkjiffdb7 spppqppqqoonnmllkihgdca5 tqppqqpooonnlmkjigfdb851 wttstttrrrpnnmkjihec9520 zustussqqppnmljigdb84000 ztsssqqpponmkigfc9630000 wsrrrqppomlkigec85100000 srrqqppomlkigda630000000 rrqpomlkhfdb851000000000",
};
export const DRY_RIDE: Profile = {
  seconds: 2,
  tones: [
    121, 164, 319, 344, 357, 383, 424, 463, 534, 562, 589, 621, 796, 849, 879, 888, 918, 1011, 1173,
    1227, 1252, 1324, 1426, 1556, 1624, 1712, 1749, 1769, 1799, 1845, 1953, 2085, 2246, 2401, 2436,
    2598, 2735, 3157, 3188, 3242, 3346, 3484, 3553, 3653, 3728, 4031, 4245, 4711, 4969, 5061, 5104,
    5240, 5989, 6166, 6228, 6312, 6453, 7455, 7657, 7780, 7874, 8038, 8944, 9053, 10115, 10219,
    10451, 11491, 11809, 11951, 12420, 12701, 14084, 14273, 14500, 14761, 15142,
  ],
  picture:
    "9cbbadbde000000000000000 adbbba0a9300000000000000 bebac9985400000000000000 cddcbdcbaa61000002000020 dbedbbab9732300101000000 edb9ab386341000001010000 hfacdc858897665554444432 ikkhkhcbbcedcfgeccdbba96 kjnjmmknoopponkklljghggc mjkgiiiklihkghgghggffdcb nkjjmhhggfgefeeeffeeddcb ommkmjkilmjljkjkkjhfgdcb nmlfjhfgfgfdeeffecbbac9a oljgghhhhggehggffeefcdd7 oiijkjkjkkijkjjiiiiihgfc mhkhihgghgghhhhghihihgfc oljikjjhgihhhhhgfgggecaa nmnnnmlmmlllllkkkjihgfeb qonnmlkkjjjjjjjihhgfeed9 rrqsrqqqpoonmllkjjhgfec9 urppoooonnnmmllkjjihfdb8 wstsrrqppponmmllkihfec95 zssrrqqqoonnnmljigeda840 ysrrqpponnlkjhfdca751000 trpmmkigec97643200000000",
};
export const BOWED: Profile = {
  seconds: 4,
  tones: [
    67, 85, 119, 163, 281, 345, 411, 439, 440, 492, 553, 571, 653, 739, 761, 843, 877, 881, 931,
    955, 1040, 1077, 1150, 1262, 1316, 1359, 1384, 1463, 1507, 1596, 1643, 1757, 1782, 1819, 1876,
    1926, 2075, 2232, 2360, 2392, 2418, 2559, 3096, 3196, 3238, 3288, 3322, 3682, 3739, 3827, 3890,
    4100, 4504, 4545, 4666, 5012, 5253, 5724, 5823, 5999, 6253, 6961, 7195, 7279, 7756, 8071, 8468,
    9435, 9694, 10568, 10827, 10995, 11269, 11370, 11832, 12790, 13842, 14299, 14415, 14600, 15300,
    15697,
  ],
  picture:
    "85305100022153155779245a 95206110333133054458164a a62263015213101424653bca a64344024354435577987efc b021100000454436cabb730d b20000000002137ad6c705be g300000013558bdgifea89dg h6587742478abeimppnmootr moonnnmmnooopppqsruqonpm pkjjkgfgfdeajmontqtqlpql pqqqqrrrrqqrstvxwwttrmqj iddeefghiklmmoqtvvusrnql ffhhffffgkilkoqsuuwxyzxs e99babdeggfgiihopssstsso ddeed6878afjjmorurpppool bjjjkijkjiklnoquwwvvvxwt hiigfgggghjjlkkruuuwwtur nmkiiiijklmloopuwyxxxxtq jijjigggikklllntvwxwuvtq mnnlnlkijklkjlnsuvwwvuto gfefedcccghfdekoqrrrqonj cbccaa999bcbabcglmnmkkib cba9a9999aba9abchfiihhf9 cbbbaa999bcbabcbfdfedec9 caa999999abaaaaacbccbbb8",
};
export const FINGER: Profile = {
  seconds: 2.4,
  tones: [
    60, 73, 120, 150, 180, 207, 240, 277, 300, 342, 360, 420, 475, 507, 545, 577, 735, 761, 790,
    824, 917, 1033, 1101, 1222, 1245, 1270, 1319, 1380, 1456, 1481, 1515, 1553, 1739, 1979, 2102,
    2124, 2147, 2216, 2219, 2484, 2656, 2721, 2744, 3075, 3101, 3145, 3171, 3196, 4024, 4110, 4198,
    4286, 4371, 5060, 5138, 5222, 6632, 6704, 6758, 6822, 6895, 8196, 8715, 8847, 9189, 9293, 9367,
    10355, 10708, 11931, 12026, 12975, 13188, 13295, 14652, 14866, 15020, 15166, 15373,
  ],
  picture:
    "ejnjnnlnononoopppoppqppl ekmkoolnmkmkihjfkjhfigfi fkmlkkejgigjjhfikihhhhfe fjkkiijkkiigikijjkkkjjkg ffgkgiighffiffgggggeghhe edflkicgfgfgggiggfeggfgf fggfjgf9ghhffgfggfgehfgf fifihdcdfdefefeedfdeeefe hifiijihjhhhhhigigghihhg heddfdfdddddfeeecedcdede ggccefddeeeddeededdbcdeb ideedcfddedbdddddddccddc iebccaddceccddcccccddcdb jfecdccdbcceccdbcdcccbcb mhgbcccbbccccccccbcdcccb miiabccbccbbcccbbccbccba pljccdbccbbbcbbbcbccbcba twyxxxxuvvwutttrssqorqol uppfefdccbbbbbbcbcbcbcba wrpfffedcbbbbbbbbbbbbbba yyywwvswwwvsrprronkifdba xpogeedcbbbbbbbbbbbbbbb9 xyyyvstturonkfdbaaababa8 wyzxvutoonkgdbbbaaababa9 suusromigdbaaaaaaaaaaaa9",
};
export const TAM: Profile = {
  seconds: 3.6,
  tones: [
    138, 140, 201, 294, 318, 345, 350, 396, 418, 439, 452, 478, 535, 576, 650, 674, 718, 752, 812,
    845, 879, 880, 904, 965, 988, 1016, 1114, 1148, 1184, 1332, 1354, 1506, 1529, 1562, 1723, 1749,
    1803, 1845, 1876, 2021, 2081, 2236, 2329, 2426, 2516, 2625, 2849, 2911, 2950, 2987, 3073, 3520,
    3802, 3841, 3879, 4289, 4551, 4613, 4730, 4942, 5047, 5628, 5712, 5850, 5899, 6007, 7144, 7282,
    7348, 7623, 7796, 8928, 9010, 9097, 9237, 9519, 11201, 11822, 12812, 13410, 13975, 14451, 14610,
    15009, 15314, 17591,
  ],
  picture:
    "jigb67715010209104102002 kkgc78755521359301233233 kmnkghhbc765484304101006 npttssrqnmlklhkgiheffdcc ortuuuttrqoppnqmoolmjjdd pqmqohponikijghhighefhgd svutqoookjkjhfghgffbbgee tuzyuywwuvwuuutssrsononi tvxwwxvvvwtuuwwvtuursprn tsvxywxyyyywvvtsrspqnolk qtttuuttusrqqpqssqppnmmj nnqomssstsssspqqqooonkkg mqppsrrrstsrrtoopponmjjg lomooqrrsqsttqqqqppnpnlk immnoqrrrqssqqrpopqllljf ehikmoqqrstutssqqopokkie bcdhjlooppqrrqqqponmkigc 799cfhmmnpqqqrrqoomljhda a72579fijlmnnoonmljigda7 963325adfhjkllllkheca717 563210379ceghhigeea63006 452000000247988743000006 410000000000000000000005 200000000000000000000005 000000000000000000000005",
};
export const HAT: Profile = {
  seconds: 0.22,
  tones: [
    139, 174, 194, 343, 369, 440, 551, 554, 602, 713, 745, 918, 966, 1277, 1310, 1332, 1359, 1395,
    1397, 1425, 1542, 1613, 1709, 1876, 1960, 2017, 2066, 2088, 2218, 2366, 2406, 2517, 2737, 2908,
    2967, 3159, 3184, 3239, 3562, 4159, 4205, 4282, 4377, 4578, 4785, 5479, 5530, 5583, 5804, 5890,
    6275, 6438, 6720, 7468, 7655, 7778, 8473, 8851, 9213, 9305, 9891, 10401, 10544, 11194, 11452,
    11773, 12154, 12253, 15368, 15690, 16057, 16284, 17030,
  ],
  picture:
    "ikikjicfkhceca9673 jljkkidgkiegecacd4 kmklljeglkghfffgg7 lnlmmkejmjgjggfff8 momnnldkmjgkieceb7 nomnnmdmnkekkfgfb7 oqqrpooqmnegkfdge9 psssrqprmompnjjhg9 qttusrssnspqqpnjib qtuutrqmrrsqoonmje rtuuustsqqrrpnoljh opqpsmknkmnilihhgd ijkpmnkonolnliihhd loqqsrnroopoommkhd qqopssrutpqppomlhe rrprpsqrrturrqomkd pnmopponlooolmkjhc qrrroqqsrurtqppmjg vvtsqqvvuuutssrpnf prtvvwwvvwuvutrqmi vvvvyyxxwywxwusqnh tvvwvxwwwxwvvutqnh rtvwvxvvwxxxvutroh uwwwxxxzxyxxxvusoh svwxyxxyywwxwvurnd",
};
export const LOOSE_HAT: Profile = {
  seconds: 0.75,
  tones: [
    139, 186, 346, 430, 553, 554, 602, 661, 706, 795, 922, 967, 989, 1271, 1294, 1320, 1345, 1377,
    1406, 1434, 1458, 1539, 1617, 1873, 2004, 2027, 2078, 2217, 2218, 2245, 2287, 2320, 2365, 2941,
    3187, 3222, 3252, 3330, 3563, 3780, 4111, 4155, 4256, 4597, 5001, 5063, 5483, 5581, 5819, 5936,
    6287, 6374, 6453, 7297, 7457, 7780, 8261, 8487, 9251, 9620, 10393, 11019, 11128, 11451, 11770,
    12162, 12645, 12798, 14165, 15378, 15733, 16271, 17512,
  ],
  picture:
    "ifb9hgdgha20095000 jgc9jhfiiba6372000 khc9kjgiha5bd85400 liibkifficacf73600 mjkclibhgdabd30000 njldkfkkhedfeb6000 opkkjlnjjghfddc200 prhmlprjjlnmkke810 qwsprrtprlonnkgc52 rwqpuputrommihga60 rqsustvttnnljhfa40 pnkomppmkkjigdb610 kmnnopmqopokjhe940 nsqqqlqosnpnmjh940 qrrtuvurrqromjfa50 poqqtttsuvrpmkhc73 oqqrppporqonliea50 pvvstuuutttrolhc83 suvuuwwxyxvtsokfc4 vwwxxywwwvvuqojea5 wwyyzxxxxywvsojf93 xxwwxxwxxwvuspjd70 vwyyyyyxxwwuspjc50 vyzzzyyyxywvspja10 wyyyyxywxwwvspg500",
};
export const OPEN_HAT: Profile = {
  seconds: 1.4,
  tones: [
    63, 143, 323, 411, 439, 440, 467, 491, 551, 556, 589, 611, 634, 716, 761, 794, 879, 924, 974,
    999, 1029, 1052, 1145, 1277, 1326, 1355, 1388, 1400, 1431, 1466, 1541, 1748, 1885, 1911, 1986,
    2016, 2083, 2220, 2296, 2370, 2514, 2621, 2973, 3069, 3176, 3230, 3327, 3558, 3780, 4094, 4161,
    4282, 4579, 4688, 4776, 5066, 5483, 5804, 5959, 6286, 6369, 6449, 7297, 7716, 8138, 8259, 8476,
    9619, 9890, 10432, 11017, 11142, 11451, 11783, 12255, 12457, 12839, 14161, 15093, 15309, 15685,
    16299,
  ],
  picture:
    "aecdfaaac2a4172000000000 bfdfhabbd0bb774300000000 bgegibc9fb9dcb5966400000 ckjhjhfffbfggb7cb8500000 cmlikiheiegdf74000100000 domlhjijhghecd75c5440000 fspnhhhkjhijhfecdee78472 gtqnnllljjkljiiffde9cca1 iuvuvutqqorrprnmnjljjjfc jquvuvvuttutsssqpnmlljhb kqqssvutsutqqqqqpnnmjjfa jpnlmnoomlklkijjihfcddc8 dinonqqqpqrqopmnnnmljigc lmqoopponqqqooonlnmiigd9 mnvvurssstqurrssqpoommke mquttrtttsstutrqrqnonnif lprqqsrrssssrprqoonmmkje mttttututtstttssrqqpomlh mruxxxwvtuwwwuuttsqppnlh pvxvvwxvwwwxxvvuttrqqpni quyxxxvwwvwvvuuuusrrpomi nuvxxwvwwwwwwvutssqppomi pwxxxxwwxvwvwvusssrpppmi qvyxyxwwwvwvuutrssroponi pxzxwwuvvttuuurprqpmonmg",
};
export const FOOT_HAT: Profile = {
  seconds: 0.28,
  tones: [
    349, 392, 549, 566, 706, 781, 922, 1104, 1329, 1356, 1392, 1397, 1419, 1726, 1919, 1982, 2005,
    2027, 2061, 2269, 2349, 2377, 2740, 2781, 3135, 3163, 3777, 4129, 4204, 4243, 4761, 4838, 5283,
    5468, 5548, 5854, 6318, 6749, 7004, 7169, 7521, 7854, 8043, 8691, 9202, 9520, 10525, 11000,
    11157, 11330, 11464, 12406, 12607, 13669, 14723, 15982, 16780, 17188, 17588,
  ],
  picture:
    "lnpsrnkrnlllied854 moqtsokspkmmjfgc33 nprutplsqknnkddb12 nqsvurotpimmjhg560 ortvvsquodjiifd655 psuwwtruqpnmnlged8 ptvxwusuttppopohjc ptwyxvttqssrolnljf quxzyuusspqpmmjigf ptvywmsrpolonkihda nrswulpqrnpmlkgfc7 lhmmqmkomnjiifddb9 lnllmjmllkjhjegdba mosssqqlopkiighdcb jnurtsspookihhgdb8 hkrpqvutrsmkjhgec9 hopnppppnmkiiggcb9 kmquuvsrpomljihec8 mqrvttvvsromlkhgda ptvvvvvutrqonljhec ntvxwyxwwsqpmljhfb qrvxvvwxvuronmkge9 suuxyyxwwusqoljfda tvuwxzxxxusqmkheb8 rtwyzyyxwtqnjge962",
};
export const SCRAPE: Profile = {
  seconds: 1.4,
  tones: [
    69, 71, 92, 110, 148, 207, 236, 273, 332, 349, 380, 430, 453, 494, 542, 572, 601, 654, 680, 753,
    784, 844, 880, 906, 947, 970, 1034, 1155, 1257, 1295, 1364, 1387, 1477, 1504, 1616, 1644, 1759,
    1819, 1850, 1941, 1974, 2185, 2335, 2358, 2476, 2537, 2601, 3107, 3204, 3244, 3322, 3418, 3619,
    3693, 3921, 3979, 4018, 4507, 4572, 4675, 4904, 5134, 5595, 6088, 6635, 6880, 6944, 7148, 7414,
    7723, 8198, 8753, 9194, 9683, 10224, 10778, 10889, 11325, 11825, 12075, 12839, 13039, 14110,
    14301, 14511, 15401, 15652,
  ],
  picture:
    "828344455772410111424432 828555456874003456425a25 938665305650220340021516 937453100000000011020006 a37230000000100000000006 a15001200000000000000007 a89000202000000000000008 a9abaccggiikkijjjhggeeda aaa8afhfijkjkjjjihhhhhhe cb9dcfhooopqqqppponmllki d9cffcknnoqrpqqpppppoopm e8bbcefknoooooopppponnnl b9begjklmppppppopoonnnmk fabacgillmnoonmmmmlmlljh kfgikjjlmoomkkllllklkmkh kilkmlnnpqpoopoooopommli lmlmnqqrssstssrsrrqrqppl oorqqtutuvvvvuuttsrrrrpk noooqstuvwwvwvtttsrqppnl oqoqrsvwxyywvuvuusrrqomi noopqsuwwxvvtsrqpponmkje illnorsuvwxwutrqponmjhea hjlloqsuvvwvusrqpnmkjfd8 jmoortvxzzzwurqolkjfb734 gllmpqtvwwwqkhfeaa942224",
};
export const SWELL: Profile = {
  seconds: 3.2,
  tones: [
    109, 163, 187, 218, 275, 335, 349, 382, 412, 435, 459, 488, 573, 599, 636, 762, 785, 806, 835,
    880, 881, 911, 933, 955, 988, 1133, 1189, 1257, 1295, 1367, 1413, 1484, 1506, 1618, 1760, 1834,
    1870, 1920, 2044, 2336, 2358, 2406, 2456, 2562, 3132, 3246, 3351, 3385, 3415, 3624, 3668, 3815,
    3885, 3919, 4530, 4570, 4614, 4666, 4707, 5614, 5685, 5837, 5952, 6577, 7156, 7252, 7581, 7680,
    7749, 9205, 9525, 11333, 14396, 14734, 14861,
  ],
  picture:
    "faa026442253295ed98ed57e gcc04744566679abfc5bb44b gddccf8589accchjhdbbcb6a jdeecj9ddigfgiimlnmklkhh lefcck9efjgigijmmmjhheff mabacheefigigiknqmliihgf paebdlfhiljkjllnpqngkige qrstrqortuuutsutxvvtrqol soqsppqpqqrttuvxwvtssrno rmqqpsrqrtrttuuwxyxwsqso nojmmmmonmrttuuvxwwwuutr kdfeffgikklpqqqsuusrqpom j7a8bdacghjnoqsrvvtrqqpm i002348abcgjmosrtttrrppm h000000025afimorstsrqpnk h0000000029djlqsuvuttsqn g0000000013afkptwyxvwtsr g00000000005cintxyyyxxtq f000000000007cjpuyyzwuto f0000000000019hnsxyzxurn e00000000000008houvusqnj e00000000000000blrssqnjf d000000000000002dlopmjha d000000000000002ahkligb8 d0000000000000006dfhec67",
};
export const STUDIO: Profile = {
  seconds: 0.45,
  tones: [117, 170, 200, 234, 319, 433, 566],
  picture:
    "lpnonjedc668320220 mqnpokgfe768203500 nroqplhhf876057630 ospuspljdbaa6b9740 ptqwurnk9ijhgdc974 qtrxvsksprqlljecc8 rusyxtsurqonnkjfd6 sutzxussrrpnliffb7 tvuyywxstqlkjifec5 tuvwyvvtrrokjifc94 tsvswvtrqqjkhied93 rqsqplqonnlkgcb971 ptmnpqpomllhheb851 kpqposqmnmjigc9750 lhpopnqpnlkhgdb851 llomnnqpomlhgea951 giikopopnmkigda940 hhjimoponmligda850 gjhimmnonmkhfca840 cgihmmopnnkigc9740 bfhglnponnlifc9630 affeklnnnljgeb7400 beeglkllkkifc84100 babfkjlkjifda61000 b79cgfhggeda620000",
};
export const SNARES_OFF: Profile = {
  seconds: 0.5,
  tones: [114, 159, 219, 313, 369, 567],
  picture:
    "loqpooecc642042200 mprqppfee823754422 nqsqqqgffba6844510 ortvuumlig53a96443 psuwwwomjigjdca784 qtuyxxxwvwvtqmiig9 rtuyxxzyxvvsrojkh8 suuzxxutrmkkhded95 tutuornollgiigea54 tutlqpnmmlhhhfca51 uustrsooooljhhd970 spsrprpolhhgecb840 pspnlnonkjihd98400 nqpoljmjifecc96400 nmqokkkkhhfea86410 klmmmkkhgedb865200 iikkjkjffeb9953100 iejggfgedcb8643000 jhiggfebbb97420000 ghhhffcaba76310000 hgjfffcbaa75200000 cffebba88843000000 cdc999755610000000 aba866533400000000 776532200000000000",
};
export const ROCK: Profile = {
  seconds: 0.5,
  tones: [126, 188, 220, 294, 380],
  picture:
    "nstssrdbd765361502 otuttsddf153658333 ouvuutdegbb8888733 pvwwwwsrphebcd7684 qvxyyxtsrolmhiddb4 qwyzzzxwuqsomokjfb rwyyyzrssonjjifda9 sxyxyzxvtpnnnmjjdb sxytstomqokifdda63 svwursokqrlkggfa76 rrpvqtqonnnigfca82 norqplomomkifec970 jkpllnnijiiheca840 npnonomllihhfda740 ornproonmklhfd9840 ikooqrpmlmlgec9730 iklmlnpnlkjheb9740 jmjlnlonlkjgec9730 jlkmooonmmlifb9730 gkjllmonmlkieb8620 ilklononnmliea8510 fhelllnlkkigc95200 dfcjkjkkjjhea52000 cebhjjjjhgfc720000 ab8ffggfecc8300000",
};
export const FUNK: Profile = {
  seconds: 0.4,
  tones: [88, 138, 168, 249, 305, 438],
  picture:
    "otuutrolkiecc7c633 otvvuspnmjedd69a85 puvvvtqonle7bd8ba8 qvwvwwsnqqonijgebc rvwwxxumrrpsopmkif rwwwyyvsrrqnmjkfgc swwwxzxuprpgnnkhfc txvvwzyrnsrlilihe8 txsupxuqsmpomkffc9 tvtvsuuuupqmnjifd8 squwqtsrqmnmjigdb6 pqhqmprrornliihfd6 goqminqqspolkhgdb7 oppllmoonnlkjifda5 prqqntrqmpmnjjgda6 knpqqtsrsspomihdb7 hnkomsrqqppnmifda6 kppnnqnoqpnmkifc96 jrmmnpoqqpomlifc94 hpommrnqqpomkhfb83 fommlsorqqonlieb71 enkiknmponmkjgc950 djkgknknmlkjhe9610 cgiggmjnlkigfc7200 achdejhjigfdb83000",
};
export const CROSS_STICK: Profile = {
  seconds: 0.25,
  tones: [72, 125, 167, 217, 348],
  picture:
    "opttrrjkjdfeccccd8 oqtussklkeegb7bcc6 pruustklleehf96ed3 psvvstmnnhiljacee8 qtvwtunopikmjijih8 quwwtvopqmkmnligha ruwwswqqrpkiljjiec rvxxswrrrlknlgigea rvxxowppqekljhiff9 ruvvrvtqqnjlmihedd qpsrsusppkjifhfdba onnpoqpnjplhigged8 stuuroqrsonolpljic tyzuvuuvtsomnlkkhg qvwvvusssnnlkhhhfa nuvxxrtqqpmlkjifeb nrrtustpqonkjjhfeb qtvtrtrnonmkkihfca qrsrrqrsponjjhgec8 nqqonrrqrpmlhgeda8 svsqprrqqomlihfda7 pqppmooonnligedb85 opopmlnnlljheca742 nnjilllmjihec96300 kliiiijigfda841000",
};
export const ROPE: Profile = {
  seconds: 0.7,
  tones: [59, 70, 110, 188, 248, 300, 440],
  picture:
    "svntttststuutsqomj svotuttuttqpobc95d twouuttqnokeggffd9 txsuusrnlmgiggeccb tytvtnmolkiiffcb7a uzvwsssqnhjhhggdda uzvvwurpphmkmkhfea tyvuvsnopjlhhgeda6 stuqpoknlkhffea953 ssrqnqmmmkijefc965 ruuqqnnmkjhfedccc8 qtvkqnoomhigddedb7 npsmppmnkgfeeedba7 pqsrqooljhfeeedcb8 mrtppnmkihgefdbba5 krmpnmljjheddccba6 nrpopnljihfeecca96 nsoonnlkigeedcba95 lnmlmljihgeccaa974 kkkkklghffdbb98763 jjhhkjhgfdcba87651 figfiggfdca9876530 hfbehgeedba8765320 fd9effccb976533200 ea6acca87643210000",
};
export const FIELD_DRUM: Profile = {
  seconds: 0.7,
  tones: [60, 70, 109, 154, 178, 271, 315, 405],
  picture:
    "uvmuvuuuttvuusromj uwnvwuuvtusqpec97d uwnvwuvqlnnjlkijig vxowwttqnokfgihigd vyoxvsprpmjkijihfc vzpxvusqnllkkkkjf9 vzsxwtuuttqqommlic vzuxtrsuttnnkhggc8 uvuspolomkkkhgda86 tuupnropnllkggc954 qrtsqononmkigcc833 rtrsoqommjiheda402 orqprnmkkjheb73002 rstsromkhgea830001 opnsmmjheba7200001 orrqlmkfb985100000 oppolihfc974100000 pnpplliec865000000 moomjgfea963000000 kmklhfeb9741000000 lkiggcba8841000000 jieddca98652000000 hfcbaca9a972000000 fdb98a8a7640000000 fb6767375310000000",
};
export const MARCHING: Profile = {
  seconds: 0.45,
  tones: [63, 93, 138, 177, 256, 358],
  picture:
    "cegafhkiic38000000 dfgbghmkkd4a641000 efhchinmlfcb953000 ffihiptvshlid85310 fgjijruwttqtngbec5 ggkkjsyzwvrspligg7 ggklkuywtsspnihca5 gfkmluwptssmnlieb4 gakllttqspolmjfd94 iiifluyvprqnligd96 jkgchqvwwrqomkfb62 ikjjgptutpqomkgb64 fjjjhkrropnlljda50 kjjiiprpopoomkea60 iffhiprrqpnmmjeb60 mihijnosrqoomjfb60 kigginppopnnnjfb60 hihiiloooqoomkgb71 kjijhjnqsrppnkgb71 ljihhjmqrpppnkgc71 jihhgimqrqoomkfb71 igighfjoponmlid930 fegffejnomlljgb710 ca9a89diliggeb6200 844354adfcab961000",
};
export const RIMSHOT: Profile = {
  seconds: 0.35,
  tones: [69, 92, 138, 196, 276, 435],
  picture:
    "jmmqorrife86200000 knnrpsskgga7340000 loosqttmihd8950100 mppttuvtolg8dd7540 nqquvvxupnoiigd8a4 orrvwwyyvrpppokefa osrwwuxwuupljjheb6 ptrywmwqssqqkkjgd6 ptrzwuqtrnpnnkhgc8 ossyzsqvtppnlihec5 lrtyxttvurnnmjfe94 jmnturtrorppmhgea4 fborvsuttoqnmkhfc7 iljtvttqrooolifc93 omtywxvtsrppmkigc6 nptxywwurqromkifb5 lqrxxwtqqqponkheb4 pqpywussqqpomkheb6 oppyxvtssqqpmkifb6 notzwvtttsrpmkifb5 kmtzwttsrsrpmjheb5 llqxvtqqqqpnlifc82 kkqsroooonnljfc950 ddlokklkjiigfb7300 a8gigegfddbb851000",
};
export const PICCOLO: Profile = {
  seconds: 0.5,
  tones: [69, 118, 143, 245, 288, 424, 687],
  picture:
    "psolhifheb67200002 qtplijhjg967523003 rtqmikikhg8c948325 suronoimhggigeba58 tvspoqjnijlliifdcb uwtqqrnqgjhijiifea wwutstqposqklmmlic xxuvtuststopnnmhca yxvwqspspqqqnnmhfc zwuwsuttsqutspkjfb zusuttsspspnnkiheb zwsortuttrsqommjga wwtsstoolqqpomkie9 xqsqtuttqqoonlkifa ttqssttrrrqqnmjifb toonruuqrqrpnlkie9 vprrqqrrsrronmjiea rpprrrsqrrqpomjhe8 ooprptrssqqonljgd7 monoqssqrrromlifb5 mkmpprrrrqpnlkgd94 mlllpoopoonljhea60 mkkmonoonnmkhfb720 ifejjklkijigeb6200 ga8eegffgedb962000",
};
export const DEEP: Profile = {
  seconds: 0.6,
  tones: [84, 122, 168, 272, 319, 717],
  picture:
    "rusrqkhgcb89615013 svtsrmiidd7aca9953 twttrnijhhjjgdca72 uxvutsimmnmpjlhdb7 vywwvtjotrqqplkkgb wzxxwvnprppppmkge7 wzwxxurqtqrponjgea wzwyyywuuvtttqmiga wzuxwwsnrrnonmige9 wyqppsqtqosqmljgea wvrpsortrpnooljie9 xtpqtsrrtrqpomjgd9 xnosqsrorpnmmligd9 soprrrstrrnpnljgfa tsrsrssqrqrpomjifb vqqnrsqpqqqpnlkifb tpppprqqrqqpomjhea ppmqrssssqqpnmkie9 rpoprsrtsrqpomkhd9 onorrtttrqqpomjgc6 nmnqrsrsrqqpnkifa5 mmnnoqrqqppnmkgd71 khnmopqqpomljgd930 iggjkmnmlljhfc9300 gadhijjjigfca63100",
};
export const METAL: Profile = {
  seconds: 0.6,
  tones: [62, 84, 103, 119, 167, 204, 333],
  picture:
    "suqqnjhfedgb952773 turrnkjhgbfaec9841 uvssomkikkgijhbda7 vwvvroplmmjjjgfda5 wxxwtqqnprpnmgeebb xxyxuuuttvtopmljig yxxyvvutrrrnmijgda yxwywtqrupqqmklgc8 zxruurqsronokkhed6 yvmptrpopolnmfgeb7 xqsopqpnpomnljheb7 qmplpppnonlkjhfdb9 tplmqqqnmomllihed8 vonjnpnlnoplmjhgc8 snnponnooonnljifd8 riikonqqppqolkigd8 smklooqqqpqnmkigd8 pkjkooqrrppomkifc7 qkjjpprrrrqpnlhfb6 qkjjppsrsrqpnkhea4 qkhjppsqqqpomjgc71 ogfionqppoomkhe940 nfegnmoonnmkifb610 nbabiijjjjhgea6100 n867fefgffec962000",
};
export const WOOD: Profile = {
  seconds: 0.6,
  tones: [69, 84, 119, 177, 252, 289, 416],
  picture:
    "ornpnjhh7d9c945321 psoqokji6baec8a970 qsprpmljhkfgfe7862 rtsrslomlnljjfgdb1 suurtjpnpqoomlgfb4 svvsvjsrqonlllhgb6 svwruuqrslpqknjida suxrusprqlonmjhfd7 rtvprpsrqopnmijgea vssrrqqoppnppkkgfa xqpnprspmqqnmkigdc zvqtrsqtrqnonkifd8 yursstqsorpplmigd8 sqlntrrqqrpomljfd9 soqnqqqmopmlljifc8 niompqpoooonljheb8 ronlponmnnmljihdb6 qjknoppnonmmligda4 olnoopoonnmljhgd93 plnkmnnommlljheb71 ojknlnmnnlkjhgd950 kkjlmlmnmkjigeb620 lhjkkmmmmkigeb7300 kghhijiiigfca73000 hdffffgffdb8521000",
};
export const GARBAGE: Profile = {
  seconds: 0.5,
  tones: [57, 89, 126, 159, 231, 302, 387],
  picture:
    "ihnopoolkjhigeejci iiopqpqnmkijiedlci jjpprqronnlkhegmej jkqtuqvurhlglifpih jlruwpwvtnrmllinhd kmswxnwwussrnlimhf kouyyuunqsuuttrrlh kpwzyvwuttttrtqrpn jqxwxxwuuursqpppkk jqxwtwtsssrrpqonll irwvsvtuutrqrqmnln lsprqsstsrropmllkm outpssuswuurpnklmn ptrpqstsssrpmlknln nvpprqttutrqnllpmm qmrprsstttrqnkkolm ppoqqrtuttqpmlknmm ptqnspsstrrpmkjmml qqnprqstsrqolkjlkm pspqtrssrrqnmkknmm pqooqrtturqoljkqmn knmnppsprqomjijnkl lnklmnppoomjhgjnik hjjjllnnmlkhfegnhj ehfklllmlkjgecejhj",
};
export const STATIC: Profile = {
  seconds: 0.19,
  tones: [82, 138, 170, 197, 264, 314, 622, 934],
  picture:
    "mjhigoqojhcebfacab mkijgprpkiddcf3d8c nljkhqsqlje9ceca9c nmkkhrtsoomkjded6c onllisuuqqnllhjf9g pomlitvvrrrqoqqnnn ponniuxyutwtruqono pooojvyzvuxtuoplqo ppppjwzzwumnmilkik onprlwytpokkmfjhji mmosnwyvvvvuutrpmi jlrtstuqpqlmmnjhhg koprsptsqpqonommjg kprrppqtrmpnnomkki ntwttuupsqoomnmkih qvvrrusstrqppnnkie tvvtsstvtsrrrqomke uxxxutuuutssrqpolh vyyuwwvvususvtqpmj vwwxtttwvuutusrqnk wxvtrvwvvttuutrrni tuusrwuuuststtrpmj ttrqqsvuvtssrrpqlj ssqnpvvusrrppooqkg ooljmsrqqponlklnid",
};
export const GLITTER: Profile = {
  seconds: 0.8,
  tones: [56, 88, 115, 151, 209, 285, 415],
  picture:
    "efjliied9420000000 ffkmkife8010000000 gglnlifb9430000000 hmqsppnbd850000000 iosuqqoiib72100000 jpuwxwurnfca8aaaa7 lrwwyvunmfb884b633 nsxwtsqqolea655732 orutonoqoj99666444 qwtvstronjeb8aa756 swvutuonkjhgegdeea trzutmonkhffkgfehd uxwztuqqokihhljhhi uxvyxutrnmmkqmnlki uxwvvvtrppqomlkokj twuwwwvrqqnmmlqmlm twxvuusqnjhddbeaaa wwvvwtsqnjhdb9b978 swwtttspmifca8e656 mssrsqonlgc986e315 mqononmlhc9656f007 hllimjhec96646f004 bifegeba873302b002 aebaba745210006001 964232111010001002",
};
export const BOOM: Profile = {
  seconds: 0.45,
  tones: [66, 97, 150, 192, 239, 289, 393],
  picture:
    "mqturuvwsutrsttq00 mruvrvxyuuppqsrm00 nsuwswyzvvvvwwvp00 otvxuwyxvuuuligk00 puwyvwywvqnomkfg00 qvxzwwsoorqqpked20 rvxyvvqopnojha7b34 swwxpnstrsqnjd7a67 twvnvpqrrpnklljgdc uutrnllligdb665867 upnpollihda9764765 uvqmlkhgdb94321455 tuinmiiggdabc988aa rtmmkljjhgecb9a775 ormmmkliihd8777776 nromjolkkjf8765552 nqjpnnmklje8778776 mqonlomkkkfaa99aa7 nopnknnnkifbaa9dc9 mnopommmljebaa9cb7 jlnmnnmkljfbbaacb7 hlmmmkkjjieccccec8 iklllkjiihfeddccb8 glkjjjiggec9976641 chffffeecb74333320",
};
export const HOUSE_CLAP: Profile = {
  seconds: 0.25,
  tones: [69, 175, 272, 428],
  picture:
    "baajqurtuuutqa0007 cbbkrusuvvvur90007 dcclsvtvwxwup71668 dddmswuxxwwtg91798 eeentxwyxwvqi72208 fefouxxzxqojd83549 hggpvyvywnlifb9b98 ihhrvytyrmhd9baccb jiiswyxrrlhbbdcbcc ljktvxvppljmiigihe mklutusnolljhgfgfg ppmvvstuqqpoqrrqpm oorvxuvtusnrmkheeg kmtuxryutpqomhea98 jlvxssvuvsrqmjfedb howuwvtvurrnmidcaa kpyywutuvsspnjfbbb nswzwvuussqpnklkjg mtwxutuusrpomljjig nsvvtttvtrrponjjie ntxvtsstrrppoolkki lqtsqrsrrqpoonkiig nqrssrrrqpooomigfc lsutqssqroomljf746 mrstqpsqpnmlkgb635",
};
export const BIG_CLAP: Profile = {
  seconds: 0.13,
  tones: [87, 110, 138, 349],
  picture:
    "efhjmmnmopmiga4008 fgikmnonppnkic5008 ghjlnopoqqoljd9139 hikmopqprsonlec96a ijlnpqrqstpomfceab jkmoqqrrtuplmfda9c lmoqrqsrsuqmj7fggd moprsqtrrtqooomlmd nprstnurptrpnnnlhc opqrssttkpnnomigfd opqpstturnqrqonmle oomqsuoturpkkiiggb rtuusutuusqkljhih5 uvvsuwwvqspklhhfd5 vxyyvvvtstrrpgebd7 uvwyzxursqrpmihgd6 stuuwttrsrqqnjeba5 qqqsttsttpqomhcab5 pqqqrrstppoplhfed4 pqqonooppoonlgcbb5 klnnmnmknmlkieccd6 mnooolnmmmkigeede6 ikmnlllkjiigfcbcb3 hjkkjiljjkigc99993 fhiiiikjiigea67860",
};
export const SNAPPY: Profile = {
  seconds: 0.36,
  tones: [63, 87, 107, 131, 168, 208, 243, 277, 373, 733, 916],
  picture:
    "jlprqmmfcfa9964477 jmqsrmnfehb9936659 jnrtsnodgjf6c98b6b kosuurqllllklmmmkg kptvwtsmnmkklkkjde lptwxuttskjjheeffb mquxxussupomnjjelh nrvxxtrqsolklggiif orwxswtrupoommmkmj qrvwlunttrqnlknlji sqvvvrqrrpnnkljjji tmxouuvtssqoommkji twxtsvxurorplkkjih uwwvtsrrppnmmjjhig wzwwvtstqoommkkgjh wvutvuwtsspnnkkhki uxuuutsrrrpnmkkiki xxurtsrrqoollklikh wxusrqtsqqpnolkjki wyytsrrrrsqqonnkki tywtssrsstrqpmnkkh uxuprtssutqqonnlkh ruspqrrrrrroommljf psqqqpqrrqommklkjd oqppopoooolkkhkkia",
};
export const PIPE: Profile = {
  seconds: 0.35,
  tones: [139, 220, 265, 353, 580, 1160],
  picture:
    "lqtsqpnkghb9988465 mrttrpnkggbb9a7b84 nsuusqnifde8c9bab8 otvvusohjgebabb8d9 puwvwuqfkhgdecbdbb quxwxvrolojigedgdb swyxyxstsrlpmlkkic txyyyyttqrnmlhjiig uyyzvxqsmonmmomnnk vxxywwsrpnmjhlkkig vwvwuvssssrqqonjkj uwzwxvtsrrommlopnk rwxyuvtprqnlknoonk pwzwuvstrrpononmnl pvxwuutsqqooonnnnk swxwtttssoopmmmmmi qxzwtutsrsqponmmmk rxxvvvvttsrpnmlkkh swwwwvvvsrrqnmmlkh tvwwwvuuutsqpmlkki svtwvututsrpomllkh svwvttttsrqpnmlkjg rtssrsrrrqponlkjig orqqppppoonmlkhgfd lnmmmmnmlkkjhfdba8",
};
export const CARDBOARD: Profile = {
  seconds: 0.19,
  tones: [71, 88, 192, 257, 402],
  picture:
    "gfejqsursrxxxxvnd7 hgfkrtustryyyyxm87 hgflsuvturzyyvunga ifgmtvvvvsyxxkklg7 jfgnuwwwwuysugikic j9hnvxwxxvsqqhkfgb lmorwxwwvuoplgegda noqtwxwutttojbecda oqruxyvtuousfehfgg ptuvwwuttrppihjhii quwvutspnmonfggffe svvpqsnlmonnaabcce suroqnommnpjadcccb rrnnpmnmkmmk989bba ppnnnglmmmki7babcc pqomghkkklmjbbbbdf qsssoipoonlia9abba oqssokllnnmjbbbdca mrttnmomoonlbbbadc orsrpmnppnnm998999 oqrrnoqqppnl555667 pstqonpopnnk443546 orspmlnnonmk788997 jklnjjjjlkjh565656 ikjjgfgghhgf333335",
};
export const SNAP: Profile = {
  seconds: 0.6,
  tones: [174, 262, 352, 524, 698, 1043, 1306],
  picture:
    "onknqquvwuqmiifkij oolorswxxtojkiklli pomprtxyuoegijklmk qpoqtyyxslhhgkhigg qqqruzzxtqpnjhhoqq rrrsvzvsrrpqokpsts sqqsuttqonlmnopokk sqqsupqponlklhnnlk snqqqpqpqppooknnnk roomplmkklnpqppnpk qppsqnonnnnmmqlnol nprroqqppopooqnnql lknmopqqommiiiiihj kmppvsqrrqpoonmllk mjpqpqsrrpnlllljkk jisuoqpooolkljjjjg iiuzpoqooponnnmmmj hhuwmqqoommllmlkjh f9sxmpqnllnmmllkjh hgqslmnkjiihhhhggd ifqtjkkiijihhhhgfb hhiklkkiigffedheg7 fgjkkljigdba87heh5 fchjmmkjgeb854jfi4 facdpmkigc9632kei2",
};
export const CROWD: Profile = {
  seconds: 0.45,
  tones: [69, 98, 119, 172, 205, 270, 395],
  picture:
    "aed9dhgdfh63200000 aeeaeihdhi74000110 bfebfjhdij75544104 cgebgkghijbaaaa997 chdbhmdiihb8710003 dicbhn5jmic8852001 dkhajnjioic7844321 dmj8komhqmecb83301 cnkflrnmtniedb7310 eoigkshoplkifb8510 fpejmtnmrmgihe8710 mmngputrvplkhfca40 qtqmrwytztpmkheb70 ruqjqwwswtpmlifb60 tuqnqzwuyupomkfd80 pspmoyxuwtrpmjgc70 ptpppvxuusqpljfb60 rvtnousqtsqokifa50 rvvspvtrvsnlkgc930 uxuqqztswspnkhd930 swsorxtrtqmkifa600 osqmqvrptpljgc7200 nqpkqurpspliea4000 prpkrwqqtpjfc70000 mnmgptpormgd930000",
};
export const ONE_CLAP: Profile = {
  seconds: 0.2,
  tones: [],
  picture:
    "defb57995200000000 efgc58995300000000 fggc68a95300000000 ghhd68a95400000000 hiie78a85601100000 hjje78b55704300000 jkjedba54870000000 lljeec952974000000 mmkege578a66220000 ookjff4b7b77422000 ppkkef0ahddb974200 strgibghjfebc92100 uwumiimijifea86300 vxvmigqllighcb7410 wxuomfqnogihdd9840 xzyrmlklmkjhfe9740 vxvmgjmjkhhea73310 pttmffjgefd9673200 nqqjdedfdbb9530000 prqifehgddba730000 nooifbgecba8520000 lnmhdbhccb96310000 monhb8gba894300000 mnlfa7c99753000000 ikib75975540000000",
};
