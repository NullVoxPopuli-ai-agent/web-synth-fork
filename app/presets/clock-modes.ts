export const CASE = `
  128:40:9 196:96:7 272:30:6 397:70:6 540:24:4 804:60:4 1266:34:2
`;

export const RATCHET = `
  339:15:5 950:15:6 1242:15:6 1587:5:10 1930:7:7 2327:5:10 2660:19:10 2979:42:6 3237:26:8 3411:37:8
  3969:26:8 4356:21:8 4527:18:10 4889:33:6 5121:23:7 5580:20:10 5925:7:10 6083:9:8 6325:10:10 7142:29:10
  7388:99:6 7749:15:10 8092:29:6 8435:5:10 8858:11:7 9055:10:6 9523:26:5 10311:21:7 10629:12:7 10843:6:8
  11030:5:9 11430:6:7 11696:6:10 12417:10:9 12765:11:6 13115:15:6 13413:16:6 13599:20:5 13844:12:5
  14154:9:6 14400:15:5 14961:23:5 15397:22:6 15819:9:6
`;

export const PAWL = `
  540:2:3 829:16:2 1319:17:2 1699:12:2 1877:3:4 2171:25:3 2370:27:2 2598:99:2 2844:29:2 3055:13:3
  3412:17:2 3887:7:3 4118:2:3 4477:20:2 4710:3:3 4855:4:2 5114:3:3 5365:3:3 5577:4:2 5857:5:2 6104:2:2
  6361:4:2 6606:4:2 6810:2:3 7144:28:1 7479:4:2 7709:1:3 8109:4:2 8329:4:2 8757:5:2 8951:2:2 9158:2:2
  9521:4:2 9878:2:3 10264:2:2 10577:2:2 11199:2:2 11644:3:2 11852:1:3 12052:1:3 12396:2:2 12856:1:3
  13461:4:2 14041:3:2
`;

export const ALARM_BELL = `
  781:2:23 1212:5:19 1856:21:300 2183:15:9 4300:9:17 4342:8:16 4549:32:284 4709:73:190 6772:11:9 6930:6:16
  8245:6:17 8365:4:19 8440:2:30 8495:6:22 8633:8:26 8776:99:59 8908:38:14 9036:35:23 9131:6:26 9182:8:20
  9340:5:19 9381:5:18 11091:6:14 13201:15:13 13238:11:16
`;

export const HAND_BELL = `
  269:1:35 432:3:13 611:6:9 672:22:5 834:2:15 1052:11:7 1944:99:340 4391:3:11 5151:17:174 5387:36:89
  6491:2:160 9834:1:115 10799:1:72 11818:1:35 12657:3:16 15041:4:18
`;

export const GONG = `
  200:87:35 327:4:305 453:21:198 818:65:469 1010:99:445 1207:77:98 1316:44:259 1511:23:103 1669:26:155
  1744:53:59 1947:33:156 2262:10:218 2492:16:68 2590:17:33 2704:50:20 2814:23:74 3044:14:99 3112:10:134
  3198:10:148 3246:11:123 3304:13:120 3385:17:64 3520:11:114 3607:49:38 3726:23:50 3803:41:79 3886:10:110
  4007:33:78 4092:14:79 4472:15:60 4601:10:87 4688:18:74 4883:13:86 5178:14:76 5320:17:62 5413:47:25
  5568:23:43 5640:16:64 5952:40:26 6144:16:40 6343:34:48 6789:15:87 6859:15:49 7395:11:73
`;

export const CHIME_ROD = `
  264:99:750 527:1:247 645:1:750 771:15:31 922:4:33 1329:4:34 1361:5:27 1576:10:306 2395:3:44 2669:7:21
  4002:15:21 4099:5:24 5191:11:33 6706:4:29
`;

export interface Movement {
  tick: string;
  tock: string;
}

