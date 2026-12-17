import {encodeSnapshot,BUTTONS} from './protocol.js';
import {normalizeSteering,normalizePedal} from './control-math.js';
import {settingsMgr} from './settings.js';
import {SteeringWheel} from './wheel.js';
import {JoystickSteerControl,ButtonSteerControl} from './steering-pads.js';
import {PedalControl} from './pedals.js';
import {LayoutEditor} from './layout-editor.js';
import {HPatternShifter,H_SLOTS} from './h-shifter.js';
import {installViewportLock} from './viewport-lock.js';
import {assetManager,ACTION_IMAGE_MAP} from './assets.js';
import {ACTIONS,GAMES,GROUPS,MODES,DEFAULT_KEYS,XBOX_DIRECT_BUTTONS,XBOX_COMPAT_AUX_IDS,BACKENDS,STEER_RANGE_PRESETS,STEERING_INPUT_MODES,WHEEL_LAYOUT_OPTIONS,SEND_RATE_OPTIONS,CONTROL_SETTING_DEFINITIONS,CONTROL_SETTING_SCHEMA,formatControlSettingValue,getDefaultKeyForAction,createProfile,supportsAction,resolveActionRoute} from '../../../../packages/profiles/src/index.js';
import {InputState} from '../../../../packages/profiles/src/input-state.js';
const $=id=>document.getElementById(id);
const CLIENT_APP_VERSION='1.0.11';
const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 5c5 0 7 3 7 7s-2 7-7 7V5ZM3 7h6M2 12h7M3 17h6"/></svg>';
class ControllerApp{
  constructor(){
    assetManager.preloadAll();
    this.ws=null;this.armed=false;this.authenticated=false;this.sequence=0;this.sequenceCycle=0;this.consecutiveHighBuffer=0;this.pending=new Map();this.input=new InputState();this.sessionEpoch=1;this.input.requireTransmittedGap=true;
    this.rttEma=null;this.pendingQrPin=null;this.lastAuthMode=null;this._attemptedAuthTokens=[];this._hiddenDisconnectTimer=null;this._stickyBlockCode=null;
    this.engineRunning=false;this.activeIndicators={left:false,right:false,hazards:false};this.activeLights={low:false,high:false};
    this.profile=createProfile();this.input.setMode(this.profile.mode);this.capabilities={};this.revision=0;this.stats={count:0,start:performance.now(),hz:0};
    this.angleOutput=$('wheel-angle');this.diagnosticsOutput=$('diagnostics');this.lastAngle=null;
    this.wheel=new SteeringWheel($('wheel-canvas'),{steeringRangeDeg:this.profile.range||settingsMgr.settings.steeringRangeDeg,autoCenterMs:settingsMgr.settings.autoCenterMs});
    this.joystickSteer=new JoystickSteerControl($('joystick-stage'),{steeringRangeDeg:this.profile.range||settingsMgr.settings.steeringRangeDeg,autoCenterMs:Math.min(260,settingsMgr.settings.autoCenterMs)});
    this.buttonSteer=new ButtonSteerControl($('steer-buttons-stage'),{steeringRangeDeg:this.profile.range||settingsMgr.settings.steeringRangeDeg,rampMs:settingsMgr.settings.buttonSteerRampMs,autoCenterMs:Math.min(260,settingsMgr.settings.autoCenterMs)});
    this.pedals={};this.travel={throttle:0,brake:0,clutch:0};
    for(const key of ['throttle','brake','clutch'])this.pedals[key]=new PedalControl($(key+'-col'),$(key+'-fill'),$(key+'-val'),v=>this.travel[key]=v);
    this.hShifter=new HPatternShifter($('h-shifter'),gear=>{if(!this.armed)return;this.input.setGear(gear);$('gear-display').textContent=this.hShifter.getGearLabel(gear);},{input:this.input});
    this.layoutEditor=new LayoutEditor({
      stage:$('cockpit-main'),layer:$('quick-controls'),palette:$('layout-palette'),
      onCreate:id=>{
        const primaryMap = {
          handbrake: { id: 'handbrake', label: 'PHANH TAY (A)', group: 'cabin', kind: 'hold' },
          shiftUp: { id: 'shiftUp', label: 'LÊN SỐ (+)', group: 'cabin', kind: 'pulse' },
          shiftDown: { id: 'shiftDown', label: 'XUỐNG SỐ (-)', group: 'cabin', kind: 'pulse' },
          clutchTap: { id: 'clutchTap', label: 'CÔN NHANH (LB)', group: 'cabin', kind: 'hold' },
          nitro: { id: 'nitro', label: 'NITRO (Y)', group: 'game', kind: 'hold' },
          dpadUp: { id: 'dpadUp', label: '▲ D-Pad', short: '▲', group: 'xbox', kind: 'hold', xboxCls: 'xbox-dpad' },
          dpadDown: { id: 'dpadDown', label: '▼ D-Pad', short: '▼', group: 'xbox', kind: 'hold', xboxCls: 'xbox-dpad' },
          dpadLeft: { id: 'dpadLeft', label: '◀ D-Pad', short: '◀', group: 'xbox', kind: 'hold', xboxCls: 'xbox-dpad' },
          dpadRight: { id: 'dpadRight', label: '▶ D-Pad', short: '▶', group: 'xbox', kind: 'hold', xboxCls: 'xbox-dpad' },
          xboxA: { id: 'xboxA', label: 'Nút A', short: 'A', group: 'xbox', kind: 'hold', xboxCls: 'xbox-a' },
          xboxB: { id: 'xboxB', label: 'Nút B', short: 'B', group: 'xbox', kind: 'hold', xboxCls: 'xbox-b' },
          xboxX: { id: 'xboxX', label: 'Nút X', short: 'X', group: 'xbox', kind: 'hold', xboxCls: 'xbox-x' },
          xboxY: { id: 'xboxY', label: 'Nút Y', short: 'Y', group: 'xbox', kind: 'hold', xboxCls: 'xbox-y' },
          xboxLB: { id: 'xboxLB', label: 'LB', short: 'LB', group: 'xbox', kind: 'hold', xboxCls: 'xbox-bumper' },
          xboxRB: { id: 'xboxRB', label: 'RB', short: 'RB', group: 'xbox', kind: 'hold', xboxCls: 'xbox-bumper' },
          xboxStart: { id: 'xboxStart', label: 'Start', short: '☰', group: 'xbox', kind: 'hold', xboxCls: 'xbox-meta' },
          xboxBack: { id: 'xboxBack', label: 'Back', short: '⧉', group: 'xbox', kind: 'hold', xboxCls: 'xbox-meta' },
          xboxL3: { id: 'xboxL3', label: 'L3', short: 'L3', group: 'xbox', kind: 'hold', xboxCls: 'xbox-meta' },
          xboxR3: { id: 'xboxR3', label: 'R3', short: 'R3', group: 'xbox', kind: 'hold', xboxCls: 'xbox-meta' }
        };
        const action = ACTIONS.find(item => item.id === id) || primaryMap[id];
        if (!action) return null;
        if (primaryMap[id]) {
          const btn = document.createElement('button');
          btn.className = 'action-button';
          if (primaryMap[id].xboxCls) btn.classList.add('xbox-pad-btn', primaryMap[id].xboxCls);
          btn.dataset.primary = id;
          const supported = supportsAction(id, this.profile, this.capabilities);
          const imgSrc = ACTION_IMAGE_MAP[id];
          if (imgSrc) {
            btn.classList.add('cutout-button');
            if (id === 'starter' || id === 'ignition') btn.classList.add('btn-engine-start');
            else if (id === 'horn') btn.classList.add('btn-horn');
            else if (id === 'indicatorLeft') btn.classList.add('btn-indicator-left');
            else if (id === 'indicatorRight') btn.classList.add('btn-indicator-right');
            else if (id === 'lowBeam') btn.classList.add('btn-light-low');
            else if (id === 'highBeam') btn.classList.add('btn-light-high');
            btn.innerHTML = `<img src="${imgSrc}" class="action-icon-img" alt="" aria-hidden="true" draggable="false" />`;
          } else if (primaryMap[id].xboxCls) {
            btn.innerHTML = `<b class="xbox-glyph">${primaryMap[id].short}</b><span>${action.label}</span>`;
          } else {
            btn.innerHTML = icon + `<span>${action.label}</span>`;
          }
          if (['handbrake', 'shiftUp', 'shiftDown', 'clutchTap', 'nitro'].includes(id) || primaryMap[id].xboxCls) {
            btn.disabled = !supported;
          }
          btn.title = action.label;
          this.bindButton(btn, id);
          return btn;
        }
        return this.actionButton(action);
      },
      onEditingChange:editing=>{
        if(editing)this.pause();
        else{
          clearTimeout(this._layoutAutoSaveTimer);
          this.layoutEditor.markCustomized();
          this.layoutEditor.save(false);
          this.saveLayoutToReceiver({silent:false});
        }
        $('layout-editor').hidden=!editing;
        $('layout-edit').classList.toggle('active',editing);
      },
      onChange:()=>{
        clearTimeout(this._layoutAutoSaveTimer);
        this._layoutAutoSaveTimer=setTimeout(()=>this.saveLayoutToReceiver({silent:true}),350);
      },
      onStatus:text=>$('layout-status').textContent=text
    });
    const hadLocalLayouts=this.layoutEditor.hasStoredLocal;
    this.layoutEditor.useProfile(this.profile.gameId,this.profile.backend);
    const qrNonce=this.initUI();this.renderControls();this.syncSettings();this.setArmed(false);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){
        if(this.armed)this.pause('Tạm ngưng do ẩn màn hình điện thoại');
        clearTimeout(this._hiddenDisconnectTimer);
        this._hiddenDisconnectTimer=setTimeout(()=>{
          if(document.hidden)this.disconnectCleanly('Ẩn trang điều khiển');
        },1500);
      }else{
        clearTimeout(this._hiddenDisconnectTimer);
        this.wake();
        if(!this.ws||this.ws.readyState>1)this.connect();
      }
    });
    window.addEventListener('pagehide',()=>this.disconnectCleanly('Đóng trang điều khiển'));
    window.addEventListener('beforeunload',()=>this.disconnectCleanly('Tải lại trang điều khiển'));
    let lastViewportW=window.innerWidth||0,lastViewportH=window.innerHeight||0;
    const onGeometryChange=(force=false)=>{
      const w=window.innerWidth||0,h=window.innerHeight||0;
      const major=force||Math.abs(w-lastViewportW)>=24||Math.abs(h-lastViewportH)>=24;
      if(!major)return;
      lastViewportW=w;lastViewportH=h;
      if(this.wheel.isDragging)this.wheel.cancelDrag();
      if(this.joystickSteer?.isDragging)this.joystickSteer.cancelDrag();
      if(this.buttonSteer?.isDragging)this.buttonSteer.cancelDrag();
      for(const p of Object.values(this.pedals)){
        if(p.pointerId!==null)p.reset();
      }
      if(this.hShifter.pointer!==null)this.hShifter.cancelDrag();
      if(this.layoutEditor.drag)this.layoutEditor.cancelDrag();
    };
    window.addEventListener('resize',()=>onGeometryChange(false),{passive:true});
    window.addEventListener('orientationchange',()=>onGeometryChange(true),{passive:true});
    this.connect(qrNonce);this.lastSendTime=0;this.loop();
    if(!hadLocalLayouts){
      this.loadLayoutFromReceiver({silent:true});
    }
    this.lastServerMessage=Date.now();
    // Steady rescue heartbeat using the exact same performance.now() clock as loop()
    this.heartbeatTimer=setInterval(()=>{
      if(!this.armed||this.ws?.readyState!==1||(typeof document!=='undefined'&&document.hidden))return;
      const interval=1000/settingsMgr.settings.sendRateHz;
      const now=performance.now();
      if(now-(this.lastSendTime||0)>=Math.max(interval*1.6,28)){
        this.nextSend=now+interval;
        this.sendStateFrame();
      }
    },16);
    this.pingTimer=setInterval(()=>{
      if(this.ws?.readyState===1&&!(typeof document!=='undefined'&&document.hidden)){
        this.send({type:'ping',clientTime:performance.now()});
        if(Date.now()-this.lastServerMessage>4000){
          try{this.ws.close();}catch{}
        }
      }
    },600);
    if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
    this.wake();
  }
  wake(){if('wakeLock'in navigator&&!document.hidden)navigator.wakeLock.request('screen').catch(()=>{});}
  notify(text,{level='info',sticky=false,durationMs=5000}={}){
    clearTimeout(this.noticeTimer);
    const el=$('notice');
    if(!el)return;
    el.textContent=text;
    el.classList.remove('quiet','is-warn','is-error');
    if(level==='warn')el.classList.add('is-warn');
    else if(level==='error')el.classList.add('is-error');
    if(!sticky){
      this.noticeTimer=setTimeout(()=>el.classList.add('quiet'),durationMs);
    }
  }
  formatBridgeError(rawErr,backend=this.profile?.backend){
    const text=typeof rawErr==='string'?rawErr.trim():'';
    if(!text||/operation completed successfully/i.test(text)){
      return backend==='vjoy'
        ?'Chưa cài hoặc chưa bật Driver vJoy trên máy tính. Hãy mở mục Driver & Hệ thống trên PC để thiết lập.'
        :'Chưa cài hoặc chưa bật Driver tay cầm Xbox (ViGEmBus) trên máy tính. Hãy mở mục Driver & Hệ thống trên PC để cài đặt.';
    }
    return text;
  }
  getArmBlockInfo(){
    if(!this.authenticated||this.ws?.readyState!==1){
      return {code:'unauthenticated',shortLabel:'Chưa kết nối',message:'Chưa kết nối với máy tính. Hãy quét mã QR hoặc bấm nút Kết nối.',level:'warn'};
    }
    if(!this.serverStatus){
      return {code:'syncing_status',shortLabel:'Đã kết nối · Đang tải',message:'Đang đồng bộ trạng thái từ máy tính, vui lòng chờ 1 giây rồi bấm lại.',level:'info'};
    }
    if(!this.capabilities?.connected){
      return {code:'bridge_disconnected',shortLabel:'Đã kết nối · Lỗi Bridge PC',message:'Bộ điều khiển ảo trên máy tính (Bridge) chưa hoạt động. Hãy mở mục Driver & Hệ thống trên PC và bấm Khởi động lại Bridge.',level:'error'};
    }
    if(!this.capabilities?.ready){
      return {code:'driver_not_ready',shortLabel:'Đã kết nối · Thiếu Driver PC',message:this.formatBridgeError(this.capabilities.error,this.profile?.backend),level:'error'};
    }
    const bridgeOk=this.serverStatus?.configured&&!this.serverStatus?.profilePending&&(this.serverStatus?.appliedRevision===this.serverStatus?.revision);
    if(!bridgeOk){
      return {code:'profile_pending',shortLabel:'Đã kết nối · Đang áp hồ sơ',message:'Máy tính đang áp dụng hồ sơ game, vui lòng chờ 1–2 giây rồi bấm Bắt đầu.',level:'info'};
    }
    return null;
  }
  refreshConnectionHeader(){
    if(!this.authenticated||this.ws?.readyState!==1){
      this.setConnectionDot(false,false);
      return;
    }
    if(this.armed){
      this._stickyBlockCode=null;
      $('connection-label').textContent='Đang điều khiển';
      this.setConnectionDot(true,false);
      return;
    }
    const block=this.getArmBlockInfo();
    if(block&&(block.code==='bridge_disconnected'||block.code==='driver_not_ready')){
      $('connection-label').textContent=block.shortLabel;
      this.setConnectionDot(false,true);
      if(this._stickyBlockCode!==block.code){
        this._stickyBlockCode=block.code;
        this.notify('⚠️ Chưa thể Bắt đầu: '+block.message,{level:'warn',sticky:true});
      }
      return;
    }
    const wasBlocked=Boolean(this._stickyBlockCode);
    this._stickyBlockCode=null;
    $('connection-label').textContent=block?block.shortLabel:'Đã kết nối · Sẵn sàng';
    this.setConnectionDot(true,false);
    if(wasBlocked){
      this.notify('Driver trên máy tính đã sẵn sàng! Nhấn Bắt đầu để lái.');
    }
  }
  disconnectCleanly(reason='Đã đóng phiên điều khiển'){
    clearTimeout(this.reconnect);
    clearTimeout(this._hiddenDisconnectTimer);
    this.authenticated=false;
    this.rttEma=null;
    this._stickyBlockCode=null;
    if(this.armed)this.setArmed(false);
    if(this.ws){
      try{if(this.ws.readyState===1)this.ws.send(JSON.stringify({type:'bye',reason}));}catch{}
      this.ws.onclose=null;
      try{this.ws.close();}catch{}
      this.ws=null;
    }
    $('connection-label').textContent='Tạm ngắt kết nối';
    this.setConnectionDot(false,false);
    this.updateArmButton();
  }
  send(msg){if(this.ws?.readyState===1)this.ws.send(JSON.stringify(msg));}
  host(){return (settingsMgr.settings.receiverHost||location.host).replace(/^(https?|wss?):\/\//i,'').replace(/\/$/,'');}
  connect(nonce){
    clearTimeout(this.reconnect);this.authenticated=false;this.pending.clear();this.rttEma=null;
    if(this.ws){this.ws.onclose=null;this.ws.close();}
    const host=this.host();if(!/^[\w.[\]:-]+$/.test(host)){this.notify('Địa chỉ máy tính không hợp lệ.');return;}
    this.activeHost=host;$('connection-label').textContent='Đang kết nối…';this.setConnectionDot(false);
    const activeNonce=nonce||this.pendingQrPin||null;
    const isManualForm=Boolean(nonce&&nonce!==this.pendingQrPin);
    try{
      const socket=this.ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+host+'/ws');socket.binaryType='arraybuffer';
      socket.onopen=()=>{
        const candidateTokens=settingsMgr.getCandidateTokens(host);
        if(activeNonce){
          this.lastAuthMode=isManualForm?'manual-pair':'qr-pair';
          this._attemptedAuthTokens=[];
          this.send({type:'pair',nonce:activeNonce,name:navigator.platform||'Điện thoại'});
        }else if(candidateTokens.length>0){
          this.lastAuthMode='auto-auth';
          this._attemptedAuthTokens=candidateTokens;
          this.send({type:'auth',token:candidateTokens[0],tokens:candidateTokens});
        }else{
          this.lastAuthMode=null;
          this._attemptedAuthTokens=[];
          this.notify('Đã mở trang điều khiển. Hãy quét QR hoặc nhập mã PIN 6 số trên máy tính.');
          $('connection-label').textContent='Cần ghép đôi';
          $('receiver-host').value=host;
          if(!$('connect-dialog')?.open)$('connect-dialog')?.showModal();
        }
      };
      socket.onmessage=e=>{if(socket!==this.ws)return;this.lastServerMessage=Date.now();try{this.message(JSON.parse(e.data));}catch(error){console.error(error);}};
      socket.onerror=()=>{this.notify('Không kết nối được máy tính. Kiểm tra chung Wi-Fi (tránh 5G) hoặc cáp USB.');};
      socket.onclose=()=>{
        this.authenticated=false;this.rttEma=null;this._stickyBlockCode=null;this.setArmed(false);
        this.setConnectionDot(false,false);
        clearTimeout(this.reconnect);
        if(typeof document!=='undefined'&&document.hidden){
          $('connection-label').textContent='Tạm ngắt kết nối';
          return;
        }
        $('connection-label').textContent='Mất kết nối · Đang thử lại…';
        this.reconnect=setTimeout(()=>this.connect(),800);
      };
    }catch(error){this.notify(error.message,{level:'error'});}
  }
  setConnectionDot(connected,warn=false){
    for(const id of ['connection-dot','driving-pill-dot']){
      const el=$(id);
      if(!el)continue;
      el.classList.toggle('connected',Boolean(connected)&&!warn);
      el.classList.toggle('warn',Boolean(warn));
    }
  }
  setDrivingQuickMenu(open){
    const bar=$('driving-quick-bar');
    const toggle=$('driving-pill-toggle');
    const isOpen=Boolean(open)&&this.armed;
    if(bar)bar.hidden=!isOpen;
    if(toggle)toggle.setAttribute('aria-expanded',String(isOpen));
  }
  toggleFullscreen(){
    if(!document.fullscreenElement){
      document.documentElement.requestFullscreen?.().catch(()=>{});
    }else{
      document.exitFullscreen?.().catch(()=>{});
    }
  }
  setSteerInputMode(next){
    if(this.profile?.backend!=='xinput')return;
    const modeInfo=STEERING_INPUT_MODES.find(m=>m.id===next);
    this.wheel.resetToCenter();
    this.joystickSteer?.resetToCenter();
    this.buttonSteer?.resetToCenter();
    settingsMgr.saveSettings({steeringInputMode:next});
    this.syncSettings();
    this.pushControllerSettings();
    this.notify(`Đã đổi kiểu lái Xbox: ${modeInfo?modeInfo.label:next}`);
  }
  pushControllerSettings({reset=false}={}){
    clearTimeout(this._settingsPushTimer);
    if(!this.authenticated||this.ws?.readyState!==1)return;
    this.send({type:'settings',settings:settingsMgr.exportPortableSettings(),reset,updatedAt:settingsMgr.updatedAt});
  }
  schedulePushControllerSettings(){
    clearTimeout(this._settingsPushTimer);
    this._settingsPushTimer=setTimeout(()=>this.pushControllerSettings(),120);
  }
  message(msg){
    if(msg.type==='paired'||msg.type==='auth_ok'){
      const savedToken=msg.token||msg.matchedToken;
      if(savedToken)settingsMgr.setPairingToken(savedToken,this.activeHost);
      this.pendingQrPin=null;this.lastAuthMode=null;this._attemptedAuthTokens=[];
      if(typeof location!=='undefined'&&location.hash&&location.hash.includes('pin=')){
        try{history.replaceState(null,'',location.pathname+location.search);}catch{}
      }
      this.authenticated=true;this.sequence=0;this.reset();$('connect-dialog').close();
      this.setArmed(false);
      this.refreshConnectionHeader();
      this.renderControls();
      if(this.pendingProfileSync){
        const pending=this.pendingProfileSync;
        this.pendingProfileSync=null;
        this.send(pending);
      }
      if(!this._stickyBlockCode){
        this.notify('Đã kết nối với máy tính! Đang kiểm tra trạng thái sẵn sàng…');
      }
    }else if(msg.type==='error'){
      const errMap={
        'Another controller is currently active.':'Một điện thoại khác đang kết nối với máy tính.',
        'Invalid or revoked token':'Thiết bị chưa ghép đôi hoặc đã bị thu hồi quyền.',
        'Nonce expired or not found':'Mã PIN đã hết hạn hoặc chưa được tạo.',
        'Invalid nonce':'Mã PIN không đúng hoặc đã được sử dụng.'
      };
      const friendlyMsg=errMap[msg.message]||msg.message;
      if(this.lastAuthMode==='qr-pair'){
        const fallbackTokens=settingsMgr.getCandidateTokens(this.activeHost);
        if(fallbackTokens.length>0&&this.ws?.readyState===1){
          this.pendingQrPin=null;
          this.lastAuthMode='auto-auth-fallback';
          this._attemptedAuthTokens=fallbackTokens;
          this.send({type:'auth',token:fallbackTokens[0],tokens:fallbackTokens});
          return;
        }
        this.pendingQrPin=null;
        this.lastAuthMode=null;
        $('connection-label').textContent='Cần nhập PIN';
        if($('pair-feedback'))$('pair-feedback').textContent=(friendlyMsg||'Mã QR đã hết hạn.')+' Hãy nhập mã PIN mới trên màn hình máy tính.';
        if($('receiver-host'))$('receiver-host').value=this.activeHost||this.host();
        if($('pair-pin'))$('pair-pin').value='';
        if(!$('connect-dialog')?.open)$('connect-dialog')?.showModal();
        return;
      }
      if(this.lastAuthMode==='auto-auth'||this.lastAuthMode==='auto-auth-fallback'){
        settingsMgr.clearInvalidTokens?.(this._attemptedAuthTokens,this.activeHost);
        this.lastAuthMode=null;this._attemptedAuthTokens=[];
        $('connection-label').textContent='Cần ghép đôi';
        if($('pair-feedback'))$('pair-feedback').textContent='Thiết bị cần ghép đôi lại. Nhập mã PIN 6 số trên máy tính.';
        if($('receiver-host'))$('receiver-host').value=this.activeHost||this.host();
        if(!$('connect-dialog')?.open)$('connect-dialog')?.showModal();
        this.notify(friendlyMsg||'Cần nhập lại mã PIN để kết nối.');
        return;
      }
      this.notify(friendlyMsg);$('pair-feedback').textContent=friendlyMsg;
    }
    else if(msg.type==='layout_saved'){
      this.notify('Gói giao diện đã lưu vào Receiver thành công!');
    }
    else if(msg.type==='layout_data'){
      if(msg.data){
        this.applyDownloadedLayout(msg.data);
      }else{
        this.notify('Chưa có gói giao diện nào được lưu trên Receiver.');
      }
    }
    else if(msg.type==='status'){
      this.receiveStatus(msg);
    }
    else if(msg.type==='paused'){
      this.setArmed(false);
      this.refreshConnectionHeader();
      if(!this._stickyBlockCode){
        this.notify(msg.reason||'Đã tạm ngưng điều khiển');
      }
    }
    else if(msg.type==='resumed'){
      this.revision=msg.revision;
      if(msg.sessionEpoch!==undefined){
        this.sessionEpoch=msg.sessionEpoch;
        this.input.sessionEpoch=this.sessionEpoch;
      }
      this.sequence=0;
      this.sequenceCycle=0;
      this.lastAckTime=performance.now();
      this.pending.clear();
      this.consecutiveHighBuffer=0;
      this.setArmed(true);this.sendStateFrame(true);
      this.refreshConnectionHeader();
      this.notify('Đang điều khiển · sẵn sàng.');
    }
    else if(msg.type==='resume_rejected'){
      this.setArmed(false);
      this.refreshConnectionHeader();
      this.notify('⚠️ Chưa thể Bắt đầu: '+(msg.message||msg.reason),{level:'warn',durationMs:7000});
      this.updateArmButton();
    }
    else if(msg.type==='ack'){
      this.lastAckTime=performance.now();
      const snapshot=this.pending.get(msg.sequence);
      if(snapshot){
        const epochMatch=msg.sessionEpoch!==undefined?(msg.sessionEpoch===this.sessionEpoch&&snapshot.sessionEpoch===this.sessionEpoch):(snapshot.sessionEpoch===this.sessionEpoch);
        const cycleMatch=msg.sequenceCycle!==undefined?(snapshot.sequenceCycle===undefined||snapshot.sequenceCycle===msg.sequenceCycle):true;
        const revisionMatch=msg.revision===undefined||msg.revision===this.revision;
        if(epochMatch&&cycleMatch&&revisionMatch){
          this.input.acknowledge(snapshot);
          this.pending.delete(msg.sequence);
          this.stats.count++;
        }
      }
    }else if(msg.type==='require_neutral'){
      this.lastAckTime=performance.now();
      this.reset(true);
      this.notify('Đưa vô-lăng và bàn đạp về tâm để mở khóa điều khiển');
    }else if(msg.type==='pong'){
      const rawMs=Math.max(1,Math.round(performance.now()-msg.clientTime));
      this.rttEma=this.rttEma===null?rawMs:Math.round(this.rttEma*0.65+rawMs*0.35);
      const ms=this.rttEma;
      const isHigh=ms>45;
      const rttEl=$('rtt');
      if(rttEl){
        rttEl.textContent=isHigh?`${ms} ms · Trễ cao`:`${ms} ms`;
        rttEl.classList.toggle('rtt-warn',isHigh);
        rttEl.classList.toggle('rtt-good',ms<=20);
        rttEl.title=isHigh?'Wi-Fi đang có độ trễ cao. Nên đổi sang Wi-Fi thường (tránh đuôi 5G) hoặc cắm cáp USB.':'Tín hiệu ổn định';
      }
      const pillRtt=$('driving-pill-rtt');
      if(pillRtt){
        pillRtt.textContent=ms+' ms';
        pillRtt.classList.toggle('rtt-warn',isHigh);
        pillRtt.classList.toggle('rtt-good',ms<=20);
      }
    }
  }
  receiveStatus(msg){
    if(msg.appVersion&&msg.appVersion!==CLIENT_APP_VERSION&&!this.armed&&typeof sessionStorage!=='undefined'&&typeof caches!=='undefined'){
      if(sessionStorage.getItem('wheel_ui_reloaded_for')!==msg.appVersion){
        sessionStorage.setItem('wheel_ui_reloaded_for',msg.appVersion);
        caches.keys().then(ks=>Promise.all(ks.map(k=>caches.delete(k)))).finally(()=>{
          location.replace(location.pathname+'?ui='+encodeURIComponent(msg.appVersion));
        });
        return;
      }
    }
    this.serverStatus=msg;this.capabilities=msg.bridge||{};this.revision=msg.appliedRevision;
    if(msg.profiles){
      const profJson=JSON.stringify(msg.profiles);
      if(profJson!==this._lastSavedProfilesJson){
        this._lastSavedProfilesJson=profJson;
        settingsMgr.saveProfiles(msg.profiles);
      }
    }
    const capJson=JSON.stringify(this.capabilities);
    const revChanged=this.profileRevision!==msg.revision;
    const capChanged=this.lastBackend!==capJson;
    if(revChanged||capChanged){
      if(!this.armed||revChanged){
        this.reset();
      }
      this.profileRevision=msg.revision;this.lastBackend=capJson;
      this.profile=createProfile(msg.profile.gameId,msg.profile);
      settingsMgr.saveProfile(this.profile.gameId,this.profile);
      this.input.setMode(this.profile.mode);
      this.setSteerRange(this.profile.range);this.layoutEditor.useProfile(this.profile.gameId,this.profile.backend);this.renderControls();this.fillProfileForm(msg);this.syncSteerInputModeUI();
    }
    if(msg.controllerSettings){
      const revNewer=msg.settingsRevision!==undefined&&msg.settingsRevision!==this.appliedSettingsRevision;
      const remoteTs=Number(msg.settingsUpdatedAt||0);
      if(!this.hasSyncedInitialSettings){
        this.hasSyncedInitialSettings=true;
        if(settingsMgr.updatedAt>remoteTs){
          this.pushControllerSettings();
        }else if(remoteTs>settingsMgr.updatedAt||(msg.settingsRevision||0)>0){
          settingsMgr.saveSettings(msg.controllerSettings,{updatedAt:remoteTs||Date.now()});
          this.profile.range=settingsMgr.settings.steeringRangeDeg;
          this.setSteerRange(this.profile.range);
          this.syncSettings();
        }
        this.appliedSettingsRevision=msg.settingsRevision||0;
      }else if(revNewer&&remoteTs>=settingsMgr.updatedAt){
        settingsMgr.saveSettings(msg.controllerSettings,{updatedAt:remoteTs||Date.now()});
        this.profile.range=settingsMgr.settings.steeringRangeDeg;
        this.setSteerRange(this.profile.range);
        if($('range'))$('range').value=this.profile.range;
        if($('range-label'))$('range-label').textContent=this.profile.range+'°';
        if($('wheel-range'))$('wheel-range').textContent=this.profile.range+'°';
        this.syncSettings();
        this.appliedSettingsRevision=msg.settingsRevision;
      }
    }
    $('profile-name').textContent=this.profile.name;
    $('profile-detail').textContent=MODES[this.profile.mode]+' · '+(msg.focused?'Game ở cửa sổ chính':'Sẵn sàng điều khiển');
    $('selection-badge').textContent=msg.selection==='auto'?'AUTO':'THỦ CÔNG';
    $('mode-badge').textContent=this.profile.mode;$('wheel-range').textContent=this.profile.range+'°';
    this.updateArmButton();
    this.refreshConnectionHeader();
    $('apply-pending').hidden=!msg.profilePending;
    const cleanBridgeErr=msg.bridge.error?this.formatBridgeError(msg.bridge.error,this.profile?.backend):'';
    $('output-state').textContent='Đầu ra: '+(msg.bridge.backend==='vjoy'?'Vô-lăng ảo (vJoy)':msg.bridge.backend==='xinput'?'Tay cầm Xbox (XInput)':'Chưa sẵn sàng')+(cleanBridgeErr?' · '+cleanBridgeErr:'');
    $('capabilities').textContent=msg.bridge.backend==='vjoy'?msg.bridge.buttons+'/70 nút vJoy khả dụng. '+(msg.bridge.buttons<70?'Cần thiết lập tối thiểu 70 nút trong Wheel Receiver trên máy tính.':'Đã đủ nút cho toàn bộ chức năng trong game.'):'Chế độ tay cầm Xbox (XInput) cho điều khiển cơ bản; nút phụ trợ dùng ánh xạ phím.';
    $('detected').textContent=msg.error||('Game đang mở: '+(msg.matches.map(m=>m.name+(m.foreground?' • đang chọn':'')).join(', ')||'Chưa phát hiện game'));
    const netJson=JSON.stringify(msg.networks||[]);
    if(netJson!==this._lastNetworksJson){
      this._lastNetworksJson=netJson;
      const list=$('networks');list.replaceChildren();
      for(const n of msg.networks||[]){
        const a=document.createElement('a');a.href=location.protocol+'//'+n.address+':'+(new URL(location.protocol+'//'+this.activeHost).port||'32178');
        a.textContent=(n.kind==='usb-network'?'USB · ':n.kind==='wifi'?'Wi‑Fi · ':'LAN · ')+n.name+' — '+a.href;list.append(a);
      }
    }
    const transport=msg.connectionTransport;
    $('transport').textContent=transport?transport:'Đang sử dụng kết nối mạng nội bộ hiện tại.';
  }
  activeSteerMode(){
    if(this.profile?.backend!=='xinput')return 'wheel';
    return settingsMgr.settings.steeringInputMode||'wheel';
  }
  activeSteerControl(){
    const m=this.activeSteerMode();
    if(m==='joystick')return this.joystickSteer;
    if(m==='buttons')return this.buttonSteer;
    return this.wheel;
  }
  setSteerRange(range){
    this.wheel.setRange(range);
    this.joystickSteer?.setRange(range);
    this.buttonSteer?.setRange(range);
  }
  syncSteerInputModeUI(){
    const isXbox=this.profile?.backend==='xinput';
    const mode=this.activeSteerMode();
    const canvas=$('wheel-canvas');
    const joyStage=$('joystick-stage');
    const btnStage=$('steer-buttons-stage');
    if(canvas)canvas.hidden=mode!=='wheel';
    if(joyStage)joyStage.hidden=mode!=='joystick';
    if(btnStage)btnStage.hidden=mode!=='buttons';
    const modePills=$('steer-mode-pills');
    const quickSteer=$('quick-steer-cycle');
    const wheelFoot=$('wheel-module-foot');
    const rangeBtn=$('wheel-range-btn');
    const titleEl=$('steer-title');
    const titles={wheel:'VÔ-LĂNG',joystick:'JOYSTICK',buttons:'NÚT LÁI'};
    if(modePills){
      modePills.hidden=!isXbox;
      modePills.querySelectorAll('.steer-pill').forEach(pill=>{
        pill.classList.toggle('active',pill.dataset.steerMode===mode);
      });
    }
    if(quickSteer)quickSteer.hidden=!isXbox;
    if(titleEl)titleEl.textContent=titles[mode]||'VÔ-LĂNG';
    if(wheelFoot)wheelFoot.hidden=mode!=='wheel';
    if(rangeBtn)rangeBtn.hidden=mode!=='wheel';
    const wrap=$('steer-control-mode-wrap');
    const rampWrap=$('steer-ramp-wrap');
    if(wrap)wrap.hidden=!isXbox;
    if(rampWrap)rampWrap.hidden=!isXbox||mode!=='buttons';
    if($('steer-control-mode'))$('steer-control-mode').value=settingsMgr.settings.steeringInputMode||'wheel';
    this.wheel.setEnabled?.(this.armed&&mode==='wheel');
    this.joystickSteer?.setEnabled(this.armed&&mode==='joystick');
    this.buttonSteer?.setEnabled(this.armed&&mode==='buttons');
    if(mode==='wheel')this.wheel.draw(true);
  }
  setArmed(value){
    this.armed=Boolean(value);
    const appShell=$('app-shell');
    const hudMenu=$('driving-hud-menu');
    if(appShell)appShell.classList.toggle('driving-immersive',this.armed);
    if(hudMenu)hudMenu.hidden=!this.armed;
    this.setDrivingQuickMenu(false);
    if(!this.armed){
      this.engineRunning=false;
      this.activeIndicators={left:false,right:false,hazards:false};
      this.activeLights={low:false,high:false};
      this.reset();
    }
    this.syncSteerInputModeUI();
    for(const p of Object.values(this.pedals))p.setEnabled?.(this.armed);
    this.hShifter.setEnabled(this.armed&&this.profile.mode==='H');
    this.hShifter.updateTruckToggles(this.profile,this.capabilities);
    $('stop').disabled=!this.armed;
    this.updateArmButton();
    this.updateSpecialButtonVisuals?.();
    if(this.armed){
      this.layoutEditor.setEditing(false);
      if(!this.isSettingsOpen)$('setup-panel').hidden=true;
    }
    requestAnimationFrame(()=>{
      if(this.activeSteerMode()==='wheel'){this.wheel?.resize?.();this.wheel?.draw?.(true);}
    });
  }
  reset(preserveEpoch=false){
    if(this.atRetriggerTimer){clearTimeout(this.atRetriggerTimer);this.atRetriggerTimer=null;}
    this.input.reset(preserveEpoch);
    if(!preserveEpoch){
      this.sessionEpoch=this.input.sessionEpoch;
    }
    this.sequenceCycle=0;
    this.consecutiveHighBuffer=0;
    this.pending.clear();
    this.travel={throttle:0,brake:0,clutch:0};
    this.wheel.resetToCenter();
    this.joystickSteer?.resetToCenter();
    this.buttonSteer?.resetToCenter();
    for(const p of Object.values(this.pedals))p.reset();
    this.hShifter.reset(false);
    this.layoutEditor.cancelDrag?.();
    document.querySelectorAll('.action-button').forEach(el=>{
      el._resetPointer?.();
    });
    this.updateSpecialButtonVisuals?.();
    $('gear-display').textContent=this.profile.mode==='H'?'N':'—';
    this.updateArmButton();
  }
  updateArmButton(){
    const armBtn=$('arm');
    if(!armBtn)return;
    if(this.armed){
      armBtn.disabled=true;
      armBtn.classList.remove('is-blocked');
      armBtn.setAttribute('aria-disabled','true');
      armBtn.title='Đang trong phiên lái';
      return;
    }
    const block=this.getArmBlockInfo();
    // Keep #arm clickable on mobile touchscreens when blocked so tapping ALWAYS reveals the exact reason!
    armBtn.disabled=false;
    if(block){
      armBtn.classList.add('is-blocked');
      armBtn.setAttribute('aria-disabled','true');
      armBtn.title=block.message;
      return;
    }
    armBtn.classList.remove('is-blocked');
    armBtn.removeAttribute('aria-disabled');
    armBtn.title='Bắt đầu điều khiển';
  }
  neutralizeAll(){this.pause();}
  pause(){if(this.authenticated)this.send({type:'pause'});this.setArmed(false);}
  openPanel(id){
    if(id==='setup-panel'){
      this.isSettingsOpen=true;
      this.pause();
      this.layoutEditor.setEditing(false);
      $('setup-panel').hidden=false;
    } else {
      this.isSettingsOpen=false;
      $('setup-panel').hidden=true;
    }
  }
  bindButton(button,id){
    let pointer=null;
    if(!button._btnSourceId){
      button._btnSourceId='btn:'+id+':'+Math.random().toString(36).slice(2,7);
    }
    const touchSourceId=button._btnSourceId;
    if(!button._heldKeys){
      button._heldKeys=new Set();
    }
    const updateVisual=()=>{
      const isPressed=(pointer!==null)||(button._heldKeys&&button._heldKeys.size>0);
      button.classList.toggle('active',isPressed);
    };
    const downTouch=()=>{
      if(!this.armed||this.layoutEditor?.editing||button.disabled)return;
      if(settingsMgr.settings.hapticEnabled!==false&&navigator?.vibrate){
        try{navigator.vibrate(10);}catch{}
      }
      this.input.press(id,touchSourceId);
      this.handleActionEffect?.(id);
      updateVisual();
    };
    const upTouch=()=>{
      this.input.release(id,touchSourceId);
      updateVisual();
    };
    const downKey=(code)=>{
      if(!this.armed||this.layoutEditor?.editing||button.disabled)return;
      if(button._heldKeys.has(code))return;
      button._heldKeys.add(code);
      const kbdSourceId='kbd:'+button._btnSourceId+':'+code;
      this.input.press(id,kbdSourceId);
      this.handleActionEffect?.(id);
      updateVisual();
    };
    const upKey=(code)=>{
      if(!button._heldKeys.has(code))return;
      button._heldKeys.delete(code);
      const kbdSourceId='kbd:'+button._btnSourceId+':'+code;
      this.input.release(id,kbdSourceId);
      updateVisual();
    };
    button._resetPointer=()=>{
      if(pointer!==null){
        const idToRelease=pointer;
        pointer=null;
        if(idToRelease!==null&&button.hasPointerCapture?.(idToRelease)){
          try{button.releasePointerCapture(idToRelease);}catch{}
        }
        this.input.release(id,touchSourceId);
      }
      if(button._heldKeys&&button._heldKeys.size>0){
        for(const code of button._heldKeys){
          const kbdSourceId='kbd:'+button._btnSourceId+':'+code;
          this.input.release(id,kbdSourceId);
        }
        button._heldKeys.clear();
      }
      updateVisual();
    };
    button._cleanup=button._resetPointer;
    button.addEventListener('pointerdown',e=>{
      if(pointer!==null)return;
      if(!this.armed||this.layoutEditor?.editing||button.disabled)return;
      e.preventDefault();
      pointer=e.pointerId;
      try{button.setPointerCapture(pointer);}catch{}
      downTouch();
    });
    const releasePointer=e=>{
      if(e.pointerId!==pointer)return;
      const idToRelease=pointer;
      pointer=null;
      if(idToRelease!==null&&button.hasPointerCapture?.(idToRelease)){
        try{button.releasePointerCapture(idToRelease);}catch{}
      }
      upTouch();
    };
    for(const type of ['pointerup','pointercancel','lostpointercapture']){
      button.addEventListener(type,releasePointer);
    }
    button.addEventListener('keydown',e=>{
      if(e.repeat)return;
      if([' ','Enter'].includes(e.key)){
        e.preventDefault();
        downKey(e.code);
      }
    });
    button.addEventListener('keyup',e=>{
      if([' ','Enter'].includes(e.key)){
        e.preventDefault();
        upKey(e.code);
      }
    });
    button.addEventListener('blur',()=>{
      if(button._heldKeys&&button._heldKeys.size>0){
        for(const code of Array.from(button._heldKeys)){
          upKey(code);
        }
      }
    });
  }
  actionButton(action){
    const button=document.createElement('button');button.className='action-button';button.dataset.action=action.id;
    const supported=supportsAction(action,this.profile,this.capabilities);
    const imgSrc=ACTION_IMAGE_MAP[action.id];
    if(imgSrc){
      button.classList.add('cutout-button');
      if(action.id==='starter'||action.id==='ignition') button.classList.add('btn-engine-start');
      else if(action.id==='horn') button.classList.add('btn-horn');
      else if(action.id==='indicatorLeft') button.classList.add('btn-indicator-left');
      else if(action.id==='indicatorRight') button.classList.add('btn-indicator-right');
      else if(action.id==='lowBeam') button.classList.add('btn-light-low');
      else if(action.id==='highBeam') button.classList.add('btn-light-high');
      button.innerHTML=`<img src="${imgSrc}" class="action-icon-img" alt="" aria-hidden="true" draggable="false" />`;
    }else{
      button.innerHTML=icon;
    }
    const label=document.createElement('span');label.textContent=action.label;button.append(label);
    const hint=document.createElement('small');
    const route=resolveActionRoute(action,this.profile,this.capabilities);
    let hintText='Chưa có ánh xạ / đầu ra';
    if(supported){
      const routeType=route.type==='keyboard'?'Phím '+this.keyName(route.key):route.type==='vjoy'?'vJoy #'+route.button:'Xbox';
      hintText=routeType+(action.kind==='hold'?' · giữ':' · nhấn');
    }
    hint.textContent=hintText;
    button.append(hint);button.disabled=!supported;button.title=hint.textContent;this.bindButton(button,action.id);return button;
  }
  handleActionEffect(id){
    if(id==='starter'||id==='ignition'){
      this.engineRunning=!this.engineRunning;
      this.updateSpecialButtonVisuals();
    }else if(id==='indicatorLeft'){
      this.activeIndicators.left=!this.activeIndicators.left;
      if(this.activeIndicators.left)this.activeIndicators.right=false;
      this.updateSpecialButtonVisuals();
    }else if(id==='indicatorRight'){
      this.activeIndicators.right=!this.activeIndicators.right;
      if(this.activeIndicators.right)this.activeIndicators.left=false;
      this.updateSpecialButtonVisuals();
    }else if(id==='hazards'){
      this.activeIndicators.hazards=!this.activeIndicators.hazards;
      this.updateSpecialButtonVisuals();
    }else if(id==='lowBeam'){
      this.activeLights.low=!this.activeLights.low;
      this.updateSpecialButtonVisuals();
    }else if(id==='highBeam'){
      this.activeLights.high=!this.activeLights.high;
      this.updateSpecialButtonVisuals();
    }
  }
  updateSpecialButtonVisuals(){
    const isEngineOn=Boolean(this.armed&&this.engineRunning);
    const starterButtons=document.querySelectorAll('.btn-engine-start,[data-action="starter"],[data-action="ignition"],[data-primary="starter"],[data-primary="ignition"]');
    for(const btn of starterButtons){
      btn.classList.toggle('engine-on',isEngineOn);
      btn.classList.toggle('engine-off',!isEngineOn);
    }
    const isLeftBlinking=Boolean(this.activeIndicators.hazards||this.activeIndicators.left);
    const leftButtons=document.querySelectorAll('.btn-indicator-left,[data-action="indicatorLeft"],[data-primary="indicatorLeft"]');
    for(const btn of leftButtons){
      btn.classList.toggle('blinking-indicator',isLeftBlinking);
    }
    const isRightBlinking=Boolean(this.activeIndicators.hazards||this.activeIndicators.right);
    const rightButtons=document.querySelectorAll('.btn-indicator-right,[data-action="indicatorRight"],[data-primary="indicatorRight"]');
    for(const btn of rightButtons){
      btn.classList.toggle('blinking-indicator',isRightBlinking);
    }
    const hazardsButtons=document.querySelectorAll('[data-action="hazards"],[data-primary="hazards"]');
    for(const btn of hazardsButtons){
      btn.classList.toggle('blinking-indicator',Boolean(this.activeIndicators.hazards));
    }
    const lowButtons=document.querySelectorAll('.btn-light-low,[data-action="lowBeam"],[data-primary="lowBeam"]');
    for(const btn of lowButtons){
      btn.classList.toggle('light-on',Boolean(this.activeLights.low));
    }
    const highButtons=document.querySelectorAll('.btn-light-high,[data-action="highBeam"],[data-primary="highBeam"]');
    for(const btn of highButtons){
      btn.classList.toggle('light-on',Boolean(this.activeLights.high));
    }
  }
  renderControls(){
    const isXbox=this.profile?.backend==='xinput';
    const availableGroups=Object.fromEntries(Object.entries(GROUPS).filter(([group])=>
      isXbox?(group==='xbox'||['cabin','game'].includes(group)):(group!=='xbox'&&this.profile.groups.includes(group))
    ));
    const primaryPalette=[
      {id:'handbrake',label:'Phanh tay (A)',group:'cabin',kind:'hold'},
      {id:'shiftUp',label:'Lên số (+)',group:'cabin',kind:'pulse'},
      {id:'shiftDown',label:'Xuống số (−)',group:'cabin',kind:'pulse'},
      {id:'clutchTap',label:'Côn nhanh (LB)',group:'cabin',kind:'hold'},
      {id:'nitro',label:'Nitro / Boost (Y)',group:'game',kind:'hold'}
    ].filter(a=>isXbox||this.profile.groups.includes(a.group));
    const auxActions=ACTIONS.filter(action=>{
      if(action.group==='transmission')return false;
      if(isXbox)return XBOX_COMPAT_AUX_IDS.has(action.id);
      return this.profile.groups.includes(action.group);
    });
    const paletteActions=[...(isXbox?XBOX_DIRECT_BUTTONS:[]),...primaryPalette,...auxActions];
    this.layoutEditor.setPalette(paletteActions,availableGroups);
    this.layoutEditor.render();
    $('gear-buttons').replaceChildren();
    const gears=(this.profile.mode==='AT'&&!isXbox)?['park','reverse','neutral','drive']:[];
    for(const id of gears){
      const a=ACTIONS.find(a=>a.id===id),b=document.createElement('button');
      b.type='button';
      b.dataset.action=id;
      b.textContent=a.label.replace(' · ',' ').replace('Số ','');
      b.disabled=!supportsAction(a,this.profile,this.capabilities);
      if(this.input.gear===id)b.classList.add('active');

      const selectGear=(e)=>{
        if(e)e.preventDefault?.();
        if(!this.armed||b.disabled)return;
        if(this.atRetriggerTimer){clearTimeout(this.atRetriggerTimer);this.atRetriggerTimer=null;}
        if(this.input.gear===id){
          this.input.setGear(null);
          this.atRetriggerTimer=setTimeout(()=>{
            this.atRetriggerTimer=null;
            if(this.armed&&this.profile?.mode==='AT'){
              this.input.setGear(id);
              if($('gear-display'))$('gear-display').textContent=id.startsWith('gear')?id.slice(4):id[0].toUpperCase();
              for(const c of $('gear-buttons').children)c.classList.toggle('active',c===b);
            }
          },40);
        }else{
          this.input.setGear(id);
        }
        if($('gear-display'))$('gear-display').textContent=id.startsWith('gear')?id.slice(4):id[0].toUpperCase();
        for(const c of $('gear-buttons').children)c.classList.toggle('active',c===b);
      };

      b.addEventListener('pointerdown',selectGear);
      b.onclick=(e)=>{if(e.detail===0)selectGear(e);};
      $('gear-buttons').append(b);
    }
    const mode=this.profile.mode;
    const isH=mode==='H',isAT=mode==='AT',isMT=['MT','MTC'].includes(mode);
    const transCard=$('hud-transmission');
    if(transCard){transCard.classList.toggle('mode-h',isH);transCard.classList.toggle('mode-at',isAT);transCard.classList.toggle('mode-mt',isMT);}
    const hb=document.querySelector('.handbrake');if(hb)hb.hidden=isH;
    $('h-shifter').hidden=!isH;$('gear-buttons').hidden=!isAT||isXbox;$('gear-display').classList.toggle('h-mode',isH);
    const shiftBtns=document.querySelector('.shift-buttons');if(shiftBtns)shiftBtns.hidden=!isMT;
    if(isH)$('gear-display').textContent=this.hShifter.getGearLabel(this.input.gear);
    else if(isAT)$('gear-display').textContent=isXbox?'D-Pad tự do':(this.input.gear?(this.input.gear.startsWith('gear')?this.input.gear.slice(4):this.input.gear[0].toUpperCase()):'—');
    this.hShifter.setAvailability(H_SLOTS.filter(slot=>supportsAction(ACTIONS.find(action=>action.id===slot.id),this.profile,this.capabilities)).map(slot=>slot.id));
    this.hShifter.setEnabled(this.armed&&isH);
    this.hShifter.updateTruckToggles(this.profile,this.capabilities);
    if(isH)this.hShifter.sync(this.input.gear);
    $('clutch-col').hidden=!['MTC','H'].includes(mode);
    const clutchWrap=$('clutch-threshold-wrap');
    if(clutchWrap)clutchWrap.hidden=!['MTC','H'].includes(mode);
    this.updateSpecialButtonVisuals?.();
  }
  loadProfileForGame(gameId){
    const cached=settingsMgr.getProfile(gameId);
    const serverProf=this.serverStatus?.profiles?.[gameId];
    const base=cached||serverProf||createProfile(gameId);
    const profile=createProfile(gameId,base);
    this.profile=profile;
    this.input.setMode(profile.mode);
    this.setSteerRange(profile.range);
    this.layoutEditor.useProfile(profile.gameId,profile.backend);
    this.renderControls();
    this.syncSteerInputModeUI();
    $('game').value=gameId;
    this.populateModes();
    $('mode').value=profile.mode;
    $('backend').value=profile.backend;
    $('range').value=profile.range;
    $('range-label').textContent=profile.range+'°';
    const rangeLbl=$('wheel-range');if(rangeLbl)rangeLbl.textContent=profile.range+'°';
    const customExe=Object.entries(this.serverStatus?.custom||{}).find(([exe,gid])=>gid===gameId)?.[0]||'';
    $('executable').value=customExe;
    this.updateBinding();
  }
  fillProfileForm(status){
    $('selection').value=status.selection;
    $('game').value=this.profile.gameId;
    this.populateModes();
    $('mode').value=this.profile.mode;
    $('backend').value=this.profile.backend;
    $('range').value=this.profile.range;
    $('range-label').textContent=this.profile.range+'°';
    const customExe=Object.entries(status.custom||{}).find(([exe,gid])=>gid===this.profile.gameId)?.[0]||'';
    $('executable').value=customExe;
    this.updateBinding();
  }
  populateModes(){const g=GAMES.find(g=>g.id===$('game').value)||GAMES[0];$('mode').replaceChildren();for(const mode of g.modes){const o=new Option(MODES[mode],mode);$('mode').add(o);}}
  keyName(code){
    if(code>=112&&code<=123)return 'F'+(code-111);
    if(code===32)return 'Space';
    if(code===13)return 'Enter';
    if(code===27)return 'Esc';
    if(code===219)return '[';
    if(code===221)return ']';
    if(code===186)return ';';
    if(code===222)return "'";
    if(code===188)return ',';
    if(code===190)return '.';
    if(code===191)return '/';
    return String.fromCharCode(code);
  }
  updateBinding(){
    const index=Number($('binding-action').value);
    const isExplicit=this.profile.keys&&(index in this.profile.keys||String(index) in this.profile.keys);
    const defaultKey=getDefaultKeyForAction(index,this.profile);
    const key=isExplicit?Number(this.profile.keys[index]):defaultKey;
    const selectEl=$('binding-key');
    if(selectEl&&selectEl.options.length){
      selectEl.options[0].textContent=this.profile?.backend==='xinput'?'Xbox / Tay cầm ảo':'vJoy / không gán phím';
    }
    if(selectEl&&!selectEl.querySelector(`option[value="${key}"]`)){
      selectEl.add(new Option(this.keyName(key),String(key)));
    }
    selectEl.value=String(key);
  }
  saveProfile(){
    if(this.armed)this.pause();
    this.reset();
    const id=$('game').value;
    let exeRaw=($('executable').value||'').trim().replace(/^["']|["']$/g,'');
    if(exeRaw.includes('/')||exeRaw.includes('\\')){
      exeRaw=exeRaw.split(/[/\\]/).pop().trim();
    }
    if(exeRaw&&!exeRaw.toLowerCase().endsWith('.exe')){
      exeRaw+='.exe';
    }
    $('executable').value=exeRaw;
    const currentBase=(this.profile.gameId===id?this.profile:settingsMgr.getProfile(id))||createProfile(id);
    const profile=createProfile(id,{
      ...currentBase,
      gameId:id,
      mode:$('mode').value,
      backend:$('backend').value,
      range:Number($('range').value)
    });
    this.profile=profile;
    this.input.setMode(profile.mode);
    this.setSteerRange(profile.range);
    this.layoutEditor.useProfile(id,profile.backend);
    this.renderControls();
    this.syncSteerInputModeUI();
    $('profile-name').textContent=profile.name;
    $('mode-badge').textContent=profile.mode;
    $('wheel-range').textContent=profile.range+'°';
    settingsMgr.saveProfile(id,profile);
    const msg={
      type:'profile',
      selection:$('selection').value,
      gameId:id,
      profile,
      executable:exeRaw
    };
    if(this.authenticated&&this.ws?.readyState===1){
      this.pendingProfileSync=null;
      this.send(msg);
      this.notify(`Đã lưu và áp dụng hồ sơ "${profile.name}"!`);
    }else{
      this.pendingProfileSync=msg;
      this.notify(`Đã lưu hồ sơ "${profile.name}" trên điện thoại (sẽ tự đồng bộ khi ghép đôi).`);
    }
    this.saveLayoutToReceiver({silent:true});
  }
  _phoneFieldIds(key){
    const legacy={
      steeringRangeDeg:{input:'range',label:'range-label'},
      steeringDeadzone:{input:'deadzone',label:'deadzone-label'},
      steeringCurve:{input:'curve',label:'curve-label'},
      autoCenterMs:{input:'spring',label:'spring-label'},
      steeringInputMode:{input:'steer-control-mode',wrap:'steer-control-mode-wrap'},
      buttonSteerRampMs:{input:'steer-ramp',label:'steer-ramp-label',wrap:'steer-ramp-wrap'},
      pedalDeadzone:{input:'pedal-deadzone',label:'pedal-deadzone-label'},
      clutchThreshold:{input:'clutch-threshold',label:'clutch-threshold-label',wrap:'clutch-threshold-wrap'},
      wheelLayout:{input:'layout'},
      sendRateHz:{input:'rate'},
      hapticEnabled:{input:'haptic-enabled'},
      showButtonHints:{input:'show-button-hints'}
    }[key]||{};
    return {
      input:legacy.input||`ps-ctrl-${key}`,
      label:legacy.label||`ps-out-${key}`,
      wrap:legacy.wrap||`ps-wrap-${key}`
    };
  }
  buildPhoneSettingsGrid(){
    const grid=$('phone-settings-grid');
    if(!grid||typeof document?.createElement!=='function')return;
    grid.replaceChildren();
    const groupsMeta=[
      {title:'Vô-lăng & Kiểu đánh lái',groups:['steering']},
      {title:'Bàn đạp, Tín hiệu & Trải nghiệm',groups:['pedals','experience']}
    ];
    for(const spec of groupsMeta){
      const card=document.createElement('article');
      card.className='card settings-card';
      const h2=document.createElement('h2');
      h2.textContent=spec.title;
      card.append(h2);
      const defs=CONTROL_SETTING_DEFINITIONS.filter(d=>spec.groups.includes(d.group));
      for(const def of defs){
        const ids=this._phoneFieldIds(def.key);
        let hintEl=null;
        const makeInfoBtn=()=>{
          if(!def.hint)return null;
          const b=document.createElement('button');
          b.type='button';
          b.className='ps-info-btn';
          b.textContent='?';
          b.title=def.hint;
          b.setAttribute('aria-label',`Giải thích: ${def.label}`);
          b.onclick=e=>{
            e.preventDefault();
            e.stopPropagation();
            if(!hintEl)return;
            hintEl.hidden=!hintEl.hidden;
            b.classList.toggle('active',!hintEl.hidden);
          };
          return b;
        };
        if(def.type==='range'){
          const lbl=document.createElement('label');
          lbl.id=ids.wrap;
          const head=document.createElement('span');
          head.className='ps-label-head';
          head.append(document.createTextNode(def.label));
          const infoBtn=makeInfoBtn();
          if(infoBtn)head.append(infoBtn);
          lbl.append(head,' ');
          const out=document.createElement('output');
          out.id=ids.label;
          const inp=document.createElement('input');
          inp.id=ids.input;
          inp.type='range';
          const scale=def.uiScale||1;
          inp.min=String(Math.round(def.min*scale*1000)/1000);
          inp.max=String(Math.round(def.max*scale*1000)/1000);
          inp.step=String(Math.round(def.step*scale*1000)/1000);
          inp.oninput=()=>{
            const val=Number(inp.value)/scale;
            if(def.key==='steeringRangeDeg'){
              this.profile.range=val;
              this.setSteerRange(val);
            }else if(['steeringDeadzone','steeringOutside','steeringCurve','autoCenterMs','pedalDeadzone','pedalOutside','pedalCurve','clutchThreshold'].includes(def.key)){
              this.pause();
            }
            settingsMgr.saveSettings({[def.key]:val});
            this.syncSettings();
            this.schedulePushControllerSettings();
          };
          lbl.append(out,inp);
          card.append(lbl);
          if(Array.isArray(def.presets)){
            const chips=document.createElement('div');
            chips.id='range-chips';
            chips.className='range-chips';
            for(const pVal of def.presets){
              const b=document.createElement('button');
              b.type='button';
              b.className='micro range-chip';
              b.dataset.rangeVal=String(pVal);
              b.textContent=`${pVal}${def.unit||''}`;
              b.onclick=()=>{
                if(this.armed)this.pause('Tạm ngưng để đổi góc quay vô-lăng');
                this.profile.range=pVal;
                this.setSteerRange(pVal);
                settingsMgr.saveSettings({[def.key]:pVal});
                this.syncSettings();
                this.pushControllerSettings();
              };
              chips.append(b);
            }
            card.append(chips);
          }
        }else if(def.type==='select'){
          const lbl=document.createElement('label');
          lbl.id=ids.wrap;
          const head=document.createElement('span');
          head.className='ps-label-head';
          head.append(document.createTextNode(def.label));
          const infoBtn=makeInfoBtn();
          if(infoBtn)head.append(infoBtn);
          lbl.append(head);
          const sel=document.createElement('select');
          sel.id=ids.input;
          for(const opt of def.options)sel.add(new Option(opt.icon?`${opt.icon} ${opt.label}`:opt.label,String(opt.id)));
          sel.onchange=()=>{
            const val=def.valueType==='number'?Number(sel.value):sel.value;
            if(def.key==='steeringInputMode'){
              this.setSteerInputMode(val);
              return;
            }
            settingsMgr.saveSettings({[def.key]:val});
            if(def.key==='wheelLayout')this.layoutEditor.setWheelSide(val);
            this.syncSettings();
            this.pushControllerSettings();
          };
          lbl.append(sel);
          card.append(lbl);
        }else if(def.type==='boolean'){
          const lbl=document.createElement('label');
          lbl.id=ids.wrap;
          lbl.className='toggle-row';
          const cb=document.createElement('input');
          cb.id=ids.input;
          cb.type='checkbox';
          cb.onchange=()=>{
            settingsMgr.saveSettings({[def.key]:cb.checked});
            this.syncSettings();
            this.pushControllerSettings();
          };
          const sp=document.createElement('span');
          sp.textContent=def.label;
          lbl.append(cb,sp);
          const infoBtn=makeInfoBtn();
          if(infoBtn)lbl.append(infoBtn);
          card.append(lbl);
        }
        if(def.hint){
          hintEl=document.createElement('p');
          hintEl.className='ps-hint';
          hintEl.hidden=true;
          hintEl.textContent=def.hint;
          card.append(hintEl);
        }
      }
      grid.append(card);
    }
  }
  syncSettings(){
    const s=settingsMgr.settings;
    const rangeDef=CONTROL_SETTING_SCHEMA.steeringRangeDeg;
    const curRange=Number(this.profile?.range||s.steeringRangeDeg||rangeDef.defaultValue);
    if($('wheel-range'))$('wheel-range').textContent=formatControlSettingValue(rangeDef,curRange);
    for(const def of CONTROL_SETTING_DEFINITIONS){
      const ids=this._phoneFieldIds(def.key);
      const val=def.key==='steeringRangeDeg'?curRange:(s[def.key]??def.defaultValue);
      const el=$(ids.input);
      if(def.type==='range'){
        if(el)el.value=def.decimals?val.toFixed(def.decimals):String(Math.round(val*(def.uiScale||1)));
        if($(ids.label))$(ids.label).textContent=formatControlSettingValue(def,val);
      }else if(def.type==='select'){
        if(el)el.value=String(val);
      }else if(def.type==='boolean'){
        if(el)el.checked=Boolean(val);
      }
    }
    $('app-shell')?.classList.toggle('compact-hints',s.showButtonHints===false);
    document.querySelectorAll('.range-chip').forEach(ch=>ch.classList.toggle('active',Number(ch.dataset.rangeVal)===curRange));
    $('cockpit-main').classList.toggle('right',s.wheelLayout==='right');
    this.wheel.setAutoCenterDuration(s.autoCenterMs);
    this.joystickSteer?.setAutoCenterDuration(Math.min(CONTROL_SETTING_SCHEMA.buttonSteerRampMs.max||260,s.autoCenterMs));
    this.buttonSteer?.setRampMs(s.buttonSteerRampMs??CONTROL_SETTING_SCHEMA.buttonSteerRampMs.defaultValue);
    this.buttonSteer?.setAutoCenterDuration(Math.min(CONTROL_SETTING_SCHEMA.buttonSteerRampMs.max||260,s.autoCenterMs));
    this.syncSteerInputModeUI();
  }
  initUI(){
    for(const game of GAMES)$('game').add(new Option(game.name,game.id));
    if($('backend')){$('backend').replaceChildren();for(const b of BACKENDS)$('backend').add(new Option(b.label,b.id));}
    this.buildPhoneSettingsGrid();
    for(const a of ACTIONS)$('binding-action').add(new Option(a.label,a.index));
    $('binding-key').add(new Option('vJoy / không gán phím',0));
    for(const code of [13,27,32,186,188,190,191,219,221,222,...Array.from({length:10},(_,i)=>48+i),...Array.from({length:26},(_,i)=>65+i),...Array.from({length:12},(_,i)=>112+i)])$('binding-key').add(new Option(this.keyName(code),code));
    $('binding-action').onchange=()=>this.updateBinding();
    $('game').onchange=()=>this.loadProfileForGame($('game').value);
    $('apply-profile').onclick=()=>this.saveProfile();$('apply-pending').onclick=()=>{this.pause();this.send({type:'apply-profile'});};
    const resetProfBtn=$('reset-profile');
    if(resetProfBtn){
      resetProfBtn.onclick=()=>{
        const id=$('game').value;
        const gName=GAMES.find(g=>g.id===id)?.name||id;
        if(!confirm(`Khôi phục cài đặt gốc cho profile ${gName}?`))return;
        if(this.armed)this.pause();
        settingsMgr.resetProfile(id);
        const defProfile=createProfile(id);
        this.profile=defProfile;
        this.input.setMode(defProfile.mode);
        this.setSteerRange(defProfile.range);
        this.layoutEditor.useProfile(defProfile.gameId,defProfile.backend);
        this.renderControls();
        this.syncSteerInputModeUI();
        $('mode').value=defProfile.mode;
        $('backend').value=defProfile.backend;
        $('range').value=defProfile.range;
        $('range-label').textContent=defProfile.range+'°';
        $('executable').value='';
        this.updateBinding();
        this.send({
          type:'profile',
          selection:$('selection').value,
          gameId:id,
          profile:defProfile,
          executable:'',
          reset:true
        });
        this.notify(`Đã khôi phục profile mặc định: ${gName}`);
      };
    }
    $('save-binding').onclick=()=>{
      if(this.armed)this.pause();
      const actIndex=$('binding-action').value;
      const keyVal=Number($('binding-key').value);
      if(!this.profile.keys)this.profile.keys={};
      this.profile.keys[actIndex]=keyVal;
      this.saveProfile();
      const actObj=ACTIONS.find(a=>String(a.index)===String(actIndex));
      const actName=actObj?actObj.label:('Hành động #'+actIndex);
      const keyName=keyVal===0?'vJoy':this.keyName(keyVal);
      $('binding-status').textContent=`Đã lưu: ${actName} → ${keyName}`;
      setTimeout(()=>{$('binding-status').textContent='';},4000);
    };
    $('arm').onclick=()=>{
      if(this.armed)return;
      const block=this.getArmBlockInfo();
      if(block){
        if(settingsMgr.settings.hapticEnabled!==false&&navigator?.vibrate){
          try{navigator.vibrate([18,40,18]);}catch{}
        }
        this.notify('⚠️ Chưa thể Bắt đầu: '+block.message,{level:block.level==='error'?'error':'warn',sticky:block.code==='driver_not_ready'||block.code==='bridge_disconnected',durationMs:7500});
        if(block.code==='unauthenticated'&&!$('connect-dialog')?.open){
          $('receiver-host').value=this.host();
          $('connect-dialog')?.showModal();
        }
        return;
      }
      this.isSettingsOpen=false;this.openPanel('drive-panel');this.reset();this.send({type:'resume',revision:this.serverStatus?.appliedRevision??this.revision});this.wake();
    };
    $('stop').onclick=()=>this.pause();$('setup-open').onclick=()=>this.openPanel('setup-panel');$('setup-close').onclick=()=>{this.isSettingsOpen=false;this.openPanel('drive-panel');};
    document.querySelectorAll('.setup-tab').forEach(tab=>{
      tab.onclick=()=>{
        const target=tab.dataset.setupTab;
        document.querySelectorAll('.setup-tab').forEach(t=>{
          const on=t.dataset.setupTab===target;
          t.classList.toggle('active',on);
          t.setAttribute('aria-selected',String(on));
        });
        document.querySelectorAll('[data-setup-panel]').forEach(p=>{
          p.hidden=p.dataset.setupPanel!==target;
        });
      };
    });
    if($('setup-open-layout')){
      $('setup-open-layout').onclick=()=>{
        this.isSettingsOpen=false;
        this.openPanel('drive-panel');
        this.layoutEditor.setEditing(true);
      };
    }
    if($('setup-open-connect')){
      $('setup-open-connect').onclick=()=>{
        this.isSettingsOpen=false;
        this.openPanel('drive-panel');
        $('receiver-host').value=this.host();
        $('connect-dialog').showModal();
      };
    }
    if($('selection')){
      const updateSelHint=()=>{
        const hint=$('selection-hint');
        if(!hint)return;
        hint.textContent=$('selection').value==='manual'
          ?'Đang khóa thủ công: ứng dụng sẽ giữ nguyên game bạn chọn và không tự nhảy theo cửa sổ Windows.'
          :'Ở chế độ Tự động, ứng dụng chuyển hồ sơ theo game bạn mở trên PC.';
      };
      $('selection').onchange=updateSelHint;
      updateSelHint();
    }
    $('layout-edit').onclick=()=>{this.isSettingsOpen=false;this.openPanel('drive-panel');this.layoutEditor.setEditing(!this.layoutEditor.editing);};
    $('layout-done').onclick=()=>this.layoutEditor.setEditing(false);
    const btnLoadReceiver=$('layout-load-receiver');
    if(btnLoadReceiver)btnLoadReceiver.onclick=()=>this.loadLayoutFromReceiver();
    const btnDlSetup=$('download-layout-setup');
    if(btnDlSetup)btnDlSetup.onclick=()=>this.loadLayoutFromReceiver();
    $('layout-smaller').onclick=()=>this.layoutEditor.resizeSelected(-5);
    $('layout-larger').onclick=()=>this.layoutEditor.resizeSelected(5);
    $('layout-clear').onclick=()=>this.layoutEditor.clear();
    const fsBtn = $('fullscreen-btn');
    if (fsBtn) fsBtn.onclick = () => this.toggleFullscreen();

    const pillToggle = $('driving-pill-toggle');
    if (pillToggle) {
      pillToggle.onclick = () => {
        const bar = $('driving-quick-bar');
        this.setDrivingQuickMenu(bar ? bar.hidden : false);
      };
    }
    if ($('quick-stop')) $('quick-stop').onclick = () => this.pause();
    if ($('quick-fullscreen-btn')) $('quick-fullscreen-btn').onclick = () => {
      this.toggleFullscreen();
      this.setDrivingQuickMenu(false);
    };
    if ($('quick-layout-edit')) $('quick-layout-edit').onclick = () => {
      this.pause();
      this.isSettingsOpen = false;
      this.openPanel('drive-panel');
      this.layoutEditor.setEditing(true);
    };
    if ($('quick-setup-open')) $('quick-setup-open').onclick = () => this.openPanel('setup-panel');
    if ($('quick-steer-cycle')) {
      const steerModes = ['wheel', 'joystick', 'buttons'];
      $('quick-steer-cycle').onclick = () => {
        const cur = settingsMgr.settings.steeringInputMode || 'wheel';
        const next = steerModes[(steerModes.indexOf(cur) + 1) % steerModes.length];
        this.setSteerInputMode(next);
        this.setDrivingQuickMenu(false);
      };
    }

    for(const b of document.querySelectorAll('[data-primary]'))this.bindButton(b,b.dataset.primary);
    $('connect-open').onclick=()=>{this.pause();$('receiver-host').value=this.host();$('connect-dialog').showModal();};
    $('connect-close').onclick=()=>$('connect-dialog').close();
    $('connect-form').onsubmit=e=>{e.preventDefault();const pin=$('pair-pin').value.trim();if(!/^\d{6}$/.test(pin))return;this.pendingQrPin=null;settingsMgr.saveSettings({receiverHost:$('receiver-host').value.trim()});$('pair-feedback').textContent='Đang ghép đôi…';this.connect(pin);};
    $('center').onclick=()=>{
      this.pause();
      this.wheel.resetToCenter();
      this.joystickSteer?.resetToCenter();
      this.buttonSteer?.resetToCenter();
      settingsMgr.saveCalibration({centerOffsetDeg:0,isCalibrated:true});
      this.notify('Đã cân tâm vô-lăng về 0° thẳng lái. Nhấn Bắt đầu để tiếp tục.');
    };
    document.querySelectorAll('#steer-mode-pills [data-steer-mode]').forEach(pill=>{
      pill.onclick=()=>this.setSteerInputMode(pill.dataset.steerMode);
    });
    const rBtn=$('wheel-range-btn')||$('wheel-range');
    if(rBtn){
      const ranges=STEER_RANGE_PRESETS;
      rBtn.onclick=()=>{
        if(this.armed)this.pause('Tạm ngưng để đổi góc quay vô-lăng');
        const cur=this.profile.range||CONTROL_SETTING_SCHEMA.steeringRangeDeg.defaultValue;
        let idx=ranges.indexOf(cur);
        if(idx===-1)idx=ranges.indexOf(CONTROL_SETTING_SCHEMA.steeringRangeDeg.defaultValue);
        const next=ranges[(idx+1)%ranges.length];
        this.profile.range=next;
        this.setSteerRange(next);
        settingsMgr.saveSettings({steeringRangeDeg:next});
        this.syncSettings();
        this.pushControllerSettings();
        this.notify(`Đã đổi góc quay vô-lăng: ${next}° (${(next/360).toFixed(1)} vòng)`);
      };
    }
    if($('save-settings-btn')){
      $('save-settings-btn').onclick=()=>{
        this.syncSettings();
        this.pushControllerSettings();
        this.saveProfile();
        this.saveLayoutToReceiver({silent:false});
        this.notify('Đã lưu & đồng bộ cài đặt vô-lăng sang máy tính!');
      };
    }
    $('reset-settings').onclick=()=>{
      settingsMgr.resetSettings();
      this.syncSettings();
      const defRange=settingsMgr.settings.steeringRangeDeg;
      this.profile.range=defRange;
      this.setSteerRange(defRange);
      this.pushControllerSettings({reset:true});
      this.saveProfile();
      this.notify('Đã khôi phục cảm giác điều khiển mặc định (giữ nguyên cân tâm vô-lăng).');
    };
    $('export-profile').onclick=()=>{const blob=new Blob([JSON.stringify({version:1,profile:this.profile},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='wheel-'+this.profile.gameId+'.json';a.click();URL.revokeObjectURL(url);};
    $('import-profile').onchange=async e=>{
      try{
        const file=e.target.files[0];
        if(!file||file.size>32768)throw new Error('Profile quá lớn');
        const data=JSON.parse(await file.text());
        if(data.version!==1||!GAMES.some(g=>g.id===data.profile?.gameId))throw new Error('Định dạng profile không hợp lệ');
        if(this.armed)this.pause();
        const impProf=createProfile(data.profile.gameId,data.profile);
        settingsMgr.saveProfile(impProf.gameId,impProf);
        this.send({type:'profile',selection:'manual',gameId:impProf.gameId,profile:impProf});
        this.loadProfileForGame(impProf.gameId);
        this.notify(`Đã nhập profile cho ${impProf.name}`);
      }catch(error){
        this.notify(error.message);
      }
      e.target.value='';
    };
    const params=new URLSearchParams(location.hash.slice(1)),pin=params.get('pin');
    if(pin&&/^\d{6}$/.test(pin)){
      this.pendingQrPin=pin;
      $('pair-pin').value=pin;
      $('receiver-host').value=location.host;
      $('pair-feedback').textContent='Đang tự động kết nối qua QR…';
      return pin;
    }
    return undefined;
  }
  sendStateFrame(neutral=false){
    if(!this.armed||this.ws?.readyState!==1||(typeof document!=='undefined'&&document.hidden))return;
    if(this.ws.bufferedAmount>4096){
      this.consecutiveHighBuffer=(this.consecutiveHighBuffer||0)+1;
      if(this.consecutiveHighBuffer>=10){
        this.pause('Mạng bị nghẽn (WebSocket buffer đầy)');
        this.notify('Tạm ngưng: mạng bị nghẽn (>4KB). Vui lòng thử lại.');
      }
      return;
    }
    this.consecutiveHighBuffer=0;

    const MAX_PENDING=64;
    const now=performance.now();
    if(this.pending.size>0&&(now-(this.lastAckTime||now)>1000)){
      this.pause('Mất kết nối hoặc nghẽn ACK kéo dài');
      this.notify('Tạm ngưng: không nhận được phản hồi từ Gateway (>1s).');
      return;
    }
    if(this.pending.size>=MAX_PENDING){
      const oldest=this.pending.values().next().value;
      if(oldest&&(now-(oldest.enqueuedAt||0)>1000)){
        this.pause('Mất kết nối hoặc nghẽn ACK kéo dài');
        this.notify('Tạm ngưng: không nhận được phản hồi từ Gateway (>1s).');
        return;
      }
      const oldestKey=this.pending.keys().next().value;
      this.pending.delete(oldestKey);
    }

    const s=settingsMgr.settings,mode=this.profile.mode,snapshot=this.input.snapshot(performance.now(),mode);
    const hasClutch=['MTC','H'].includes(mode);
    const clutch=hasClutch?this.travel.clutch:0;
    let buttons=snapshot.buttons;
    let extended=snapshot.extended;
    // Gear mode byte for bridge (AT=1, MT=2, MTC=3, H=4)
    const gearModes={AT:1,MT:2,MTC:3,H:4};
    const gearMode=gearModes[mode]||0;
    // Clutch from pedal threshold
    if(clutch>=s.clutchThreshold)buttons|=BUTTONS.CLUTCH;
    // --- Mode-specific button/extended handling ---
    // Transmission action indices in extended bits
    const TRANSMISSION_MASK=0x3FFn; // bits 0-9 (gear1-6, reverse, park, drive, neutral)
    if(mode==='AT'){
      // AT: no clutch; manual gears 1-6 (bits 0-5) are cleared, but explicit direct Xbox B/X/LB buttons remain intact!
      if(!this.input.held?.has('xboxLB'))buttons&=~BUTTONS.CLUTCH;
      if(!this.input.held?.has('xboxB'))buttons&=~BUTTONS.SHIFT_UP;
      if(!this.input.held?.has('xboxX'))buttons&=~BUTTONS.SHIFT_DOWN;
      extended&=~0x3Fn;
    }else if(mode==='MT'){
      // MT: shift up/down in primary buttons only, no clutch, no gear in extended
      if(!this.input.held?.has('xboxLB'))buttons&=~BUTTONS.CLUTCH;
      extended&=~TRANSMISSION_MASK;
    }else if(mode==='MTC'){
      // MTC: shift up/down + clutch, no H-pattern gear extended bits
      extended&=~TRANSMISSION_MASK;
    }else if(mode==='H'){
      // H-pattern: gear1-6 + reverse go via extended bits, clutch pedal active
      // Clear non-H transmission bits (park, drive, neutral = indices 7,8,9)
      if(!this.input.held?.has('xboxB'))buttons&=~BUTTONS.SHIFT_UP;
      if(!this.input.held?.has('xboxX'))buttons&=~BUTTONS.SHIFT_DOWN;
      extended&=~((1n<<7n)|(1n<<8n)|(1n<<9n));
    }
    const cal=settingsMgr.calibration||{centerOffsetDeg:0};
    const steerMode=this.activeSteerMode?.()||'wheel';
    const steerCtrl=this.activeSteerControl?.()||this.wheel;
    const rawSteerAngle=steerCtrl?.currentAngle||0;
    const correctedAngle=steerMode==='wheel'?(rawSteerAngle-(cal.centerOffsetDeg||0)):rawSteerAngle;
    const steerDeadzone=steerMode==='wheel'?s.steeringDeadzone:0;
    const steerOutside=steerMode==='wheel'?(s.steeringOutside??1.0):1.0;
    const steerCurve=steerMode==='wheel'?s.steeringCurve:1;
    const pedalLow=s.pedalDeadzone??0.01;
    const pedalHigh=s.pedalOutside??0.99;
    const pedalExp=s.pedalCurve??1.0;
    const state=neutral?{}:{buttons,extended,clutch:Math.round(clutch*255),gearMode,
      steering:normalizeSteering(correctedAngle,{maxAngleDeg:this.profile.range/2,deadzone:steerDeadzone,upperSaturation:steerOutside,curveExponent:steerCurve,invert:Boolean(s.steeringInvert)}),
      brake:normalizePedal(this.travel.brake,{lowerDeadzone:pedalLow,upperSaturation:pedalHigh,curveExponent:pedalExp}),
      throttle:normalizePedal(this.travel.throttle,{lowerDeadzone:pedalLow,upperSaturation:pedalHigh,curveExponent:pedalExp})};
    const prevSeq=this.sequence;
    this.sequence=(this.sequence+1)&255;
    if(this.sequence<prevSeq){
      this.sequenceCycle++;
    }
    state.sequence=this.sequence;
    for(const frame of encodeSnapshot(state))this.ws.send(frame);
    this.lastSendTime=performance.now();
    this.input.notifyTransmitted?.(snapshot,this.lastSendTime);
    const pendingEntry=neutral
      ?{active:new Set(),pulseIds:[],sessionEpoch:this.sessionEpoch,sequenceCycle:this.sequenceCycle,enqueuedAt:performance.now()}
      :{...snapshot,sessionEpoch:this.sessionEpoch,sequenceCycle:this.sequenceCycle,enqueuedAt:performance.now()};
    this.pending.set(this.sequence,pendingEntry);
  }
  loop(){
    requestAnimationFrame(()=>this.loop());
    const now=performance.now();
    const steerMode=this.activeSteerMode();
    const steerCtrl=this.activeSteerControl();
    steerCtrl.update(now);
    if(steerMode==='wheel')this.wheel.draw();
    const rounded=steerMode==='wheel'
      ?Math.round(steerCtrl.currentAngle)
      :Math.round((steerCtrl.currentAngle/Math.max(1,(this.profile.range||360)/2))*100);
    if(rounded!==this.lastAngle){
      this.lastAngle=rounded;
      if(this.angleOutput)this.angleOutput.textContent=steerMode==='wheel'?(rounded+'°'):((rounded>0?'+':'')+rounded+'%');
    }
    const preSendBuffered=this.ws?.bufferedAmount||0;
    const interval=1000/settingsMgr.settings.sendRateHz;
    const jitterTolerance=Math.min(4.5,interval*0.28);
    if(!this.nextSend||now>=this.nextSend-jitterTolerance){
      if(!this.nextSend||now-this.nextSend>interval*1.5)this.nextSend=now+interval;
      else this.nextSend=Math.max(now+interval*0.5,this.nextSend+interval);
      this.sendStateFrame();
    }
    if(now-this.stats.start>=1000){
      this.stats.hz=Math.round(this.stats.count*1000/(now-this.stats.start));
      if(this.diagnosticsOutput){
        const queueInfo=this.pending.size>1?` · Hàng đợi: ${this.pending.size}`:'';
        const bpInfo=preSendBuffered>24?` · Đệm: ${preSendBuffered}B`:'';
        this.diagnosticsOutput.textContent=this.stats.hz+' Hz · '+this.stats.count+' gói được nhận / chu kỳ'+queueInfo+bpInfo;
      }
      this.stats.count=0;
      this.stats.start=now;
    }
  }
  _layoutEndpoint(){
    if(typeof location!=='undefined'&&location.origin&&/^https?:\/\//i.test(location.origin)){
      return location.origin+'/api/layout';
    }
    const host=this.host();
    return (location.protocol==='https:'?'https://':'http://')+host+'/api/layout';
  }
  saveLayoutToReceiver({silent=false}={}){
    // Never store network-specific receiverHost inside portable layout settings!
    const portableSettings=settingsMgr.exportPortableSettings();
    const payload={
      layouts:this.layoutEditor.layouts,
      settings:portableSettings,
      settingsUpdatedAt:settingsMgr.updatedAt||Date.now(),
      profiles:settingsMgr.getProfiles(),
      activeGameId:this.profile?.gameId||'generic',
      selection:$('selection')?.value||this.serverStatus?.selection||'auto',
      updatedAt:Date.now()
    };
    const endpoint=this._layoutEndpoint();
    fetch(endpoint,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload)
    }).then(res=>{
      if(res.ok)return res.json();
      throw new Error(`HTTP ${res.status}`);
    }).then(res=>{
      if(res.success&&!silent){
        this.notify('Bố cục & hồ sơ đã lưu thành công lên máy tính!');
      }
    }).catch(()=>{
      if(this.ws?.readyState===1){
        this.send({type:'save_layout',payload});
        if(!silent)this.notify('Bố cục đã được đồng bộ lên máy tính!');
      }else if(!silent){
        this.notify('Đã lưu trên điện thoại (sẽ đồng bộ khi kết nối máy tính).');
      }
    });
  }
  async loadLayoutFromReceiver({silent=false}={}){
    if(!silent)this.notify('Đang tải giao diện & hồ sơ từ máy tính…');
    try{
      let data=null;
      const endpoint=this._layoutEndpoint();
      try{
        const res=await fetch(endpoint+'?t='+Date.now(),{cache:'no-store'});
        if(res.ok){
          const json=await res.json();
          if(json.success&&json.data){
            data=json.data;
          }
        }
      }catch(e){
        console.warn('[App] HTTP fetch /api/layout failed:',e.message);
      }
      if(!data&&this.ws?.readyState===1){
        this.send({type:'get_layout'});
        return;
      }
      if(data){
        this.applyDownloadedLayout(data,{silent});
      }else if(!silent){
        this.notify('Chưa có gói giao diện nào được lưu trên máy tính.');
      }
    }catch(err){
      if(!silent)this.notify('Lỗi tải giao diện: '+err.message);
    }
  }
  applyDownloadedLayout(data,{silent=false}={}){
    if(!data)return;
    const rawLayouts=data.layouts||(data.widgets||data.items?{[this.profile.gameId||'generic']:data}:null);
    if(rawLayouts&&typeof rawLayouts==='object'){
      const merged={...this.layoutEditor.layouts};
      for(const [k,v] of Object.entries(rawLayouts)){
        if(v&&typeof v==='object'&&Array.isArray(v.items)){
          merged[k]=v;
        }
      }
      const curId=this.profile?.gameId||'generic';
      const preferredKey=
        (merged[curId]?.customized?curId:null)||
        (data.activeGameId&&merged[data.activeGameId]?.customized?data.activeGameId:null)||
        Object.keys(rawLayouts).find(k=>rawLayouts[k]?.customized)||
        (data.activeGameId&&merged[data.activeGameId]?data.activeGameId:Object.keys(rawLayouts)[0]);
      if(preferredKey&&merged[preferredKey]&&(!merged[curId]||!merged[curId].customized)){
        merged[curId]=JSON.parse(JSON.stringify(merged[preferredKey]));
      }
      this.layoutEditor.layouts=merged;
      this.layoutEditor.save(false);
    }
    if(data.settings&&typeof data.settings==='object'){
      // Preserve current network host so switching Wi-Fi never gets poisoned by an old IP!
      const currentHost=settingsMgr.settings.receiverHost;
      const {receiverHost:_ignoredOldHost,...safeSettings}=data.settings;
      settingsMgr.saveSettings({...safeSettings,receiverHost:currentHost},{updatedAt:data.settingsUpdatedAt||Date.now()});
      this.syncSettings();
    }
    if(data.profiles&&typeof data.profiles==='object'){
      settingsMgr.saveProfiles(data.profiles);
      const targetId=(data.activeGameId&&data.profiles[data.activeGameId])?data.activeGameId:this.profile.gameId;
      const savedActive=data.profiles[targetId];
      if(savedActive){
        this.profile=createProfile(targetId,savedActive);
        this.input.setMode(this.profile.mode);
        this.setSteerRange(this.profile.range);
        this.layoutEditor.useProfile(this.profile.gameId,this.profile.backend);
        this.syncSteerInputModeUI();
        $('profile-name').textContent=this.profile.name;
        $('mode-badge').textContent=this.profile.mode;
        if($('wheel-range'))$('wheel-range').textContent=this.profile.range+'°';
        if($('game'))$('game').value=this.profile.gameId;
        this.populateModes();
        if($('mode'))$('mode').value=this.profile.mode;
        if($('backend'))$('backend').value=this.profile.backend;
        if($('range'))$('range').value=this.profile.range;
        if($('range-label'))$('range-label').textContent=this.profile.range+'°';
        if($('selection')&&data.selection)$('selection').value=data.selection;
        this.updateBinding();
        if(this.authenticated&&this.ws?.readyState===1){
          this.send({type:'profile',selection:data.selection||$('selection')?.value||'auto',gameId:this.profile.gameId,profile:this.profile});
        }
      }
    }
    this.renderControls();
    if(this.layoutEditor.editing){
      this.layoutEditor.updateAdjuster();
    }
    if(!silent){
      this.notify('Đã tải và khôi phục giao diện & hồ sơ từ máy tính!');
    }
    const layoutStatus=$('layout-status');
    if(layoutStatus){
      layoutStatus.textContent='Đã khôi phục bố cục từ máy tính!';
    }
  }
}
if(typeof window!=='undefined'&&typeof document!=='undefined'){
  installViewportLock();
  window.app=new ControllerApp();
  if('serviceWorker' in navigator){
    let reloading=false;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(reloading)return;
      reloading=true;
      if(!window.app?.armed)location.reload();
    });
    navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>reg.update?.().catch(()=>{})).catch(()=>{});
  }
}
export {ControllerApp};
