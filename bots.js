let contestWindow=0,contestChanges=0,contestObservedTeam='player';
function resetContestedPossession(){
  contestWindow=0;contestChanges=0;contestObservedTeam=lastTouchTeam;
}
function updatePossessionContest(dt){
  if(contestWindow>0){
    contestWindow=Math.max(0,contestWindow-dt);
    if(contestWindow===0)contestChanges=0;
  }
  if(lastTouchTeam!==contestObservedTeam){
    contestChanges=contestWindow>0?contestChanges+1:1;
    contestWindow=2.8;
    contestObservedTeam=lastTouchTeam;
  }
  if(contestChanges<4||keeperHolding||B.p.y>2)return;
  const players=[P,O,...teammates,...opponents];
  const closestPlayer=players.slice().sort((a,b)=>a.p.distanceTo(B.p)-b.p.distanceTo(B.p))[0];
  const clear=B.p.clone().sub(closestPlayer.p);clear.y=0;
  if(clear.lengthSq()<.01)clear.set(Math.random()<.5?-1:1,0,0);
  clear.normalize();
  B.v.set(clear.x*17,3.8,clear.z*17);B.kn=0;B.w.set(0,0,0);B.cd=1.15;
  opponentCarrier=null;contestWindow=0;contestChanges=0;
  msg('BALL KNOCKED CLEAR!',750);
}
function formationTarget(player,own){
  const attackDirection=own?ownAttackDirection:-ownAttackDirection;
  const ballProgress=Math.max(-8,Math.min(8,B.p.z*attackDirection*.18));
  return new V(
    player.home.x+(B.p.x-player.home.x)*.18,
    0,
    player.home.z+attackDirection*ballProgress+(B.p.z-player.home.z)*.06
  );
}
function smoothTarget(player,desired,dt,speed,deadZone){
  const offset=desired.clone().sub(player.target);
  offset.y=0;
  const distance=offset.length();
  if(distance<=deadZone)return;
  const step=Math.min(distance-deadZone,speed*dt);
  player.target.addScaledVector(offset,step/distance);
}
function updateTeams(dt){
  O.passCd=Math.max(0,O.passCd-dt);
  opponentShotCooldown=Math.max(0,opponentShotCooldown-dt);
  updatePossessionContest(dt);
  const playerHasBall=B.p.distanceTo(P.p)<1.8&&B.p.y<1.6;
  const threat=playerHasBall?P.p:opponentCarrier?opponentCarrier.p:B.p;
  const opponentAttackDirection=-ownAttackDirection;
  const lastDefender=opponents
    .filter(player=>player.role==='defender')
    .reduce((last,player)=>!last||player.home.z*opponentAttackDirection<last.home.z*opponentAttackDirection?player:last,null);
  const candidates=[O,...opponents].filter(player=>player!==lastDefender);
  for(const player of candidates)player.pressTimer=Math.max(0,player.pressTimer-dt);
  const urgency=playerSetPiecePending||opponentCarrier?0:playerHasBall?3:2;
  const scorePress=player=>{
    const roleWeight=player.role==='striker'?-7:player.role==='midfielder'?0:6;
    return player.p.distanceTo(threat)+roleWeight;
  };
  const pressers=candidates
    .filter(player=>player.pressTimer>0)
    .sort((a,b)=>scorePress(a)-scorePress(b))
    .slice(0,urgency);
  while(pressers.length<urgency){
    const next=candidates
      .filter(player=>!pressers.includes(player))
      .sort((a,b)=>scorePress(a)-scorePress(b))[0];
    if(!next)break;
    next.pressTimer=2.4;
    pressers.push(next);
  }
  const activePressers=new Set(pressers);
  const ownChasers=playerSetPiecePending||opponentSetPiecePending?[]:opponentCarrier
    ?teammates.slice().sort((a,b)=>a.p.distanceTo(opponentCarrier.p)-b.p.distanceTo(opponentCarrier.p)).slice(0,3)
    :playerHasBall?[]:teammates.slice().sort((a,b)=>a.p.distanceTo(B.p)-b.p.distanceTo(B.p)).slice(0,2);
  const pressTarget=player=>{
    const rank=pressers.indexOf(player);
    if(rank<=0)return new V(threat.x,0,threat.z);
    const side=(player.p.x<threat.x?-1:1)*(rank===1?1:-1);
    const width=rank===1?4.5:7;
    return new V(Math.max(-25,Math.min(25,threat.x+side*width)),0,threat.z+(rank===1?3.5:6));
  };
  for(const player of [O,...opponents])player.challenging=activePressers.has(player);
  const opponentTarget=opponentCarrier===O
    ?new V(Math.max(-18,Math.min(18,O.p.x*.65)),0,Math.max(-HZ+7,Math.min(HZ-7,O.p.z+opponentAttackDirection*12)))
    :opponentCarrier?new V(opponentCarrier.p.x+(O.p.x<0?-5:5),0,Math.max(-HZ+8,Math.min(HZ-8,opponentCarrier.p.z+opponentAttackDirection*9)))
    :O.challenging?pressTarget(O):formationTarget(O,false);
  smoothTarget(O,opponentTarget,dt,opponentCarrier===O?10:O.challenging?8:2.8,opponentCarrier===O?.25:O.challenging?.45:1.6);

  const all=[...teammates,...opponents];
  for(const t of all){
    t.cd=Math.max(0,t.cd-dt);
    const own=teammates.includes(t);
    const goalZ=own?ownAttackDirection*HZ:-ownAttackDirection*HZ;
    const isCarrier=own&&!playerHasBall&&B.cd<=0&&B.p.distanceTo(t.p)<.65&&B.p.y<.45;

    if(isCarrier&&t.cd<=0&&!playerSetPiecePending){
      clearVolleyMotion();
      lastTouchTeam='player';lastTouchByPlayer=false;
      const goal=new V(0,0,goalZ);
      const toGoal=goal.sub(t.p);
      const dist=toGoal.length();
      const nearestOpponent=opponents.reduce((n,o)=>Math.min(n,o.p.distanceTo(t.p)),99);
      const requestedPass=askForBallTimer>0&&P.p.distanceTo(t.p)<28&&!isOffsidePosition(P,'player',B.p,ownAttackDirection);
      if(requestedPass){
        markOffside(P,'player',B.p,ownAttackDirection);
        const pass=P.p.clone().addScaledVector(P.v,.25).sub(B.p);pass.y=0;
        if(pass.lengthSq()>.01){
          B.v.copy(pass.normalize()).multiplyScalar(Math.min(17,12+pass.length()*.18)*teamMultiplier('player','midfield'));
          B.v.y=.12;B.cd=.4;askForBallTimer=0;msg('TEAMMATE PASSES TO YOU!',750);
        }
      }else if(dist<20&&nearestOpponent>2.8){
        B.v.copy(toGoal.normalize()).multiplyScalar((10+Math.min(6,dist*.18))*teamMultiplier('player','attack'));
        B.v.y=.22;
        B.cd=.4;
      }else{
        const mate=teammates.filter(x=>x!==t).sort((a,b)=>a.p.distanceTo(t.p)-b.p.distanceTo(t.p))[0];
        if(mate){
          markOffside(mate,'player',B.p,ownAttackDirection);
          lastTouchTeam='player';lastTouchByPlayer=false;
          B.v.copy(mate.p.clone().sub(B.p).normalize()).multiplyScalar(11*teamMultiplier('player','midfield'));
          B.cd=.4;
        }
      }
      t.cd=1.2;
    }else{
      const challenging=!own&&activePressers.has(t);
      const chasing=own&&ownChasers.includes(t);
      let desired=formationTarget(t,own);
      if(own&&playerHasBall){
        const index=teammates.indexOf(t),depth=t.role==='striker'?12:t.role==='midfielder'?7:-1;
        const lane=t.home.x*.22+(index%2===0?-2.5:2.5);
        desired=new V(
          Math.max(-23,Math.min(23,P.p.x+lane)),
          0,
          Math.max(-HZ+6,Math.min(HZ-6,P.p.z+ownAttackDirection*(depth+(index%2===0?-1.5:1.5))))
        );
      }else if(own&&ownChasers.includes(t)){
        const chaseRank=ownChasers.indexOf(t);
        const chaseTarget=opponentCarrier?opponentCarrier.p:B.p;
        const side=t.p.x<chaseTarget.x?-1:1;
        const coverSide=chaseRank===1?side:-side;
        const chaseOffset=chaseRank===0?new V():opponentCarrier?new V(coverSide*(chaseRank===1?2.5:4.5),0,chaseRank===1?1.8:-2):new V(side*.55,0,-.25);
        desired=chaseTarget.clone().addScaledVector(B.v,.12).add(chaseOffset);
      }else if(!own&&t===opponentCarrier){
        desired=new V(Math.max(-18,Math.min(18,t.p.x*.55)),0,Math.max(-HZ+7,Math.min(HZ-7,t.p.z+opponentAttackDirection*12)));
      }else if(!own&&opponentCarrier&&t!==opponentCarrier){
        const lane=t.p.x<opponentCarrier.p.x?-1:1;
        desired=new V(
          Math.max(-20,Math.min(20,opponentCarrier.p.x+lane*5)),
          0,
          Math.max(-HZ+8,Math.min(HZ-8,opponentCarrier.p.z+opponentAttackDirection*(t.role==='striker'?11:6)))
        );
      }else if(!own&&activePressers.has(t)){
        desired=pressTarget(t);
      }else if(!own&&t===lastDefender&&playerHasBall){
        const goalSide=P.p.clone().lerp(new V(0,0,-ownAttackDirection*HZ),.22);
        desired.lerp(goalSide,.55);
      }
      const carrying=!own&&t===opponentCarrier;
      const supporting=own&&playerHasBall;
      if(chasing||challenging)t.target.copy(desired);
      else smoothTarget(t,desired,dt,supporting?4.2:carrying?10:2.8,supporting?.65:carrying?.25:1.6);
      const d=t.target.clone().sub(t.p);
      const pressureChasing=chasing||challenging;
      const chaseDistance=t.p.distanceTo(opponentCarrier?opponentCarrier.p:B.p);
      const speedCap=(carrying?9.2:chasing?8.2:challenging?8.1:own?5.4:5.8)*teamMultiplier(own?'player':'opponent','pace');
      const speed=pressureChasing&&chaseDistance>1.3?speedCap:Math.min(speedCap,Math.max(3.2,d.length()*1.8));
      const velocity=d.length()>.08?d.normalize().multiplyScalar(speed):new V();
      t.v.lerp(velocity,Math.min(1,(carrying?5.2:pressureChasing?5.5:3.2)*dt));
      t.p.addScaledVector(t.v,dt);
      if(t.v.length()>.2)t.h=Math.atan2(t.v.x,t.v.z);

      const tackleBase=!own&&activePressers.has(t)?1.3:ownChasers.includes(t)?1.2:.82;
      const tackleRange=tackleBase*teamMultiplier(own?'player':'opponent','defense');
      const opponentHasControlledBall=!!opponentCarrier&&B.p.distanceTo(opponentCarrier.p)<1.2;
      if(!SK&&t.p.distanceTo(B.p)<tackleRange&&B.p.y<.55&&(B.cd<=0||opponentHasControlledBall)&&t.cd<=0&&t!==opponentCarrier&&!(playerSetPiecePending||opponentSetPiecePending)&&!(!own&&tackledPossession&&tacklePossessionGrace>0)&&!(own&&playerHasBall)){
        if(!own){
          tackledPossession=false;
          tacklePossessionGrace=0;
          opponentCarrier=t;
          clearVolleyMotion();
          opponentCarrier.longShotAttempted=false;
          lastTouchTeam='opponent';lastTouchByPlayer=false;
          t.cd=.35;
          B.cd=.2;
        }else{
          if(opponentCarrier&&t.p.distanceTo(opponentCarrier.p)<1.35){
            opponentCarrier=null;
            lastTouchTeam='player';lastTouchByPlayer=false;
            B.p.set(t.p.x,.22,t.p.z+ownAttackDirection*.5);
            B.v.set(P.v.x,0,ownAttackDirection*6);
            B.cd=.35;
          }
          const nearby=opponents.reduce((n,o)=>Math.min(n,o.p.distanceTo(t.p)),99);
          if(nearby>3){
            lastTouchTeam='player';lastTouchByPlayer=false;
            B.v.copy(new V(0,0,ownAttackDirection*HZ).sub(B.p).normalize()).multiplyScalar(10);
            B.v.y=.15;
            B.cd=.4;
          }else{
            const mate=teammates.filter(x=>x!==t).sort((a,b)=>a.p.distanceTo(t.p)-b.p.distanceTo(t.p))[0];
            if(mate){
              markOffside(mate,'player',B.p,ownAttackDirection);
              lastTouchTeam='player';lastTouchByPlayer=false;
              B.v.copy(mate.p.clone().sub(B.p).normalize()).multiplyScalar(9);
              B.cd=.4;
            }
          }
        }
        t.cd=1.15;
      }

      // AI skill-move animations when dribbling into pressure: brief move, then retain ball control.
      if(own&&!playerHasBall&&t.p.distanceTo(B.p)<.85&&opponents.some(o=>o.p.distanceTo(t.p)<2.1)&&t.cd<=0){
        t.cd=2.2;
        const skill=Math.random();
        t.mesh.torso.rotation.z=skill<.5?.35:-.35;
        t.mesh.lL.rotation.x=skill<.5?-.8:.7;
        t.mesh.lR.rotation.x=skill<.5?.65:-.8;
        B.p.set(t.p.x,skill<.18?.5:.22,t.p.z+.42);
        B.v.copy(t.v);
        B.cd=.2;
      }
    }
  }
  for(const t of all){
    t.ph+=t.v.length()*dt*2;
    const sw=Math.sin(t.ph*2),a=Math.min(1,t.v.length()/5);
    t.mesh.position.set(t.p.x,0,t.p.z);
    t.mesh.rotation.y=t.h;
    t.mesh.lL.rotation.x=sw*.7*a;
    t.mesh.lR.rotation.x=-sw*.7*a;
    t.mesh.lL.joint.rotation.x=Math.max(0,Math.cos(t.ph*2))*.65*a;
    t.mesh.lR.joint.rotation.x=Math.max(0,-Math.cos(t.ph*2))*.65*a;
    t.mesh.lL.foot.rotation.x=-t.mesh.lL.joint.rotation.x*.3;
    t.mesh.lR.foot.rotation.x=-t.mesh.lR.joint.rotation.x*.3;
    t.mesh.aL.rotation.x=-sw*.4*a;
    t.mesh.aR.rotation.x=sw*.4*a;
    t.mesh.aL.joint.rotation.x=.2*a;
    t.mesh.aR.joint.rotation.x=.2*a;
    t.mesh.torso.position.y=1.2+Math.max(0,Math.cos(t.ph*2))*.04*a;
  }
}