export const WALL: Movement = {
  tick: `
    13578abcdeeeffggggfffffeeddcccccccccccbbaaa98877
    5678999aaaabcdeffghhhiiiihhhgfedca744789aaaa9987
    666678899aaaa863037acddeeffffeedccba864211112344
    000000002346899bddeggghhhhihghgeedba851001344444
    4345576866559adeffgghgggfedbb9998989887766553311
    0026789999989acegghiiiiigffdbbbbbb97424788887654
    55300478888888887644568abcddccbbbccccb9766653
    deeffeeedcdcba8bfiklmmnmmlkigb4bddedca853344431
    ba638abaa9bdefedegiiiiffghggefggfd879a9998667886
    9acefghhgffghhfaeilmnoooonmljgddeedb86656766542
    ghjjjiijlmoonlkllkjkkkjlnoomkhc579859baaaa865204
    lljihehjjjllmnmiejorssrpppmfijifb8cb7acb77996466
    lkkkmooomkfhllkprsttsrmjfmonkgikkie8ca9dcbb89978
    khfkmmnnleecfilnqrtvwxvuutqmppomjhjjigc7beeb743
    jcehiimnjlonkjkquvtvyzxslosqimmjeegddd9beee98785
    dhkkfjkklllkfdlkoorquvrutpoljjeehbcdda8998446646
    ddchjilnlhge8egnqlmsvspopngjgieeddc8832479870001
    ghgdkkmlflniecflqonsspnmplklie36448552037432541
    jjdhnnknmnkijehjjlkssplnopjiidbc9a35666585342
    hijghmnpmmlnlggikohqqolnjnihieca8898887964430002
    kiigiqqqpkklhgfiookruvrrmqmibhec8a89025233121
    deafbhkhllmegb9ffghlpppmmoiecgc8851213302111011
    c85gimmnhnoii83ffecjnkoighgc799753003411212
    c96ceghhjhgeg98fihbfmolhgifcc9543100122103
    e969hnimmgijlc8fkkffkmmggjebb340210000002102001
    c77affjkhiggif9dfecdiomigjjeba87430001101
    5433dchjeaced61bdc57kjjeccga52000000000001
    300348ggea697327857aemoiie9653301
    00004468b97752023416eihc889202
    00004176895311005406deg97671
    00000236585212004408dgg786100101
    00000022100100000008aad5411
  `,
  tock: `
    deefghiijjjklmmnnnnoooooooopponnmmmlkjigfd75bdde
    effgghhiijjkkklllmmmmmmmmmmlllkjihfda47bdeeffeed
    defghijjjjkkkkkkkkkklllllllllllkjiihfd9469bbba97
    38dfhjklmmmnnlllkjiijkklmlllljjjhffeeedeecccaaa9
    ffhgihihhhggeeb87cfhjjlllllkkjihggefddccbbbbbaaa
    765213468abcddcb86cehiijjihhea8bddeecb96767641
    defffgghhhhgfffghijjklmnnnnmlkhdcghiihgec748abba
    hged9569cdefgfghhhhhhjlnoqqqrqqppnmmlkjjhfd8bdde
    geccfhiiigffhjklmmmmmmljjhjkmllkhfeggihhhggghhhg
    defffhjllmmlllkiimopppomkkllkidfhhgcdgggebbccca8
    mmnooppnmlmonlgmprrsrqqqrqpnkigeikjjiiifadfhhhge
    llnooortttrqpprsrpjmqsrrtutrnprrojgifbghdafeadfe
    oklopswwwtnqpoqppsvvurlnlqtwwwtpoomkffgecdfjkhdf
    ilmkqsrlppmfhjrtquyzyvtrmruvvurkljlkjhilieilkffg
    eknosuutpntvvspspovzzxusssprvvsrqqroibhhhjjkkjgg
    imllplopnnoomglmlnjqrnquuspuvrnllkjigec999gjiced
    hjjilnrplmoonkopnlqrqnrtqvuoponlkjggac999bdfaca5
    mlhfkmomqpqqmnimqqqpnopsuywrsrmpmmkea9b899dhd978
    dhhelnmgghmnpmkdhlpqqqopnpkgkjhkgfba6dcb97afhd97
    jhkhelmmmonmjolnjprvsonrrrnttqonjkia98ab779dd9c8
    kklmopnqsprrmlmooorsqrlqvsrrtppnnjehdca9b599ca77
    a9dkonqrssrpjghegmoqmilqsrrosrkhidd9a57678445636
    85fnpovvuwtsmgkffkjpojoqssrlolged8a98453785442
    99gkhkoqlppmklkifkkqokjoomlloogbbc7a885737274512
    68aklqmnrtppjghhfojsopnorklqrpec6945562343635754
    98cikmnnnnolkgghgljmlilmommnrnjddb97676356664443
    647dejjjmkkefdebcfhjgfjmnnnknjc97775473533533332
    756bggjkmkgbeab66bdgckhikkehkjb87676352144501335
    4148ceifljb96754488ecdchlgc9ec975264423203330302
    3239afgcdeba633446aa9cadefeab8661345213321523323
    3568eefghea95535566a7b8ehd8ae8542333321111243432
    5558aadehdaa87254458656cdb6594331113021010101311
  `,
};

