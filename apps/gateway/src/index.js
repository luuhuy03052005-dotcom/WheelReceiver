import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import {EventEmitter} from 'node:events';
import {fileURLToPath} from 'node:url';
import express from 'express';
import {WebSocketServer,WebSocket} from 'ws';
import {compareSequence,decodeFrame,FRAME_HEADER,EXT_A,EXT_B,validInputFrame,configFrames} from '@lan-racing-wheel/protocol';
import {DEFAULT_CONTROL_SETTINGS,validateControlSettings} from '@lan-racing-wheel/profiles';
import {PairingManager} from './pairing.js';
import {PipeClient} from './pipe-client.js';
import {RuntimeManager,privateAddress} from './runtime.js';
const here=typeof __dirname!=='undefined'?path.resolve(__dirname,'../gateway/src'):path.dirname(fileURLToPath(import.meta.url));
function readPackageVersion(){
  for(const candidate of [path.resolve(here,'../../../package.json'),path.resolve(here,'../package.json'),path.resolve(process.cwd(),'package.json')]){
    try{
      if(fs.existsSync(candidate)){
        const parsed=JSON.parse(fs.readFileSync(candidate,'utf8'));
        if(parsed?.version)return String(parsed.version);
      }
    }catch{}
  }
  return '1.0.6';
}
export function createGatewayServer(options={}){
  const appVersion=options.appVersion||readPackageVersion();
  const app=express(),server=http.createServer(app);
  const wss=new WebSocketServer({server,path:'/ws',maxPayload:262144,perMessageDeflate:false,
    verifyClient:({req,origin})=>privateAddress(req.socket.remoteAddress)&&(!origin||origin==='http://'+req.headers.host||origin==='https://'+req.headers.host)});
  const pairing=options.pairing||new PairingManager(options.dataDir&&path.join(options.dataDir,'devices.json'));
  const pipeClient=options.pipeClient||new PipeClient(options.pipePath);
  const runtime=options.runtime||new RuntimeManager({file:options.dataDir&&path.join(options.dataDir,'profiles.json'),detect:options.detect===true,discoverScript:options.discoverScript});
  const layoutsFile=options.dataDir?path.join(options.dataDir,'layouts.json'):null;
  let storedLayoutPackage=null;
  if(layoutsFile){
    try{
      if(fs.existsSync(layoutsFile)){
        storedLayoutPackage=JSON.parse(fs.readFileSync(layoutsFile,'utf8'));
      }
    }catch{}
  }
  let settingsRevision=storedLayoutPackage?.settings?1:0;
  let settingsUpdatedAt=Number(storedLayoutPackage?.settingsUpdatedAt||storedLayoutPackage?.updatedAt||0);
  let controllerSettings=validateControlSettings(storedLayoutPackage?.settings,{...DEFAULT_CONTROL_SETTINGS,steeringRangeDeg:runtime.profile?.range||DEFAULT_CONTROL_SETTINGS.steeringRangeDeg});
  const persistLayoutPackage=pkg=>{
    if(!pkg||typeof pkg!=='object')return false;
    const prev=storedLayoutPackage&&typeof storedLayoutPackage==='object'?storedLayoutPackage:{};
    const mergedLayouts={
      ...(prev.layouts&&typeof prev.layouts==='object'?prev.layouts:{})
    };
    if(pkg.layouts&&typeof pkg.layouts==='object'){
      for(const [k,v] of Object.entries(pkg.layouts)){
        if(!v||typeof v!=='object')continue;
        // Never let an untouched default layout overwrite a previously customized layout
        if(mergedLayouts[k]?.customized&&!v.customized)continue;
        mergedLayouts[k]=v;
      }
    }
    const mergedProfiles={
      ...(prev.profiles&&typeof prev.profiles==='object'?prev.profiles:{}),
      ...(runtime.settings?.profiles&&typeof runtime.settings.profiles==='object'?runtime.settings.profiles:{}),
      ...(pkg.profiles&&typeof pkg.profiles==='object'?pkg.profiles:{})
    };
    const prevSafeSettings={...(prev.settings&&typeof prev.settings==='object'?prev.settings:{})};
    const pkgSafeSettings={...(pkg.settings&&typeof pkg.settings==='object'?pkg.settings:{})};
    delete prevSafeSettings.receiverHost;
    delete pkgSafeSettings.receiverHost;
    const mergedSettings=validateControlSettings(pkgSafeSettings,{...controllerSettings,...prevSafeSettings});
    const prevSettingsJson=JSON.stringify(controllerSettings);
    const nextSettingsJson=JSON.stringify(mergedSettings);
    controllerSettings=mergedSettings;
    if(Object.keys(pkgSafeSettings).length>0&&nextSettingsJson!==prevSettingsJson){
      settingsRevision++;
      settingsUpdatedAt=Number(pkg.settingsUpdatedAt||pkg.updatedAt||Date.now());
    }
    storedLayoutPackage={
      ...prev,
      ...pkg,
      layouts:mergedLayouts,
      settings:mergedSettings,
      settingsUpdatedAt,
      profiles:mergedProfiles,
      activeGameId:pkg.activeGameId||runtime.profile?.gameId||prev.activeGameId||'generic',
      selection:pkg.selection||runtime.settings?.selection||prev.selection||'auto',
      updatedAt:Date.now()
    };
    if(!layoutsFile)return true;
    const content=JSON.stringify(storedLayoutPackage,null,2);
    const temp=`${layoutsFile}.${process.pid}.${Date.now()}.tmp`;
    try{
      fs.mkdirSync(path.dirname(layoutsFile),{recursive:true});
      try{
        fs.writeFileSync(temp,content,'utf8');
        fs.renameSync(temp,layoutsFile);
      }catch{
        try{if(fs.existsSync(temp))fs.unlinkSync(temp);}catch{}
        fs.writeFileSync(layoutsFile,content,'utf8');
      }
      return true;
    }catch{
      try{if(fs.existsSync(temp))fs.unlinkSync(temp);}catch{}
      return false;
    }
  };
  const getLayoutPackage=()=>{
    if(!storedLayoutPackage)return {settings:controllerSettings,settingsRevision,settingsUpdatedAt,profiles:runtime.settings?.profiles||{},activeGameId:runtime.profile?.gameId||'generic',selection:runtime.settings?.selection||'auto'};
    return {
      ...storedLayoutPackage,
      settings:controllerSettings,
      settingsRevision,
      settingsUpdatedAt,
      profiles:{
        ...(storedLayoutPackage.profiles||{}),
        ...(runtime.settings?.profiles||{})
      },
      activeGameId:storedLayoutPackage.activeGameId||runtime.profile?.gameId||'generic',
      selection:storedLayoutPackage.selection||runtime.settings?.selection||'auto'
    };
  };
  let owner=null,ownerLastSeenAt=0,armed=false,configured=false,profilePending=false,lastSeq=null,lastValid=0,requireNeutral=true,closed=false,neutralizedOnTimeout=false,neutralizedOnUnfocused=false;
  let pendingA=null,pendingB=null,appliedRevision=0,incoherentExtension=false,corruptedSequence=null;
  let connectionEpoch=0,inFlightConfig=null,queuedConfig=null;
  let driveSessionEpoch=1,sequenceCycle=0;
  const gatewayEvents=new EventEmitter();
  const notifyControllerChange=()=>{try{gatewayEvents.emit('controller-change');}catch{}};
  const isOwnerLive=()=>Boolean(owner&&owner.readyState===WebSocket.OPEN&&(Date.now()-ownerLastSeenAt<=2800));
  const send=(ws,msg)=>{if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify(msg));};
  const status=()=>({type:'status',appVersion,...runtime.status(),
    controllerSettings,settingsRevision,settingsUpdatedAt,
    configured:configured&&!profilePending&&inFlightConfig===null&&queuedConfig===null&&appliedRevision===runtime.revision,
    profilePending:profilePending||inFlightConfig!==null||queuedConfig!==null,
    appliedRevision,armed,
    hasStoredLayout:!!storedLayoutPackage,
    layoutUpdatedAt:storedLayoutPackage?.updatedAt||null,
    bridge:{connected:pipeClient.isConnected,ready:pipeClient.ready,...pipeClient.capabilities},
    backpressure:{queueDepth:pipeClient.queue?.length||0,needDrain:pipeClient.needDrain},
    input:pipeClient.lastFrame||null,
    connectionTransport: (()=>{
      if(!isOwnerLive())return null;
      const address=(owner?._socket||owner?.socket)?.localAddress?.replace(/^::ffff:/,'');
      const network=runtime.status().networks.find(n=>n.address===address);
      return network?(network.usbVerified?'Phiên đang qua adapter mạng USB: ':'Phiên đang qua adapter '+network.kind+': ')+network.name+' ('+address+')':address?'Phiên đang qua '+address:null;})()});
  const broadcast=()=>{send(owner,status());notifyControllerChange();};
  const setControllerSettings=(patch={},{updatedAt=Date.now(),reset=false}={})=>{
    const base=reset?DEFAULT_CONTROL_SETTINGS:controllerSettings;
    const next=validateControlSettings(patch,base);
    controllerSettings=next;
    settingsUpdatedAt=Number(updatedAt)||Date.now();
    settingsRevision++;
    if(next.steeringRangeDeg&&runtime.profile&&runtime.profile.range!==next.steeringRangeDeg){
      runtime.profile.range=next.steeringRangeDeg;
      if(runtime.settings?.profiles){
        runtime.settings.profiles[runtime.profile.gameId]={...runtime.profile};
        runtime.persist();
      }
    }
    persistLayoutPackage({settings:next,settingsUpdatedAt});
    broadcast();
    return {controllerSettings,settingsRevision,settingsUpdatedAt};
  };
  const clear=()=>{lastSeq=null;sequenceCycle=0;pendingA=null;pendingB=null;incoherentExtension=false;corruptedSequence=null;requireNeutral=true;neutralizedOnTimeout=false;neutralizedOnUnfocused=false;};
  const pause=(reason='Đã tạm ngưng')=>{driveSessionEpoch++;armed=false;clear();pipeClient.sendNeutral();send(owner,{type:'paused',reason});broadcast();};
  const dispatchConfig=()=>{
    if(!pipeClient.isConnected){
      configured=false;
      return;
    }
    if(inFlightConfig!==null){
      queuedConfig={
        epoch:connectionEpoch,
        revision:runtime.revision,
        profile:runtime.profile,
        targetPid:runtime.targetPid
      };
      profilePending=true;
      broadcast();
      return;
    }
    configured=false;
    profilePending=false;
    inFlightConfig={
      epoch:connectionEpoch,
      revision:runtime.revision,
      profile:runtime.profile,
      targetPid:runtime.targetPid
    };
    pipeClient.sendFrames(configFrames(inFlightConfig.profile,inFlightConfig.targetPid));
    broadcast();
  };
  const onProfile=()=>{
    if(armed)pause('Đổi cấu hình profile');
    if(runtime.profile?.range&&controllerSettings.steeringRangeDeg!==runtime.profile.range){
      controllerSettings=validateControlSettings({steeringRangeDeg:runtime.profile.range},controllerSettings);
      settingsRevision++;
      settingsUpdatedAt=Date.now();
      persistLayoutPackage({settings:controllerSettings,settingsUpdatedAt});
    }
    dispatchConfig();
  };
  runtime.on('profile',onProfile);
  runtime.on('target-pid',pid=>{
    if(!pipeClient.isConnected)return;
    // Send lightweight IPC 0x15 TargetPid-only update (byte[2]=1) so clicking into the game NEVER pauses or resets steering!
    const frame=Buffer.alloc(8);
    frame[0]=0x15;
    frame[1]=runtime.profile?.backend==='vjoy'?2:1;
    frame[2]=1;
    frame[3]=0;
    frame.writeUInt32LE((Number(pid)>>>0),4);
    pipeClient.sendFrames([frame]);
  });
  runtime.on('focus',focused=>{
    if(!focused&&armed&&runtime.targetPid!==0){
      pause('Game mất focus (Alt-Tab)');
    }
    broadcast();
  });
  runtime.on('status',broadcast);
  pipeClient.on('backpressure_overflow',({reason})=>{
    if(armed)pause('Nghẽn đường truyền IPC: '+reason);
  });
  pipeClient.on('connected',()=>{
    connectionEpoch++;
    inFlightConfig=null;queuedConfig=null;configured=false;
    dispatchConfig();
  });
  let lastBridgeSig='';
  pipeClient.on('status',message=>{
    let changed=false;
    if(message.type==='configured'){
      if(inFlightConfig&&inFlightConfig.epoch===connectionEpoch){
        appliedRevision=inFlightConfig.revision;
        inFlightConfig=null;
        if(queuedConfig){
          const next=queuedConfig;
          queuedConfig=null;
          inFlightConfig=next;
          configured=false;
          profilePending=false;
          pipeClient.sendFrames(configFrames(next.profile,next.targetPid));
        }else{
          configured=true;
          profilePending=false;
        }
        changed=true;
      }
    }
    const sig=`${pipeClient.ready}|${pipeClient.capabilities.backend}|${pipeClient.capabilities.buttons}|${pipeClient.capabilities.error||''}`;
    if(sig!==lastBridgeSig){
      lastBridgeSig=sig;
      changed=true;
    }
    if(changed||message.type!=='state'){
      broadcast();
    }
  });
  pipeClient.on('disconnected',()=>{
    connectionEpoch++;
    inFlightConfig=null;queuedConfig=null;configured=false;
    pause('Mất kết nối bridge');
  });
  pairing.on('revoked',()=>{if(owner&&!pairing.validateToken(owner.deviceToken)){pause('Thiết bị đã bị thu hồi');owner.close(1008,'Revoked');}});
  pipeClient.connect();
  const noCacheStatic=(res,filePath)=>{
    if(/\.(html|js|mjs|css|json)$/i.test(filePath)){
      res.setHeader('Cache-Control','no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma','no-cache');
      res.setHeader('Expires','0');
    }
  };
  app.use(express.json({limit:'4mb'}));
  app.use(express.static(options.publicDir||path.resolve(here,'../../controller-web/public'),{etag:false,lastModified:true,setHeaders:noCacheStatic}));
  app.use('/packages',express.static(options.packagesDir||path.resolve(here,'../../../packages'),{etag:false,lastModified:true,setHeaders:noCacheStatic}));
  const imagesDir = path.resolve(here, '../../../images');
  if (fs.existsSync(imagesDir)) {
    app.use('/images', express.static(imagesDir));
  }
  app.get('/api/status',(req,res)=>res.json({status:'ok',appVersion,pipeConnected:pipeClient.isConnected,hasActiveController:!!owner}));
  app.get('/api/layout',(req,res)=>res.json({success:true,data:getLayoutPackage()}));
  app.post('/api/layout',(req,res)=>{
    const pkg=req.body;
    if(persistLayoutPackage(pkg)){
      res.json({success:true,message:'Đã lưu gói giao diện & hồ sơ vào máy tính',updatedAt:storedLayoutPackage?.updatedAt});
      broadcast();
    }else{
      res.status(400).json({success:false,message:'Dữ liệu giao diện không hợp lệ'});
    }
  });
  // Only the local Receiver may generate a pairing challenge.
  app.post('/api/pairing/generate',(req,res)=>{
    if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)||
      !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host||'')||
      (req.headers.origin&&req.headers.origin!=='http://'+req.headers.host))return res.sendStatus(403);
    res.json(pairing.generateNonce());
  });
  const attempts=new Map();
  const allowPair=ip=>{const now=Date.now();let entry=attempts.get(ip);if(!entry||now-entry.start>60000){entry={start:now,count:0};attempts.set(ip,entry);}return ++entry.count<=10;};
  const dropOwner=(reason='Mất kết nối điện thoại')=>{
    if(!owner)return;
    const stale=owner;
    owner=null;ownerLastSeenAt=0;
    if(armed){driveSessionEpoch++;armed=false;clear();pipeClient.sendNeutral();}
    else clear();
    notifyControllerChange();
    try{stale.terminate();}catch{}
  };
  pairing.on?.('revoked',()=>{
    if(owner&&!pairing.validateToken(owner.deviceToken)){
      send(owner,{type:'error',message:'Invalid or revoked token'});
      dropOwner('Thiết bị đã bị thu hồi quyền');
    }
  });
  const probeOwnerAlive=(targetWs,timeoutMs=180)=>new Promise(resolve=>{
    if(!targetWs||targetWs.readyState!==WebSocket.OPEN)return resolve(false);
    if(Date.now()-ownerLastSeenAt<=450)return resolve(true);
    if(typeof targetWs.ping!=='function')return resolve(true);
    let settled=false;
    const done=alive=>{
      if(settled)return;
      settled=true;
      clearTimeout(t);
      targetWs.off?.('pong',onAlive);
      targetWs.off?.('message',onAlive);
      targetWs.off?.('close',onDead);
      resolve(alive);
    };
    const onAlive=()=>{if(targetWs===owner)ownerLastSeenAt=Date.now();done(true);};
    const onDead=()=>done(false);
    const t=setTimeout(()=>done(false),timeoutMs);
    targetWs.on('pong',onAlive);
    targetWs.on('message',onAlive);
    targetWs.on('close',onDead);
    try{targetWs.ping();}catch{done(false);}
  });
  wss.on('connection',(ws,req)=>{
    ws.on('error',()=>{});
    ws.on('pong',()=>{if(ws===owner)ownerLastSeenAt=Date.now();});
    req.socket?.setNoDelay?.(true);
    req.socket?.setKeepAlive?.(true,1000);
    ws._socket?.setNoDelay?.(true);
    ws._socket?.setKeepAlive?.(true,1000);
    let rateStart=Date.now(),binaryCount=0,jsonCount=0;
    ws.on('message',(data,isBinary)=>{
      const now=Date.now();if(now-rateStart>=1000){rateStart=now;binaryCount=0;jsonCount=0;}
      if(ws===owner)ownerLastSeenAt=now;
      if(isBinary){
        if(++binaryCount>1200)return;
        if(ws!==owner||!pairing.validateToken(ws.deviceToken)||!armed)return;
        const frame=Buffer.from(data);
        if(!validInputFrame(frame)){
          if(pendingA!==null||pendingB!==null){
            incoherentExtension=true;
            corruptedSequence=pendingA?.[1]??pendingB?.[1]??null;
          }
          pendingA=pendingB=null;
          return;
        }
        if(frame[0]===EXT_A){pendingA=frame;pendingB=null;incoherentExtension=false;corruptedSequence=null;return;}
        if(frame[0]===EXT_B){
          if(pendingA?.[1]===frame[1])pendingB=frame;
          else {corruptedSequence=pendingA?.[1]??frame[1];pendingA=null;pendingB=null;incoherentExtension=true;}
          return;
        }
        if(frame[0]!==FRAME_HEADER){pendingA=pendingB=null;incoherentExtension=false;corruptedSequence=null;return;}
        if(incoherentExtension||(corruptedSequence!==null&&frame[1]===corruptedSequence)){
          incoherentExtension=false;corruptedSequence=null;pendingA=pendingB=null;return;
        }
        const state=decodeFrame(frame);
        if(!state){pendingA=pendingB=null;return;}
        if(lastSeq!==null&&!compareSequence(state.sequence,lastSeq).isNewer){pendingA=pendingB=null;return;}

        // Extensions coherence check:
        // If extensions were staged, both EXT_A and EXT_B must be present and match state sequence.
        // If partial/mismatched, do NOT downgrade to state-only! Drop!
        if(pendingA!==null||pendingB!==null){
          if(!pendingA||!pendingB||pendingA[1]!==state.sequence||pendingB[1]!==state.sequence){
            pendingA=pendingB=null;
            return;
          }
        }

        // Track sequence wrap (255 -> 0)
        if(lastSeq!==null&&state.sequence<lastSeq){
          sequenceCycle++;
        }

        let frames;
        let extClutch=0,extHasBits=false;
        if(pendingA&&pendingB&&pendingA[1]===state.sequence&&pendingB[1]===state.sequence){
          extClutch=pendingA[2];
          const lower=pendingA.readUInt32LE(4);
          const upper=pendingB.readUInt32LE(2);
          if(lower!==0||upper!==0)extHasBits=true;
          frames=[pendingA,pendingB,frame];
        }else{
          // Legacy standalone 0x11 without extensions
          frames=[frame];
        }
        pendingA=pendingB=null;

        const neutral=state.buttons===0&&Math.abs(state.steering)<=500&&state.brake===0&&state.throttle===0&&extClutch===0&&!extHasBits;
        if(requireNeutral){
          if(!neutral){
            pipeClient.sendNeutral();
            send(ws,{type:'require_neutral',sequence:state.sequence,sessionEpoch:driveSessionEpoch});
            return;
          }
          requireNeutral=false;
        }
        if(profilePending&&neutral){
          dispatchConfig();
        }
        if(runtime.targetPid!==0&&!runtime.focused){
          if(!neutralizedOnUnfocused){
            pipeClient.sendNeutral();
            neutralizedOnUnfocused=true;
          }
          lastSeq=state.sequence;
          neutralizedOnTimeout=false;
          send(ws,{type:'ack',sequence:lastSeq,sequenceCycle,sessionEpoch:driveSessionEpoch,revision:appliedRevision});
          return;
        }
        neutralizedOnUnfocused=false;
        if(pipeClient.sendFrames(frames)){
          lastValid=performance.now();
          lastSeq=state.sequence;
          neutralizedOnTimeout=false;
          send(ws,{type:'ack',sequence:lastSeq,sequenceCycle,sessionEpoch:driveSessionEpoch,revision:appliedRevision});
        }
        else pipeClient.sendNeutral();
        return;
      }
      if(++jsonCount>30)return;
      try{
        const msg=JSON.parse(data.toString());
        if(msg.type==='ping'){send(ws,{type:'pong',clientTime:msg.clientTime});return;}
        if(msg.type==='bye'){
          if(ws===owner){
            if(armed)pause('Điện thoại đã đóng trang điều khiển');
            owner=null;ownerLastSeenAt=0;notifyControllerChange();
          }
          try{ws.close();}catch{}
          return;
        }
        if(msg.type==='auth'||msg.type==='pair'){
          const completeAuth=()=>{
            if(msg.type==='pair'&&!allowPair(req.socket.remoteAddress)){send(ws,{type:'error',message:'Thử ghép đôi quá nhiều. Chờ 60 giây.'});return;}
            let token=null;
            if(msg.type==='pair'){
              const exchange=pairing.exchangeNonce(msg.nonce,msg.name);
              if(!exchange.success){send(ws,{type:'error',message:exchange.reason});return;}
              token=exchange.token;
            }else{
              token=typeof pairing.resolveCandidateToken==='function'
                ?pairing.resolveCandidateToken(msg.token,msg.tokens)
                :(pairing.validateToken(msg.token)?msg.token:null);
            }
            if(!token||!pairing.validateToken(token)){send(ws,{type:'error',message:'Invalid or revoked token'});return;}
            owner=ws;ownerLastSeenAt=Date.now();ws.deviceToken=token;clear();pipeClient.sendNeutral();
            armed=false;
            send(ws,{type:msg.type==='pair'?'paired':'auth_ok',...(msg.type==='pair'?{token}:{matchedToken:token})});
            broadcast();
          };
          if(owner&&owner!==ws){
            const currentOwner=owner;
            probeOwnerAlive(currentOwner,180).then(alive=>{
              if(ws.readyState!==WebSocket.OPEN)return;
              if(alive&&owner===currentOwner){
                send(ws,{type:'error',message:'Another controller is currently active.'});
                return;
              }
              if(owner===currentOwner)dropOwner('Kết nối cũ không còn phản hồi');
              if(owner&&owner!==ws){
                send(ws,{type:'error',message:'Another controller is currently active.'});
                return;
              }
              completeAuth();
            });
            return;
          }
          completeAuth();return;
        }
        if(msg.type==='save_layout'){
          const pkg=msg.payload||{layouts:msg.layouts,settings:msg.settings,profiles:msg.profiles,updatedAt:Date.now()};
          if(persistLayoutPackage(pkg)){
            send(ws,{type:'layout_saved',success:true,updatedAt:storedLayoutPackage?.updatedAt});
            broadcast();
          }else{
            send(ws,{type:'error',message:'Không thể lưu gói giao diện'});
          }
          return;
        }
        if(msg.type==='get_layout'){
          send(ws,{type:'layout_data',success:true,data:getLayoutPackage()});
          return;
        }
        if(ws!==owner||!pairing.validateToken(ws.deviceToken))return;
        if(msg.type==='pause'){pause();return;}
        if(msg.type==='profile'){
          runtime.choose(msg);return;
        }
        if(msg.type==='settings'){
          setControllerSettings(msg.settings||{},{updatedAt:msg.updatedAt||Date.now(),reset:Boolean(msg.reset)});
          return;
        }
        if(msg.type==='apply-profile'){
          if(armed)pause('Đang áp dụng profile');
          dispatchConfig();return;
        }
        if(msg.type==='resume'){
          if(ws!==owner||!pairing.validateToken(ws.deviceToken)){
            send(ws,{type:'resume_rejected',reason:'unauthorized',message:'Chưa xác thực thiết bị'});return;
          }
          if(!pipeClient.isConnected){
            send(ws,{type:'resume_rejected',reason:'bridge_disconnected',message:'Bridge chưa kết nối'});return;
          }
          if(!pipeClient.ready){
            send(ws,{type:'resume_rejected',reason:'bridge_not_ready',message:'Bridge chưa sẵn sàng'});return;
          }
          if(!configured||profilePending||inFlightConfig!==null||queuedConfig!==null||appliedRevision!==runtime.revision){
            send(ws,{type:'resume_rejected',reason:'configuration_pending',message:'Cấu hình profile chưa hoàn tất'});return;
          }
          if(msg.revision!==undefined&&msg.revision!==appliedRevision){
            send(ws,{type:'resume_rejected',reason:'revision_mismatch',message:'Phiên bản profile yêu cầu đã cũ hoặc không khớp'});return;
          }
          if(runtime.targetPid!==0&&!runtime.focused){
            // User explicitly tapped Start while the previously tracked game is not focused (e.g. testing or about to switch into game).
            // Detach stale targetPid so virtual wheel/gamepad input is NOT silently blackholed; observe() will re-attach quietly once focused!
            runtime.targetPid=0;
          }
          driveSessionEpoch++;
          clear();pipeClient.sendNeutral();armed=true;requireNeutral=true;lastValid=performance.now();
          send(ws,{type:'resumed',revision:appliedRevision,sessionEpoch:driveSessionEpoch});broadcast();return;
        }
      }catch(error){send(ws,{type:'error',message:error.message||'Thông điệp không hợp lệ'});}
    });
    ws.on('close',()=>{if(ws===owner){if(armed)pause('Mất kết nối điện thoại');owner=null;ownerLastSeenAt=0;notifyControllerChange();}});
  });
  const wsLivenessTimer=setInterval(()=>{
    if(!owner)return;
    if(owner.readyState!==WebSocket.OPEN||(Date.now()-ownerLastSeenAt>2600)){
      dropOwner('Mất kết nối điện thoại');
      return;
    }
    try{owner.ping?.();}catch{dropOwner('Mất kết nối điện thoại');}
  },1000);wsLivenessTimer.unref();
  const timer=setInterval(()=>{
    if(armed){
      const elapsed=performance.now()-lastValid;
      if(elapsed>=140&&!neutralizedOnTimeout){
        pipeClient.sendNeutral();
        neutralizedOnTimeout=true;
      }
      if(elapsed>5000){
        pause('Mất kết nối điều khiển (>5s)');
      }
    }
    for(const [key,value]of attempts)if(Date.now()-value.start>60000)attempts.delete(key);
  },5);timer.unref();
  const dispose=()=>{if(closed)return;closed=true;clearInterval(timer);clearInterval(wsLivenessTimer);runtime.close();pipeClient.close();};
  server.on('close',dispose);
  const close=async()=>{pause('Receiver đang đóng');owner=null;ownerLastSeenAt=0;for(const ws of wss.clients)ws.terminate();dispose();await new Promise(r=>server.listening?server.close(r):r());};
  const gateway={get hasActiveController(){return isOwnerLive();},status,pause,configure:dispatchConfig,setControllerSettings,on:gatewayEvents.on.bind(gatewayEvents),off:gatewayEvents.off.bind(gatewayEvents)};
  return {server,wss,pairing,pipeClient,gateway,runtime,close};
}
if(typeof import.meta.url==='string'&&process.argv[1]===fileURLToPath(import.meta.url)){
  const instance=createGatewayServer({detect:true,dataDir:path.join(os.homedir(),'.lan-racing-wheel')});
  instance.server.listen(Number(process.env.PORT)||32178,'0.0.0.0',()=>console.log('Wheel gateway ready'));
  process.on('SIGINT',()=>instance.close());
}
