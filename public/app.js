const socket=io();
let roomCode=null, myId=null, state=null, isHost=false, lastDice=null;
const $=id=>document.getElementById(id);
const lobby=$("lobby"),roomView=$("room"),gameView=$("game");
function show(view){[lobby,roomView,gameView].forEach(x=>x.classList.add("hidden"));view.classList.remove("hidden")}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function name(){return $("playerName").value.trim()||"O‘yinchi"}
function enter(data,host=false){roomCode=data.code;state=data.state;isHost=host;show(roomView);$("roomCodeLabel").textContent=roomCode;$("bigCode").textContent=roomCode;renderRoom()}
function renderRoom(){if(!state)return;$("playerCount").textContent=`${state.players.length}/4`;$("playersList").innerHTML=state.players.map((p,i)=>`<div class="player-row"><div class="avatar" style="background:${p.color}">${p.name[0].toUpperCase()}</div><div><b>${esc(p.name)}</b><small>${i===0?"Xona egasi":"O‘yinchi"} · ${p.connected===false?"Aloqa uzilgan":"Tayyor"}</small></div></div>`).join("");$("hostControls").classList.toggle("hidden",!isHost);$("startBtn").disabled=state.players.length<2}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("createBtn").onclick=()=>socket.emit("createRoom",{name:name(),mapId:$("mapChoice").value},r=>{if(!r.ok)return $("lobbyError").textContent=r.error;myId=socket.id;enter(r,true)});
$("joinBtn").onclick=()=>{const code=$("roomCode").value.trim().toUpperCase();socket.emit("joinRoom",{code,name:name()},r=>{if(!r.ok)return $("lobbyError").textContent=r.error;myId=socket.id;enter(r,false)})};
$("roomCode").oninput=e=>e.target.value=e.target.value.toUpperCase();
$("copyBtn").onclick=()=>{navigator.clipboard?.writeText(roomCode);toast("Xona kodi nusxalandi: "+roomCode)};
$("startBtn").onclick=()=>socket.emit("startGame",{code:roomCode},r=>{if(!r?.ok)toast(r?.error||"Boshlab bo‘lmadi")});
$("rollBtn").onclick=()=>socket.emit("roll",{code:roomCode});
$("rulesBtn").onclick=()=>$("rulesModal").classList.remove("hidden");
$("closeRules").onclick=()=>$("rulesModal").classList.add("hidden");
$("rulesModal").onclick=e=>{if(e.target===$("rulesModal"))$("rulesModal").classList.add("hidden")};
socket.on("state",s=>{state=s;if(!roomCode||s.code!==roomCode)return;if(s.started){show(gameView);renderGame()}else{show(roomView);renderRoom()}});
function boardGrid(){
 const cells={};let n=0;
 // clockwise perimeter: bottom left to bottom right, right side upward, top right to top left, left side downward
 for(let c=0;c<=10;c++)cells[`${10}-${c}`]=n++;
 for(let r=9;r>=0;r--)cells[`${r}-10`]=n++;
 for(let c=9;c>=0;c--)cells[`0-${c}`]=n++;
 for(let r=1;r<=9;r++)cells[`${r}-0`]=n++;
 return cells;
}
function renderBoard(){
 const grid=$("board"),coords=boardGrid(),tiles=Array(40);
 Object.entries(coords).forEach(([pos,index])=>{const sq=state.board[index],owner=state.owners[index],players=state.players.filter(p=>p.pos===index&&!p.bankrupt);
 const tile=document.createElement("div");tile.className="tile"+([0,10,20,30].includes(index)?" corner":"");
 tile.style.gridRow=pos.split("-")[0]*1+1;tile.style.gridColumn=pos.split("-")[1]*1+1;
 const stripe=sq.color?`<div class="stripe" style="background:${sq.color}"></div>`:"";
 const icon=sq.type==="start"?"➜":sq.type==="tax"?"％":sq.type==="rail"?"🚉":sq.type==="utility"?"⚡":sq.type==="chance"?"?":sq.type==="chest"?"▣":sq.type==="jail"?"🔒":sq.type==="parking"?"🅿":sq.type==="gotojail"?"🚔":"";
 tile.innerHTML=`${stripe}<div class="tile-name">${icon} ${esc(sq.name)}</div>${sq.price?`<div class="tile-price">${sq.price}</div>`:""}<div class="tokens">${players.map(p=>`<span class="token" style="background:${p.color}" title="${esc(p.name)}"></span>`).join("")}</div>`;
 if(owner){const op=state.players.find(p=>p.id===owner);tile.style.outline=`2px solid ${op?.color||"#777"}`;tile.style.outlineOffset="-2px"}
 grid.appendChild(tile);
 });
}
function renderGame(){
 $("gameRoomCode").textContent="ROOM "+roomCode; $("boardSignature").textContent=state.mapId==="classic"?"CLASSIC MONOPOLY":"MIRGIYOSOV.A";
 renderBoard();
 const current=state.players[state.current],mine=current?.id===socket.id;
 $("turnLabel").textContent=current?`Navbat: ${current.name}`:"O‘yin tugadi";
 $("currentPlayer").textContent=current?.name||"—";$("currentCash").textContent="$"+(current?.cash??0).toLocaleString("en-US");
 $("rollBtn").disabled=!mine||!!state.pending||!!state.winner||current?.bankrupt;
 $("centerStatus").textContent=state.winner?`G‘olib: ${state.players.find(p=>p.id===state.winner)?.name}`:state.pending?"Mulk bo‘yicha qaror kutilmoqda":`${current?.name||""} yurishi`;
 $("gamePlayers").innerHTML=state.players.map(p=>`<div class="mini-player"><span><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${p.color};margin-right:7px"></i>${esc(p.name)} ${p.id===current?.id?"◀":""}</span><span class="money">${p.cash.toLocaleString("uz-UZ")}</span></div>`).join("");
 $("gameLog").innerHTML=state.log.slice().reverse().map(x=>`<div class="log-item">${esc(x)}</div>`).join("");
 const area=$("actionArea");area.innerHTML="";
 if(state.pending?.player===socket.id){
   const q=state.pending,sq=state.board[q.index];area.innerHTML=`<div style="font-size:11px;color:#b8c4dc;margin-top:12px">${esc(sq.name)} — ${q.price} UZS</div><div class="action-buttons"><button class="buy" id="buyBtn">Sotib olish</button><button class="skip" id="skipBtn">O‘tkazish</button></div>`;
   $("buyBtn").onclick=()=>socket.emit("buy",{code:roomCode},r=>{if(!r?.ok)toast(r?.error||"Xatolik")});
   $("skipBtn").onclick=()=>socket.emit("skipBuy",{code:roomCode});
 }
 if(state.winner){$("rollBtn").disabled=true;area.innerHTML=`<div style="color:#50dcb9;margin-top:12px;font-weight:700">🏆 O‘yin yakunlandi!</div>`}
 $("diceDisplay").innerHTML=lastDice||"⚄ <span>⚄</span>";
}
socket.on("connect",()=>{});
socket.on("disconnect",()=>toast("Server bilan aloqa uzildi."));