export const KITCHEN: Movement = {
  tick: `
    43323322
    000000000000000000000000000011222222222211
    322000000000000000000000000000002344556665544432
    00000013223322332221000000224544532200001022121
    001010000012434343354667776656465655442334545342
    000002566788899abbccbcba86003667755568889876421
    223456788888765468abccccbbaaaaa98877763369aaaa97
    342037abcdddeeefeefffgffedccbcdeeffedcaabb989abc
    7aaba8668abdddcabfjklmmmkkihgeegijkjihedcdcb9764
    00000003579aaa87beffffffecdfhgfb5bdddeffda9cddb8
    2379a9668abaacdedcbdegfdacdc8aca55749ccc97679a85
    1564379999957dfgghjlmmlieijigfffhiihfcbccca8accb
    0587024458878befeegjkjeegffe9degijhddedddca9874
    0228b97cb8befffgfcfdgjiikhhkkiijjgafghhgfc78abb7
    5begfbeilkhhglmkghlonlonhkieiihffjjeghdc9deb7478
    aacefhhfhjkkiihlnjnlrpklikmmihkllkhjmmhhif9cb55
    aefkilpomkppnosuustrwxrpnkmoomopolonihfikggebda6
    chfiimjnsrnnlnmrsqqxyuuvumjkkgppopmnkmkiefbaa7a8
    edglnolpomnmiooopnqswsppsqlfklmnlnonkjhgfccdcabb
    ddggignpoljijloknnlpurrqonpkmonlpolgefeed987a868
    fehmnpnqmplk8otsnnorxytsrlikpnonplmjkkfc7e9abd88
    eehkjhpsrtophqsrpqmowvuvqlkjopomstqnheffca862558
    bgkmonprplnejstsqotyzuurplolooptpnijjffga78a9058
    acdcknrqqpmjjqqrsssyztqpojhiolnrrookff9acba85667
    639eehghfeaaejnmjgjorrofihehkfbigebcca8776012374
    054078bdaa535dbjiehrtpkchgdhfbahge89866344512203
    0130226a695517ffc99gjmgfe9b9bdaa9a874383302201
    00104679d8436aeee87jnmfhdd8afecdca97756345554303
    0030032461000183414aheccde9a8849b9a757675652102
    03001138101000400049fb7aa88a40696a84566333001
    00000004035000202436b978883545698771365106000001
    00003000000000745038a5642305362863665000400002
  `,
  tock: `
    00000000000000000000000000000000011
    233344444444333210000000000012344444443321
    001111122210000000000000001112233211
    000000000000000000000000000000000110000000000232
    0000000000000101
    000110000000000000003455666556665554322111
    2334321134553235789999998864579aa98668aaba974478
    20003578899bdefhhhhhfeedfffedcccdeeddbabbcb95269
    01589a9875347acddb8cfhjjkjjjihecehijjihgdca85002
    0356776435776048abbbbaabdeeeefggeb7cddcaaa987763
    0058aaba8645789bdfffdb827cefec88bba56abcb8434325
    6899749bcb8dfgfcdgggd7ehhgedfhhgfedcb9abba85664
    00314729cca884dhihhijjkjhda89dedfijhdfd8aca50564
    236749cdbacfgghiigikkejlkhadedfdgjhchieadaaca599
    abddfikkjgiigflmkkjinpomiijfbfhdddhiea89b59a601
    bcdggilkiijgjmikhgoqnnmlkhgghefhkmmkfieb807ba857
    8billhlokonlkmnossrwxvtsoongjqsrqstqolhef8877cb6
    aekmknnnpoplkpqqprruurrqpqlmmnnqrrnqmjihhfbb747b
    efljejjnmjgfiqsnginosuqllmlchljmnpmkkkgdgc9c9998
    deiggdgkjkkggnnnqporuutknhieiikfjhkkjeddbac96877
    dekjmimqmomelqtpqkqzyrnonnnifpsmposnheaedb4b9b86
    7edkkeimppokjppptprqvyvvnmojjloomnjgeefcc8787878
    dkmljjkoqpfiltsqmlrrrrpmlgefjronrpqnjfh986896378
    clmfnmlkjhikhssvttuxwwvpmgdhiqqrtqqmomgfadba6a71
    59aafdcejjefblpligntpoggeceecjmgfikfca7723325555
    01465423652439bhgefljifb68957ffcceeb9464233352
    03110003330009ea99bigdba8a9759e9bdaa93245133001
    0030000232424ghba8cnnffc89aa7dhcddfc887554542401
    100000003100079988aggfb98ba67ab89cc9a66753360534
    10000100451009d9446cica9958a88779586a62765553543
    61002000223003336518d6635656577555553665200202
    0000001000400404007a966455326003401500002000001
  `,
};

