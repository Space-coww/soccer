function oppositeTeam(team){return team==='player'?'opponent':'player'}
function formatMatchClock(seconds){
  const minute=Math.min(90,Math.floor(seconds/60));
  return minute+'′';
}
function isOffsidePosition(receiver,team,ballPosition,attackDirection){
  const defenders=team==='player'?[...opponents,O]:[...teammates,P];
  const keeper=team==='player'?opponentKeeperState:playerKeeperState;
  const line=defenders.map(player=>player.p.z*attackDirection).concat(keeperGoalZ(keeper)*attackDirection).sort((a,b)=>b-a)[1];
  const progress=receiver.p.z*attackDirection;
  return progress>0&&progress>ballPosition.z*attackDirection&&progress>line;
}
function markOffside(receiver,team,ballPosition,attackDirection){
  if(offsideExemptTeam===team){offsideExemptTeam=null;offsidePlayer=null;offsideTeam=null;return}
  offsidePlayer=isOffsidePosition(receiver,team,ballPosition,attackDirection)?receiver:null;
  offsideTeam=offsidePlayer?team:null;
}
function awardRestart(team,type,x=B.p.x,z=B.p.z){
  restartTeam=team;restartSpot=new V(Math.max(-HX+.7,Math.min(HX-.7,x)),0,Math.max(-HZ+.7,Math.min(HZ-.7,z)));
  offsideExemptTeam=type==='THROW-IN'||type==='GOAL KICK'||type==='CORNER'?team:null;
  playerSetPiecePending=false;opponentSetPiecePending=false;SK=null;charging=false;P.kick=0;P.v.set(0,0,0);
  restartTimer=1.5;opponentCarrier=null;keeperHolding=null;offsidePlayer=null;offsideTeam=null;tackledPossession=false;tacklePossessionGrace=0;bringBallLock=0;scored=false;
  lastTouchByPlayer=false;
  B.p.set(restartSpot.x,.22,restartSpot.z);B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;B.knBudget=0;clearVolleyMotion();B.cd=.5;
  msg(type+' · '+(team==='player'?'YOUR BALL':'OPPOSITION BALL'),1200);
}
function startRestart(){
  if(!restartSpot)return;
  const {x,z}=restartSpot;
  if(restartTeam==='player'){
    P.p.set(x,0,z-ownAttackDirection*.58);P.v.set(0,0,0);P.h=ownAttackDirection<0?Math.PI:0;bringBallLock=0;playerSetPiecePending=true;
    B.p.set(x,.22,z);
  }else{
    const opponentDirection=-ownAttackDirection;
    O.p.set(x,0,z-opponentDirection*.58);O.v.set(0,0,0);O.h=opponentDirection<0?Math.PI:0;O.target.copy(O.p);
    B.p.set(x,.22,z);opponentCarrier=O;opponentCarrier.longShotAttempted=false;opponentSetPiecePending=true;
  }
  lastTouchTeam=restartTeam;lastTouchByPlayer=false;restartSpot=null;restartTimer=0;
}
function handleEndLineOut(side){
  const attackingTeam=side===ownAttackDirection?'player':'opponent';
  if(lastTouchTeam===attackingTeam){
    awardRestart(oppositeTeam(attackingTeam),'GOAL KICK',0,side*(HZ-GOAL_AREA_DEPTH));
  }else{
    const cornerX=(B.p.x<0?-1:1)*(HX-.8);
    awardRestart(attackingTeam,'CORNER',cornerX,side*(HZ-.8));
  }
}
function checkOffsideInvolvement(){
  if(!offsidePlayer||offsidePlayer.p.distanceTo(B.p)>1.05||B.p.y>2)return;
  const team=offsideTeam;
  awardRestart(oppositeTeam(team),'OFFSIDE — FREE KICK',B.p.x,B.p.z);
}
function swapEnds(){
  ownAttackDirection*=-1;
  buildTeams();
  P.p.copy(P.home);P.v.set(0,0,0);P.h=ownAttackDirection<0?Math.PI:0;P.kick=0;
  cy=P.h;SK=null;charging=false;keys={};jumpY=0;jumpV=0;jumpCooldown=0;
  tackleAnim=0;tackleCd=0;slideTackleAnim=0;slideTackleCd=0;slideTackleRecovery=0;slipTimer=0;
  tackledPossession=false;tacklePossessionGrace=0;bringBallLock=0;$('pwi').style.width='0%';$('pwi').style.filter='none';
  O.p.set(0,0,ownAttackDirection*.58);O.v.set(0,0,0);O.h=-ownAttackDirection<0?Math.PI:0;O.target.copy(O.p);O.tackleCd=0;O.passCd=0;
  B.p.set(0,.22,0);B.v.set(0,0,0);B.w.set(0,0,0);B.kn=0;B.knBudget=0;B.knInitialBudget=0;B.knGrowth=0;B.knOffset=0;clearVolleyMotion();B.cd=.5;
  goalLineMarker.visible=false;pendingGoalCrossing=null;keeperHolding=null;resetKeeperState(opponentKeeperState);resetKeeperState(playerKeeperState);
  matchHalf=2;matchClock=MATCH_HALF_SECONDS;$('matchClock').textContent=formatMatchClock(matchClock);kickoffTeam='opponent';opponentCarrier=O;opponentCarrier.longShotAttempted=false;
  lastTouchTeam='opponent';lastTouchByPlayer=false;opponentShotCooldown=0;offsideExemptTeam='opponent';opponentSetPiecePending=true;playerSetPiecePending=false;
  resetContestedPossession();
  restartSpot=null;restartTimer=0;offsidePlayer=null;offsideTeam=null;
  halftimeTimer=3;msg('HALF-TIME · SWITCHING SIDES',2200);
}
function finishMatch(mercyRule=false){
  if(matchComplete)return;
  matchComplete=true;
  awardMatchRewards();
  if(score>opponentScore){
    const wins=Number(localStorage.getItem('ss3d_wins')||0)+1;
    localStorage.setItem('ss3d_wins',wins);
    refreshSkillButtons();renderSkillsMenu();
    msg(mercyRule?'MERCY RULE — YOU WIN!':'FULL TIME — YOU WIN!',1800);
    spinRewardWheel();
  }else{
    msg(score===opponentScore?'FULL TIME — DRAW':mercyRule?'MERCY RULE — MATCH LOST':'FULL TIME — MATCH LOST',2600);
    showPostMatchSummary();
  }
}
function updateMatchClock(dt){
  if(mode!=='match'||matchComplete||scored||halftimeTimer>0||restartTimer>0)return;
  matchClock=Math.min(MATCH_DURATION_SECONDS,matchClock+dt*MATCH_CLOCK_RATE);
  $('matchClock').textContent=formatMatchClock(matchClock);
  evaluateCrowdWalkout(Math.min(90,Math.floor(matchClock/60)),score,opponentScore);
  if(matchHalf===1&&matchClock>=MATCH_HALF_SECONDS)swapEnds();
  else if(matchClock>=MATCH_DURATION_SECONDS)finishMatch();
}
function registerGoal(playerScored){
  const playerScoredByUser=mode==='match'&&playerScored&&lastTouchByPlayer;
  if(playerScoredByUser)matchPlayerGoals++;
  if(playerScoredByUser&&pendingGoalCrossing&&
    GW-Math.abs(pendingGoalCrossing.x)<=PERFECT_TOP_BINS_POST_MARGIN&&GH-pendingGoalCrossing.y<=PERFECT_TOP_BINS_BAR_MARGIN){
    matchPerfectTopBins++;
  }
  lastTouchByPlayer=false;
  if(pendingGoalCrossing){
    goalLineMarker.position.set(
      pendingGoalCrossing.x,
      pendingGoalCrossing.y,
      pendingGoalCrossing.z+Math.sign(pendingGoalCrossing.z)*.18
    );
    goalLineMarker.visible=true;
  }
  pendingGoalCrossing=null;
  scored=true;
  gameFeedback('goal');
  const hud=$('hud');hud.classList.remove('goal-flash');void hud.offsetWidth;hud.classList.add('goal-flash');
  playerSetPiecePending=false;opponentSetPiecePending=false;
  tackledPossession=false;
  tacklePossessionGrace=0;
  kickoffTeam=playerScored?'opponent':'player';
  if(playerScored){
    score++;$('sc').textContent=score;msg('GOAL!',2200);
  }else{
    opponentScore++;$('oppSc').textContent=opponentScore;msg('OPPOSITION GOAL!',2200);
  evaluateCrowdWalkout(Math.min(90,Math.floor(matchClock/60)),score,opponentScore);
  }
  evaluateCrowdWalkout(Math.min(90,Math.floor(matchClock/60)),score,opponentScore);
  if(mode==='match'&&Math.abs(score-opponentScore)>=MERCY_GOAL_DIFFERENCE){finishMatch(true);return}
  rt=2.6;
}
