/* 人物细节。小面积的纸白用来勾出面颊、衣褶、鞋底与指尖。 */
function cloth(d,axis,stops=[1,.65,.12,.34,.82,1]){
  wash(d,ramp(axis,stops));pen(d,1,1.26);
}
function fold(d,w=1.32){pen(d,.99,w,.92);}
function gleam(d,w=1.26){pen(d,.025,w,.93);}
function profile(x,y,s,r,flip=false,longHair=false){
  placeAt(x,y,0,0,flip?-s:s,s,r,()=>{
    if(longHair){
      wash('M6 -7 Q-5 -14 -12 -4 C-19 2 -16 11 -29 9 Q-23 17 -14 14 Q-16 18 -26 15 Q-18 23 -9 17 Q-6 23 -14 23 C4 25 2 5 6 -7Z',.99);
      gleam('M0 -7 Q-9 -9 -13 2 T-23 11 M-2 -4 Q-7 0 -8 9 T-20 19 M-2 4 Q-3 14 -8 16',1.05);
    }
    cloth('M-8 11 Q-4 6 -7 1 L4 -3 Q4 9 6 14 Q3 18 -8 11Z',[-5,8,4,12],[1,.94,.47,.26]);
    cloth('M-6 -5 Q-1 -12 6 -8 Q9 -6 9 -3 L11.6 .5 L9.7 1.4 L9.4 4 Q9 8 6.8 8 Q4.5 8 1 6 L-5 3Z',[-5,0,9,-5],[1,.77,.34,.03,0]);
    wash('M-8 5 C-14 -3 -9 -11 -3 -11 C2 -13 7 -11 9 -8 Q8 -6 4 -7 Q3 -4 0 -3 L1 2 L-1 1 L-3 5Z',.99);
    if(longHair)wash('M0 -10 Q7 -11 8 -7 C3 -5 4 3 -1 8 L-9 6 Q-6 -4 0 -10',.96);
    gleam('M-8 -4 Q-7 -9 -1 -9.5 L3 -9',1.13);
    disc(.1,.8,1.45,2,-.23,.41);pen('M.6 1 L0 0',1,.66);
    fold('M5 -3 L8 -3 M6 -1 L8 -1 M7.6 3.4 L9 3.4 M2 6 L5 7',.95);
    gleam('M8 -6 L8 -4 M6 1 L7 .2',.78);
  });
}
function palmSmall(x,y,s,r,mirror=1){
  placeAt(x,y,0,0,s,s*mirror,r,()=>{
    cloth('M-2 -2 L1 -2 Q5 -5 8 -5 Q9 -4 5 -2 Q9 -1 15 -4 C17 -3 15 -2 13 -1 C10 2 6 4 3 2 L-2 2Z',[-1,3,0,-4],[1,.63,.15]);
    fold('M6 1 L13 -1 M10 1 L15 -2',.75);
  });
}