export const MANTEL: Movement = {
  tick: `
    789abbbbcdddcddeeddccddcbaaa9876421
    123344555554321000124566777777766554321
    0000245667789999999988765420000124444444431
    57889aabbbbabbbccefeggghgggfefdccbaa887552
    3046aacbca9469degfhfgeeb8589bab86068aabaa8632366
    003441049cdfgfggfffeggghhghfdc976787764301010122
    0014689998679bdefffffffeeddccccba974014555310123
    00346788888659bceeedcabcdeddccbbbba8752233000122
    000046788789cdffffcaabcbbdfhghgedba886432
    0015666689aaa8349aa89dghiigd79cca42663121
    02435acedb9bcdba8bcdcccdeffeabefec6565013332
    00032589abb93accacfhgd7cdccddcb988887530001233
    002015678a9448cfhihgeddc9866bcdc95884032
    569aegijiigd757cfijhdba5864679aba344551032
    69c9ejnomgjkkklmookkmnoonmklnnmjggeabcb888acb836
    00783gllkidafgmmklklolkkfeigieig96ba940047829075
    0c0gklnqqpmigklpvwtqwyzzzzywwusqolbghijjiie0acfi
    00chjnnrtqmlmjjnnpqotutttppsrloomjgfehgeda79d8a
    b38abmnrrljhifgkpooplkifijgfehec9660560007aa356
    43badloppkjh1egjqsprsorpqikjljeb8cd7c9507b878485
    00eedeikjklihfhhmpmuvmtrpprpkgjffdhdgc8baf19c58f
    00d86gorpkjhlgjqpopuxxwvstrrnqmhjlkgfijjhe0egc0b
    9b0afglmlijjiheioppsvqsvssutsnhkgefg4bddbcf9f09c
    bdfeecjiijfhdhhlmijswytuuvtuqqlnjgeijffff2gfcfdf
    38d97ghkjihgfejgkiqzyuwsuuqrnklhkhhihaedfihbdchf
    59aacgmjlfigfggimomwwswtronpnjhefddegfbccgcedcac
    a089agiiifefdfiqojkuurtrrpqoonlhhgcefbc80cbdabc8
    0cdefhjeecd97ggqljjwtrvqrtssmilihhgggbhcdb0fedbc
    9dcfdffefhc9gdgjjhiywpwqutsomjliifchgdfbaiccebcc
    023777cecacbbdcjgfhlojliijiiffedb865568563330035
    14367bdebccfdgehhddjlhcgcccddbfcdfcaba87652402
    75899cbccfgedecggfcijcgebb98abb9babcab88751222
  `,
  tock: `
    00001122234443333220000000000011211
    023445666777777776666666666666554321
    0000012356667778888889999aabbaaaaa98765410000011
    123223245577799899898899abbbcbbbb9887545554542
    0003478aabbcccbbba97543588a9a9977420014353411
    2100489bcddddcbaaaaaaa975346888765333332
    3311357899998766689abcdeeeeedca840245531
    00000023443114567766789aaa976699aa986311
    1221113443578999abbb963237acddca7589863
    000231069cdedddefggfeb758bdeeedb83022
    10000037999999bcdfghggfecb9987421
    00000000169aa728a978ceeedcba961144
    000000048abcccba74689867640018bca83
    0023469cefgffecbcfhiihggfeb8a827846732200100232
    726606cajnnlhhgdiiillkhgjhcgffjkjfbccc904666541
    58789abckmkkjgifijhpqnklnnjjlkeddaa7545099800687
    bda0dadknrusjiijjkmuxwvtrqqnmookfeaeeefddgdaefgh
    0aabaghjpsupnhhhmjlspqpqnqorslkjgcf977aff61ebc9d
    47cd99cjoqtsjggjgginmqnljihgh7856847578861384058
    6263047chjkjcfedeiossqijiilhi9baba9a7975ada0008a
    78296a2bdlkjhee8gjovqqtqslllddgfhade7987dd762698
    00dc6adiqxzxtpmiilptstzzxyyvrtqklljf3gjihjjhbcc
    a8c7bdhihrtpjkiiidmttswrrsluuqimhigfiefbfeagfdaa
    9ceb8afd6hklmjiimlswyzwywvssonjmeb8ffggibcdfeceg
    abdbefffiimhkggllmqyyuwstrsqnnkkghhfgcfcgg9feecd
    5ba8b9bcglpljcidekovqrqpromnmjicbc99da89aabd0b8b
    027569aaclnifhggjhmturtrtrrqnkhifcde8cbccga9baa9
    93cccdcdemfghjhhjknyttvqvuqrqmkijhfifadchhddcfgd
    a836589bfkkfefigihjwrttqtplohgggdfbgdcdadf8e4cda
    3244588abhgbededgdhrokololkhihedbaaba78876673665
    000022167cddbcdbcecfa77bccecd9ccc9b73434
    000000167cedb9aa7dcee728ca887755a85500011
  `,
};