function chooseOpponentPassReceiver(carrier,attackDirection,forwardOnly=false){
  const attackers=[O,...opponents];
  const defenders=[P,...teammates];
  const candidates=attackers.filter(player=>player!==carrier&&player.p.distanceTo(carrier.p)<34&&!isOffsidePosition(player,'opponent',B.p,attackDirection));
  const forward=candidates.filter(player=>(player.p.z-carrier.p.z)*attackDirection>1.5);
  const pool=forwardOnly?forward:(forward.length?forward:candidates);
  return pool.sort((a,b)=>{
    const score=player=>{
      const progress=(player.p.z-carrier.p.z)*attackDirection;
      const space=defenders.reduce((nearest,defender)=>Math.min(nearest,defender.p.distanceTo(player.p)),Infinity);
      return player.p.distanceTo(carrier.p)-Math.min(12,progress)*.3-Math.min(7,space)*.35;
    };
    return score(a)-score(b);
  })[0]||null;
}
function updateOpponentAttack(){
  if(SK||bringBallLock>0||tackledPossession||keeperHolding||playerSetPiecePending)return;
  const attackers=[O,...opponents];
  if(opponentCarrier&&!attackers.includes(opponentCarrier))opponentCarrier=null;
  if(opponentCarrier){
    if(opponentSetPiecePending){
      opponentSetPiecePending=false;
      const direction=-ownAttackDirection,receiver=chooseOpponentPassReceiver(opponentCarrier,direction)||attackers.filter(player=>player!==opponentCarrier).sort((a,b)=>a.p.distanceTo(opponentCarrier.p)-b.p.distanceTo(opponentCarrier.p))[0];
      if(receiver){
        markOffside(receiver,'opponent',B.p,direction);
        const pass=receiver.p.clone().addScaledVector(receiver.v,.3).sub(B.p);pass.y=0;
        if(pass.lengthSq()>.01){
          B.v.copy(pass.normalize()).multiplyScalar(Math.min(17,12+pass.length()*.18)*teamMultiplier('opponent','midfield'));
          B.v.y=.16;B.cd=.35;B.kn=0;lastTouchTeam='opponent';lastTouchByPlayer=false;opponentCarrier=null;msg('OPPOSITION PLAYS THE RESTART!',650);return;
        }
      }
      const kickDirection=new V(0,0,direction);
      B.v.copy(kickDirection).multiplyScalar(15*teamMultiplier('opponent','midfield'));B.v.y=.2;B.cd=.35;lastTouchTeam='opponent';lastTouchByPlayer=false;opponentCarrier=null;return;
    }
    const defender=[P,...teammates].sort((a,b)=>a.p.distanceTo(opponentCarrier.p)-b.p.distanceTo(opponentCarrier.p))[0];
    if(defender&&defender.p.distanceTo(opponentCarrier.p)<.5&&(B.cd<=0||B.p.distanceTo(opponentCarrier.p)<1.2)){
      const carrier=opponentCarrier;
      opponentCarrier=null;
      lastTouchTeam='player';lastTouchByPlayer=false;offsidePlayer=null;offsideTeam=null;
      B.p.set(carrier.p.x,.22,carrier.p.z+ownAttackDirection*.5);
      B.v.set(P.v.x,0,ownAttackDirection*6);
      B.cd=.35;
      msg('BALL WON!',550);
      return;
    }
    const opponentDirection=-ownAttackDirection;
    const attackProgress=opponentCarrier.p.z*opponentDirection;
    const defenders=[P,...teammates];
    const nearestDefender=defenders.reduce((distance,player)=>Math.min(distance,player.p.distanceTo(opponentCarrier.p)),Infinity);
    const passCooldown=opponentCarrier===O?O.passCd:opponentCarrier.cd;
    const wideCross=attackProgress>17&&attackProgress<39&&Math.abs(opponentCarrier.p.x)>10&&passCooldown<=0;
    if(wideCross){
      const receiver=chooseOpponentPassReceiver(opponentCarrier,opponentDirection,true);
      if(receiver&&receiver.p.distanceTo(opponentCarrier.p)<30){
        const cross=receiver.p.clone().addScaledVector(receiver.v,.35).sub(B.p);cross.y=0;
        if(cross.lengthSq()>.1){
          const underPressure=nearestDefender<4.8;
          markOffside(receiver,'opponent',B.p,opponentDirection);
          B.v.copy(cross.normalize()).multiplyScalar((underPressure?14.5:13.8)*teamMultiplier('opponent','midfield'));
          B.v.y=underPressure?3.5:6;
          B.w.set(0,underPressure?Math.sign(opponentCarrier.p.x||1)*4.2:0,0);
          B.cd=.4;B.kn=0;
          if(opponentCarrier===O)O.passCd=2.1;else opponentCarrier.cd=2.1;
          lastTouchTeam='opponent';lastTouchByPlayer=false;opponentCarrier=null;
          msg(underPressure?'OPPOSITION CURLING CROSS!':'OPPOSITION CROSSES!',650);return;
        }
      }
    }
    const longRange=attackProgress>=19&&attackProgress<=29;
    let longShot=false,shouldShoot=false;
    if(longRange&&opponentShotCooldown<=0&&!opponentCarrier.longShotAttempted){
      opponentCarrier.longShotAttempted=true;
      longShot=Math.random()<.24*teamMultiplier('opponent','attack');
      shouldShoot=longShot;
      if(!shouldShoot)opponentShotCooldown=.55;
    }else if(attackProgress>=27&&attackProgress<50&&opponentShotCooldown<=0){
      const shotChance=Math.min(.82,.38+Math.max(0,attackProgress-31)*.025+(nearestDefender<3?.12:0)+(teamRating('opponent','attack')-85)*.006);
      shouldShoot=Math.random()<shotChance;
      if(!shouldShoot)opponentShotCooldown=1.05;
    }
    if(shouldShoot){
      const keeper=playerKeeperState;
      const targetX=keeper.x>=0?-GW*.78:GW*.78;
      const target=new V(targetX,longShot ? .35 : .6,opponentDirection*HZ);
      const shot=target.sub(B.p).normalize();
      lastTouchTeam='opponent';lastTouchByPlayer=false;offsidePlayer=null;offsideTeam=null;
      B.v.copy(shot).multiplyScalar((longShot ? 24 : 21.5)*teamMultiplier('opponent','attack'));
      B.v.y=longShot ? .08 : .2;
      B.w.set(0,0,0);
      B.cd=.65;B.kn=0;opponentShotCooldown=2.25;opponentCarrier=null;
      msg(longShot?'LONG-RANGE DRIVE!':'OPPOSITION SHOT!',750);return;
    }
    if(nearestDefender<4.2&&passCooldown<=0){
      const receiver=chooseOpponentPassReceiver(opponentCarrier,opponentDirection,true);
      if(receiver&&receiver.p.distanceTo(opponentCarrier.p)<26){
        const pass=receiver.p.clone().sub(B.p);pass.y=0;
        const distance=pass.length();
        if(distance>.1){
          markOffside(receiver,'opponent',B.p,opponentDirection);
          B.v.copy(pass.normalize()).multiplyScalar(Math.min(17,12+distance*.16)*teamMultiplier('opponent','midfield'));B.v.y=.12;B.cd=.35;B.kn=0;
          if(opponentCarrier===O)O.passCd=1.5;else opponentCarrier.cd=1.5;
          lastTouchTeam='opponent';lastTouchByPlayer=false;opponentCarrier=null;msg('OPPOSITION PASS!',500);return;
        }
      }
    }
    const front=fwd(opponentCarrier.h);
    lastTouchTeam='opponent';lastTouchByPlayer=false;
    B.p.set(opponentCarrier.p.x+front.x*.58,.22,opponentCarrier.p.z+front.z*.58);
    B.v.copy(opponentCarrier.v);
    B.cd=.2;
    B.kn=0;
    return;
  }
  if(B.p.y>.9||B.v.length()>9||B.cd>0)return;
  const nearest=attackers
    .map(player=>({player,distance:player.p.distanceTo(B.p)}))
    .sort((a,b)=>a.distance-b.distance)[0];
  if(nearest&&nearest.distance<1.3){
    opponentCarrier=nearest.player;
    clearVolleyMotion();
    opponentCarrier.longShotAttempted=false;
    opponentCarrier.target.copy(opponentCarrier.p);
    lastTouchTeam='opponent';lastTouchByPlayer=false;offsidePlayer=null;offsideTeam=null;
  }
}

