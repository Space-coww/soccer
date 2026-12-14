function cameraGroundDirection(){
  C.updateMatrixWorld(true);
  const direction=C.getWorldDirection(new V());
  direction.y=0;
  return direction.lengthSq()>.001?direction.normalize():fwd(cy);
}
function playerHasBall(){
  if(mode==='match'&&(keeperHolding||opponentCarrier&&B.p.distanceTo(opponentCarrier.p)<1))return false;
  const teammateHasBall=mode==='match'&&teammates.some(player=>B.p.y<.45&&B.p.distanceTo(player.p)<.65);
  return !teammateHasBall&&B.p.y<1.6&&B.p.distanceTo(P.p)<1.25;
}
function updatePassButton(){
  const button=$('passButton');
  if(!button)return;
  button.hidden=!gameStarted||rewardWheelOpen||mode==='freeplay'&&practiceEditing;
  button.textContent=mode==='match'&&!playerHasBall()?'Ask for Ball':'P · Pass';
  button.disabled=slipTimer>0||mode==='match'&&(halftimeTimer>0||restartTimer>0||scored||matchComplete);
}
function askForBall(){
  if(mode!=='match'||askForBallCooldown>0||halftimeTimer>0||restartTimer>0||scored||matchComplete)return;
  askForBallTimer=6;askForBallCooldown=1.25;
  msg('ASKED FOR THE BALL!',750);
}
function passAction(){
  if(mode==='match'&&!playerHasBall()){askForBall();return}
  askForBallTimer=0;
  passBall();
}
$('passButton').addEventListener('click',passAction);
function passBall(){
  if(slipTimer>0||mode==='match'&&(halftimeTimer>0||restartTimer>0||scored||matchComplete))return;
  if(B.p.distanceTo(P.p)>2.3||B.p.y>1.6){msg('Get closer to the ball',650);return}
  const direction=cameraGroundDirection(),facing=Math.atan2(direction.x,direction.z);
  let receiver=null,bestLane=2.4;
  if(mode==='match'){
    for(const teammate of teammates){
      const offset=teammate.p.clone().sub(B.p),distanceAhead=offset.dot(direction);
      const lateral=Math.abs(direction.x*offset.z-direction.z*offset.x);
      if(distanceAhead>.5&&distanceAhead<34&&lateral<bestLane){receiver=teammate;bestLane=lateral}
    }
    if(receiver)markOffside(receiver,'player',B.p,ownAttackDirection);
    else{offsidePlayer=null;offsideTeam=null;offsideExemptTeam=null}
  }
  lastTouchTeam='player';lastTouchByPlayer=false;bringBallLock=0;playerSetPiecePending=false;clearVolleyMotion();
  tackledPossession=false;tacklePossessionGrace=0;P.h=facing;
  const clubMidfield=mode==='match'?teamMultiplier('player','midfield'):1;
  B.v.copy(direction).multiplyScalar(Math.min(18,13.5*(1+upgradeLevel('passing')*.04)*clubMidfield));
  B.v.y=.12;B.cd=.35;B.kn=0;B.knBudget=0;
  gameFeedback('pass');
  msg('PASS!',550);
}