export const STUDY: Movement = {
  tick: `
    012233445567788888999a99988887765433222222211
    123333322235789abccddddddddccbba9764100000111
    234554320004789aabcccbbbaa9764223444443210000122
    003446644200578bbbcdccca996202467777654100000112
    0000000032422137abddffgfgfgffddba630145655441111
    002467889999889abddegggggfecb84467776300023442
    24540069aaa847bdeeeeefghhhhgeb88aba96556641001
    00000179aa959dfggfddgijkkjhfa7bdeca856765300343
    202556798767759ehjkkjiggiiigda8abbba964300578765
    479bccdddcbabddeilnoonlhgjkkjihgfc76645774046656
    29defffeccffedjnnnlihggloonkeijhdghgfb878756538a
    96bfhhhhgefhiijmnppnkjlkejlkhjkjhgfffd815ab94267
    777cfghhfeedfikjhffhhimonmnnmkhdbdcca49788566576
    cdglmljlmkilmkfmpqqqrrrsroimnmilnmkgfcehhhhfafhh
    9bejorrloqnmppopqssopsronmnonljppmkljccfhhdceebd
    aadbfkmifjlmmlkopolqroqnoqnpnilkhbdhgfegecc6bbde
    abgkpmnmnnjlmpnqstwvrtrnpspqkmkhhhgfdbfgea9ec9c7
    adiksrpopllmlnokmtvzzspvsnmmpqmikmlkiikfcggceihd
    7bgkrsnnijfeihhjklpsqpmkomrplnhlllghifbedceddcb8
    47adigjfhjmmjikkjnssrrqorojoomig7cdhdadbb7799978
    26fkqonomjkjglkptstuvwwvwxtppmnmlkjhdhhffdbbc974
    8bfktsnjjjimiikjjpovwusrqqlnpkkiigjfeecdacb76b79
    34ckttpokjilomimrppvxvvqrnpppmmmhggifccafcbe9bac
    56aioqmihehfhkhikjrttttokonlghhklhfhcebb8b574874
    018jjke8cbafeaegnqmollojlegifddecbcb79cb98578133
    047kmhecbddfddchkqprqrrolmimhdeghcddadba76876564
    079hnjiefdbejedjkmmlpoklkhklgfegebcdc7ba99584251
    059jnhfdeccdebbfiljnlmnkljfieeddd8ac735553034101
    003ihfca7898d9abehikjmkjhdefddaebb9964210111
    000ffd9623248856dgfhikgffecdc8647586541
    000cbc5313127479aechfgfce9bb8666544631
    00068420000233367dcceedbb986636422
  `,
  tock: `
    00012344567788778888776655431
    0013467899abbbbccccbbbaa9876431
    00000000002334455555443333334444321
    002335544421001456888998987754423334332
    121000123210167aaccddecdbb87300012
    1135788997547aceffggggfecb9535666531
    6420034556653059bcdeedcbaabba961046653
    3678887898718cghhiihgffggggfda65666311
    477779abcddedddeghhhfea569ba97431002444100110001
    bccb988acdedefghjklmnnmljgdefedccba6232355534444
    effd98cdeggebikjjmpqpminonlhhgecca65259976634885
    fijjjhbdhigefgfegghklmnnnlhejjid478a869986620588
    ccdfeddfhjkidgihhjlmlkhfd7eggfedba72449934513454
    9eilnnkkliopljljirvwwurnjilkfcgihe7cec69bdea8bca
    mrssroimprttqmjmruxzzxvtmnnkljfjjifdeggdbd97cfgd
    moopojfihimlmlkolprrqqrqolifhheaee9eghgd838acba9
    mqpkijhkjhklgijenqqrrtpsslpohlkdfdbcadd9efaeab95
    mstollffhjqqjjjrqqrutwttqimgklkjgegecfihadb48cae
    lnojmmkhfgfjjkoprplsqwwurnndilihhiaaghbdfec7bb89
    giliiddf7biiga7dhkopmrrljjffdd9aba7969748a995a76
    jmnonifkijkomnhjjisurvrolhkjjfgfee96cda898a988a7
    nvpqlmjjjkmrjmkjmosruqnlkjlefbfddfdcbacc99755567
    nwunpmghegjojjfkkmuxxrsmllkjeegcfcabbec78659799a
    mrmkkhcac8fkhedhlkstqspkheg989abcd897a7399113524
    bjfgdb69bbfceg8beghmmmjdd889786776341221011002
    doiedbaa79dlgdbdhdilijhe9b997610560402110101
    gphfeeabcacgggfimiinmolhe9d65985656532230035511
    anedc88977ciefeccdkkmjcc58c67355642031200000003
    8jbc9868457gdbbbbagghhc947975642
    3g964301033b7747a9egfdc90164001
    2e622000015a60039adbeca6011
    081000000034100007b9ab2
  `,
};

