import {app,BrowserWindow,ipcMain,Menu,nativeImage,shell,Tray} from 'electron';
import path from 'node:path';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {spawn,execFile} from 'node:child_process';
import QRCode from 'qrcode';
import {createGatewayServer} from '../gateway/src/index.js';
import {RECEIVER_PORT,prepareReceiverPort} from './port-manager.js';
import {DEFAULT_VJOY_CONFIG,detectDrivers,evaluateDriverGate,installDriver,applyVJoyConfig,openVJoyConfigurator} from './driver-manager.js';
import {getWifiState,connectWifi} from './wifi-manager.js';
import {createUpdateManager} from './update-manager.js';
const directory=typeof __dirname!=='undefined'?__dirname:path.dirname(fileURLToPath(import.meta.url));
let window=null,tray=null,traySignature='',normalBounds=null,instance=null,bridge=null,poll=null,pinTimer=null,pinRenewDebounce=null,quitting=false,selectedAddress=null,networkSignature='',pairingUpdate=null,networkSelectionManual=false,updateManager=null;
const desktopPrefs={minimizeToTray:true,alwaysOnTop:false,compactMode:false};
const state={url:'',nonce:'------',expiresAt:0,qrDataUrl:'',port:RECEIVER_PORT,bridgeStatus:{status:'starting'},runtime:null,devices:[],controllerConnected:false,pipeConnected:false};
const emit=(event,data)=>{if(window&&!window.isDestroyed())window.webContents.send(event,data);};

