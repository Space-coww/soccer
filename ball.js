// physics
function step(dt){
const b=B;
if(keeperHolding)return;
const previous=b.p.clone(),sp=b.v.length();
b.cd-=dt;const fl=b.kn&&b.p.y>.3;b.v.y-=9.8*dt*(fl?.5:1);const drag=fl ? .0025 : b.p.y>.3 ? .0065 : .011;b.v.addScaledVector(b.v,-drag*sp*dt);
if(b.volleyLift>0){
  b.volleyAge+=dt;
  const ramp=Math.min(1,b.volleyAge/.22),fade=Math.max(0,1-Math.max(0,b.volleyAge-.62)/.53);
  b.v.y+=b.volleyLift*ramp*fade*dt;
  if(b.volleyAge>=1.15)clearVolleyMotion();
}
if(b.p.y>.3){b.v.add(new V().crossVectors(b.w,b.v).multiplyScalar(.005*dt));b.w.multiplyScalar(1-.12*dt);
if(b.kn&&sp>6){
// Rapidly changing, low-spin impulses make the flight dart without allowing an unbounded curve.
b.t+=dt;b.knChange-=dt;if(b.knChange<=0){b.knSideSpeed=(Math.random()<.5?-1:1)*(3+Math.random()*6);b.knImpulse=(Math.random()-.5)*(4+Math.random()*7);b.knVertical=(Math.random()-.5)*(2+Math.random()*6);b.knChange=.09+Math.random()*.19;}
const rel=b.p.clone().sub(b.knRayOrigin),sidePos=rel.dot(b.knSide),lateralVel=b.v.dot(b.knSide),travel=Math.max(0,rel.dot(b.knRayDir));b.knBudget=b.knInitialBudget+travel*b.knGrowth;
const envelope=Math.max(0,1-Math.abs(sidePos)/b.knBudget);
const sideAccel=(b.knSideSpeed*.42+b.knImpulse*Math.sin(b.t*9.2+b.ph[0])*envelope);
b.v.addScaledVector(b.knSide,sideAccel*dt*b.knSideStrength);
b.v.y+=b.knVertical*Math.sin(b.t*12.7+b.ph[1])*dt*.45;
// Boundary gradually widens with distance; it still constrains the ball to its intended corridor.
const predictedSide=sidePos+lateralVel*dt;if(Math.abs(predictedSide)>b.knBudget){b.v.addScaledVector(b.knSide,-Math.sign(predictedSide)*Math.min(12,(Math.abs(predictedSide)-b.knBudget)*12)*dt);}

}}
b.p.addScaledVector(b.v,dt);
if(!scored&&Math.abs(previous.z)<=HZ&&Math.abs(b.p.z)>HZ){
  const goalZ=Math.sign(b.p.z)*HZ;
  const crossingT=(goalZ-previous.z)/(b.p.z-previous.z);
  const crossingX=previous.x+(b.p.x-previous.x)*crossingT;
  const crossingY=Math.max(.22,previous.y+(b.p.y-previous.y)*crossingT);
  if(Math.abs(crossingX)<GW-.1&&crossingY>=GH-.3&&crossingY<GH+.42){
    b.p.y=Math.min(b.p.y,GH-.12);
    b.v.y=-Math.max(70,Math.abs(b.v.y)*.85);
    b.v.z=Math.sign(goalZ)*Math.abs(b.v.z)*.82;
    b.w.multiplyScalar(.35);b.kn=0;
    msg('BAR DOWN!',900);
  }else if(Math.abs(crossingX)<GW-.1&&crossingY>=0&&crossingY<GH-.1){
    pendingGoalCrossing={x:crossingX,y:crossingY,z:goalZ};
  }
}
if(b.kn&&b.p.y>.3){const relNow=b.p.clone().sub(b.knRayOrigin),sideNow=relNow.dot(b.knSide),travelNow=Math.max(0,relNow.dot(b.knRayDir));b.knBudget=b.knInitialBudget+travelNow*b.knGrowth;if(Math.abs(sideNow)>b.knBudget){b.p.addScaledVector(b.knSide,Math.sign(sideNow)*(b.knBudget-Math.abs(sideNow)));const lateral=b.v.dot(b.knSide);if(Math.sign(lateral)===Math.sign(sideNow))b.v.addScaledVector(b.knSide,-lateral*.65);}}
if(b.p.y<=.22){b.p.y=.22;if(b.v.y<0){b.kn=0;if(b.v.y<-1.5){b.v.x*=.88;b.v.z*=.88;b.w.multiplyScalar(.6)}b.v.y*=-.62;if(b.v.y<1)b.v.y=0}
if(b.v.y===0){const k=Math.exp(-.45*dt);b.v.x*=k;b.v.z*=k;b.w.lerp(b.v.clone().cross(UP).divideScalar(.22),Math.min(1,6*dt))}}
if(mode==='match'&&!scored&&Math.abs(b.p.x)>HX&&Math.abs(b.p.z)<HZ){
  const awarded=oppositeTeam(lastTouchTeam);
  awardRestart(awarded,'THROW-IN',Math.sign(b.p.x)*(HX-.7),b.p.z);
  return;
}
if(mode!=='match'&&Math.abs(b.p.x)>HX){b.p.x=Math.sign(b.p.x)*HX;b.v.x*=-.5;b.kn=0}
if(!scored&&Math.abs(b.p.z)>HZ){
const side=Math.sign(b.p.z),goalZ=side*HZ,mouth=Math.abs(b.p.x)<GW-.1&&b.p.y<GH-.1;
if(mouth){if(Math.abs(b.p.z)>HZ+.3)registerGoal(mode!=='match'||side===ownAttackDirection)}
else{
const px=Math.sign(b.p.x||1)*GW;
if(Math.abs(b.p.y-GH)<.3&&Math.abs(b.p.x)<GW){b.v.y=(b.p.y>GH?1:-1)*Math.abs(b.v.y)*.6;b.v.z*=-.7;b.kn=0;b.p.y=GH+(b.p.y>GH?.3:-.3);msg('Crossbar!',800)}
else if(Math.hypot(b.p.x-px,b.p.z-goalZ)<.3&&b.p.y<GH){const nx=b.p.x-px,nz=b.p.z-goalZ,l=Math.hypot(nx,nz)||1;b.p.x=px+nx/l*.3;b.p.z=goalZ+nz/l*.3;const dn=b.v.x*nx/l+b.v.z*nz/l;if(dn<0){b.kn=0;b.v.x-=1.6*dn*nx/l;b.v.z-=1.6*dn*nz/l}msg('Off the post!',800)}
else if(mode==='match'){handleEndLineOut(side);return}
else{b.p.z=goalZ;b.v.z=-side*Math.abs(b.v.z)*.5;b.kn=0}
}}
if(scored){if(Math.abs(b.p.x)>GW-.2){b.p.x=Math.sign(b.p.x)*(GW-.2);b.v.x*=-.2}if(b.p.z<-HZ-2.8){b.p.z=-HZ-2.8;b.v.z*=-.15;b.v.x*=.5}if(b.p.z>HZ+2.8){b.p.z=HZ+2.8;b.v.z*=-.15;b.v.x*=.5}if(b.p.y>GH-.2){b.p.y=GH-.2;b.v.y*=-.2}}
// Both sides defend their own goal with the same keeper logic.
if(keeperEnabled&&!scored){
  const keepers=mode==='match'?[opponentKeeperState,playerKeeperState]:[opponentKeeperState];
  for(const keeper of keepers){
    const goalZ=keeperGoalZ(keeper);
    const travel=b.p.clone().sub(previous),travelSq=travel.lengthSq();
    const keeperCenter=new V(keeper.x,1.05,keeper.z);
    const contactTime=travelSq?Math.max(0,Math.min(1,keeperCenter.clone().sub(previous).dot(travel)/travelSq)):0;
    const contact=previous.clone().addScaledVector(travel,contactTime);
    const speed=b.v.length(),groundPickup=contact.y<.48&&speed<12;
    if(keeper.cooldown<=0&&b.v.z*goalZ>0&&Math.abs(contact.x-keeper.x)<.88+keeper.dive*.25&&contact.y>-.35&&contact.y<2.25&&Math.abs(contact.z-keeper.z)<.72){
      clearVolleyMotion();
      const keeperDefense=mode==='match'?teamMultiplier(keeper.team,'defense'):1;
      const catchChance=Math.min(.85,(groundPickup?0.58:speed<22?0.38:0.2)*keeperDefense);
      if(Math.random()<catchChance){
        keeperHolding=keeper;keeper.holdTimer=1;
        b.p.set(keeper.x,.72,keeper.z-Math.sign(goalZ)*.65);b.v.set(0,0,0);b.w.set(0,0,0);b.kn=0;
        keeper.cooldown=.8;lastTouchTeam=keeper.team;lastTouchByPlayer=false;
        gameFeedback('save');
        msg(groundPickup?'KEEPER GATHERS!':'CLEAN CATCH!',900);
      }else if(keeper.dive>.15&&Math.random()<Math.min(.9,.72*keeperDefense)){
        const side=Math.sign(contact.x||((Math.random()<.5)?-1:1));
        const timeToLine=Math.max(.16,Math.abs((goalZ-contact.z)/(b.v.z||1)));
        const outsidePost=side*(GW+.75);
        b.p.copy(contact);
        b.v.x=Math.max(-50,Math.min(50,(outsidePost-contact.x)/timeToLine));
        b.v.z=Math.sign(goalZ)*Math.max(4,Math.abs(b.v.z)*.3);
        b.v.y=Math.max(2.2,Math.abs(b.v.y)*.55);b.kn=0;keeper.cooldown=.55;
        lastTouchTeam=keeper.team;if(keeper.team==='player')lastTouchByPlayer=false;
        gameFeedback('save');
        msg('DIVING SAVE — PUSHED WIDE!',950);
      }else{
        b.p.copy(contact);
        b.v.x+=(contact.x-keeper.x)*3+(Math.random()-.5)*2;
        b.v.z=-Math.sign(goalZ)*(Math.abs(b.v.z)*.45+3);
        b.v.y=Math.abs(b.v.y)*.5+1.2;b.kn=0;keeper.cooldown=.45;lastTouchTeam=keeper.team;if(keeper.team==='player')lastTouchByPlayer=false;
        gameFeedback('save');
        msg('KEEPER PARRY!',850);
      }
    }
  }
}
resolvePracticeItemCollisions();
// player contact
if(!SK&&bringBallLock<=0&&!tackledPossession){const dx=b.p.x-P.p.x,dz=b.p.z-P.p.z,dl=Math.hypot(dx,dz);if(dl<.5&&b.p.y<.7){clearVolleyMotion();const nx=dx/(dl||1),nz=dz/(dl||1);b.p.x=P.p.x+nx*.5;b.p.z=P.p.z+nz*.5;
const vn=(b.v.x-P.v.x)*nx+(b.v.z-P.v.z)*nz;if(vn<0){b.v.x-=nx*vn*1.45;b.v.z-=nz*vn*1.45;b.kn=0;b.knBudget=0}}
const hs=P.v.length();if(b.cd<=0&&hs>.25&&b.p.y<.42&&dl<1.85&&Math.hypot(b.v.x-P.v.x,b.v.z-P.v.z)<11){const hf=fwd(P.h),s2=Math.min(1,hs/9.5),td=.38+s2*.2+.42*Math.max(0,1-(dAcc%1)*2.2),tx=P.p.x+hf.x*td,tz=P.p.z+hf.z*td,kk=Math.min(1,(16-s2*5)*dt*Math.min(1,.35+(dAcc%1)*3));b.v.x+=((P.v.x+(tx-b.p.x)*9)-b.v.x)*kk;b.v.z+=((P.v.z+(tz-b.p.z)*9)-b.v.z)*kk;
// Firmer FIFA-style touch: pull the ball toward a near-foot target without hard teleporting it.
const targetX=P.p.x+hf.x*(.42+s2*.12),targetZ=P.p.z+hf.z*(.42+s2*.12),pull=Math.min(1,13*dt);b.v.x+=(targetX-b.p.x)*pull*5;b.v.z+=(targetZ-b.p.z)*pull*5;}}}