export const HALL: Movement = {
  tick: `
    001111
    00112333333333221
    0
    000000000000001354566565332
    0000000010122446688888877542
    000024567777653200000345777777543
    54479bcccca856899963479aa98777777766530001234455
    55018bcddefgghge9agijkkkihfb55666789877543212454
    7889adeeeb7dgiihgcbfhiihfdbba728bca9459aa9863001
    978ehjjigilmnnnmkigc9dghhgd8bcb8898500069aa96357
    977ceeghhfafgcgknnnljgdcdddeedc98607886677774278
    2546cfijlnoppoonmlnppnjgjjhfijihfdc9246677544564
    79bchloqqrrrrpomjlrtvtroonmkjijklkgdbdedddffgghg
    9bddgikorttrpqssrqprtsplkgafhfa6dfeddc6acdc9abdd
    572adlqttsprqlqomlstsrqlolficeddabeedabeb8cdb7bc
    99egikoqsrqnrnqosootwtrpnllkgdccgdegdcca7bccgfdc
    78adfmqplqsqqrssrmkoptrrplihfe738cfbdfa87ba8aba9
    667aikkkjkgjjkgkmmlnjjjgifdab6cefd98bc7566478886
    6716beigkjnokmmhjnorrrnhididdcdd9bddd7968b732979
    3c9eilnrwrttvsrovvtvzuuljnknjkhfjkmeikfgceeidccb
    872bejrsqmolnmorrmqttnolgiegfifad7jihicdb9cc8997
    79agjfqolmosvqrrurprtuomgjjhfekicfhfefa769b96c99
    5c7cihqsptjnlpopqqorupnlkheghhfbaafhfefbbacdcabc
    0459egmqlnjnnjopppqrrllkjieedcda7acc9fb979bcca7b
    196bhipmrsoqoonqtopqvskkjkhehedegffefddbeceddcbb
    166dijpnnmnkrqpnuuorwqmokkgjkgefcdabcfc9cbe9ebb9
    49acilnmoqooollosupttppomljmjhhjihfhgihbecfggcbf
    0acfimpptrkmnkjlonopsplllhdffhjihiffeefebcbad9bb
    076dglmnrpmmlijmmnmqtpimkjfgijfgggfffcccc99a9979
    0569gdhlpojljhilnnlnsokgiihgfdcddbbb99886a878876
    0203bbghjgfehadfklinqkgddfdfa9bb8766633334523223
    000076baeec526abhifhhcbbccb7777645131302001
  `,
  tock: `
    000002334445566555554421
    000000011222233333333333222211
    0
    0012122222333466567667555321
    11445565543100000113456788988776531
    56554223455555666787776565332111000002344432
    58acddeeefghiiiiiiiijklllllkjhfc78bccba9887653
    a988acddca69dfhiihhgfdcbbccddca538aba97357887655
    99947deggghhiijiihjjklkkigd78bbba861023431025776
    969fikllkigggfdbdfgikkkif8bdca665003016777899864
    6379afhigbhjjggknnmmmmmlllkjhgeaaba50206abbb99a9
    678adgjlmlhgklllnmlmnmgknmigihbfhf8cca7a949ba755
    97eggffikkgikmopstuuuvusnifknonlhggdbcdffdbba73
    5cghlqstspjigijigjjoqqonmlkgjmmljcb8dddfda98986a
    9cfeglqsrnjiklkhimoqrqmppjijjjfhhffcgccb877969c9
    66afkklnmhmmlkonimmqqopomlllghhijfkjhifdd9ba8618
    69ahfjjmmjklmnjkooggjpqpmlmihmlgghgcdcbbcabc9498
    24aefjloomhgkiffjlnlnjjgglklkeheda63ab7398226386
    025adeglllifhikjonnplmcbfggeddff9ca6598aa66a9a98
    38gjljppqromouusutsyzuwttuqrqoqnjijhfjjihgih9cdg
    67chkmnqponlollqrppuspllkkiommiekgfgebb698bcaccd
    4admpnntssomlqptqkmmtrnnrojgkimkmjgibhidcdaaabfd
    4bggjhhoohnjjmikpmmkklnkllhhdgihhifcdfgd7878979d
    6bgfagesrjmhkonmkoloopkkoopmkijfefddabddebccgec9
    5dfgiffqsomkmolkommmmnlmlonjiikjjghdefdbcccbffba
    0fdhiiipqmoimlgmoikoqnklmmjkhggfeegfdbfccc9babab
    4cmikkltokmhmllmonlptqjjlnkkliihfcdfedgegeddcfcd
    4fknightpmlkhjjlnikppmjmkljlhghfffgfgcee7da9b9b9
    09hhhfhrrjikhkilmkgmpjfimmkiigfe7fddaccba8a78878
    09addcfpjehfiigihihmmihhijhdfecaaa9b989787576564
    06aa99bkhf9bedggfefilffegdcc9ba864703001111112
    025227afb7659cdacebeidbdcccabb98641
  `,
};

export const COUNTING: Movement = {
  tick: `
    0
    000000000000000000111
    000000000000001223333333322
    0000000000000000000133343222
    00000000000000235667776654321
    0000000000000001110000134565442
    0000001234432025789aaa9863000222
    00001333200000369abccddddcba988875324555421
    000000000024467899cdffgfedb986447775212100221
    00122235799abbbceffgggfec88cdca9aa97577500442
    004523798779ab98befghihgdegfecba78aba961
    01048974bfhhhgefhjkkighkkkigeddba88998631001
    646998bceggfdcdgghlopnllkdjllkhcceedcbcdb54412
    2065aghdfihffedfdkljihjookjhggbgg9efd9da78243404
    4588hkjkllkhihgbhjmpsurqtsqplknmggggd9db9b765742
    69abggikihikehijlosutrrrrmopomehgceabc952614603
    20149jmjlmhijhkjfjpsrmlrtqkopplgf96bda88a836562
    00003aa9beedecdljmtwupqurolpnkkhicdcc799736311
    122127e9ei9cegjjjpuvzutwutsiihkjebbc59581131
    22240dfcchffeehfhjstssrqrkjkhhjd799678424430201
    00102afd3bbccbbcfksvqqspmigikkfcb999838743322
    000059bbbb8a6badfnqwqoponmkgjedgd792544221
    00004eijgddfdc9benpopqsrqoliifhdbbab9863120002
    00004abcge9a99bdgkruusrqopmimi9ab957345331
    00001adcb6696b5delpurnonlihiheeb982145001001
    000005a975332588ahntpmjhlffdebcba3430021
    000008efdeab8558fklpqorrpkjikjifeb5468720511
    000004b9a7134046afjmolgjlffcbbaa9422201
    000007ffb9bdc9achkorrpqqqniegffba465332
    000006ccb9a98668cgkppnjjmkgfdbb79566322
    00000066544530137dknkllmmiebdb78710222
    000026abab8aca86dkmpqsqpqokllhcge889752
  `,
  tock: `
    0000234556666788887777777655443321
    0001345678899999a9999887765431000000000000000001
    0000000000000134555667766555544321
    02335544310001446767767656656555321
    00046799a9a8841067a9bab9a774233454432
    331000144443000012123477898764002445532
    0135677664246899987789aa997666777641
    0368abbbb9708dfgiiiiiijijihgea767766888642
    799aaa9845877cgijkihcbhikjigebb9878aaa87300122
    269cdeda7cfggfc9fhjjjjhfbaeffc87ab96157887510023
    adfgijjjhfhjllmlkiiiiedikkigdddddeeedb7335410342
    c7dhjjiijiikmnnmmpqrqonmjfecbghgecccb964001
    7ehfjlkhijmoqqqlpstqnppopolloonnleiihgc8ba767178
    bddlnmimonlmnkknonloqrrpnmoonnmkiggfeddd8aaa8865
    dginstsrqstvusootvstxwssuuronjilkigfabda0896155
    bhfmmpssqtvwvvtpxzwpvyxrqqqnkkliadgf9a8aa8550004
    deekproouwurqqtruvuyzvnqsmknkfgljffbefcc49967362
    8acjjippnnpqqonmvyvvwvxtnmrpmlghgehgae8873600262
    66dloknjijhijkjlsvytvrsvqtmnkehjeba93a656353
    59gnopnkjgfhhjmnqwvytsoloqnjkigbb9bca902564452
    adehnmhgklhkkffjswuppusomnhhmmhff989499655412221
    007hliibfffffdilttpttsuoleegdgc877758303
    36blomnmilmjhhjowusqrtsslkkgiia68877534553412003
    67ceklnjhjijghintwuwwvrspnnmnff8c867765015022
    03bjlikfehgdhfchlomoqqppjheffdddb5936645
    36ahmlejggfbbeegkrrnroqlhfehhdc99563521401
    034injikighd9gfilptqnommgadggdbb8da9566702
    0036dhba7b8a99aelqopqlkjfdehgba9676273242
    018fllhhikgdehekoprsqmkkhdcfeeaa77864547402
    003gkmflkllihffgptpompqkcddfgdba556655673021
    0003dadbcb885ceflplg9800000000001011002
    0046dcdghhedd9dellkf84
  `,
};

