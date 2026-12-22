const W=900,H=1200;
const canvas=document.querySelector('canvas');
let c=canvas.getContext('2d');

const mix=(a,b,t)=>a+(b-a)*t;
function randomFrom(seed){
  return ()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
}
function sky(){
  const rand=randomFrom(4305),bg=c.createImageData(W,H);
  const colors=[[48,100,164],[60,123,185],[85,151,199],[122,174,204]];
  for(let y=0;y<H;y++){
    const height=y/(H-1),t=height*2.9999;
    const segment=Math.floor(t),blend=t-segment;
    const [r,g,b]=colors[segment].map((value,i)=>mix(value,colors[segment+1][i],blend));
    for(let x=0;x<W;x++){
      const i=(y*W+x)*4;
      const vapor=Math.sin(x*.005+y*.004)*1.45+Math.cos(x*.009-y*.006)*.81;
      const dust=(rand()+rand()+rand()-1.5)*4.2;
      bg.data[i]=r+vapor+dust;bg.data[i+1]=g+vapor*.85+dust;bg.data[i+2]=b+vapor*.62+dust;
      bg.data[i+3]=255;
    }
  }
  c.putImageData(bg,0,0);
}
// 每个字符的位置也决定了它属于哪一块会下落的拼片。
function drawCloud({lines,opacity,wisp},onGlyph){
  const shades=' .,:;~+=oxOCGH#M@';
  const dx=wisp?5.3:5;
  for(const [y,line] of lines){
    for(let col=0;col<line.length;col++){
      const glyph=line[col];
      if(glyph===' ')continue;
      const x=col*dx;
      const n=shades.indexOf(glyph);
      const amount=n<0?.78:(n-1)/(shades.length-2);
      const pale=Math.round(218+amount*37);
      const alpha=Math.min(1,opacity*(.34+amount*.66));
      c.fillStyle='rgba('+pale+','+Math.min(255,pale+5)+','+Math.min(255,pale+9)+','+alpha+')';
      c.font=(amount>.64?'700 ':'500 ')+(wisp?8.1:8.6)+'px Consolas, "Courier New", monospace';
      if(glyph!=='·')c.fillText(glyph,x,y);
      onGlyph(x,y);
    }
  }
}

