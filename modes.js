const GAME_SPEED_SCALE=.88;
const CLUB_RATINGS={
  arsenal:{name:'Arsenal',overall:89,attack:88,midfield:89,defense:90,pace:87,kit:0x9b1c31},
  manCity:{name:'Manchester City',overall:88,attack:91,midfield:89,defense:85,pace:87,kit:0x6cabdd},
  liverpool:{name:'Liverpool',overall:89,attack:92,midfield:87,defense:87,pace:92,kit:0xc8102e},
  manUnited:{name:'Manchester United',overall:83,attack:83,midfield:83,defense:80,pace:89,kit:0xda291c},
  chelsea:{name:'Chelsea',overall:85,attack:87,midfield:85,defense:85,pace:87,kit:0x034694},
  tottenham:{name:'Tottenham Hotspur',overall:89,attack:87,midfield:87,defense:90,pace:93,kit:0xffffff},
  realMadrid:{name:'Real Madrid',overall:92,attack:93,midfield:93,defense:90,pace:91,kit:0x000000},
  barcelona:{name:'FC Barcelona',overall:89,attack:89,midfield:94,defense:86,pace:86,kit:0x17408b},
  atletico:{name:'Atletico Madrid',overall:86,attack:84,midfield:86,defense:92,pace:84,kit:0xc8102e},
  bayern:{name:'Bayern Munich',overall:91,attack:93,midfield:89,defense:89,pace:91,kit:0xdc052d},
  psg:{name:'Paris Saint-Germain',overall:93,attack:94,midfield:89,defense:90,pace:92,kit:0x004170},
  inter:{name:'Inter Milan',overall:88,attack:87,midfield:89,defense:92,pace:85,kit:0x0068a8}
};
let selectedOwnTeam='arsenal',selectedOpponentTeam='manCity';
function teamRating(side,attribute){
  const teamId=side==='player'?selectedOwnTeam:side==='opponent'?selectedOpponentTeam:null;
  if(!teamId)throw new Error('Unknown team side: '+side);
  const club=CLUB_RATINGS[teamId];
  if(!club||typeof club[attribute]!=='number')throw new Error('Unknown team rating: '+teamId+'.'+attribute);
  return club[attribute];
}
function teamMultiplier(side,attribute){return 1+(teamRating(side,attribute)-85)*.006}
function applyClubKits(){
  pm.kitMesh.material.color.setHex(mode==='match'?CLUB_RATINGS[selectedOwnTeam].kit:0xe63946);
  opp.kitMesh.material.color.setHex(mode==='match'?CLUB_RATINGS[selectedOpponentTeam].kit:0x2563eb);
}
function renderClubRatings(selectId,displayId){
  const club=CLUB_RATINGS[$(selectId).value];
  if(!club)throw new Error('Unknown club selection: '+$(selectId).value);
  const overall=document.createElement('strong');overall.className='clubOverall';overall.textContent=club.overall+' OVR';
  const color=document.createElement('span');color.className='clubKit';color.style.backgroundColor='#'+club.kit.toString(16).padStart(6,'0');color.setAttribute('aria-label','Club kit color');
  const stats=document.createElement('div');stats.className='clubStats';
  for(const [key,label] of [['attack','ATT'],['midfield','MID'],['defense','DEF'],['pace','PAC']]){
    const stat=document.createElement('span');stat.className='clubStat';stat.textContent=label+' '+club[key];stats.appendChild(stat);
  }
  $(displayId).replaceChildren(color,overall,stats);
}
function initializeClubChoices(){
  for(const [selectId,defaultId,displayId] of [['ownClub','arsenal','ownClubRatings'],['opponentClub','manCity','opponentClubRatings']]){
    const select=$(selectId);
    for(const [id,club] of Object.entries(CLUB_RATINGS)){
      const option=document.createElement('option');option.value=id;option.textContent=club.name;select.appendChild(option);
    }
    select.value=defaultId;
    select.addEventListener('change',()=>renderClubRatings(selectId,displayId));
    renderClubRatings(selectId,displayId);
  }
}
initializeClubChoices();
// UI
Object.entries(SKD).forEach(([id,s])=>{const b=document.createElement('button');b.dataset.skill=id;b.onclick=()=>skill(id);$('skills').appendChild(b)});
refreshShotButtons();refreshSkillButtons();renderSkillsMenu();updateCareerSummary();
const freeplayKeepPositionOption=$('freeplayKeepPosition');
freeplayKeepPositionOption.checked=localStorage.getItem('ss3d_keep_position_after_goal')==='true';
freeplayKeepPositionOption.addEventListener('change',()=>localStorage.setItem('ss3d_keep_position_after_goal',String(freeplayKeepPositionOption.checked)));
function setType(i){if(i===7&&!hasSecretShot())return;type=i;$('st').textContent=TYPES[i];const badge=SHOT_BADGES[i];$('shotBadge').dataset.type=i;$('shotBadge').style.setProperty('--shot-accent',badge.color);$('shotBadgeIcon').innerHTML=badge.icon;$('shotBadgeName').textContent=badge.name;$('shotBadge').setAttribute('aria-label','Current shot: '+TYPES[i]);document.querySelectorAll('#shots button').forEach(b=>b.classList.toggle('on',b.dataset.t==i))}setType(0);
const fwd=a=>new V(Math.sin(a),0,Math.cos(a));
function shotFoot(){return type===2?'right':type===3?'left':mainFoot}
function keeperGoalZ(state){return (state.team==='opponent'?ownAttackDirection:-ownAttackDirection)*HZ}
function keeperPositionTarget(goalZ){
  const ballZ=goalZ<0?Math.max(goalZ+.25,B.p.z):Math.min(goalZ-.25,B.p.z),vertical=goalZ-ballZ;
  const leftX=-GW+.15-B.p.x,rightX=GW-.15-B.p.x;
  const leftLength=Math.hypot(leftX,vertical)||1,rightLength=Math.hypot(rightX,vertical)||1;
  const bisectorX=leftX/leftLength+rightX/rightLength,bisectorZ=vertical/leftLength+vertical/rightLength;
  const x=bisectorZ?B.p.x+vertical*bisectorX/bisectorZ:0;
  const distance=Math.hypot(B.p.x,ballZ-goalZ);
  const stepOut=Math.max(0,Math.min(2.1,(18-distance)*.12));
  return {x:Math.max(-GW*.88,Math.min(GW*.88,x)),z:goalZ-Math.sign(goalZ)*(.5+stepOut)};
}
function resetKeeperState(state){
  state.x=0;state.targetX=0;state.z=keeperGoalZ(state)-Math.sign(keeperGoalZ(state))*.5;state.targetZ=state.z;
  state.dive=0;state.diveDir=0;state.diveTimer=0;state.diveCooldown=0;state.reactTimer=0;state.reactTargetX=0;state.reactPending=false;state.tick=0;state.cooldown=0;state.holdTimer=0;
  state.mesh.position.set(0,0,state.z);state.mesh.rotation.set(0,0,0);
  state.mesh.aL.rotation.set(0,0,0);state.mesh.aR.rotation.set(0,0,0);state.mesh.lL.rotation.set(0,0,0);state.mesh.lR.rotation.set(0,0,0);
}
function updateKeeperState(state,dt){
  const goalZ=keeperGoalZ(state);
  state.cooldown-=dt;state.tick-=dt;
  if(state.holdTimer>0){
    state.holdTimer-=dt;
    state.mesh.aL.rotation.x=-.8;state.mesh.aR.rotation.x=-.8;
    if(keeperHolding===state){
      B.p.set(state.x,.72,state.z-Math.sign(goalZ)*.65);B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;
    }
    if(state.holdTimer<=0&&keeperHolding===state){
      const playerTeam=state.team==='player',attackDirection=playerTeam?ownAttackDirection:-ownAttackDirection;
      const receivers=playerTeam?[P,...teammates]:[O,...opponents];
      const requestedReceiver=playerTeam&&askForBallTimer>0&&P.p.distanceTo(B.p)<38&&!isOffsidePosition(P,'player',B.p,attackDirection)?P:null;
      const receiver=requestedReceiver||receivers
          .filter(player=>player.p.distanceTo(B.p)<38&&!isOffsidePosition(player,state.team,B.p,attackDirection))
          .sort((a,b)=>{
            const progressA=(a.p.z-B.p.z)*attackDirection,progressB=(b.p.z-B.p.z)*attackDirection;
            const spaceA=(playerTeam?[O,...opponents]:[P,...teammates]).reduce((distance,enemy)=>Math.min(distance,enemy.p.distanceTo(a.p)),Infinity);
            const spaceB=(playerTeam?[O,...opponents]:[P,...teammates]).reduce((distance,enemy)=>Math.min(distance,enemy.p.distanceTo(b.p)),Infinity);
            return a.p.distanceTo(B.p)-Math.min(14,progressA)*.35-Math.min(8,spaceA)*.25-(b.p.distanceTo(B.p)-Math.min(14,progressB)*.35-Math.min(8,spaceB)*.25);
          })[0];
      if(receiver){
        const target=receiver.p.clone().addScaledVector(receiver.v,.35).sub(B.p);target.y=0;
        if(target.lengthSq()>.01){
          markOffside(receiver,state.team,B.p,attackDirection);
          if(receiver===P)askForBallTimer=0;
          const distance=target.length(),flightTime=Math.max(.65,Math.min(1.8,distance/18));
          B.v.copy(target.normalize()).multiplyScalar(Math.min(22.5,distance/flightTime*1.08));
          B.v.y=4.9*flightTime+.2;
        }else{B.v.set(0,0,attackDirection*13.5);B.v.y=3.4}
      }else{B.v.set(0,0,attackDirection*13.5);B.v.y=3.4}
      B.cd=.5;lastTouchTeam=state.team;lastTouchByPlayer=false;keeperHolding=null;
      state.mesh.aL.rotation.x=0;state.mesh.aR.rotation.x=0;
    }
  }
  state.diveCooldown=Math.max(0,state.diveCooldown-dt);
  state.diveTimer=Math.max(0,state.diveTimer-dt);
  state.dive=state.diveTimer/.36;
  if(state.reactPending){
    state.reactTimer=Math.max(0,state.reactTimer-dt);
    if(state.reactTimer===0){
      state.targetX=Math.max(-3.2,Math.min(3.2,state.reactTargetX));
      if(Math.abs(state.reactTargetX-state.x)>.65&&state.diveCooldown<=0){
        state.diveDir=Math.sign(state.reactTargetX-state.x)||Math.sign(B.v.x)||1;
        state.diveTimer=.36;state.dive=1;state.diveCooldown=1.35;
      }
      state.reactPending=false;
    }
  }
  if(state.tick<=0){
    state.tick=.12;
    const target=keeperPositionTarget(goalZ);
    state.targetZ=target.z;
    if(state.diveTimer<=0&&state.diveCooldown<=0)state.targetX=Math.max(-3.2,Math.min(3.2,target.x));
    if(B.v.z*goalZ>0&&Math.abs(B.v.z)>6){
      const timeToKeeper=(state.z-B.p.z)/B.v.z;
      const predictedX=B.p.x+B.v.x*timeToKeeper;
      if(timeToKeeper>0&&timeToKeeper<.95&&Math.abs(predictedX-state.x)>.65&&state.diveCooldown<=0&&!state.reactPending){
        state.reactPending=true;state.reactTimer=.26;state.reactTargetX=predictedX;
      }
    }
  }
  state.z+=Math.max(-1.8*dt,Math.min(1.8*dt,state.targetZ-state.z));
  const dx=state.targetX-state.x,speed=(state.dive?4.8:2.5)*dt;
  state.x+=Math.max(-speed,Math.min(speed,dx));
  state.mesh.position.set(state.x+state.diveDir*state.dive*.35,.45*state.dive,state.z);
  state.mesh.rotation.set(0,0,-state.diveDir*state.dive*1.3);
  state.mesh.aL.rotation.z=-state.diveDir*state.dive*1.4;state.mesh.aR.rotation.z=-state.diveDir*state.dive*1.4;
  state.mesh.aL.rotation.x=-.7*state.dive;state.mesh.aR.rotation.x=-.7*state.dive;
  state.mesh.lL.rotation.x=.8*state.dive;state.mesh.lR.rotation.x=-.65*state.dive;
  if(state.holdTimer>0){state.mesh.aL.rotation.x=-.8;state.mesh.aR.rotation.x=-.8}
}
$('mainFoot').value=mainFoot;
$('mainFoot').addEventListener('change',()=>{mainFoot=$('mainFoot').value;localStorage.setItem('ss3d_main_foot',mainFoot)});
function showFormationSetup(){$('modeMenu').hidden=true;$('skillsMenu').hidden=true;$('upgradeMenu').hidden=true;$('formationSetup').hidden=false}
function hideFormationSetup(){$('formationSetup').hidden=true;$('modeMenu').hidden=false}
function showSkillsMenu(){renderSkillsMenu();$('modeMenu').hidden=true;$('formationSetup').hidden=true;$('upgradeMenu').hidden=true;$('skillsMenu').hidden=false}
function hideSkillsMenu(){$('skillsMenu').hidden=true;$('modeMenu').hidden=false}
function startFreeplay(keeper=true){startMode('freeplay',keeper,$('freeplayMaxUpgrades').checked,$('freeplayKeepPosition').checked)}
function startConfiguredMatch(){selectedOwnFormation=$('teamFormation').value;selectedOpponentFormation=$('opponentFormation').value;selectedOwnTeam=$('ownClub').value;selectedOpponentTeam=$('opponentClub').value;startMode('match',true)}
function startMode(m,keeper=true,maxUpgrades=false,keepPositionAfterGoal=false){
  gamePaused=false;$('pauseOverlay').hidden=true;
  clearEventFeed();
  clearPracticeObjects();practiceEditing=false;practiceItemType=null;practiceSelectedObject=null;
  mode=m;keeperEnabled=keeper;freeplayMaxUpgrades=m==='freeplay'&&maxUpgrades;freeplayKeepPositionAfterGoal=m==='freeplay'&&keepPositionAfterGoal;matchComplete=false;matchPlayerGoals=0;matchPerfectTopBins=0;matchRewardSummary=null;$('postMatchSummaryOverlay').hidden=true;kickoffTeam='player';opponentCarrier=null;tackledPossession=false;tacklePossessionGrace=0;ownAttackDirection=-1;matchClock=0;matchHalf=1;halftimeTimer=0;restartTimer=0;restartSpot=null;offsidePlayer=null;offsideTeam=null;offsideExemptTeam=m==='match'?'player':null;playerSetPiecePending=m==='match';opponentSetPiecePending=false;askForBallTimer=0;askForBallCooldown=0;pendingGoalCrossing=null;goalLineMarker.visible=false;lastTouchTeam='player';lastTouchByPlayer=false;clearVolleyMotion();resetContestedPossession();keeperHolding=null;opponentShotCooldown=0;resetKeeperState(opponentKeeperState);resetKeeperState(playerKeeperState);tackleCd=0;tackleAnim=0;slideTackleCd=0;slideTackleAnim=0;slideTackleRecovery=0;slipTimer=0;bringBallLock=0;SK=null;charging=false;P.kick=0;gameStarted=true;
  practiceEnvironment.visible=m==='freeplay';stadiumEnvironment.visible=m==='match';
  S.background.set(m==='match'?0x7189a1:0xa8d7e5);S.fog.color.copy(S.background);S.fog.near=m==='match'?65:45;S.fog.far=m==='match'?190:145;
  sun.intensity=m==='match' ? .68 : .9;hemisphere.intensity=m==='match' ? .7 : .95;
  $('freeplayMaxUpgrades').checked=false;
  if(type===7&&!hasSecretShot())setType(0);
  refreshShotButtons();refreshSkillButtons();
  $('slideTackleBtn').hidden=m!=='match';
  updatePassButton();
  $('matchClockLine').hidden=m!=='match';$('gameModeBadge').textContent=m==='match'?'11V11 MATCH':'FREEPLAY';
  $('clubMatchup').hidden=m!=='match';
  if(m==='match'){$('ownClubName').textContent=CLUB_RATINGS[selectedOwnTeam].name;$('opponentClubName').textContent=CLUB_RATINGS[selectedOpponentTeam].name}
  $('practiceToolbar').classList.remove('is-open');$('practiceToolbar').hidden=true;
  clearTimeout(practiceToolbarHideTimer);
  sprintStamina=maxSprintStamina();
  $('titleBtn').classList.add('visible');pm.visible=true;bm.visible=true;
  applyClubKits();
  if(m==='match'){
    score=0;opponentScore=0;$('sc').textContent=score;$('oppSc').textContent=opponentScore;$('opponentScoreLine').hidden=false;$('matchClock').textContent='0′';
    const attendance=fillMatchCrowd();$('matchAttendance').textContent='Attendance: '+attendance.toLocaleString()+' / '+CROWD_CAPACITY.toLocaleString();$('matchAttendance').hidden=false;
  }else{$('opponentScoreLine').hidden=true;$('matchClockLine').hidden=true;$('matchAttendance').hidden=true}
  $('menu').classList.add('hidden');O.p.set(3.8,0,3.2);O.v.set(0,0,0);O.tackleCd=0;O.passCd=0;opp.visible=(m==='match');km.visible=keeper;ownKm.visible=m==='match';
  if(m==='match'){
    buildTeams();P.p.set(0,0,-ownAttackDirection*.58);P.h=ownAttackDirection<0?Math.PI:0;P.v.set(0,0,0);B.p.set(0,.22,0);B.v.set(0,0,0);B.w.set(0,0,0);B.cd=.5;O.v.set(0,0,0);cy=P.h;pit=.68;C.position.set(0,5.2,18);C.lookAt(P.p.x,1.1,P.p.z-5.5);C.userData.aim=new V(P.p.x,1.1,P.p.z-5.5);botMsgCooldown=1.5;
  }else{
    clearTeams();P.p.set(0,0,10);P.v.set(0,0,0);P.h=Math.PI;B.p.set(0,.22,7);B.v.set(0,0,0);B.w.set(0,0,0);B.cd=.5;O.p.set(3.8,0,3.2);O.v.set(0,0,0);O.tackleCd=0;ownKm.visible=false;
  }
  msg(m==='match'?'11v11 MATCH':'FREEPLAY',1200)
  updatePracticeToolbar();
}
function showTitleScreen(){
  gamePaused=false;$('pauseOverlay').hidden=true;
  clearEventFeed();
  gameStarted=false;
  lastTouchByPlayer=false;
  $('postMatchSummaryOverlay').hidden=true;
  askForBallTimer=0;askForBallCooldown=0;
  updatePassButton();
  freeplayMaxUpgrades=false;
  $('freeplayMaxUpgrades').checked=false;
  matchComplete=false;
  kickoffTeam='player';
  $('opponentScoreLine').hidden=true;
  $('matchClockLine').hidden=true;
  $('matchAttendance').hidden=true;
  $('clubMatchup').hidden=true;
  $('practiceToolbar').classList.remove('is-open');$('practiceToolbar').hidden=true;
  clearTimeout(practiceToolbarHideTimer);
  clearPracticeObjects();practiceEditing=false;practiceItemType=null;practiceSelectedObject=null;updatePracticeToolbar();
  practiceEnvironment.visible=false;stadiumEnvironment.visible=false;
  S.background.set(0x87ceeb);S.fog.color.copy(S.background);S.fog.near=40;S.fog.far=150;sun.intensity=.8;hemisphere.intensity=.85;
  opponentCarrier=null;
  keeperHolding=null;
  halftimeTimer=0;restartTimer=0;offsidePlayer=null;offsideTeam=null;offsideExemptTeam=null;
  pendingGoalCrossing=null;goalLineMarker.visible=false;
  playerSetPiecePending=false;opponentSetPiecePending=false;
  tackledPossession=false;
  tacklePossessionGrace=0;
  bringBallLock=0;
  resetKeeperState(opponentKeeperState);
  resetKeeperState(playerKeeperState);
  slideTackleAnim=0;
  slideTackleRecovery=0;
  slipTimer=0;
  $('slideTackleBtn').hidden=true;
  rewardWheelOpen=false;
  $('rewardWheelOverlay').hidden=true;
  clearTimeout(wheelResultTimer);
  charging=false;
  SK=null;
  rt=0;
  scored=false;
  keys={};
  P.v.set(0,0,0);
  B.v.set(0,0,0);
  B.w.set(0,0,0);
  clearTeams();
  pm.visible=false;
  opp.visible=false;
  km.visible=false;
  ownKm.visible=false;
  bm.visible=false;
  knRay.visible=false;
  $('pwi').style.width='0';
  $('pwi').style.filter='none';
  $('titleBtn').classList.remove('visible');
  $('menu').classList.remove('hidden');
  $('formationSetup').hidden=true;
  $('skillsMenu').hidden=true;
  $('upgradeMenu').hidden=true;
  $('modeMenu').hidden=false;
  if(type===7&&!hasSecretShot())setType(0);
  refreshShotButtons();
  refreshSkillButtons();
  renderSkillsMenu();
  if(document.pointerLockElement===R.domElement)document.exitPointerLock?.();
}
function clearTeams(){for(const x of [...teammates,...opponents])S.remove(x.mesh);teammates=[];opponents=[];opponentCarrier=null}
function buildTeams(){
  clearTeams();
  const ownPlayerSlot=selectedOwnFormation==='4-2-3-1'?9:8;
  const opponentStrikerSlot=selectedOpponentFormation==='4-2-3-1'?9:8;
  const ownFormation=FORMATIONS[selectedOwnFormation],opponentFormation=FORMATIONS[selectedOpponentFormation];
  const ownSide=-ownAttackDirection,opponentSide=ownAttackDirection;
  const [playerX,playerZ]=ownFormation[ownPlayerSlot];
  P.home.set(playerX,0,playerZ*ownSide);
  for(let i=0;i<ownFormation.length;i++){
    if(i===ownPlayerSlot)continue;
    const [x,z]=ownFormation[i],ownHome=new V(x,0,z*ownSide),ownRole=z>=20?'defender':z<=-12?'striker':'midfielder';
    teammates.push({mesh:human(CLUB_RATINGS[selectedOwnTeam].kit,0xf1c27d,0x20202a),p:ownHome.clone(),home:ownHome,target:ownHome.clone(),role:ownRole,v:new V(),h:ownAttackDirection<0?Math.PI:0,ph:Math.random()*6,cd:0});
  }
  for(let i=0;i<opponentFormation.length;i++){
    if(i===opponentStrikerSlot)continue;
    const [x,z]=opponentFormation[i],opponentHome=new V(x,0,z*opponentSide),opponentRole=z>=20?'defender':z<=-12?'striker':'midfielder';
    opponents.push({mesh:human(CLUB_RATINGS[selectedOpponentTeam].kit,0xd9a77b,0x20202a),p:opponentHome.clone(),home:opponentHome,target:opponentHome.clone(),role:opponentRole,pressTimer:0,v:new V(),h:-ownAttackDirection<0?Math.PI:0,ph:Math.random()*6,cd:0});
  }
  const [opponentX,opponentZ]=opponentFormation[opponentStrikerSlot];
  O.home.set(opponentX,0,opponentZ*opponentSide);
  O.p.copy(O.home);
  O.target.copy(O.home);
  O.h=-ownAttackDirection<0?Math.PI:0;
  O.pressTimer=0;
  O.challenging=false;
}
