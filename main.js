// input
let gamePaused=false;
function setGamePaused(paused){
  if(!gameStarted)return;
  gamePaused=paused;
  $('pauseOverlay').hidden=!paused;
  if(paused){
    keys={};charging=false;$('pwi').style.width='0';$('pwi').style.filter='none';
    if(document.pointerLockElement===R.domElement)document.exitPointerLock();
  }else last=performance.now();
}
function resumeGame(){setGamePaused(false)}
function quitToTitle(){setGamePaused(false);showTitleScreen()}
addEventListener('keydown',e=>{
  if(e.code==='Escape'){
    if(!e.repeat&&gameStarted&&!matchComplete&&!rewardWheelOpen)setGamePaused(!gamePaused);
    e.preventDefault();return;
  }
  if(e.repeat||gamePaused)return;
  keys[e.code]=1;
  if(!lk()&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){try{R.domElement.requestPointerLock?.()}catch(_){}}
  if(e.code==='KeyI'&&mode==='freeplay'){setPracticeEditing(!practiceEditing);e.preventDefault()}
  if(e.code=='Space'&&slipTimer<=0){charging=true;charge=performance.now();e.preventDefault()}
  if(e.code==='KeyK'&&jumpCooldown<=0&&!SK&&slipTimer<=0&&!playerSetPiecePending){jumpV=5.2;jumpCooldown=.65}
const m={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5,Digit7:6,Digit8:7}[e.code];if(m!==undefined)setType(m);
for(const[id,s]of Object.entries(SKD))if(e.code=='Key'+s.k)skill(id);if(e.code=='KeyR')reset();if(e.code=='KeyT')bringBall();if(e.code=='KeyF')tackle();if(e.code=='KeyJ')slideTackle();if(e.code=='KeyP')passAction();if(e.code.startsWith('Arrow'))e.preventDefault()});
addEventListener('keyup',e=>{keys[e.code]=0;if(gamePaused)return;if(e.code=='Space'&&charging){charging=false;if(slipTimer<=0)shoot(Math.min(1.38,Math.max(.15,1+(performance.now()-charge-650)/400)));$('pwi').style.width='0';$('pwi').style.filter='none'}});
let pit=.68,mouseSensitivity=.0019;const lk=()=>document.pointerLockElement===R.domElement;R.domElement.addEventListener('click',event=>{if(!gameStarted||gamePaused)return;if(mode==='freeplay'&&practiceEditing){placeOrMovePracticeItem(event);return}if(!lk())R.domElement.requestPointerLock?.()});addEventListener('mousemove',e=>{if(gamePaused)return;if(lk()){cy-=e.movementX*mouseSensitivity;pit=Math.max(.08,Math.min(1.12,pit+e.movementY*mouseSensitivity));}else if(e.buttons===1){cy-=e.movementX*.003;pit=Math.max(.08,Math.min(1.12,pit+e.movementY*.003));}});
function reset(){
  const kickoffZ=mode==='match'?-ownAttackDirection*.58:10,ballZ=mode==='match'?0:7;
  keeperHolding=null;
  P.p.set(0,0,kickoffZ);P.v.set(0,0,0);P.h=ownAttackDirection<0?Math.PI:0;
  O.p.set(3.8,0,3.2);O.v.set(0,0,0);O.tackleCd=0;opponentCarrier=null;tackledPossession=false;tacklePossessionGrace=0;bringBallLock=0;
  B.p.set(0,.22,ballZ);B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;B.knBudget=0;B.knInitialBudget=0;B.knGrowth=0;B.knOffset=0;clearVolleyMotion();B.cd=.5;knRay.visible=false;goalLineMarker.visible=false;pendingGoalCrossing=null;scored=false;lastTouchTeam='player';lastTouchByPlayer=false;resetContestedPossession();opponentShotCooldown=0;SK=null;charging=false;P.kick=0;keys={};$('pwi').style.width='0%';$('pwi').style.filter='none';tackleCd=0;tackleAnim=0;slideTackleCd=0;slideTackleAnim=0;slideTackleRecovery=0;slipTimer=0;restartTimer=0;restartSpot=null;offsidePlayer=null;offsideTeam=null;offsideExemptTeam=null;playerSetPiecePending=false;opponentSetPiecePending=false;
  resetKeeperState(opponentKeeperState);resetKeeperState(playerKeeperState);cy=P.h;
}
function restartAfterGoal(){
  const concededTo=kickoffTeam;
  if(mode==='freeplay'&&freeplayKeepPositionAfterGoal){
    const front=fwd(P.h);
    B.p.set(P.p.x+front.x*.48,.22,P.p.z+front.z*.48);
    B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;B.knBudget=0;B.knInitialBudget=0;B.knGrowth=0;B.knOffset=0;B.cd=.25;
    P.v.set(0,0,0);P.kick=0;SK=null;charging=false;keeperHolding=null;tackledPossession=false;tacklePossessionGrace=0;bringBallLock=0;scored=false;pendingGoalCrossing=null;knRay.visible=false;
    msg('BALL AT FEET — KEEP SHOOTING',1100);
    return;
  }
  reset();
  if(mode!=='match')return;
  lastTouchTeam=concededTo;resetContestedPossession();
  buildTeams();
  P.p.copy(P.home);P.h=ownAttackDirection<0?Math.PI:0;P.v.set(0,0,0);cy=P.h;
  if(concededTo==='opponent'){
    const opponentDirection=-ownAttackDirection;
    O.p.set(0,0,-opponentDirection*.58);O.h=opponentDirection<0?Math.PI:0;O.v.set(0,0,0);O.target.copy(O.p);
    B.p.set(0,.22,0);opponentCarrier=O;opponentCarrier.longShotAttempted=false;opponentSetPiecePending=true;offsideExemptTeam='opponent';
  }else{
    P.p.set(0,0,-ownAttackDirection*.58);P.h=ownAttackDirection<0?Math.PI:0;P.v.set(0,0,0);
    B.p.set(0,.22,0);bringBallLock=0;playerSetPiecePending=true;offsideExemptTeam='player';
  }
}
// loop
let last=performance.now(),ph=0;
let feedbackAudio=null,cameraShake=0;
const feedbackProfiles={
  ui:{from:520,to:760,duration:.07,level:.035,shake:0,wave:'sine'},
  pass:{from:380,to:260,duration:.08,level:.035,shake:.012,wave:'triangle'},
  kick:{from:150,to:75,duration:.1,level:.05,shake:.035,wave:'triangle'},
  tackle:{from:125,to:65,duration:.14,level:.06,shake:.11,wave:'triangle'},
  save:{from:240,to:115,duration:.17,level:.055,shake:.1,wave:'triangle'},
  goal:{from:480,to:760,duration:.3,level:.07,shake:.22,wave:'sine'}
};
const shotMotionProfiles=[
  {back:1.04,swing:1.86,follow:-.38,lean:.38,twist:.02,roll:0,knee:.28,ankle:.05},
  {back:1.18,swing:2.08,follow:-.72,lean:.56,twist:.08,roll:0,knee:.3,ankle:.04},
  {back:1.02,swing:1.78,follow:-.55,lean:.4,twist:-.24,roll:-.08,knee:.3,ankle:.08},
  {back:1.02,swing:1.78,follow:-.55,lean:.4,twist:.24,roll:.08,knee:.3,ankle:.08},
  {back:.92,swing:1.86,follow:-.25,lean:.3,twist:0,roll:0,knee:.2,ankle:0},
  {back:1.08,swing:1.92,follow:-.62,lean:.5,twist:.1,roll:0,knee:.34,ankle:.12},
  {back:.62,swing:1.34,follow:.12,lean:-.22,twist:0,roll:0,knee:.48,ankle:-.28},
  {back:1.1,swing:2,follow:-.58,lean:.42,twist:.18,roll:.06,knee:.3,ankle:.08}
];
const volleyShotMotionProfile={back:1.28,swing:2.5,follow:-1.22,lean:.34,twist:.06,roll:0,knee:.46,ankle:.24};
function gameFeedback(type){
  const profile=feedbackProfiles[type];
  if(!profile)return;
  cameraShake=Math.max(cameraShake,profile.shake);
  const AudioContextType=window.AudioContext||window.webkitAudioContext;
  if(!AudioContextType)return;
  if(!feedbackAudio)feedbackAudio=new AudioContextType();
  if(feedbackAudio.state==='suspended')feedbackAudio.resume();
  const now=feedbackAudio.currentTime,oscillator=feedbackAudio.createOscillator(),gain=feedbackAudio.createGain();
  oscillator.type=profile.wave;
  oscillator.frequency.setValueAtTime(profile.from,now);
  oscillator.frequency.exponentialRampToValueAtTime(profile.to,now+profile.duration);
  gain.gain.setValueAtTime(.0001,now);
  gain.gain.exponentialRampToValueAtTime(profile.level,now+.012);
  gain.gain.exponentialRampToValueAtTime(.0001,now+profile.duration);
  oscillator.connect(gain);gain.connect(feedbackAudio.destination);
  oscillator.start(now);oscillator.stop(now+profile.duration);
}
document.querySelectorAll('#menu button').forEach(button=>button.addEventListener('click',()=>gameFeedback('ui')));
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.033,(now-last)/1000)*GAME_SPEED_SCALE;last=now;if(gamePaused){R.render(S,C);return}tackleCd=Math.max(0,tackleCd-dt);tackleAnim=Math.max(0,tackleAnim-dt);slideTackleCd=Math.max(0,slideTackleCd-dt);slideTackleAnim=Math.max(0,slideTackleAnim-dt);slideTackleRecovery=Math.max(0,slideTackleRecovery-dt);askForBallTimer=Math.max(0,askForBallTimer-dt);askForBallCooldown=Math.max(0,askForBallCooldown-dt);const slideButton=$('slideTackleBtn');slideButton.disabled=mode!=='match'||slideTackleCd>0;const slideLabel=slideTackleCd>0?'J · Slide ('+slideTackleCd.toFixed(1)+'s)':'J · Slide Tackle';if(slideButton.textContent!==slideLabel)slideButton.textContent=slideLabel;jumpCooldown=Math.max(0,jumpCooldown-dt);jumpV-=9.8*dt;jumpY=Math.max(0,jumpY+jumpV*dt);if(jumpY===0)jumpV=0;bringBallLock=Math.max(0,bringBallLock-dt);tacklePossessionGrace=Math.max(0,tacklePossessionGrace-dt);if(tacklePossessionGrace===0)tackledPossession=false;if((bringBallLock>0||tackledPossession)&&!SK){const bf=fwd(P.h);B.p.set(P.p.x+bf.x*.48,.22,P.p.z+bf.z*.48);B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;B.cd=.15;}
slipTimer=Math.max(0,slipTimer-dt);
if(!gameStarted||rewardWheelOpen){R.render(S,C);return}
if(mode==='match'){
  if(halftimeTimer>0){
    halftimeTimer=Math.max(0,halftimeTimer-dt);
    if(halftimeTimer===0){B.p.set(0,.22,0);B.v.set(0,0,0);opponentCarrier=O;lastTouchTeam='opponent';lastTouchByPlayer=false}
  }
  if(restartTimer>0){restartTimer=Math.max(0,restartTimer-dt);if(restartTimer===0)startRestart()}
  updateMatchClock(dt);
}
const playStopped=mode==='match'&&(halftimeTimer>0||restartTimer>0||scored||matchComplete);
if(keys.KeyQ||keys.ArrowLeft)cy+=2*dt;if(keys.KeyE||keys.ArrowRight)cy-=2*dt;
const f=fwd(cy),r=new V(-f.z,0,f.x),iz=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),ix=(keys.KeyD?1:0)-(keys.KeyA?1:0);
const dir=f.clone().multiplyScalar(iz).addScaledVector(r,ix);if(slipTimer>0||playStopped||playerSetPiecePending)dir.set(0,0,0);const isMoving=dir.lengthSq()>0;if(isMoving)dir.normalize();
const staminaCap=maxSprintStamina(),staminaLevel=Math.min(5,upgradeLevel('stamina')),clubPace=mode==='match'?teamMultiplier('player','pace'):1,sprinting=(keys.ShiftLeft||keys.ShiftRight)&&isMoving&&sprintStamina>0&&slipTimer<=0;
if(sprinting)sprintStamina=Math.max(0,sprintStamina-dt*28*(1-staminaLevel*.08));else sprintStamina=Math.min(staminaCap,sprintStamina+dt*(18+staminaLevel*2));
$('staminaFill').style.width=(sprintStamina/staminaCap*100)+'%';
if(slipTimer>0)P.v.multiplyScalar(Math.exp(-8*dt));else if(slideTackleAnim>0)P.v.multiplyScalar(Math.exp(-.6*dt));else{const runSpeed=6.2*clubPace*(1+upgradeLevel('runSpeed')*.04),sprintSpeed=9.5*clubPace*(1+upgradeLevel('runSpeed')*.045),spd=(sprinting?sprintSpeed:runSpeed)*(charging?.6:1)*(slideTackleRecovery>0?.62:1);P.v.lerp(dir.multiplyScalar(spd),Math.min(1,(SK?2.5:12)*dt))}
if(playStopped){P.v.set(0,0,0);O.v.set(0,0,0);for(const player of [...teammates,...opponents])player.v.set(0,0,0)}else{P.p.addScaledVector(P.v,dt);P.p.x=Math.max(-HX,Math.min(HX,P.p.x));P.p.z=Math.max(-HZ+.5,Math.min(HZ,P.p.z))}
if(mode==='freeplay'){O.v.set(0,0,0);O.tackleCd=0;O.p.set(999,0,999);opp.visible=false;}
// Match bots: position, press, tackle, occasionally perform a move, and choose pass/shot by geometry.
if(mode==='match'&&!playStopped){updateTeams(dt);O.tackleCd=Math.max(0,O.tackleCd-dt);if(opponentSetPiecePending){O.v.set(0,0,0);O.target.copy(O.p)}const od=O.target.clone().sub(O.p);od.y=0;const odist=od.length(),oSpeed=Math.min(opponentCarrier===O?9.4:O.challenging?8.2:6.3,odist*1.8)*teamMultiplier('opponent','pace');O.v.lerp(odist>.08?od.normalize().multiplyScalar(oSpeed):new V(),Math.min(1,(opponentCarrier===O?5.2:4)*dt));O.p.addScaledVector(O.v,dt);if(O.v.length()>.2)O.h=Math.atan2(O.v.x,O.v.z);if(!SK&&O.challenging&&B.p.distanceTo(O.p)<1.3*teamMultiplier('opponent','defense')&&B.p.y<.65&&B.cd<=0&&O.tackleCd<=0&&!(tackledPossession&&tacklePossessionGrace>0)){tackledPossession=false;tacklePossessionGrace=0;opponentCarrier=O;clearVolleyMotion();opponentCarrier.longShotAttempted=false;lastTouchTeam='opponent';lastTouchByPlayer=false;offsidePlayer=null;offsideTeam=null;O.tackleCd=.45;B.cd=.2;}updateOpponentAttack()}
const hs=P.v.length();let ta=hs>.5?Math.atan2(P.v.x,P.v.z):P.h;if(charging)ta=cy;
if(!SK||SK.id!='drag'){const dd=Math.atan2(Math.sin(ta-P.h),Math.cos(ta-P.h));if(!SK||SK.id=='step'||SK.id=='elas'||SK.id=='pop'||SK.id=='rain')P.h+=dd*Math.min(1,16*dt)}
if(charging){const elapsed=now-charge,normal=650,overWindow=400,p=Math.min(1.38,elapsed/normal);const width=elapsed<=normal?(elapsed/normal)*72:72+Math.min(28,(elapsed-normal)/overWindow*28);$('pwi').style.width=Math.min(100,width)+'%';$('pwi').style.background=elapsed<=normal?'linear-gradient(90deg,#4ade80,#facc15)':'linear-gradient(90deg,#ef4444,#ff1717,#fff000)';$('pwi').style.filter=elapsed>normal?'brightness(1.5) saturate(2) drop-shadow(0 0 4px #ff2222)':'none';if(elapsed>normal&&elapsed-dt*1000<=normal)msg('OVERCHARGE — DANGER!',900)}
const skillWasActive=!!SK;
if(!playStopped)skillUpdate(dt);if(!playStopped&&!skillWasActive&&!playerSetPiecePending&&jumpY>.55&&B.p.y>1.45&&B.p.y<2.65&&Math.hypot(B.p.x-P.p.x,B.p.z-P.p.z)<1.05){tackledPossession=false;tacklePossessionGrace=0;bringBallLock=0;const hf=fwd(P.h);B.v.set(hf.x*6.8,2.2,hf.z*6.8);clearVolleyMotion();B.cd=.35;B.kn=0;lastTouchTeam='player';lastTouchByPlayer=true;msg('HEADER!',500);jumpY=0;jumpV=0;}if(!playStopped&&!playerSetPiecePending&&!SK&&!skillWasActive&&slipTimer<=0&&hs>.4){dAcc+=hs*dt/1.7;if(Math.floor(dAcc)!=lastT){lastT=Math.floor(dAcc);if(B.p.distanceTo(P.p)<1.4&&B.p.y<.4&&B.cd<=0){B.v.addScaledVector(fwd(P.h),1+hs*.28);P.kick=.25;P.kickDuration=.25;P.kickFoot=mainFoot;P.kickType=-1;P.kickPower=.3;lastTouchTeam='player';lastTouchByPlayer=true}}}
if(!playStopped&&!skillWasActive){for(let i=0;i<3;i++){step(dt/3);if(restartTimer>0||scored)break}if(mode==='match')checkOffsideInvolvement()}
if(rt>0){rt-=dt;if(rt<=0){if(matchComplete)showTitleScreen();else restartAfterGoal()}}
// Both goalkeepers read shots and commit after a short reaction delay.
if(keeperEnabled){
  updateKeeperState(opponentKeeperState,dt);
  if(mode==='match')updateKeeperState(playerKeeperState,dt);
}
// visuals
ph+=hs*dt*(hs>7?2.8:1.9);
const a=Math.min(1,hs/5.5),cad=ph*2.15,sw=Math.sin(cad),liftL=Math.max(0,Math.cos(cad)),liftR=Math.max(0,-Math.cos(cad));
if(!SK){
  pm.lL.rotation.x=sw*(sprinting?1.05:.72)*a;pm.lR.rotation.x=-sw*(sprinting?1.05:.72)*a;
  pm.lL.joint.rotation.x=liftL*.82*a;pm.lR.joint.rotation.x=liftR*.82*a;
  pm.lL.foot.rotation.x=-liftL*.3*a;pm.lR.foot.rotation.x=-liftR*.3*a;
  pm.lL.rotation.z=-.035*a;pm.lR.rotation.z=.035*a;
  pm.aL.rotation.x=-sw*.58*a;pm.aR.rotation.x=sw*.58*a;
  pm.aL.joint.rotation.x=.24*a;pm.aR.joint.rotation.x=.24*a;
  pm.torso.rotation.x=-.06*a-(sprinting?.16:hs>4?.08:0)+(charging?.18:0);
  pm.torso.rotation.y=-sw*.045*a;pm.torso.rotation.z=Math.sin(ph)*.035*a;
  pm.torso.position.y=1.2+Math.max(liftL,liftR)*.045*a;
  if(P.kick>0){
    P.kick=Math.max(0,P.kick-dt);
    const phase=1-P.kick/P.kickDuration,ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
    const profile=P.kickType===-2?volleyShotMotionProfile:P.kickType<0?{back:.2,swing:.82,follow:-.08,lean:.16,twist:0,roll:0,knee:.32,ankle:.1}:shotMotionProfiles[P.kickType];
    const powerScale=.88+P.kickPower*.18,back=profile.back*powerScale,swing=profile.swing*powerScale;
    const kickLeg=P.kickFoot==='right'?pm.lR:pm.lL,supportLeg=P.kickFoot==='right'?pm.lL:pm.lR;
    const volley=P.kickType===-2,backswingEnd=volley ? .13 : .2,strikeEnd=volley ? .32 : .38;
    let kickAngle,knee;
    if(phase<backswingEnd){const q=ease(phase/backswingEnd);kickAngle=back*q;knee=.08+.82*q}
    else if(phase<strikeEnd){const q=ease((phase-backswingEnd)/(strikeEnd-backswingEnd));kickAngle=back+(-swing-back)*q;knee=.9-.82*q}
    else{const q=ease((phase-strikeEnd)/(1-strikeEnd));kickAngle=-swing+(profile.follow+swing)*q;knee=.08+profile.knee*q}
    const impact=phase<backswingEnd?0:phase<strikeEnd?ease((phase-backswingEnd)/(strikeEnd-backswingEnd)):1-ease((phase-strikeEnd)/(1-strikeEnd));
    const windup=phase<backswingEnd?ease(phase/backswingEnd):1;
    kickLeg.rotation.x=kickAngle;kickLeg.joint.rotation.x=knee;kickLeg.foot.rotation.x=profile.ankle*impact-knee*.22;
    supportLeg.rotation.x=-.16*impact;supportLeg.joint.rotation.x=.2+.25*impact;
    pm.aL.rotation.x=P.kickFoot==='right'?-.72*impact+.38*windup:.42*windup;
    pm.aR.rotation.x=P.kickFoot==='left'?-.72*impact+.38*windup:.42*windup;
    pm.aL.joint.rotation.x=.35+.2*impact;pm.aR.joint.rotation.x=.35+.2*impact;
    pm.torso.rotation.x-=profile.lean*.24*windup;pm.torso.rotation.x+=profile.lean*impact;
    pm.torso.rotation.y=(P.kickFoot==='right'?1:-1)*profile.twist*impact;
    pm.torso.rotation.z=volley?(P.kickFoot==='right'?1:-1)*.56*impact:profile.roll*impact;
  }
  if(tackleAnim>0){
    const q=tackleAnim/.42;pm.lL.rotation.x=-1.3*q;pm.lR.rotation.x=1.05*q;
    pm.lL.joint.rotation.x=.8*q;pm.lR.joint.rotation.x=.2*q;
    pm.torso.rotation.x=.45*q;pm.aL.rotation.x=-1.2*q;pm.aR.rotation.x=-1.2*q;
  }
}
let yy=jumpY;if(SK&&SK.id==='rain')yy=Math.sin(Math.PI*SK.t/SK.s.dur)*.45;
pm.position.set(P.p.x,yy,P.p.z);
if(!SK){pm.rotation.y=P.h;pm.rotation.z=P.kick>0&&P.kickType===-2?(P.kickFoot==='right' ? .24 : -.24):0}
if(tackleAnim>0&&!SK)pm.position.y-=.12*(tackleAnim/.42);
if(slideTackleAnim>0&&!SK){const progress=1-slideTackleAnim/.62;pm.position.y=jumpY-.38*(1-progress);pm.torso.rotation.x=.92;pm.rotation.z=.36*Math.sin(Math.PI*progress);pm.lL.rotation.x=-1.35;pm.lR.rotation.x=.45;pm.lL.joint.rotation.x=.7;pm.lR.joint.rotation.x=.25;pm.aL.rotation.x=-.95;pm.aR.rotation.x=.9}
if(slipTimer>0&&!SK){
  const progress=1-slipTimer/SLIP_DURATION;
  const fall=progress<.22?Math.sin(progress/.22*Math.PI/2):progress<.78?1:Math.cos((progress-.78)/.22*Math.PI/2);
  pm.position.y=jumpY-.5*fall;
  pm.torso.rotation.x=.9*fall;
  pm.rotation.z=.55*fall;
  pm.lL.rotation.x=-1.15*fall;pm.lR.rotation.x=.7*fall;
  pm.lL.joint.rotation.x=.75*fall;pm.lR.joint.rotation.x=.45*fall;
  pm.aL.rotation.x=-1.1*fall;pm.aR.rotation.x=-1.1*fall;
}
// Opponent running cycle and facing.
O.ph+=O.v.length()*dt*1.9;const oa=Math.min(1,O.v.length()/4.3),osw=Math.sin(O.ph*2),oLiftL=Math.max(0,Math.cos(O.ph*2))*oa,oLiftR=Math.max(0,-Math.cos(O.ph*2))*oa;opp.position.set(O.p.x,0,O.p.z);opp.rotation.y=O.h;opp.lL.rotation.x=osw*.7*oa;opp.lR.rotation.x=-osw*.7*oa;opp.lL.joint.rotation.x=oLiftL*.65;opp.lR.joint.rotation.x=oLiftR*.65;opp.lL.foot.rotation.x=-oLiftL*.2;opp.lR.foot.rotation.x=-oLiftR*.2;opp.aL.rotation.x=-osw*.45*oa;opp.aR.rotation.x=osw*.45*oa;opp.aL.joint.rotation.x=.2*oa;opp.aR.joint.rotation.x=.2*oa;opp.torso.rotation.x=-.06*oa;opp.torso.position.y=1.2+Math.max(0,Math.cos(O.ph*2))*.04*oa;
bm.position.copy(B.p);const wl=B.w.length();if(wl>1e-3)bm.rotateOnWorldAxis(B.w.clone().normalize(),wl*dt);
tr.copyWithin(0,3);const bs=B.v.length(),n=TN-1;if(bs>4&&B.p.y>.3||bs>12){tr[n*3]=B.p.x;tr[n*3+1]=B.p.y;tr[n*3+2]=B.p.z}else for(let i=0;i<TN;i++){tr[i*3]=B.p.x;tr[i*3+1]=B.p.y;tr[i*3+2]=B.p.z}tg.attributes.position.needsUpdate=true;
// Power-scaled knuckle corridor ray: its thickness is the allowed sideways travel.
if(charging&&type===4){const power=Math.min(1.35,(now-charge)/1200),rayDir=fwd(cy),rayLen=22,rad=.035+Math.min(1,power)*.22;knRay.visible=true;knRay.scale.set(rad,rayLen,rad);knRay.position.set(B.p.x+rayDir.x*rayLen*.5,B.p.y+rayLen*.5,B.p.z+rayDir.z*rayLen*.5);knRay.quaternion.setFromUnitVectors(new V(0,1,0),new V(rayDir.x,0,rayDir.z).normalize());}else knRay.visible=false;
const camDist=8.0,camHeight=5.2,aimDist=5.5,aimHeight=1.1+Math.sin(pit)*.35;const cp=new V(P.p.x-f.x*Math.cos(pit)*camDist,1+Math.sin(pit)*camHeight,P.p.z-f.z*Math.cos(pit)*camDist);C.position.lerp(cp,1-Math.exp(-7.5*dt));cameraShake*=Math.exp(-13*dt);if(cameraShake>.001){const shakePhase=now*.055;C.position.x+=Math.sin(shakePhase*1.7)*cameraShake;C.position.y+=Math.cos(shakePhase*2.3)*cameraShake*.45}const aim=new V(P.p.x+f.x*aimDist,aimHeight,P.p.z+f.z*aimDist);if(!C.userData.aim)C.userData.aim=aim.clone();C.userData.aim.lerp(aim,1-Math.exp(-9*dt));C.lookAt(C.userData.aim);
updatePassButton();R.render(S,C)}
requestAnimationFrame(frame);msg('Choose a mode to start',3000);
