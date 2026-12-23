/* 各段沿两关节的连线建立局部坐标，圆柱明暗、接缝与转轴分别绘制。 */
function pin(x,y,r,angle,ratio=.9){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(r/20,r*ratio/20);
  disc(0,0,21,21,0,1);
  disc(0,0,18.5,18.5,0,ramp([-8,-17,10,16],[.05,.52,1,.2]));
  disc(0,0,15.6,15.6,0,1);
  disc(0,-.2,12.8,12.8,0,ramp([0,-11,0,11],[.1,.44,.96]));
  disc(.3,.7,6.8,6.8,0,1);
  disc(.2,-.6,4.65,4.65,0,ramp([1,-5,2,4],[.08,.53,.91]));
  rim('M-16 -6 Q-13 -16 -2 -17',1.65);
  pen('M-2 2 L1 -2',1,2);
  g.restore();
}
function axle(x,y,r,a){
  g.save();g.translate(x,y);g.rotate(a);
  const s=disc(0,0,r*1.07,r,0,1);
  within(s,()=>{
    bloom(-.18*r,-.55*r,r*1.6,r*.5,-.24,.19,.8);
    for(let i=-1;i<=1;i++){
      g.save();g.translate(r*.21*i,0);
      const p=new Path2D();p.moveTo(-r*.25,-r);p.bezierCurveTo(r*.21,-r*.95,r*.45,-r*.5,r*.26,r);
      pen(p,1,4.1);g.translate(2,0);pen(p,.16,1.5,.8);g.restore();
    }
  });
  pen(s,1,2.1);
  g.restore();
}
function phalanx(x0,y0,x1,y1,ra,rb,in0=8,in1=10,facing=0){
  const len=Math.hypot(x1-x0,y1-y0),a=Math.atan2(y1-y0,x1-x0);
  g.save();g.translate(x0,y0);g.rotate(a);
  const s=in0,t=len-in1;
  const skin=new Path2D();
  skin.moveTo(s,-ra);
  skin.bezierCurveTo(s+(t-s)*.25,-ra*1.018,s+(t-s)*.76,-rb*.965,t,-rb);
  skin.bezierCurveTo(t+rb*.39,-rb*.39,t+rb*.44,rb*.44,t,rb);
  skin.lineTo(s,ra);
  skin.bezierCurveTo(s+ra*.47,ra*.5,s+ra*.53,-ra*.53,s,-ra);
  skin.closePath();
  g.beginPath();g.moveTo(-1,-ra*.88);g.lineTo(len,-rb*.91);g.lineTo(len,rb*.9);
  g.lineTo(0,ra*.87);g.closePath();g.fillStyle=tone(1);g.fill();
  const stripes=[[0,.77],[.07,.42],[.17,.17],[.29,.01],[.39,.08],[.56,.43],[.71,.86],[.84,.99],[.96,.91],[1,.59]];
  plate(skin,[0,-ra,t*.021,rb],stripes,()=>{
    const d=new Path2D();d.moveTo(s+3,-ra*.97);d.lineTo(t-1,-rb*.98);
    rim(d,2.3);
    const p=new Path2D();p.moveTo(s+ra*.31,-ra*.49);p.lineTo(t+rb*.15,-rb*.48);
    pen(p,0,ra*.23,.44);
    const end=new Path2D();
    end.moveTo(t-3,-rb);end.bezierCurveTo(t+rb*.37,-rb*.43,t+rb*.31,rb*.5,t-3,rb);
    pen(end,.05,2.8,.73);
    const near=new Path2D();
    near.moveTo(s+2,-ra);near.bezierCurveTo(s+ra*.58,-ra*.51,s+ra*.53,ra*.51,s+2,ra);
    pen(near,.02,2.2,.82);
    if(facing)bloom(t-10,rb*.58,1.6*rb,rb*.83,.1,1,facing);
    const lower=new Path2D();lower.moveTo(s,ra-4);lower.lineTo(t,rb-4);pen(lower,.07,1.6,.56);
  },2.25);
  g.restore();
}
function smallDigit(){
  axle(520,710,29,-.99);axle(565,649,27,-1.04);
  phalanx(514,708,565,651,28,24,6,9,.33);
  plate('M543 631 C548 613 570 588 585 589 C601 588 608 600 601 617 L593 638 Q588 652 566 646 Q541 641 543 631Z',
    [553,607,597,636],[.74,.23,.03,.48,.95],()=>{
      bloom(580,601,25,9,-.52,0);
      rim('M549 622 Q572 585 593 594',3);
      pen('M598 598 C604 607 591 621 592 636',.97,3.6);
    });
  pin(579,653,7,-.8,.69);
}
function ringDigit(){
  axle(561,737,34,-.36);axle(656,692,30,-.7);axle(686,617,31,-.91);
  phalanx(654,693,686,618,28,29,13,8,.32);
  phalanx(560,735,655,693,35,28,10,12,.24);
  const tip='M653 579 C660 563 675 562 692 571 C712 580 724 596 718 612 C714 625 704 631 686 627 Q657 620 652 600 Q649 589 653 579Z';
  plate(tip,[698,573,669,620],[.5,.04,.19,.63,.94],()=>{
    bloom(674,581,28,18,-.62,0);
    bloom(683,614,44,20,.34,1,.76);
    rim('M652 590 Q655 557 689 572',3.1);
    pen('M668 567 C697 569 671 594 719 609',.98,2.8);
    rim('M676 572 Q684 574 686 584 C690 600 709 602 713 607',1.9);
  });
  pin(663,700,12.1,.65,.83);pin(705,630,6.2,-.5,.66);
  pin(568,743,13,.25);
}
function middleDigit(){
  axle(620,790,37,-.16);axle(753,729,33,-.91);axle(797,658,32,-1.07);
  phalanx(618,787,753,729,33,33,9,11,.17);
  phalanx(754,731,798,659,31,32,14,9,.26);
  plate('M763 603 Q766 583 787 583 C807 580 812 597 820 616 Q837 651 830 658 Q819 673 792 664 Q770 655 765 635 Q759 620 763 603Z',
    [763,628,818,596],[.97,.67,.21,.015,.55],()=>{
      bloom(801,598,33,20,.71,0);
      bloom(792,652,46,25,.74,.99,.88);
      pen('M773 589 C789 580 801 588 806 602 C811 615 814 626 819 627 Q823 626 819 615',.94,2.8);
      rim('M777 588 C806 580 806 602 815 619',2.4);
      rim('M819 633 L828 651',1.6);
    });
  pin(772,745,13,.96,.83);pin(812,670,7,-.34,.69);
}
function indexDigit(){
  axle(688,871,41,-.26);axle(806,812,35,-.54);axle(872,727,31,-1);
  phalanx(692,872,808,813,42,31,15,14,.28);
  phalanx(805,813,873,729,31,30,14,14,.11);
  plate('M847 702 C853 681 868 654 892 642 Q910 632 923 641 Q932 648 925 658 C913 677 906 713 899 732 Q891 752 876 731 C869 720 861 714 847 711Z',
    [863,671,913,698],[.54,.15,0,.35,.84,.96],()=>{
      bloom(897,662,48,13,-.86,0);
      bloom(869,720,42,20,.77,1);
      pen('M905 637 Q931 641 920 657 Q910 673 910 692',1,3.4);
      rim('M886 647 Q919 627 924 652 Q914 672 912 687',2.7);
      rim('M854 690 Q865 665 877 656',2.2);
    });
  pin(883,744,10,-1.18,.71);pin(822,825,14,.56,.8);
  pin(700,883,17,.72,.9);
}