// 一行就是一行云。数字表示基线高度，空格留给天空。可以直接修改下面的字符。
const formations = [
  {opacity:0.35, wisp:true, lines:[
    [0,"                                                                ,"],
    [7.1,"                                                ,      :  :      :            , ,"],
    [14.2,"                                                  ,   :   :  : :  ,  ,        ,"],
    [21.3,"                                                  ,  ,    :  :  :   ,,"],
    [28.4,"                                                                         ,"],
    [35.5,"                                                                ,"],
    [42.6,"                                                          ,           ,   ,"],
    [49.7,"                                                                           ,    ,"],
    [56.8,"                                                                         , ,"],
    [63.9,"                                                                   ,          ,"],
    [71,"                                                                         ,,    , ,"],
    [78.1,"                                                                                   ,"],
  ]},
  {opacity:0.24, wisp:true, lines:[
  ]},
  {opacity:1, wisp:false, lines:[
    [256,"                                             xCO"],
    [262.4,"                                     Cx  C#MML###O;:        +oC·#HC~"],
    [268.8,"                                  H#TM###MR@@@@MUM x      #MFMMMMM·#x"],
    [275.2,"                                 ~#MMM@L@@@@@L@@@MHNCOx xRM@@@@·@MMMG"],
    [281.6,"                                  #M·M@@@@A@@@@@H@@@@MH##MM@E@@@@@OM#"],
    [288,"                                ;oHMM@@I@@@@@A@@@@@A@@@@@C@@@@@·@@MM#"],
    [294.4,"                             o·MMM#M·@@@@@R@@@@@D@@@@@T@@@@@C@@@@@TMMM#="],
    [300.8,"                           O#MM@@O@@@@@I@@@@@D@@@@@Y@@@@@L@@@@@W@@@@@VMMC"],
    [307.2,"                           H#MA@@@@@R@@@@@E@@@@@T@@@@@R@@@@@U@@@M@U@@@MMF"],
    [313.6,"                        #H#TM## MG@M@@@T@@@@@P@@@@@L@@@@@L@@@@@N@@@@@R@MH"],
    [320,"                   ~C##MWMMMH#V###MM·@@M@@S@@@@@·@@@@@A@@@@@H@@@@@H@@@@Mx+G ;"],
    [326.4,"         O ~ :; ,  ##UMMM##U#M#MMFMMMMM·#@@@@·@@@@@I@@@@@A@@@@@A@@@@@C@@#M#·#~"],
    [332.8,"      PH####LMMM#MLMMM@#N MMMMRMMMMM·MMMM ·@@@@@·@@@@@R@MMM@D@@@@@T@@@@@CMMMM#T="],
    [339.2,"      ###·MMMM@A@M@@@H###MMHMMMMMEMMMMMOMMMM@OM##H#I@@@@@DM@@@@Y@@@@@L@@@@@WMM##"],
    [345.6,"   :oH·##MMMI@@@@@AMM###AMMMMMC@@@@@·@@@MMAMMM##R## @@E@@@@@T@@@@@R@@@@@U@@MMMU#"],
    [352,"GCG·# MM#·MM@@@R@@@##D##MMMTMM@@@C@@@@@T@@MMMG###M#TM@@@@P@@@@@L@@@@@L@@@@@NMM##O"],
    [358.4,"OHHHHHO###MMI@@@@MD##M##YMMM@@L@@@@@W@@@@@V@MMMM·MM M@S@@@@@·@@@@@A@@@@@H@@@MMHM#CC"],
    [364.8,"GGGAGGGGHRMM@@@EMM###T##MMMRMMMM@U@@@@@U@@@@MFMMMMM·MMM@@·@@@@@I@@@@@A@@@@@AMMMM#CH"],
    [371.2,"TOOCCCGGGH MT@@MM#P#####L#MMMMLMMMMMNM@@@@R@MMMM·MMMMM·@@@@@·@@@@@R@@@@@D@@@@MTM##G"],
    [377.6,"OO VCC GG·HHMMMS# #HH·###H#A#MMMMHMMMM@H@@@MMEMMMMMOMMM@@O@@@@@I@@@@@D@@@@@Y@@MMML#C"],
    [384," OO CC  GHHH·M##HH·HHHHHIH####AMMMMMAMM@@@CMMMMM·MMMM#A@@@@@R@@@@@E@@@@@T@@MMMRMM#HG"],
    [390.4," O RCC  C·HHHHH· GGCG·GGGHHR###MMDMMMMMTM@MMMCMMMMMTMMMM@G@@@@@T@@@@MPMMMMMLMMMM#L HC"],
    [396.8,"  OO OECCCCCOGGGGCOC CCCI GGHHD###MMYMMMMMLM#MMMWM### VMMM@@·@@@@@S@MMMM·MMM##A### HH"],
    [403.2," x  xx  O·CCC C OOOO  CCCCCEGGH #T####MRMMMM#U#MM##U ###MFM@@@@·@@MMM·M####I#####AHH#~"],
    [409.6,"++    == oxxxx  xoxxxxx xxO CCPG  HHLH# ##LM####N#####R##M@@·@MMMM·MMMM#·####H ##HHHDH"],
    [416,"  :          =  = = oxoo  x   CCC GG HHA#####H ####H#####EMMMMMOMMMMMOM##H#I#HHHHDHHHH#Y"],
    [422.4,"      :      ;;;  ; +  =  + = oxooox CGHHHA##HHHAH##HHCHHHH ·MH# MA#####RH HHHEHHHHHTHMM#"],
    [428.8,"  ,        ,:     :   ~  +  +  ++     C G HHHDGHHHHTHGGGGC GHHHT# #HHGHHH HTHHHG P GGH#L#x"],
    [435.2,"                       ;  ;;   ~ ~ ~~+o C DHHHGGYGGC CLC CO WGHH HV GGGG·GGGGGSGG GC  CGH A"],
    [441.6,"               .  .    :  :  ~ ~;~~~ ~+=xO CGTGCCC  OOOOO OOCCC GCCGG GGGCC·C C C·CCCCOx G GC"],
    [448,"                             ;  ;   ;  ~ oox  xx xooo xox  ONCCC C C CCC·OOO OO  OOO·Oxxx RGG"],
    [454.4,"                             :     : ;; ;~ ~~  ~~   = =  x O CCHCOO OECCOxxxxxo o ox O x xOC D"],
    [460.8,"                               , ::     ;; ;  ;  ;~ +++  oxxACCOOO xxx O·  x  Ax x  R CCO ECO x o  ,"],
    [467.2,"                                                 : :  ;  ~       o o = xOOOTOO O GOCGCCTCCOx ooo  :"],
    [473.6,"                                    , , ,::  : : :: : ;::  ;   ~ +  ++ =o O OO ooo x· OO xox +  +:"],
    [480,"                               ,              , ,         ,  :::             ~~ ~   oo=++ ++    ~;"],
    [486.4," ,   +x o                                    , ,     ,     ,,      ,                       :"],
    [492.8," ++  =o x=:                                            ."],
    [499.2,"   ~~+ +"],
    [505.6,"  :::   ; :"],
  ]},
  {opacity:1, wisp:false, lines:[
    [505.6,"                                           , o="],
    [512,"                                             OH#"],
    [518.4,"                                            +O#M#                                                                                                                                LGO"],
    [524.8,"                                              H#CH,                                                                                                                         GHR# H##"],
    [531.2,"                                              CGHHO                                                                                                                      +GL####HL#M"],
    [537.6,"                                           ,~oOOO HH ~                                                                                                             , GGH·HH##MA##HH"],
    [544,"                                            ~    xOUGC :                                                                                      H#HO           :G·#GOCG·H ## I###HHAHH"],
    [550.4,"                                              OO x  CO =++                                                                                  ~## NH           GH#M#·# HH#·GGGHH #HHHH"],
    [556.8,"                                              CGGC Hxxxxo                                                                                   G MMM#C O      :CH# MMMMMO#HHGHI##### HH"],
    [563.2,"                                             x CAOxxx = o                        ,                                                         O#MMMA#H H CH#MM#·#MMMMAM@MM#RGH###E###HG"],
    [569.6,"                                              x o = =+   ~                     ,#TMM                                                      HH#DHH #HTHHH#MCMMMMMT@@MM@GMM#HGTH## #PHH"],
    [576,"                                                  : :   ;;                     #M@@@S                                                  xHHDHHHH Y###HGLMM@@@W@@@@@V@M@@M·#H HHSHHHGG"],
    [582.4,"                                                                         OMF  MM@·@@MMM·G                                             GEHH#GHTH#MM#RH#MM@U@@@@@U@@@@MFMMMMH·HHHH ·HH"],
    [588.8,"                                                                       #RMM#@M·@@@@@·@###       ;G#MM#                             x H# ##PMMMHMLM#HH L##MM@N@@@@@R@@@MM·# HHH·HHHHH"],
    [595.2,"                                                                   H#HH#MMMEM@@@@O@@@@  #MMMMIMM#MMDMMMG                          o  CGSH#M#H·H#MM#AH#MMMHMMMM@H@@@@MEM@@MM HG HHOHH"],
    [601.6,"                                                                   #MMMMC@@@@@·@@MMMAMMMMMRM@@@@EMMM@MTMH                       : OC·GG###·HGHHHI  ##MA##MMMAMMM@@CMMMMM·##M#HAHMMMM"],
    [608,"                                                                 :G#MTMMMMMC@@#H  #####GMMMM@T@@@@@PMM MML                       =GGHHH M#H#H·HHH##R#####DM#MMMT@@@MMCMMMM#T##H#MGMM"],
    [614.4,"                                                                 xY#MMMML#MM##WMMMMMVM###M·M@@@@SMMM##·MMM#x        ####HMo        COHHHMM #HHH#IM##MMDMMMMMYM@@M#L#HHMMWM##HHV####M"],
    [620.8,"                                                                GHH #RHGGMGU#MM@@UMMMMMFM#MM@·MM#M#·#####I#Hx   =##MMAMMMMM        =CH AM#GGGR##MMMEMMMMMTM#GHMR#####U#HMM#UHHH##F##"],
    [627.2,"                                                        H      xHGLHH #@LHHMMMN@@@@@R@@MMM·###MM·#MMMM·MMM#H    M#DMMMM@TMMMM       OHH##MGHG###T###MMP#MM#H GHH##LMMMM#NM### RGG#M#"],
    [633.6,"                                                        GS    G·HHH #AMMHG#H#H## H#MMMME@@@MMOMMM #OMM@MMI#HHGCDMM#MMY@@@@@L@@MMM = HH#VHHGHH  HHH#S #HHH·HH###AHHHMMHMMM## #HGGGE#M"],
    [640,"                                                       xGGG ,~CHHG #  H#AHGHHHA#H#MMCMMMM@·M#M#MAM###MRMMMMMEMMMMMT#MM@@R@@@@@U@@M##U####  ####H·#####·### #IMMMM#AH#M#MAM###GCC G##"],
    [646.4,"                                                      C G·C  ~ oxGHHGRHHGCOD xxOCT#MMMMCMMMMMTMMMMMG#M#M@T@MMMMPMMM@@L@@@@@L@MMMMNM####RMM##H H####·HH##M·#####RMM###DH##H#TGHH G GH"],
    [652.8,"                                                  ~ HHOGGO;;  CHH#ICG HHDH##MMYMM #MLM@@MMW@@MM@VMMMMM·MM#@@S@MMMM·@@@@@A@@@MMHMMMMMH###MMEH#HH#O#####O#####I##MMMD# ###Y###HGLHHHGO"],
    [659.2,"                                                  x·HGHH   xGHH H GCGE HH #TMMMMMRMMMM@U@@MM@U@@@@@F#H# C·H#@@@·@MMM@I@@M#MA#  OC MMMM#CM HG · ####AH##M#R#MMMMEMMM#MT##MM#RHHHHGUHC"],
    [665.6,"                                                xGCGHHT HO HGHHHHGTOOOOCP H#M#L#MMMMLMM@M@N@M@@@R@H    O  xO·@@@@M·MM@HCo+  +   =oG#TMM ## GGG HTH HH#G####MTMMMMMPMMMMMLMMM##LHGGG"],
    [672,"                                              ;xCGCWGHHHHV #HGH· CO  SGGGH#· H###AH## #HM@@MHH CCOx=ooxxxxo =O#OG#HCG Cx O DCGGGHYHGHMML#CGCCWGGHHHV H###·#MM##S#H###·M#MMMAMM#H HGG"],
    [678.4,"                                              ~OUGCGGGUHH H#FGHCCG·CCGGH·####MI# CHHA##MMMAM#xo o    =o==+    +  CROCHHHEH## HT#M@M#RH HHGUG GCGUGGGGGF###H#·HHHHH·HHH MI#H GHA ##HG"],
    [684.8,"                                              =CCCGNGGGH RHHGGC·CCxOG·GH###·#H#HGR GHH#D## GC =   ; xGCOx+   OCGGOCCCT G HH GGGHHLGGHHGLH HHH GCC CRCGGHH HHHHH·HHHH#·H### RHH#HGD#H"],
    [691.2,"                                              xOHO OCCHGGHHCEOOOO=  oxCHOHHHHHICG GG G#HHGYCC  O  OCGG CCo=xVH#MCO GGGG  CCGGG· GGGGA GGGHHHHHGG  OO CEGGGG OHHH H HHHHGIGCO O  CCHH"],
    [697.6,"                                             ~ x oxxOOOO CGC OO·o~    CGHGGRGGCOCE CCGH CCCCCRCCCCGUGG CCU CH##FOo  G CCCOO  GGGCICCCCCA HH HAHGCxOCCCCCC·G GGH HGH HRGHCOOxOOO OxxG"],
    [704,"                                             +    o OOT OOOO   x ; ; + C CCCCOxxxxOO GCCOOLO OO LCCCCCN   CGRHHCx     OO·xxxOC·C OCC OOO ODGHCHGTCO O C  OCCTCGGGGGCGCCG CC o =  o x"],
    [710.4,"                                             ~=   =  O  x   =         +== ==  += ooxOCO·Ox  xxxx   HOOxOCHHHHHGxo== o== = xOO O OOO    xxxO OYCCCOOLOOO xxxxO CVOOOO · C CCSxoo   oo"],
    [716.8,"                                              +  ++oxxx o  + ~ ~ :              ;; ~==  =  +=  +    +=oxOO CCCOCC  o=+= =xx  x x o  +   =   xOC R O    x    xxxxxxoxx xO·O x  o=++=o"],
    [723.2,"                                               + ~~~ +++      :                    ,   ,         :   ~  ==oo xx xOx  o    =xx o  =    +==o=oo  x ox   oo =+==o  + +=+==   + =+=+ +"],
    [729.6,"                                              ~   ;;    ;   :    :                                  :: ;   ~  ++  =  o oo =oo ==   +++ = =  = o     o  +  ~    ;      ;  ; ;   ~ ~+"],
    [736,"                                                                 ,                            , ,   , ,         ; ; ~ ~ ~ ~~ ~~~         + ~ ~  ~   ::                      :::  :"],
    [742.4,"                                                           ,  ,   ,  ,     ..           ,  ,      , :: :               , ,, ,  :      ::   ,  ,                            .  ,"],
    [748.8,"                                                              ,                    ,     ,        ,    , ,         ,"],
  ]},
  {opacity:0.87, wisp:false, lines:[
    [755.2,"                                     :     +"],
    [761.6,"                                       ; =  OOOo+"],
    [768,"                                         +C GLGG                     ,  ,"],
    [774.4,"                                         OR G###"],
    [780.8,"                           TCOxo       =H##MMLMM# HNHG"],
    [787.2,"     ,              == ;  CCGG GCx;    H#MAMMMGGHH#GOGH+            ,:"],
    [793.6,"         ~~       xGGFHH CC·CCCCG· + xHIHGHHHA##HCCAGG            ;   ~"],
    [800,", ;xOo+          GRHH#H ·CCGOG·###MM·##HH#RM##MMDM HG T:          ;"],
    [806.4,"  +AGGO   + == HHHGG EHG CGO####MOMMHHHI#MMMMDM@MMMYGGo"],
    [812.8," xG##MAGCHHHA#G##GCHHHHG·HHG##AMMM#HR##MMME@@MMMTM##HHR"],
    [819.2,"GH#RMMM##DMMMMMTG ###C##HHGT#MM#HG###MMT@@@@@P@@@MMLHCGCO    ,"],
    [825.6,"I#MMMMDMMM#MY@MCH#LMM###W###HGVH #HH·MMMMMS@@@@@·@MMM#ACHCOGHGC"],
    [832,"H##E#GH#G GHGGGR##MMMUMMMMMU#HHHHFHG GG·GGHHM·@@@MMIM### A####HAG"],
    [838.4," GHG #PHHGGHLHH##MLM#MMMNMM###RH#HHH·HHHHH·#HHG#·M###MRMMM#MD#HH C"],
    [844.8,"G GS GGGG·GG HHA# ###HMMM MHM####E###H O ####OHGC#MIH#MMMDMMMM#YH"],
    [851.2,"·G GGG·GGGGCIG   #A##MMMAMM###C##M##·##HH#A####HRGGCCGEMMMMMT#### ="],
    [857.6,"C C·GGG G·CCO CRHHH##D##  HT# ###C#M#M#THHHHH HH GCTC    PMMM##L#HG"],
    [864," CCC C G GO  x CGHDHH#HHYHHHHG ## ##W###HHVHHHHH G  O SxxHMM·#H##HAo"],
    [870.4,"xOOA CCGGROxo  xCC GGTG GGGRGG H#UHHH HUHG HHFG GCC·  oo xCCHHGIGGGO"],
    [876.8," oxOOOGCCCx=  ~  xPCCCCCLCCGCCLGHHGGNGGGHGRCCCCC  Oxo= + +ox·CCC   x"],
    [883.2,"   ooo ooo       ;  ~+~+ += o o x x  oooo oooo==++~~ ;  ~+  O CI xoo"],
    [889.6,"   ~~;     :  ,    ,     ,,          ,        :    ==== ~  == =+  ~"],
    [896,"+    , ,               :,               ,,      :  ; ;  :  :     ;;  :"],
    [902.4,";:        .,   ,   ~ ++ +   ::    ,                    ,     :  ;"],
    [908.8,"    :               ;                              ,     :        ~ ~"],
    [915.2,"    +                         , ,                      ,       :    ;"],
    [921.6,"  ~ ~                                           ,            ,    ::"],
    [928,"    ;"],
    [934.4,"xo+~;~;"],
    [940.8,"+~;:                                          ,"],
  ]},
  {opacity:0.7, wisp:false, lines:[
    [998.4,"~  :                                               ,"],
    [1004.8,"x+~~ :"],
    [1011.2,"o~;                                  ,"],
    [1017.6,"                                            ,"],
    [1024,"                                        ;   :       , ,"],
    [1030.4,"                         ,       ,~ o oxO   +  :;~ =   :   ,"],
    [1036.8,"                   ,  ,           +    o x        OOx=   ;:          :  ;:  ~==oxxo=           ,"],
    [1043.2,",         ,                  ;  ~  ++~    +  ~  ; =o=    ;        ~::==o +  ===oxx                         oo         OCO"],
    [1049.6,"    ,       , ,      ,,,       :        ,  ,    ,         :,      ,         ~  ~+=+              ~:      ~  o      OO GH·            =;   ,"],
    [1056,"::  :      :               ,     ,                                                           :oO             + ~ oOCOxGCx = =xxo  OCCCCDOOO"],
    [1062.4,":          :     ,    :           ,      ,                          ,                        ,  +       : +++== o ·OO  ====+    +xOCE CO OT C =   ,"],
    [1068.8,"                     :  : ::     ,         : :                     ,    :   ,                           ,     +  o = o +ox  ~;   +ooox xxx OOx"],
    [1075.2,"   ::      : ::           :  : :    ::   ,, :  ,     ,                      ,                                ; == + oo= +oox= ~ ;   :  ; ;   ~"],
    [1081.6,"     : ::      :::     : : :   : :  ; ::            ,                    ,,                                 :~OUH CCGU    ~"],
    [1088,"    ::              :       :      ;                 ,                                : x ,=GO               OH#GGNGG C+ :"],
    [1094.4,":     :     :      :    ::         : :        ;             , :            ,      :   C·G C HSxx=         =CH CHGHGHHHHHO   ,"],
    [1100.8," , :         :::  :   :  ::     : ,      :       :                       :           O  O · COGC·x C ~~   =CACCC CAH####CGCO"],
    [1107.2,"    : :                 : :::                      :   ;          ,    :            C       xxO HHH·o=      OOC CC H#T## HCC ,                        ~~"],
    [1113.6," , :              :;                :   :          +++== +   :;                    xE       +xH#O##   ++  OODO   CYGH###LGCx         ,          : xxOC·"],
    [1120," :    : ;;     ; ;~==T  o          :   ;:        HG·HO O · =oOCIGo;             ; oCOC   x CHA###HHRx==o+xCG OOxxOOOO  HHGx~                      C·CO xOI x+"],
    [1126.4,"    :     : :      + o   ;        ,: ==; : :   o·GGG O oooOC· Cx         :;;  ;;  =OO =~  TC CCO O Ox=  ~=oxo o = = o==OL  ;   ,        ,     : ;ox xooxxx x  :"],
    [1132.8,"         , ; ~  ~   +                   ,  ,:  ;    ~       ~  ~    :      ,          :  :        ; : ,              ,    ,    ,                : ::;       :            ~"],
  ]},
];
