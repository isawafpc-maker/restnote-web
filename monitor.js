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

export async function query(send, code, command) {
  const {sign:key,aes} = typeof code==="string"?await keys(code.split("/").pop().trim().toLowerCase()):code;
  if(!/^(snapshot|end\/[0-9a-f]{32})$/.test(command)) throw Error("command");
  const path = "/pc/"+command+"/"+Math.floor(Date.now()/1000)+"/"+crypto.randomUUID().replaceAll("-","");
  const auth = "Monitor "+base64(await crypto.subtle.sign("HMAC",key,encode("POST "+path)));
  const {payload,tag} = await send({path,auth});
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

export function openMonitor(computer,ar,send,make) {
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
  let record, busy=false, expires=0;
  function controls() {
    input.hidden=instructions.hidden=!!record;
    refresh.textContent=record?l("Refresh","تحديث"):l("Connect","اتصال");
    refresh.disabled=input.disabled=forget.disabled=lock.disabled=busy;
    forget.hidden=!record;
    lock.hidden=!record || !!record.passkey;
    for(const button of body.querySelectorAll(".end-task"))
      button.disabled=busy || !record?.passkey || Date.now()>=expires;
  }
  function render({health:h,apps,services}) {
    body.replaceChildren();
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
    body.append(info,meters,disks,make("h3",l("Open apps","البرامج المفتوحة")+" · "+apps.length));
    for(const app of apps.sort((a,b)=>b.mb-a.mb)) {
      const row=make("article","","computer");
      const name=make("div");
      name.dir="ltr";
      name.append(make("strong",app.name),make("small","PID "+app.pid+" · "+app.mb+" MB"));
      row.append(name);
      if(app.id) {
        const stop=make("button",l("End task","إنهاء المهمة"),"quiet end-task");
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
        row.append(stop);
      }
      body.append(row);
    }
    const list=make("details");
    list.append(make("summary",l("Windows services","خدمات ويندوز")+" · "+services.length));
    if(!services.length) list.append(make("p",l("Services unavailable","الخدمات غير متاحة")));
    else {
      const filter=make("input");
      filter.placeholder=l("Search services","بحث في الخدمات");
      const lines=make("div");
      lines.dir="ltr";
      const show=()=>lines.replaceChildren(...services.filter(line=>line.toLowerCase().includes(filter.value.toLowerCase())).map(line=>make("p",line)));
      filter.oninput=show;
      list.ontoggle=()=>{if(list.open) show();};
      list.append(filter,lines);
    }
    body.append(list);
    expires=Date.now()+50000;
  }
  async function run(command="snapshot") {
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
        const result=await query(send,record,command);
        outcome=result.ended?l("Task ended.","تم إنهاء البرنامج."):l("Task expired or denied.","انتهت المهلة أو رُفض الإنهاء.");
        status.textContent=outcome;
        if(!dialog.open) return;
      }
      const data=await query(send,record,"snapshot");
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
  const timer=setInterval(()=>{
    if(!busy && expires && Date.now()>=expires) {
      expires=0;controls();
      status.textContent=l("Refresh to update readings and enable End Task.","حدّث القراءات لتفعيل إنهاء المهام.");
    }
  },1000);
  dialog.onclose=()=>{clearInterval(timer);dialog.remove();};
  vault(computer.id).then(stored=>{
    if(!dialog.open) return;
    record=stored;
    busy=false;controls();
    if(record) void run();
  }).catch(()=>{status.textContent=l("Website storage unavailable.","تخزين بيانات الموقع غير متاح.");});
}