function prefsFile(){return path.join(app.getPath('userData'),'desktop-prefs.json');}
function loadDesktopPrefs(){
  try{
    const saved=JSON.parse(fs.readFileSync(prefsFile(),'utf8'));
    if(saved&&typeof saved==='object'){
      if(typeof saved.minimizeToTray==='boolean')desktopPrefs.minimizeToTray=saved.minimizeToTray;
      if(typeof saved.alwaysOnTop==='boolean')desktopPrefs.alwaysOnTop=saved.alwaysOnTop;
    }
  }catch{}
}
function saveDesktopPrefs(){
  try{
    fs.mkdirSync(app.getPath('userData'),{recursive:true});
    fs.writeFileSync(prefsFile(),JSON.stringify({minimizeToTray:desktopPrefs.minimizeToTray,alwaysOnTop:desktopPrefs.alwaysOnTop}),'utf8');
  }catch{}
}
function restoreAndFocusWindow(){
  if(!window||window.isDestroyed())return;
  if(!window.isVisible())window.show();
  if(window.isMinimized())window.restore();
  window.focus();
}
function applyCompactMode(enabled){
  desktopPrefs.compactMode=Boolean(enabled);
  if(!window||window.isDestroyed())return {...desktopPrefs};
  if(desktopPrefs.compactMode){
    if(!window.isMaximized()&&!window.isMinimized()){
      normalBounds=window.getBounds();
    }
    window.setMinimumSize(360,170);
    window.setSize(450,236);
    if(desktopPrefs.alwaysOnTop)window.setAlwaysOnTop(true,'floating');
  }else{
    window.setAlwaysOnTop(false);
    window.setMinimumSize(680,520);
    if(normalBounds&&normalBounds.width>=680&&normalBounds.height>=520){
      window.setBounds(normalBounds);
    }else{
      window.setSize(1120,820);
    }
  }
  emit('desktop-prefs',{...desktopPrefs});
  return {...desktopPrefs};
}
function updateTrayMenu(force=false){
  if(!tray)return;
  const r=state.runtime;
  const connected=Boolean(state.controllerConnected);
  const connText=connected?(r?.armed?'Đang kết nối · Đang lái':'Đã kết nối · Chờ Bắt đầu'):'Chưa có điện thoại kết nối';
  const profText=r?.profile?.name?`${r.profile.name} (${r.bridge?.backend==='vjoy'?'vJoy':'Xbox'})`:'Đang khởi tạo';
  const sig=`${connText}|${profText}|${desktopPrefs.compactMode}|${desktopPrefs.alwaysOnTop}`;
  if(!force&&sig===traySignature)return;
  traySignature=sig;
  tray.setToolTip(`Wheel Receiver — ${connText}`);
  tray.setContextMenu(Menu.buildFromTemplate([
    {label:`Trạng thái: ${connText}`,enabled:false},
    {label:`Hồ sơ: ${profText}`,enabled:false},
    {type:'separator'},
    {label:'Mở cửa sổ Wheel Receiver',click:()=>restoreAndFocusWindow()},
    {label:desktopPrefs.compactMode?'Mở rộng cửa sổ đầy đủ':'Thu gọn mini HUD',click:()=>{restoreAndFocusWindow();applyCompactMode(!desktopPrefs.compactMode);}},
    {label:'Tạm dừng điều khiển',enabled:Boolean(r?.armed),click:()=>instance?.gateway.pause('Tạm dừng từ khay hệ thống')},
    {type:'separator'},
    {label:'Thoát hoàn toàn',click:()=>{quitting=true;app.quit();}}
  ]));
}
function spawnBridge(){
  const published=path.resolve(directory,'../bridge/publish/Bridge.exe');
  const packaged=path.join(process.resourcesPath,'bridge/Bridge.exe');
  const exe=app.isPackaged?packaged:published;
  const mock=process.env.WHEEL_MOCK==='1'?['--mock']:[];
  const child=bridge=fs.existsSync(exe)?spawn(exe,mock,{windowsHide:true,stdio:['ignore','pipe','pipe']}):
    spawn('dotnet',['run','--project',path.resolve(directory,'../bridge/Bridge/Bridge.csproj'),'--',...mock],{windowsHide:true,stdio:['ignore','pipe','pipe']});
  state.bridgeStatus={status:'starting'};child.stdout.on('data',d=>emit('bridge-log',d.toString().trim()));
  child.stderr.on('data',d=>emit('bridge-log',d.toString().trim()));
  child.on('error',e=>{state.bridgeStatus={status:'error',message:e.message};emit('server-error',{message:e.message});});
  child.on('exit',()=>{if(bridge===child){bridge=null;state.bridgeStatus={status:'stopped'};}});
}
async function updatePairing(newPin=false){
  if(!instance)return;
  const networks=instance.runtime.status().networks;
  const usable=networks.filter(n=>n.usable!==false);
  const selected=usable.find(n=>n.address===selectedAddress)||usable.find(n=>n.usbVerified)||usable.find(n=>n.kind==='wifi')||usable.find(n=>n.kind==='lan')||null;
  selectedAddress=selected?.address||null;state.ip=selectedAddress;state.network=selected;
  state.url=selected?'http://'+selected.address+':'+state.port:'';
  const usb=networks.filter(n=>n.usbVerified);
  state.usbStatus=usb.some(n=>n.usable)?'Đã phát hiện mạng USB dữ liệu. QR đang ưu tiên adapter USB.':usb.length?'Đã thấy adapter USB nhưng chưa nhận được IP. Hãy bật USB tethering/Personal Hotspot và chờ vài giây.':'Chưa thấy adapter mạng USB. Cáp phải hỗ trợ dữ liệu và điện thoại phải bật chia sẻ mạng qua USB.';
  if(newPin)Object.assign(state,instance.pairing.generateNonce());
  state.qrDataUrl=selected?await QRCode.toDataURL(state.url+'/#pin='+state.nonce,{width:280,margin:2,errorCorrectionLevel:'H'}):'';
  emit('server-ready',state);
}
function handlers(){
  ipcMain.handle('get-server-info',()=>state);
  ipcMain.handle('refresh-pin',async()=>{await updatePairing(true);return state;});
  ipcMain.handle('get-runtime',()=>instance?.gateway.status());
  ipcMain.handle('get-controller-settings',()=>{
    const st=instance?.gateway.status();
    return st?{controllerSettings:st.controllerSettings,settingsRevision:st.settingsRevision,settingsUpdatedAt:st.settingsUpdatedAt}:null;
  });
  ipcMain.handle('save-controller-settings',(_event,payload={})=>{
    if(!instance?.gateway)return null;
    const isPatchObj=payload&&typeof payload==='object'&&('settings' in payload||'reset' in payload);
    const settingsPatch=isPatchObj?(payload.settings||{}):(payload||{});
    const res=instance.gateway.setControllerSettings(settingsPatch,{reset:Boolean(isPatchObj&&payload.reset)});
    state.runtime=instance.gateway.status();
    const {qrDataUrl:_omitted,...pollPayload}=state;
    emit('runtime-state',pollPayload);
    return {...res,runtime:state.runtime};
  });
  ipcMain.handle('set-profile',(_event,value)=>{
    if(instance.gateway.status().armed)throw new Error('Tạm ngưng điều khiển trước khi đổi profile.');
    instance.runtime.choose(value);return instance.gateway.status();
  });
  ipcMain.handle('pause',()=>instance?.gateway.pause('Tạm ngưng từ Receiver'));
  ipcMain.handle('apply-profile',()=>instance?.gateway.configure());
  ipcMain.handle('select-network',async(_event,address)=>{
    const selected=instance.runtime.status().networks.find(n=>n.address===address);
    if(!selected||selected.usable===false)throw new Error('Adapter chưa có địa chỉ IP khả dụng. Bật tethering/Personal Hotspot rồi làm mới.');
    instance.gateway.pause('Đổi adapter kết nối');selectedAddress=address;networkSelectionManual=true;await updatePairing(true);return state;
  });
  ipcMain.handle('refresh-networks',async()=>{networkSelectionManual=false;selectedAddress=null;await instance.runtime.refreshNetworks();await updatePairing(false);return state;});
  ipcMain.handle('open-controller',()=>state.url?shell.openExternal(state.url):Promise.reject(new Error('Chưa có địa chỉ mạng khả dụng.')));
  ipcMain.handle('revoke-device',(_event,id)=>{instance.pairing.revokeDevice(id);return instance.pairing.list();});
  ipcMain.handle('restart-bridge',()=>{
    instance?.gateway.pause('Đang khởi động lại bridge');
    const old=bridge;if(old){old.once('exit',spawnBridge);old.kill();}else spawnBridge();
  });
  const driverDirs=()=>({
    bundledDriversDir:app.isPackaged?path.join(process.resourcesPath,'drivers'):path.resolve(directory,'drivers'),
    userDriversDir:path.join(app.getPath('userData'),'drivers')
  });
  const queryDrivers=async()=>{
    const rt=instance?.gateway.status();
    const drivers=await detectDrivers({...driverDirs(),bridge:rt?.bridge});
    const gate=evaluateDriverGate(drivers,rt?.profile?.backend||'xinput');
    return {drivers,gate,defaultVJoy:DEFAULT_VJOY_CONFIG};
  };
  const stopBridgeAndWait=async(reason='Tạm dừng Bridge để cấu hình driver')=>{
    instance?.gateway.pause(reason);
    const old=bridge;
    if(!old)return;
    bridge=null;
    state.bridgeStatus={status:'stopped'};
    await new Promise(resolve=>{
      let done=false;
      const finish=()=>{if(!done){done=true;resolve();}};
      const timer=setTimeout(finish,2500);
      old.once('exit',()=>{clearTimeout(timer);finish();});
      try{old.kill();}catch{clearTimeout(timer);finish();}
    });
    await new Promise(r=>setTimeout(r,350));
  };
  const runWithBridgePaused=async(reason,fn)=>{
    await stopBridgeAndWait(reason);
    try{
      return await fn();
    }finally{
      spawnBridge();
      await new Promise(r=>setTimeout(r,1500));
    }
  };
  ipcMain.handle('get-driver-status',queryDrivers);
  ipcMain.handle('install-driver',async(_event,{id,overwrite=false}={})=>{
    const res=await runWithBridgePaused('Tạm dừng Bridge để cài đặt driver',()=>
      installDriver(id,{...driverDirs(),overwrite,onProgress:p=>emit('driver-progress',p)})
    );
    const status=await queryDrivers();
    return {...res,...status};
  });
  ipcMain.handle('configure-vjoy',async(_event,config)=>{
    const res=await runWithBridgePaused('Tạm dừng Bridge để cấu hình vJoy',()=>
      applyVJoyConfig(config,{onProgress:p=>emit('driver-progress',p)})
    );
    const status=await queryDrivers();
    return {...res,...status};
  });
  ipcMain.handle('reset-vjoy-default',async()=>{
    const res=await runWithBridgePaused('Tạm dừng Bridge để áp thiết lập chuẩn vJoy',()=>
      applyVJoyConfig(DEFAULT_VJOY_CONFIG,{onProgress:p=>emit('driver-progress',p)})
    );
    const status=await queryDrivers();
    return {...res,...status};
  });
  ipcMain.handle('open-vjoy-conf',()=>openVJoyConfigurator());
  ipcMain.handle('get-wifi-state',()=>getWifiState());
  ipcMain.handle('connect-wifi',async(_event,ssid)=>{
    const res=await connectWifi(ssid);
    setTimeout(async()=>{
      try{
        networkSelectionManual=false;selectedAddress=null;
        await instance?.runtime.refreshNetworks();
        await updatePairing(false);
      }catch{}
    },2500);
    return res;
  });
  ipcMain.handle('open-wifi-settings',()=>shell.openExternal('ms-settings:network-wifi'));
  ipcMain.handle('get-update-state',()=>updateManager?.getState()||null);
  ipcMain.handle('check-for-updates',()=>updateManager?.checkForUpdates({manual:true})||null);
  ipcMain.handle('download-update',()=>updateManager?.downloadUpdate()||null);
  ipcMain.handle('install-update',()=>updateManager?.installAndRestart()||null);
  ipcMain.handle('get-desktop-prefs',()=>({...desktopPrefs,hasTray:Boolean(tray)}));
  ipcMain.handle('set-desktop-prefs',(_event,patch={})=>{
    if(typeof patch.minimizeToTray==='boolean')desktopPrefs.minimizeToTray=patch.minimizeToTray;
    if(typeof patch.alwaysOnTop==='boolean'){
      desktopPrefs.alwaysOnTop=patch.alwaysOnTop;
      if(window&&!window.isDestroyed()&&desktopPrefs.compactMode){
        window.setAlwaysOnTop(desktopPrefs.alwaysOnTop,'floating');
      }
    }
    saveDesktopPrefs();
    updateTrayMenu(true);
    emit('desktop-prefs',{...desktopPrefs,hasTray:Boolean(tray)});
    return {...desktopPrefs,hasTray:Boolean(tray)};
  });
  ipcMain.handle('set-compact-mode',(_event,enabled)=>applyCompactMode(enabled));
  ipcMain.handle('hide-to-tray',()=>{
    if(!window||window.isDestroyed())return false;
    if(tray){window.hide();return true;}
    window.minimize();
    return false;
  });
  ipcMain.handle('minimize-window',()=>{
    if(window&&!window.isDestroyed())window.minimize();
    return true;
  });
  ipcMain.handle('quit-app',()=>{quitting=true;app.quit();});
  ipcMain.handle('firewall-help',()=>new Promise(resolve=>{
    execFile('powershell.exe',['-NoProfile','-NonInteractive','-Command',
      "$name='Wheel Receiver Dedicated Port 32178'; $rules=@(Get-NetFirewallRule -DisplayName $name -ErrorAction SilentlyContinue); if($rules.Count){$rules | Set-NetFirewallRule -Enabled True -Profile Private,Public -Direction Inbound -Action Allow -ErrorAction Stop; $rules | Get-NetFirewallPortFilter | Set-NetFirewallPortFilter -Protocol TCP -LocalPort 32178 -ErrorAction Stop}else{New-NetFirewallRule -DisplayName $name -Direction Inbound -LocalPort 32178 -Protocol TCP -Action Allow -Profile Private,Public -RemoteAddress LocalSubnet -ErrorAction Stop | Out-Null}"],
      {windowsHide:true},err=>resolve(err?'Vui lòng chạy Wheel Receiver bằng quyền Quản trị viên (Run as Administrator) để cấp quyền tường lửa.':'Đã cấp quyền tường lửa cho mạng nội bộ & USB thành công.'));
  }));
}
async function start(){
  handlers();
  const updateConfigPath=app.isPackaged?path.join(process.resourcesPath,'update-config.json'):path.resolve(directory,'update-config.json');
  updateManager=createUpdateManager({
    app,
    configPath:updateConfigPath,
    onStateChange:updState=>{
      if(updateManager?.isBlockingUpdate()){
        instance?.gateway.pause('Yêu cầu cập nhật phần mềm mới để tiếp tục sử dụng');
      }
      emit('update-state',updState);
    },
    onBeforeInstall:async()=>{
      quitting=true;
      clearInterval(poll);
      clearTimeout(pinTimer);
      clearTimeout(pinRenewDebounce);
      updateManager?.stopAutoCheck();
      try{await instance?.close();}catch{}
      const old=bridge;
      if(old){
        bridge=null;
        await new Promise(resolve=>{
          let done=false;
          const finish=()=>{if(!done){done=true;resolve();}};
          const timer=setTimeout(finish,2000);
          old.once('exit',()=>{clearTimeout(timer);finish();});
          try{old.kill();}catch{clearTimeout(timer);finish();}
        });
      }
    }
  });
  loadDesktopPrefs();
  const iconPath=path.join(directory,'assets/icon.ico');
  const fallbackIcon=path.join(directory,'assets/icon.png');
  const resolvedIcon=fs.existsSync(iconPath)?iconPath:fs.existsSync(fallbackIcon)?fallbackIcon:undefined;
  window=new BrowserWindow({
    width:1120,height:820,minWidth:680,minHeight:520,backgroundColor:'#131719',
    icon:resolvedIcon,
    webPreferences:{preload:path.join(directory,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true}
  });
  window.setMenuBarVisibility(false);
  window.on('close',event=>{
    if(!quitting&&desktopPrefs.minimizeToTray&&tray){
      event.preventDefault();
      window.hide();
    }
  });
  if(resolvedIcon){
    try{
      const img=nativeImage.createFromPath(resolvedIcon);
      if(!img.isEmpty()){
        tray=new Tray(img);
        tray.on('click',()=>restoreAndFocusWindow());
        tray.on('double-click',()=>restoreAndFocusWindow());
        updateTrayMenu(true);
      }
    }catch{}
  }
  await window.loadFile(path.join(directory,'renderer/index.html'));
  emit('desktop-prefs',{...desktopPrefs,hasTray:Boolean(tray)});
  spawnBridge();
  instance=createGatewayServer({detect:true,dataDir:path.join(app.getPath('userData'),'wheel'),
    discoverScript:app.isPackaged?path.join(process.resourcesPath,'scripts/discover.ps1'):path.resolve(directory,'../gateway/src/discover.ps1'),
    publicDir:path.resolve(directory,'../controller-web/public'),packagesDir:path.resolve(directory,'../../packages')});
  const requestedPort=Number(process.env.PORT),port=Number.isInteger(requestedPort)&&requestedPort>=1024&&requestedPort<=65535?requestedPort:RECEIVER_PORT;
  const prepared=await prepareReceiverPort(port);state.port=port;
  if(prepared.released)emit('server-error',{message:`Đã đóng Wheel Receiver cũ đang giữ cổng ${port}.`});
  await new Promise((resolve,reject)=>{instance.server.once('error',reject);instance.server.listen(port,'0.0.0.0',()=>{instance.server.removeListener('error',reject);resolve();});});
  state.runtime=instance.gateway.status();state.devices=instance.pairing.list();
  const schedulePinRenewal=()=>{
    clearTimeout(pinTimer);
    if(quitting)return;
    const msLeft=Math.max(1500,(state.expiresAt||0)-Date.now()+200);
    pinTimer=setTimeout(()=>{
      if(Date.now()<(state.expiresAt||0)-500){schedulePinRenewal();return;}
      if(!pairingUpdate)pairingUpdate=updatePairing(true).catch(e=>emit('server-error',{message:e.message})).finally(()=>{pairingUpdate=null;schedulePinRenewal();});
      else schedulePinRenewal();
    },msLeft);
  };
  const triggerImmediatePinRenewal=(delayMs=350)=>{
    clearTimeout(pinRenewDebounce);
    if(quitting)return;
    pinRenewDebounce=setTimeout(()=>{
      if(!pairingUpdate)pairingUpdate=updatePairing(true).catch(e=>emit('server-error',{message:e.message})).finally(()=>{pairingUpdate=null;schedulePinRenewal();});
    },delayMs);
  };
  instance.pairing.on('nonce-consumed',()=>triggerImmediatePinRenewal(350));
  instance.pairing.on('nonce-expired',()=>triggerImmediatePinRenewal(100));
  await updatePairing(true);
  schedulePinRenewal();
  updateManager?.startAutoCheck();
  networkSignature=JSON.stringify(instance.runtime.status().networks);
  let lastInputEmitTime=0,inputThrottleTimer=null;
  const shouldUpdateUi=()=>Boolean(window&&!window.isDestroyed()&&window.isVisible()&&!window.isMinimized());
  instance.pipeClient.on('input',input=>{
    if(!shouldUpdateUi())return;
    const now=Date.now();
    if(now-lastInputEmitTime>=50){
      lastInputEmitTime=now;
      if(inputThrottleTimer){clearTimeout(inputThrottleTimer);inputThrottleTimer=null;}
      emit('input-state',input);
    }else if(!inputThrottleTimer){
      inputThrottleTimer=setTimeout(()=>{
        inputThrottleTimer=null;
        if(!shouldUpdateUi())return;
        lastInputEmitTime=Date.now();
        emit('input-state',instance.pipeClient.lastFrame);
      },50);
    }
  });
  const syncAndPushRuntimeState=(forceEmit=false)=>{
    if(!instance||quitting)return;
    state.runtime=instance.gateway.status();
    state.devices=instance.pairing.list();
    state.pipeConnected=instance.pipeClient.isConnected;
    state.controllerConnected=instance.gateway.hasActiveController;
    state.bridgeStatus={status:state.runtime.bridge.ready?'running':'error',message:state.runtime.bridge.error||state.runtime.bridge.backend};
    updateTrayMenu(false);
    if(forceEmit||shouldUpdateUi()){
      const {qrDataUrl:_omitted,...pollPayload}=state;
      emit('runtime-state',pollPayload);
    }
  };
  instance.gateway.on?.('controller-change',()=>syncAndPushRuntimeState(true));
  instance.pipeClient.on('connected',()=>syncAndPushRuntimeState(true));
  instance.pipeClient.on('disconnected',()=>syncAndPushRuntimeState(true));
  window.on('show',()=>syncAndPushRuntimeState(true));
  window.on('restore',()=>syncAndPushRuntimeState(true));
  window.on('focus',()=>syncAndPushRuntimeState(true));
  poll=setInterval(()=>{
    if(instance.pairing.currentNonce&&Date.now()>=instance.pairing.nonceExpiresAt){
      triggerImmediatePinRenewal(50);
    }
    const rtNetworks=instance.gateway.status().networks;
    const signature=JSON.stringify(rtNetworks);
    if(signature!==networkSignature){
      networkSignature=signature;const current=rtNetworks.find(n=>n.address===selectedAddress),usb=rtNetworks.find(n=>n.usbVerified&&n.usable!==false);
      if(!networkSelectionManual&&usb&&current?.address!==usb.address)selectedAddress=usb.address;
      else if(!current||current.usable===false){selectedAddress=null;networkSelectionManual=false;}
      if(!pairingUpdate)pairingUpdate=updatePairing(false).catch(e=>emit('server-error',{message:e.message})).finally(()=>pairingUpdate=null);
    }
    syncAndPushRuntimeState(false);
  },500);
}
if(!app.requestSingleInstanceLock())app.quit();
else{
  app.on('second-instance',()=>{restoreAndFocusWindow();});
  app.whenReady().then(start).catch(e=>emit('server-error',{message:e.message}));
  app.on('before-quit',event=>{
    if(quitting)return;event.preventDefault();quitting=true;clearInterval(poll);clearTimeout(pinTimer);clearTimeout(pinRenewDebounce);updateManager?.stopAutoCheck();
    try{tray?.destroy();tray=null;}catch{}
    Promise.resolve(instance?.close()).finally(()=>{setTimeout(()=>{bridge?.kill();app.exit(0);},200);});
  });
  app.on('window-all-closed',()=>{if(quitting||!tray)app.quit();});
}