export const LONGCASE: Movement = {
  tick: `
    0
    0
    000000000000000122233445555555554321000000001111
    57688999babccdddedeecdbccdeeggfhgggeeecdcdedeeee
    787633799a88bdghjkllmlmlmllllmlmlmlklklkklkljkii
    356665589bbba8ceiklnoopqppqppponnmlkjhgfecbaa976
    012223345566789abbbaa98776666677787776544455432
    323456677989aaccddddcba999abcddeedcbaa9998886654
    00159abcccdcefjknnpppqppoonnmmllklllllkkkkjihgfe
    664278840238bdcbcefgffgjkmmmllkjjjjjjihggghhiiii
    6678abb85cgilmooppqqrrrqrqqrrqqnhhklkie79bceecae
    gededdfgfeikkinqssqppppppomjjjklmmmkigeb8eghgd7b
    dcbccdcbdghiklnonorqnjonhkkejidfffhiig9eeb64996b
    0315784bdab9gjkilqstvwvslkklkgcdhihcdd8bb8768aba
    7687a6aaedbffmopvwtsuvutvwuqmppmjlkiijjijjihjjgd
    88aa9cbde9ffjkoonrsqssqrqnfgjnononjgihgikkiefjif
    00200696aac99glnmnpojknlpnmolgfjighigeeffadbfb27
    77787cdababfegmrususstsqtrpppnkfjeglhjhkdikhkfbc
    2124413999dacimrqrvzzzxuuqomnmilmikilikkgieeehgd
    000432556569ddilonopnjmpmhfikhgihhffc9ce5bdec767
    00004887798a7cmppnllnrprpqqoljkhghcbegfcfcefdddc
    1221685888b9dgnsurktomojlmiiijheadcbcecdaba77987
    001352659a8bchortuukmmkmnjjmlggjfd9b97acb8889935
    000124576677bcmponpokmddgedecbbb9657995321231435
    0002223588a7bdkjmpnmmhif9dcdcddcab9854589423361
    000003778c9d9elnlolknjiijihjfde78a88976486855445
    0000077787acccnptqmrrrklmjjlkkkkijiijiihfgfeffee
    00000245679abcipqokmjlhfgfbdcbba8867467853556465
    00000053267547dkgkjhkeegfcccc38a725455343353311
    0000000001144559bcdb92000112442211
    000000100100368afbeec9a3976657702302
    0000000000000000642555766354414
  `,
  tock: `
    0
    0
    0
    000012324446678899898898999a9ba9a988543345778878
    000000014678998989aaddeeefeedddcedfefeeecca96315
    0000000000000368accdfffggfggfefeccba99776532
    0000000000000000001245677777764200000122221
    00000356788999a9a999888787763025787765210012321
    000355654037bccbdfijkkjjhhghgfc98acccbbbcbccdccb
    ccbceeeffggijjiiklljjlnoooppponnoopponmlllkkkkkk
    3687aegeadhhiorttssuwxxvuuvutsplmppokiiihhgghhhi
    bb8bacfggfgmonkqttrmprqnhijllkijidfjkkkifeeecbac
    7899974676dhjlnnmopmjnnjikhhhdhjidgihagiifcca836
    115300659cc9aefkoqrsttsqopolhfgggfd9257cfecbba88
    000240674851cfhosuutqnhlpqpoomllkjeegfdcfhhfdcca
    14127856abbacikkkruvvvsqrrppoopnnooomljjheghijji
    12644654989ccchfkmoplmmnnljkjiljje7adffddfc9a346
    011167534658ehmprtvssrqkmkmookmjljdgdeeihgdfe999
    66787abcabcafkpuuxvzzzxwupsqpqmlnppmkejlmlmkcgfe
    344457899abdffiqrnrponlmjhlifhiidececde789bbdb68
    00005422628a8ailjknmnmljikgggacghdaaec9999ca9597
    00133585577bbemqrqqnnkijlkjfhbdgejfaabbbdcdcaa98
    00003226469aaejqtqoonjqolkhmmibggegf9468bcac7958
    0001334636896dippoljlghggfdbfb882556474948566323
    0000003477588dilopnniikigbffdcbb9bb8a79786436575
    000104444577bdfoknmnknlkjijifcdcc6a89a7888637663
    0001115146867ahonrrplpnnnmllkjjjiihfedfdccca9aa9
    00010434444569hjkmljhggffddbdbb99854436620230434
    00000134455568ejjlkjhcfeddcdba755875563043322243
    00000012344463beghgfd899a6664631242302022
    000000000013347deffdedb9abdb93432354300001011
    000000001001125aaddeeb99bbda86332343000001
  `,
};