// shooting
function shoot(pow){
  if(slipTimer>0||SK||mode==='match'&&(halftimeTimer>0||restartTimer>0||scored||matchComplete))return;
  const over=pow>1.02;
  pow=Math.min(1,pow);
  const d=B.p.clone().sub(P.p);
  d.y=0;
  const volley=(type===0||type===1)&&B.p.y>.55&&B.p.y<2.65;
  if(d.length()>2.3||(B.p.y>1.6&&!volley)){msg('Too far from the ball',700);return}
  const foot=shotFoot(),typeLevel=upgradeLevel('shot_'+type);
  if(type!==0&&typeLevel===0){
    charging=false;
    P.kick=0;
    P.v.multiplyScalar(.25);
    slipTimer=SLIP_DURATION;
    clearVolleyMotion();
    B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;B.knBudget=0;B.cd=.25;
    msg('Untrained shot — you lose your footing!',850);
    return;
  }
  pendingGoalCrossing=null;bringBallLock=0;tackledPossession=false;tacklePossessionGrace=0;playerSetPiecePending=false;P.kickFoot=foot;
  offsidePlayer=null;offsideTeam=null;lastTouchTeam='player';lastTouchByPlayer=true;
  const f=fwd(cy),l=UP.clone().cross(f),curlFootScale=foot===mainFoot?1:.4+weakFootLevel()*.12,curlLevelScale=(1+typeLevel*.08)*curlFootScale;
  let sp=8+pow*14,el=.12,off=0,w=new V(),kn=0,S2=16+pow*14;
  switch(type){
    case 1:{
      const distToGoal=Math.max(0,Math.min(1,(HZ-B.p.z*ownAttackDirection)/(HZ*2)));
      sp*=1.14*(1+distToGoal*.12);el=.12;w.copy(l).multiplyScalar(5*(1+typeLevel*.08));break;
    }
    case 2:off=-.34;el=.2;w.copy(UP).multiplyScalar(S2*CURL_SPIN_MULTIPLIER*curlLevelScale);sp*=1.04;break;
    case 3:off=.34;el=.2;w.copy(UP).multiplyScalar(-S2*CURL_SPIN_MULTIPLIER*curlLevelScale);sp*=1.04;break;
    case 4:sp*=.96;el=.13;kn=1;w.set(0,0,0);break;
    case 5:sp*=.85;el=.42;w.copy(l).multiplyScalar(28*(1+typeLevel*.08));sp*=1.02;break;
    case 6:sp*=.65;el=.62+typeLevel*.02;w.copy(l).multiplyScalar(-18);break;
    case 7:sp*=1.05;el=.18;kn=1;w.copy(l).multiplyScalar(S2*1.1);break;
  }
  if(mode==='match')sp*=teamMultiplier('player','attack');
  const lf=1-(pit-.05)/1.05;
  el=Math.min(1.2,Math.max(.02,el*(.3+lf*1.7)));
  if(over){el=Math.min(1.35,el+.3);sp*=1.04}
  if(volley)el=type===1?(over ? .9 : .83):(over ? .84 : .77);
  sp*=1+upgradeLevel('shotSpeed')*.04+typeLevel*.05;
  const accuracy=Math.min(5,upgradeLevel('accuracy')),aimError=(Math.random()-.5)*.18*(1-accuracy/5);
  const dir=f.clone().addScaledVector(l,off).applyAxisAngle(UP,aimError).normalize();
  B.v.copy(dir).multiplyScalar(sp*Math.cos(el));B.v.y=volley?(type===1?-3.4:-2.6):sp*Math.sin(el);B.w.copy(w);B.kn=kn;B.volleyLift=volley?(type===1?28:25):0;B.volleyAge=0;B.t=0;B.ph=[Math.random()*6,Math.random()*6,Math.random()*6];B.fq=[2.5+Math.random()*4,5+Math.random()*5,3+Math.random()*5,7+Math.random()*5];B.amp=.8+Math.random()*.8;B.jt=.1;
  if(kn){B.knRayOrigin.copy(B.p);B.knRayDir.copy(dir);B.knRayDir.y=0;B.knRayDir.normalize();B.knSide.set(-B.knRayDir.z,0,B.knRayDir.x);B.knBudget=.42+pow*.42;B.knInitialBudget=B.knBudget;B.knGrowth=.045;B.knOffset=0;B.knTarget=(Math.random()-.5)*B.knBudget;B.knChange=.1+Math.random()*.15;B.knImpulse=(Math.random()-.5)*1.8;B.knSideSpeed=(Math.random()<.5?-1:1)*(1.5+Math.random()*2.5);B.knSideStrength=(.95+pow)*(1+typeLevel*.1);B.knVertical=(Math.random()-.5)*1.2}else{B.knBudget=0;B.knOffset=0;B.knTarget=0}
  B.p.y=Math.max(B.p.y,.25);B.cd=.6;P.kick=.72;P.kickDuration=volley?.66:.72;P.kickType=volley?-2:type;P.kickPower=pow;
  gameFeedback('kick');
  if(volley)msg(type===1?'POWER VOLLEY!':'VOLLEY!',700);
  $('spd').textContent=(volley?'Volley · ':'')+TYPES[type]+' · '+Math.round(sp*3.6)+' km/h · '+foot+' foot · '+(volley?'dip & curl':'loft '+Math.round(el*57.3)+'°');
}
// skills
function skill(id){if(slipTimer>0)return;if(playerSetPiecePending){msg('Play the set piece first',650);return}if(SK&&SK.id==='step'&&id==='step'){SK.double=true;msg('Double step-over queued',500);return}if(SK||scored)return;if(B.p.distanceTo(P.p)>2.6){msg('Get closer to the ball',700);return}
const s=SKD[id];if(!isSkillUnlocked(s)){msg('Unlock at Star '+s.unlock+' in the Skills Menu',900);return}bringBallLock=0;tackledPossession=false;tacklePossessionGrace=0;B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;clearVolleyMotion();SK={id,s,t:0,spin:0,phase:0,double:false,foot:mainFoot==='right'?1:0,upgradeLevel:upgradeLevel('skill_'+id)};msg(s.n+'!',700)}
function tackle(){
  if(slipTimer>0)return;
  if(playerSetPiecePending){msg('Play the set piece first',650);return}
  if(mode!=='match'){msg('No opponent in Freeplay',650);return}
  if(tackleCd>0||SK||scored)return;
  const target=[O,...opponents]
    .filter(player=>player.p.distanceTo(P.p)<2.1)
    .sort((a,b)=>{
      if(a===opponentCarrier)return -1;
      if(b===opponentCarrier)return 1;
      const aHasBall=B.p.distanceTo(a.p)<1.35;
      const bHasBall=B.p.distanceTo(b.p)<1.35;
      return (a.p.distanceTo(P.p)-(aHasBall?1.5:0))-(b.p.distanceTo(P.p)-(bHasBall?1.5:0));
    })[0];
  if(!target){tackleCd=.65;msg('No opponent in tackle range',650);return}

  tackleAnim=.42;
  const toTarget=target.p.clone().sub(P.p);
  toTarget.y=0;
  const distance=toTarget.length();
  toTarget.normalize();
  const facing=fwd(P.h).dot(toTarget);
  const closingSpeed=P.v.dot(toTarget);
  const ballDistance=B.p.distanceTo(target.p);
  const hasBall=target===opponentCarrier||ballDistance<1.25&&B.p.y<.8;
  const targetToPlayer=P.p.clone().sub(target.p).normalize();
  const fromBehind=fwd(target.h).dot(targetToPlayer)<-.35;
  const inWindow=distance>.45&&distance<1.5&&hasBall&&!fromBehind&&facing>.6&&P.v.length()>2&&closingSpeed>1.5;

  if(!inWindow){
    tackleCd=1.3;
    P.v.addScaledVector(fwd(P.h),1.1);
    target.v.addScaledVector(toTarget,1.8);
    const reason=!hasBall?'Wait for the ball to be exposed':fromBehind?'Too risky from behind':facing<=.6?'Approach from the front or side':distance>=1.5?'Too early — close the distance':'Mistimed tackle — approach with speed';
    msg(reason,850);
    return;
  }

  tackleCd=.72;
  clearVolleyMotion();
  if(target===opponentCarrier)opponentCarrier=null;
  target.v.addScaledVector(toTarget,4.5);
  target.p.addScaledVector(toTarget,.35);
  const dir=fwd(P.h);
  B.p.set(P.p.x+dir.x*.62,.22,P.p.z+dir.z*.62);
  B.v.copy(P.v).multiplyScalar(.35).addScaledVector(dir,3.2);
  B.v.y=.12;B.cd=.25;B.kn=0;B.knBudget=0;target.cd=.85;bringBallLock=0;tackledPossession=true;tacklePossessionGrace=1.8;
  gameFeedback('tackle');
  msg('CLEAN TIMED TACKLE!',800);
}
$('tackleBtn').onclick=tackle;
function slideTackle(){
  if(slipTimer>0)return;
  if(playerSetPiecePending){msg('Play the set piece first',650);return}
  if(mode!=='match'){msg('Slide tackle is available in 11v11',650);return}
  if(slideTackleCd>0||slideTackleAnim>0||SK||scored)return;

  const forward=fwd(P.h);
  const target=[O,...opponents]
    .filter(player=>player.p.distanceTo(P.p)<2.7)
    .sort((a,b)=>{
      if(a===opponentCarrier)return -1;
      if(b===opponentCarrier)return 1;
      return a.p.distanceTo(P.p)-b.p.distanceTo(P.p);
    })[0];
  const toTarget=target?target.p.clone().sub(P.p):new V();
  toTarget.y=0;
  const distance=toTarget.length();
  if(distance>.001)toTarget.normalize();
  const hasBall=target&&(target===opponentCarrier||B.p.distanceTo(target.p)<1.25&&B.p.y<.85);
  const facing=target?forward.dot(toTarget):0;
  const targetToPlayer=target?P.p.clone().sub(target.p).normalize():new V();
  const fromBehind=target&&fwd(target.h).dot(targetToPlayer)<-.35;
  const clean=target&&distance>.55&&distance<2.05&&hasBall&&!fromBehind&&facing>.35&&P.v.length()>2.2;

  slideTackleAnim=.62;
  slideTackleCd=clean?3.2:fromBehind?4.1:3.1;
  slideTackleRecovery=clean?.38:fromBehind?1.15:.85;
  P.v.multiplyScalar(.45).addScaledVector(forward,5.2);

  if(!clean){
    msg(fromBehind?'Slide from behind — no clean tackle':target?'Slide missed — recover!':'No opponent in slide range',850);
    return;
  }

  if(target===opponentCarrier)opponentCarrier=null;
  clearVolleyMotion();
  target.v.addScaledVector(toTarget,3.8);
  target.p.addScaledVector(toTarget,.45);
  B.p.set(P.p.x+forward.x*.62,.22,P.p.z+forward.z*.62);
  B.v.copy(P.v).multiplyScalar(.25).addScaledVector(forward,2.4);
  B.v.y=.12;B.cd=.25;B.kn=0;B.knBudget=0;
  bringBallLock=0;tackledPossession=true;tacklePossessionGrace=1.8;
  gameFeedback('tackle');
  msg('CLEAN SLIDE TACKLE!',850);
}
$('slideTackleBtn').onclick=slideTackle;
function bringBall(){if(slipTimer>0)return;if(mode!=='freeplay'){msg('Ball reset is Freeplay only',650);return}const front=fwd(P.h);B.p.set(P.p.x+front.x*.48,.22,P.p.z+front.z*.48);B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;B.knBudget=0;B.knInitialBudget=0;B.knGrowth=0;clearVolleyMotion();B.cd=.25;scored=false;rt=0;SK=null;tackledPossession=false;tacklePossessionGrace=0;P.v.set(0,0,0);charging=false;bringBallLock=1.1;knRay.visible=false;bm.position.copy(B.p);msg('BALL AT FEET',650)}
$('bringBallBtn').onclick=bringBall;
function skillUpdate(dt){if(!SK)return;const s=SK.s,hf=fwd(P.h),hr=new V(-hf.z,0,hf.x);SK.t+=dt;const t=SK.t,u=Math.min(1,t/s.dur),ease=x=>x*x*(3-2*x);let ox=0,oz=.52,by=.22,bodyYaw=0,lean=0,legL=0,legR=0,armL=0,armR=0,kneeL=0,kneeR=0,elbowL=0,elbowR=0;
// Each move uses a staged ball path and a matching body animation.
if(SK.id==='step'){const q=ease(u),side=SK.foot===0?1:-1,step=Math.sin(Math.PI*q);ox=side*(.34*step);oz=.46+.10*step;bodyYaw=-side*.38*step;legL=side===1?-.55-.35*step:.32*step;legR=side===1?.32*step:-.55-.35*step;kneeL=side===1?.18+.72*step:.15;kneeR=side===-1?.18+.72*step:.15;armL=-.48-.2*step;armR=.48+.2*step;elbowL=.28;elbowR=.28;lean=.08+.04*step}
else if(SK.id==='roul'){const a=2*Math.PI*ease(u);SK.spin=a;ox=Math.sin(a)*.45;oz=.48+Math.cos(a)*.18;bodyYaw=.18*Math.sin(a);legL=Math.sin(a)*.85;legR=-Math.sin(a)*.85;kneeL=Math.max(0,Math.cos(a))*.8;kneeR=Math.max(0,-Math.cos(a))*.8;armL=Math.cos(a)*.8;armR=-Math.cos(a)*.8;elbowL=.35;elbowR=.35;lean=.12}
else if(SK.id==='rain'){// realistic rainbow: heel drag, scoop with the back foot, flick over the head
if(u<.32){const q=ease(u/.32);oz=.38-.24*q;by=.22;ox=-.10;legL=-.25;legR=.75*q;kneeR=.65*q;kneeL=.15;lean=.12;bodyYaw=-.12;armL=.35;armR=-.45;elbowL=.45;elbowR=.4;B.p.set(P.p.x+hf.x*oz+hr.x*ox,by,P.p.z+hf.z*oz+hr.z*ox)}
else if(u<.62){const q=ease((u-.32)/.30);oz=.20+.18*q;by=.22+1.15*q;ox=.10;legL=-.4-.8*q;legR=1.1;kneeL=.2+.8*q;kneeR=.75;lean=-.12;bodyYaw=.18;armL=.85;armR=-.95;elbowL=.5;elbowR=.55;B.p.set(P.p.x+hf.x*oz+hr.x*ox,by,P.p.z+hf.z*oz+hr.z*ox)}
else{const q=(u-.62)/.38,arc=Math.sin(Math.PI*q);oz=.38+.48*q;by=1.37+.42*arc;ox=.08*Math.sin(Math.PI*q);legL=-.8;legR=.45;kneeL=.45*(1-q);kneeR=.35;lean=-.16;bodyYaw=.22;armL=1.05;armR=-1.15;elbowL=.25;elbowR=.25;B.p.set(P.p.x+hf.x*oz+hr.x*ox,by,P.p.z+hf.z*oz+hr.z*ox)}}
else if(SK.id==='drag'){const pull=u<.42?ease(u/.42):1-ease((u-.42)/.58);oz=.55-.38*pull;ox=-.08;bodyYaw=-.35*pull;legL=-.8*pull;legR=.5*pull;kneeL=.48*pull;kneeR=.4*pull;armL=.65;armR=-.65;elbowL=.55;elbowR=.55;lean=.18}
else if(SK.id==='elas'){const side=SK.foot===0?1:-1;const out=u<.28?u/.28:1;const snap=u<.28?0:u<.58?(u-.28)/.30:1;const exit=u<.58?0:(u-.58)/.42;ox=side*(u<.28?.42*out:u<.58?.42-.78*ease(snap):-.36+.58*ease(exit));oz=.48+(u>.58?.18*ease(exit):0);bodyYaw=u<.28?-side*.35:u<.58?side*.55:-side*.25;legL=side*(u<.28?-.85:u<.58?.65:-.25);legR=-legL*.8;kneeL=.25+.65*snap;kneeR=.25+.65*(1-snap);armL=-side*.75;armR=side*.75;elbowL=.4;elbowR=.4;lean=.12}
else if(SK.id==='pop'){const tuck=Math.sin(Math.PI*u);by=.22+tuck*.48;oz=.48+u*.35;legL=-.8+.35*tuck;legR=.65-.3*tuck;kneeL=.2+.9*tuck;kneeR=.2+.9*tuck;armL=1;armR=-1;elbowL=.45;elbowR=.45;lean=-.12}
else if(SK.id==='croq'){const q=u<.5?ease(u/.5):ease((u-.5)/.5);ox=(u<.5?-.38:.38)*(1-q*.65);oz=.48+.14*Math.sin(Math.PI*u);legL=u<.5?-.9:.25;legR=u<.5?.25:-.9;kneeL=u<.5?.65:.2;kneeR=u<.5?.2:.65;bodyYaw=(u<.5?-.45:.45);armL=.6;armR=-.6;elbowL=.35;elbowR=.35;lean=.1}
else if(SK.id==='fake'){const q=u<.35?ease(u/.35):ease((u-.35)/.65);ox=u<.35?.28*q:-.28*(1-q);oz=.5;legL=u<.35?-1.1:.2;legR=u<.35?.2:-.8;kneeL=u<.35?.25:.75;kneeR=u<.35?.7:.25;lean=.16;armL=.5;armR=-.5;elbowL=.5;elbowR=.5}
else if(SK.id==='heel'){const flick=1.1*Math.sin(Math.PI*u);oz=.45-.25*Math.sin(Math.PI*u);by=.22+Math.sin(Math.PI*u)*.55;legL=SK.foot===0?flick:-.65;legR=SK.foot===1?flick:-.65;kneeL=SK.foot===0?.85:.25;kneeR=SK.foot===1?.85:.25;lean=-.1;armL=.8;armR=-.8;elbowL=.4;elbowR=.4}
else if(SK.id==='som'){// forward step, foot scoop, flick over head, then smooth 180-degree turn
if(!SK.startP){SK.startP=P.p.clone();SK.startH=P.h;SK.forward=fwd(SK.startH);SK.side=new V(-SK.forward.z,0,SK.forward.x);SK.stepDist=1.05;}
const base=SK.startP,fh=SK.forward,sd=SK.side;
if(u<.28){const q=ease(u/.28);P.p.copy(base).addScaledVector(fh,SK.stepDist*q);oz=.30+.24*q;by=.22+.20*q;legL=-.35-1.05*q;legR=.28;kneeL=.25+.65*q;kneeR=.25;lean=.14*q;bodyYaw=-.1;armL=.4;armR=-.3;elbowL=.4;elbowR=.35;B.p.copy(base).addScaledVector(fh,.32+.25*q).setY(by);}
else if(u<.55){const q=ease((u-.28)/.27);P.p.copy(base).addScaledVector(fh,SK.stepDist);oz=.55+.36*q;by=.42;legL=-1.35;legR=.35;kneeL=.85;kneeR=.25;lean=.12;bodyYaw=-.05;armL=.75;armR=-.5;elbowL=.45;elbowR=.4;B.p.copy(base).addScaledVector(fh,.58+.45*q).setY(by);}
else{const q=(u-.55)/.45,arc=Math.sin(Math.PI*q);P.p.copy(base).addScaledVector(fh,SK.stepDist);const turn=ease(Math.min(1,q));P.h=SK.startH+Math.PI*turn;oz=1.03-.95*q;by=.42+1.65*arc;ox=.08*Math.sin(Math.PI*q);legL=-1.1+.3*q;legR=.65;kneeL=.65*(1-q);kneeR=.35;lean=-.18+.18*q;bodyYaw=.12;armL=1.05;armR=-1.1;elbowL=.25;elbowR=.25;B.p.copy(base).addScaledVector(fh,1.03-.95*q).addScaledVector(sd,ox).setY(by);}
}
if(SK.id!=='som'&&SK.id!=='rain')B.p.set(P.p.x+hr.x*ox+hf.x*oz,by,P.p.z+hr.z*ox+hf.z*oz);B.v.set(0,0,0);B.w.set(0,0,0);B.cd=.15;pm.lL.rotation.x=legL;pm.lR.rotation.x=legR;pm.lL.joint.rotation.x=kneeL;pm.lR.joint.rotation.x=kneeR;pm.lL.foot.rotation.x=-kneeL*.25;pm.lR.foot.rotation.x=-kneeR*.25;pm.aL.rotation.x=armL;pm.aR.rotation.x=armR;pm.aL.joint.rotation.x=elbowL;pm.aR.joint.rotation.x=elbowR;pm.torso.rotation.x=lean;pm.torso.rotation.y=bodyYaw*.25;pm.torso.rotation.z=bodyYaw;pm.rotation.y=P.h+SK.spin;pm.rotation.z=bodyYaw*.35;
if(t>=s.dur){if(SK.id==='step'&&SK.double){SK.double=false;SK.t=0;SK.phase=0;SK.foot=1-SK.foot;return}if(SK.id==='som'){P.p.copy(SK.startP).addScaledVector(SK.forward,SK.stepDist);P.h=SK.startH+Math.PI;P.v.copy(SK.forward).multiplyScalar(-1.1);const catchF=fwd(P.h);B.p.set(P.p.x+catchF.x*.48,.22,P.p.z+catchF.z*.48);B.v.copy(P.v);B.cd=.25}else if(SK.id==='rain'){const catchF=fwd(P.h);B.p.set(P.p.x+catchF.x*.48,.22,P.p.z+catchF.z*.48);B.v.copy(P.v);B.cd=.25}else{B.p.set(P.p.x+hf.x*.48,.22,P.p.z+hf.z*.48);B.v.copy(P.v);B.cd=.25}if(SK.upgradeLevel>0){P.v.addScaledVector(fwd(P.h),SK.upgradeLevel*.24);B.v.copy(P.v)}B.w.set(0,0,0);B.kn=0;SK=null}}
