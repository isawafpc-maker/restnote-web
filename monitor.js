const encode = value => new TextEncoder().encode(value);
const decode64 = value => Uint8Array.from(atob(value), c=>c.charCodeAt(0));
const base64 = value => btoa(String.fromCharCode(...new Uint8Array(value)));
const url64 = value => base64(value).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
export const normalize = value => value.replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)&15))
  .toUpperCase().replace(/[^A-Z0-9!@#+$%]/g,"").slice(0,6);

async function keys(secret) {
  if (!/^[0-9a-f]{32}$/.test(secret)) throw Error("code");
  const sign = await crypto.subtle.importKey("raw",encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign","verify"]);
  const raw = await crypto.subtle.sign("HMAC",sign,encode("encryption"));
  const aes = await crypto.subtle.importKey("raw",raw,"AES-CBC",false,["decrypt"]);
  return {sign,aes};
}

// Store only non-exportable CryptoKeys, never the code or raw control key.
function vault(id, value) {
  return new Promise((resolve,reject)=>{
    const request = indexedDB.open("restnote.iphone.v1",1);
    request.onupgradeneeded=()=>request.result.createObjectStore("devices");
    request.onerror=()=>reject(Error("storage"));
    request.onsuccess=()=>{
      const db=request.result;
      const tx=db.transaction("devices",value===undefined?"readonly":"readwrite");
      const store=tx.objectStore("devices");
      const op=value===undefined?store.get(id):value===null?store.delete(id):store.put(value,id);
      tx.oncomplete=()=>{db.close();resolve(op.result);};
      tx.onabort=()=>{db.close();reject(Error("storage"));};
    };
  });
}
export const forgetMonitor=id=>vault(id,null);

export async function exchange(send,code) {
  if(!/^(?=.*[A-Z])(?=.*[2-9])(?=.*[!@#])[A-HJ-NP-Z2-9!@#]{6}$/.test(code)) throw Error("code");
  const rsa=await crypto.subtle.generateKey({name:"RSA-OAEP",modulusLength:2048,
    publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},false,["encrypt","decrypt"]);
  const {n}=await crypto.subtle.exportKey("jwk",rsa.publicKey);
  const modulus=n.replaceAll("-","+").replaceAll("_","/")+"==";
  const {ready}=await send({path:"/pc/pair",auth:"Pair "+code+" "+modulus});
  const bytes=await crypto.subtle.decrypt({name:"RSA-OAEP"},rsa.privateKey,decode64(ready));
  const credential=new TextDecoder().decode(bytes);
  if(!/^online\/[0-9a-f]{32}$/.test(credential)) throw Error("pair");
  return keys(credential.slice(7));
}

export async function query(send, code, command, offer="") {
  const {sign:key,aes} = typeof code==="string"?await keys(code.split("/").pop().trim().toLowerCase()):code;
  if(!/^(snapshot|live|end\/[0-9a-f]{32}|rtc\/[0-9a-f]{64})$/.test(command)) throw Error("command");
  const path = "/pc/"+command+"/"+Math.floor(Date.now()/1000)+"/"+crypto.randomUUID().replaceAll("-","");
  const auth = "Monitor "+base64(await crypto.subtle.sign("HMAC",key,encode("POST "+path)));
  const {payload,tag} = await send({path,auth:offer?auth+" "+offer:auth});
  if (!await crypto.subtle.verify("HMAC",key,decode64(tag),encode("response "+path+" "+payload))) throw Error("invalid");
  const bytes = decode64(payload);
  const plain = await crypto.subtle.decrypt({name:"AES-CBC",iv:bytes.slice(0,16)},aes,bytes.slice(16));
  return JSON.parse(new TextDecoder().decode(plain));
}

// Each destructive action needs fresh platform user verification, even on an unlocked screen.
const challenge = ()=>crypto.getRandomValues(new Uint8Array(32));
async function enroll(name) {
  const passkey=await navigator.credentials.create({publicKey:{
    challenge:challenge(),rp:{name:"RestNote",id:location.hostname},
    user:{id:challenge(),name:"RestNote · "+name,displayName:name},
    pubKeyCredParams:[{type:"public-key",alg:-7}],
    authenticatorSelection:{authenticatorAttachment:"platform",userVerification:"required",residentKey:"preferred"},
    timeout:60000,attestation:"none"
  }});
  const spki=passkey.response.getPublicKey();
  const publicKey=await crypto.subtle.importKey("spki",spki,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
  return {id:passkey.rawId,publicKey};
}

function signatureBytes(buffer) {
  const src=new Uint8Array(buffer), out=new Uint8Array(64);
  if(src[0]!==48 || src[1]!==src.length-2) throw Error("signature");
  let i=2;
  for(const offset of [0,32]) {
    if(src[i++]!==2) throw Error("signature");
    const length=src[i++];
    if(!length || length>33 || i+length>src.length || (length===33 && src[i]!==0)) throw Error("signature");
    const part=src.slice(i+(length===33?1:0),i+length);
    out.set(part,offset+32-part.length);
    i+=length;
  }
  if(i!==src.length) throw Error("signature");
  return out;
}

async function verify(passkey) {
  const nonce=challenge();
  const assertion=await navigator.credentials.get({publicKey:{
    challenge:nonce,rpId:location.hostname,userVerification:"required",timeout:45000,
    allowCredentials:[{id:passkey.id,type:"public-key",transports:["internal"]}]
  }});
  const {authenticatorData,clientDataJSON,signature}=assertion.response;
  const client=JSON.parse(new TextDecoder().decode(clientDataJSON));
  const data=new Uint8Array(authenticatorData);
  const rp=new Uint8Array(await crypto.subtle.digest("SHA-256",encode(location.hostname)));
  if(base64(assertion.rawId)!==base64(passkey.id) || client.origin!==location.origin ||
     client.type!=="webauthn.get" || client.challenge!==url64(nonce) || client.crossOrigin ||
     (data[32]&5)!==5 || !rp.every((v,i)=>v===data[i])) throw Error("verification");
  const hash=new Uint8Array(await crypto.subtle.digest("SHA-256",clientDataJSON));
  const signed=new Uint8Array(data.length+hash.length);
  signed.set(data); signed.set(hash,data.length);
  if(!await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},passkey.publicKey,signatureBytes(signature),signed))
    throw Error("verification");
}

// The signed offer contains no client addresses. Windows returns a sealed,
// private host-only answer. Each LAN request keeps the same MAC and replay checks.
function localTransport(online) {
  let peer,channel,retry=0,closed=false;
  const waiting=new Map();
  function reset() {
    const old=peer;
    peer=channel=null;
    old?.close();
    for(const item of waiting.values()) item.reject(Error("Local channel closed"));
    waiting.clear();
    retry=Date.now()+30000;
  }
  async function connect(record) {
    if(closed || peer || Date.now()<retry || !globalThis.RTCPeerConnection || document.hidden) return;
    let pc;
    try {
      pc=peer=new RTCPeerConnection({iceServers:[]});
      const dc=pc.createDataChannel("restnote-v1");
      const failed=()=>{if(peer===pc) reset();};
      dc.onclose=dc.onerror=failed;
      pc.oniceconnectionstatechange=()=>{
        if(["failed","closed","disconnected"].includes(pc.iceConnectionState)) failed();
      };
      dc.onopen=()=>{if(peer===pc) channel=dc;};
      dc.onmessage=e=>{
        if(peer!==pc || typeof e.data!=="string") return;
        const id=e.data.slice(0,32),item=waiting.get(id);
        if(!item) return;
        item.body+=e.data.slice(33);
        if(item.body.length>1048576) return failed();
        if(e.data[32]===".") {
          try {item.resolve(JSON.parse(item.body));waiting.delete(id);}
          catch {failed();}
        }
      };
      const offer=await pc.createOffer();
      if(peer!==pc) return;
      await pc.setLocalDescription(offer);
      const text=base64(encode(offer.sdp.replace(/^a=(candidate:.*|end-of-candidates)\r?\n/gm,"")));
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",encode(text))),x=>x.toString(16).padStart(2,"0")).join("");
      if(peer!==pc) return;
      const response=await query(online,record,"rtc/"+hash,text);
      if(peer!==pc) return;
      const sdp=atob(response.answer);
      const hosts=sdp.split(/\r?\n/).filter(line=>line.startsWith("a=candidate:"));
      if(!hosts.length || !hosts.every(line=>/^\S+ [12] udp \d+ (?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)[\d.]+ \d+ typ host\b/i.test(line))) throw Error("LAN only");
      await pc.setRemoteDescription({type:"answer",sdp});
      setTimeout(()=>{if(peer===pc && !channel) reset();},6000);
    } catch { if(peer===pc || !pc) reset(); }
  }
  async function request(record,command) {
    const dc=channel;
    if(dc?.readyState==="open") {
      let sent=false;
      try {
        const data=await query(({path,auth})=>new Promise((resolve,reject)=>{
          const id=path.slice(-32);
          const timer=setTimeout(()=>{waiting.delete(id);reject(Error("timeout"));},5000);
          waiting.set(id,{body:"",resolve:value=>{clearTimeout(timer);resolve(value);},
            reject:error=>{clearTimeout(timer);reject(error);}});
          if(dc!==channel) return reject(Error("changed"));
          dc.send(path+" "+auth);
          sent=true;
        }),record,command);
        return {...data,local:true};
      } catch(error) {
        if(dc===channel) reset();
        if(sent && command.startsWith("end/")) throw error;
      }
    }
    const data=await query(online,record,command);
    if(!command.startsWith("end/")) void connect(record);
    return {...data,local:false};
  }
  return {request,close(){closed=true;reset();}};
}

export function openMonitor(computer,ar,send,make) {
  const transport=localTransport(send);
  const l=(en,arabic)=>ar?arabic:en;
  const dialog=make("dialog","","pc-monitor");
  const heading=make("div","","computer");
  const close=make("button",l("Close","إغلاق"),"quiet");
  const title=make("h2",computer.name);
  title.dir="auto";
  close.onclick=()=>dialog.close();
  heading.append(title,close);
  const instructions=make("p",l("On Windows, open PC health → Pair iPhone. Enter the six characters within 3 minutes.",
    "من «صحة الكمبيوتر» على ويندوز اختار «ربط iPhone». اكتب رمز التحكم المكوّن من ٦ خانات خلال ٣ دقائق."));
  const form=make("form");
  const input=make("input");
  input.dir="ltr";
  input.className="control-code";
  input.autocomplete="one-time-code";
  input.autocapitalize="characters";
  input.spellcheck=false;
  input.placeholder=l("Control code","رمز التحكم");
  input.setAttribute("aria-label",input.placeholder);
  input.oninput=()=>{input.value=normalize(input.value);};
  const refresh=make("button",l("Connect","اتصال"));
  const status=make("p");
  status.setAttribute("role","status");
  const body=make("div");
  const forget=make("button",l("Forget control on this iPhone","نسيان التحكم على هذا الآيفون"),"quiet");
  const lock=make("button",l("Enable End Task with a passkey","تفعيل إنهاء المهام بمفتاح مرور"),"quiet");

  let record, busy=false, expires=0, lastFull=0, nextRead=0, reading=false, generation=0, stale=false;
  const rows=new Map(),stats=make("div"),table=make("div"),count=make("h3"),list=make("details");
  const header=make("div","","task-cols task-head");
  header.dir="ltr";
  for(const title of [l("Program","البرنامج"),"CPU","RAM","GPU"]) header.append(make("span",title));
  body.hidden=true;
  body.append(stats,count,header,table,list);
  function controls() {
    input.hidden=instructions.hidden=!!record;
    refresh.textContent=record?l("Refresh","تحديث"):l("Connect","اتصال");
    refresh.disabled=input.disabled=forget.disabled=lock.disabled=busy;
    forget.hidden=!record;
    lock.hidden=!record || !!record.passkey;
    for(const button of body.querySelectorAll(".end-task"))
      button.disabled=busy || !record?.passkey || Date.now()>=expires;
  }
  function render({health:h,apps,services,local}) {

    const info=make("div","","pc-meta");
    info.append(make("strong",h.machine),make("small",l("Internet","إنترنت")+" · "+new Date().toLocaleTimeString(ar?"ar-EG":"en",{hour:"2-digit",minute:"2-digit"})));
    const meters=make("div","","meters");
    meters.dir="ltr";
    for(const [name,value] of [["CPU",h.cpu],["RAM",h.ram],["GPU",h.gpu]]) {
      const tile=make("div");
      tile.append(make("small",name),make("strong",Number.isFinite(value)&&value>=0?value+"%":"—"));
      meters.append(tile);
    }
    const disks=make("section","","disks");
    disks.append(make("h3",l("Storage","مساحة التخزين")));
    for(const drive of h.drives??[{name:h.disk,freeGB:h.freeGB}]) {
      const row=make("div","","pc-meta");
      const name=make("strong",drive.name);
      name.dir="ltr";
      const value=make("span",drive.freeGB+" GB "+l("free","متاح")+(drive.totalGB?l(" of "," من ")+drive.totalGB+" GB":""));
      row.append(name,value);
      disks.append(row);
      if(drive.totalGB>0){
        const bar=make("progress");
        bar.setAttribute("aria-label",drive.name+" "+l("used","المستخدم"));
        bar.max=drive.totalGB;
        bar.value=Math.max(0,drive.totalGB-drive.freeGB);
        if(drive.freeGB<drive.totalGB*.1) bar.className="low";
        disks.append(bar);
      }
    }
    stats.replaceChildren(info,meters,disks);
    info.lastChild.dataset.route=local?"local":"internet";
    info.lastChild.textContent=(local?l("Local","محلي · Local"):l("Internet","إنترنت · Internet"))+" · "+new Date().toLocaleTimeString(ar?"ar-EG":"en",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
    count.textContent=l("Open apps","البرامج المفتوحة")+" · "+apps.length;
    const seen=new Set();
    const pct=n=>Number.isFinite(n)&&n>=0?n.toFixed(1)+"%":"—";
    for(const app of apps) {
      const key=app.pid+"|"+app.name;
      seen.add(key);
      let row=rows.get(key);
      if(!row) {
        row=make("article","","task-row");
        row.dir="ltr";
        const line=make("div","","task-name");
        const icon=make("span",app.name.slice(0,1).toUpperCase(),"task-icon");
        const title=make("strong",app.name);
        const stop=make("button",l("End task","إنهاء المهمة"),"quiet end-task");
        stop.setAttribute("aria-label",l("End ","إنهاء ")+app.name);
        line.append(icon,title,stop);
        const numbers=make("div","","task-cols");
        const cpu=make("span"),ram=make("span"),gpu=make("span");
        numbers.append(make("small","PID "+app.pid+" "),cpu,ram,gpu);
        row.append(line,numbers);
        row.parts={icon,stop,cpu,ram,gpu};
        rows.set(key,row);
        table.append(row);
      }
      const {icon,stop,cpu,ram,gpu}=row.parts;
      if(app.icon && !icon.firstChild?.tagName && /^[a-zA-Z0-9+/]+=*$/.test(app.icon)) {
        const img=make("img");
        img.alt="";img.width=26;img.height=26;
        img.src="data:image/png;base64,"+app.icon;
        icon.replaceChildren(img);
      }
      cpu.textContent=pct(app.cpu);
      gpu.textContent=pct(app.gpu);
      const mb=app.ram??app.mb;
      ram.textContent=mb>=1024?(mb/1024).toFixed(1)+" GB":Math.round(mb)+" MB";
      cpu.classList.toggle("hot",app.cpu>=80);
      gpu.classList.toggle("hot",app.gpu>=80);
      stop.hidden=!app.id;
      if(app.id) {
        stop.onclick=async()=>{
          if(busy || !record?.passkey || Date.now()>=expires) return;
          if(!confirm(h.machine+"\n"+app.name+" · PID "+app.pid+"\n"+l("End task? Unsaved work may be lost.","إنهاء المهمة؟ ممكن تفقد التعديلات غير المحفوظة."))) return;
          busy=true; controls(); dialog.scrollTop=0;
          try {
            await verify(record.passkey);
            if(!dialog.open) return;
            if(Date.now()>=expires) { status.textContent=l("Refresh before ending a task.","حدّث القائمة قبل الإنهاء."); return; }
            await run("end/"+app.id);
          } catch { status.textContent=l("Verification cancelled or failed. No command sent.","لم يكتمل التحقق. لم يُرسل أمر إنهاء."); }
          finally { busy=false; controls(); }
        };
      }
    }
    for(const [key,row] of rows) if(!seen.has(key)){row.remove();rows.delete(key);}
    if(services) {
      lastFull=Date.now();
      const previous=list.querySelector("input");
      const term=previous?.value??"";
      if(!list.open || !previous) {
        list.replaceChildren(make("summary",l("Windows services","خدمات ويندوز")+" · "+services.length));
        if(!services.length) list.append(make("p",l("Services unavailable","الخدمات غير متاحة")));
        else {
          const filter=make("input");
          filter.value=term;
          filter.placeholder=l("Search services","بحث في الخدمات");
          const lines=make("div");
          lines.dir="ltr";
          const show=()=>lines.replaceChildren(...services.filter(line=>line.toLowerCase().includes(filter.value.toLowerCase())).map(line=>make("p",line)));
          filter.oninput=show;
          list.ontoggle=()=>{if(list.open) show();};
          list.append(filter,lines);
          if(list.open) show();
        }
      }
    }
    body.hidden=false;
    expires=Date.now()+50000;
    nextRead=Date.now()+3000;
    controls();
  }
  async function tick() {
    if(!dialog.open || document.hidden || busy || reading || !record || !lastFull || Date.now()<nextRead) return;
    const version=generation;
    reading=true;
    try {
      const data=await transport.request(record,Date.now()-lastFull>45000?"snapshot":"live");
      if(dialog.open && !busy && version===generation) {
        render(data);
        if(stale) status.textContent="";
        stale=false;
      }
    } catch {
      if(!busy && version===generation) {
        stale=true;
        nextRead=Date.now()+6000;
        status.textContent=l("Showing last readings. Reconnecting…","آخر قراءات متاحة. جارٍ إعادة الاتصال…");
      }
    } finally {reading=false;}
  }
  async function run(command="snapshot") {
    generation++;
    let outcome="";
    busy=true;controls();
    status.textContent=l("Connecting…","جارٍ الاتصال…");
    try {
      if(!record) {
        const fresh=await exchange(send,normalize(input.value));
        await vault(computer.id,fresh);
        record=fresh;
        input.value="";
      }
      if(!dialog.open) return;
      if(command!=="snapshot") {
        expires=0;
        const result=await transport.request(record,command);
        outcome=result.ended?l("Task ended.","تم إنهاء البرنامج."):l("Task expired or denied.","انتهت المهلة أو رُفض الإنهاء.");
        status.textContent=outcome;
        if(!dialog.open) return;
      }
      const data=await transport.request(record,"snapshot");
      if(!dialog.open) return;
      render(data);
      status.textContent=outcome;
    } catch(error) {
      expires=0;
      status.textContent=outcome?outcome+" "+l("Refresh failed.","تعذّر تحديث القائمة."):
        command!=="snapshot"?l("Result unknown. Refresh before retrying.","النتيجة غير مؤكدة. حدّث القائمة قبل إعادة المحاولة."):
        error.message==="storage"?l("Allow website storage and retry.","اسمح بتخزين بيانات الموقع وأعد المحاولة."):
        !record?l("Check the iPhone control code and connection.","راجع رمز تحكم الآيفون والاتصال بالإنترنت."):
        l("Check Windows and refresh. If access was revoked, forget control and pair again.","راجع اتصال ويندوز واضغط تحديث. لو ألغيت الصلاحية، اختار نسيان التحكم واربط من جديد.");
    } finally {busy=false;controls();}
  }
  lock.onclick=async()=>{
    busy=true;controls();
    try {
      const passkey=await enroll(computer.name);
      const updated={...record,passkey};
      await vault(computer.id,updated);
      record=updated;
      status.textContent=l("Passkey enabled.","تم تفعيل مفتاح المرور.");
      if(dialog.open && Date.now()>=expires) await run();
    } catch { status.textContent=l("Passkey unavailable. Check your screen lock and passkey settings.","تعذّر إنشاء مفتاح مرور. راجع قفل الشاشة وإعدادات مفاتيح المرور."); }
    finally {busy=false;controls();}
  };
  forget.onclick=async()=>{
    if(!confirm(l("Forget control here? Revoke iPhone access on Windows before pairing again.","نسيان التحكم؟ ألغِ ربط الآيفون من ويندوز قبل الربط مرة تانية."))) return;
    try { await forgetMonitor(computer.id); dialog.close(); }
    catch {status.textContent=l("Could not clear access.","تعذّر مسح الصلاحية.");}
  };
  form.onsubmit=e=>{e.preventDefault(); if(!busy) void run();};
  form.append(input,refresh);
  dialog.append(heading,instructions,form,status,lock,body,forget);
  dialog.setAttribute("aria-label",computer.name);
  document.body.append(dialog);
  busy=true;controls();dialog.showModal();
  document.addEventListener("visibilitychange",tick);
  const timer=setInterval(()=>{
    void tick();
    if(!busy && expires && Date.now()>=expires) {
      expires=0;controls();
      status.textContent=l("Refresh to update readings and enable End Task.","حدّث القراءات لتفعيل إنهاء المهام.");
    }
  },1000);
  dialog.onclose=()=>{transport.close();document.removeEventListener("visibilitychange",tick);clearInterval(timer);dialog.remove();};
  vault(computer.id).then(stored=>{
    if(!dialog.open) return;
    record=stored;
    busy=false;controls();
    if(record) void run();
  }).catch(()=>{status.textContent=l("Website storage unavailable.","تخزين بيانات الموقع غير متاح.");});
}