export const WATCH: Movement = {
  tick: `
    13445678887889988889988777654200001234555544321
    bbbccccccccccccdddddeeeefffffgggffffeeddcbbaaabb
    666655433345566777776532000023344432000000001234
    00000000000000221221
    45230020333435244354667778686755322
    999999998777543310000000000000000467899888753
    667776654322345666543100000234444320000013566777
    0
    00000000000000000000000000000000000003766545689a
    ccccccbbbbccbba98750008bdeffgffdca6029cddca09dff
    134555544334345777655689999998777776654323566543
    8750000001344334444443321
    12000000000000000155106875017999acbbbbba9995
    038986303687005acbaab956abba9acca004200089833897
    75200038a80002895035755aba503acb98aa940005305884
    0000000000000005054bc868937988500065000300000002
    000000003000001048beeeca853000323544511224
    000000000000000002477624012003
    00000100033300000018b9ba0547565000120000200344
    0053deijinnmjcbecghpspojahicbdhhfeeededcddbfeeef
    00000dfhlsppoonljlisrsonmmligcdedb6bceddecbdfac9
    0000507chloorli8hgirtrssqlgjmkghgegfffeefgegdecf
    005abbfhgoqottpiejltvrsurkhmmmmkkkljhdbfcdbdbaba
    000079egdlpqpojeghhqssqnljgdfge98bcda887cdde78b9
    00020736bggeddacc9bjggea896565983397678794878666
    00002a689ghi88868egmpmmfedefddcb8aa9899988bca8a9
    0089c8ifltsljjhcfclwyumkkhbbgghehjgffdggfaa79ab8
    0020a99fjnknkhdefkmuzrqnkihghggighfgheffefegbdae
    0069bddelurpqllkkknrzwsoknlkkkkkhhihjgfhefdddadb
    0000bdgkmvsmoljikipvxuunlllkkkhghefeedbbedaceb89
    000048befpqlk965bdisxwtnjjbgfbc98b86acca9cbc999a
    001004bcbggd90049dfjcb3000000000000417174604
  `,
  tock: `
    000000000000000000000000000000000011100000012345
    000000000000000000000000000000000000002456777652
    0000000000000000000000000000000000000000111
    0
    786755523
    89998888765530000000234444543331
    65200035676667788887765421
    334300246777643344320000000124565555556678888876
    ca5000007bddedca4000037997019cddc93adeeecba882
    789875000079982000005870000477500000000007997006
    100001
    4444567788889abbbbba99aabbcccb977899aaa998789aaa
    7630000000000001304400000358859ba1899759ba78983
    5896000069bcb8009cefec953400289997540009bba875
    0000001566400000006ceedbcdeeeb00000002579aaa9876
    00000134301776403abefeddcb953667779a999865567777
    005454000004323002002001
    0000000010100000005757141522000110010000001
    03200001313302588cff77cb570343655564330275354
    075009adahkeffbgjkpwvskhhhd80bebdcda8de7c7a96bbb
    009efg8edkmhgfgfjlpxttrqlkjhjihjeiiggfgggfefgedf
    0006fa00dkkjjhigdgltroolkllmmlkkikjkkijjjjiiiiji
    080efeeghoqmomjfciovwwtlmgaejbccfhfdd9bcacbbdb7a
    0000169cdllkigcdefnusomihffhe9dabbba7bbedcbc98bb
    04609db8cgiggb0679gmhjifbbb97db58aaab79543b59767
    037788955bca8147cegmlkjdddcca0780441857ba8876653
    0000aab7cmjihecdfimzysqojgefggbdgffdccddbbabdb09
    000005099jjhfdcdhhmwsqrnjkjgiigcccfbdcebedba970a
    000580a7aklggdfifgjvvtomllkjhhhhggc7eeb7bcdacbd7
    0088507b9jjhhgcfgjmtusrojkhhifgfcdba95a9cb7987
    4388570a3gfef95bcdkssnljiffa8b79ab64840007890005
    00340010000456468aejccdd88da89143956210000032302
  `,
};
