
MESSAGE.on(">signal/room",function(){
  document.getElementById('users').innerHTML = Object.values(MESSAGE.$$users).map(user=>{
    let user_image = user.image
    let user_id    = user.id
    let user_name  = user.name
    let user_nick  = user.nick
    let user_ping  = user.ping_time
    let user_is_friend = user.is_friend
    return `<div tabindex="0" user ice-state="${$Base.get("#ice-state:"+user.id)}" base-ice-state="#ice-state:${user_id}" style='order:${MESSAGE.id == user_id ? "-1" : Absolute(user_id)};'>
      <div style="display:flex;flex-direction:row;align-items:center;" user-is-friend="${user_is_friend}" user-volume base-on="#${user_id}#microphone#volume" base-call="this.style.setProperty('--volume',\$Base.get('#${user_id}#microphone#volume') )">
        <img src="${user_image}" style="width:2.25em;height:2.25em;border-radius:100%;object-fit:cover;">
        <!--<div space style="padding-left:.5em;text-decoration:${user_id==MESSAGE.id?'underline':''}">@${user_nick}</div>
        <div style="opacity:.7;" \$html='users.${user_id}.ping_time'>(${user_ping?user_ping:'∞'})</div>-->
      </div>
      <div class="soundbar-parent" style="${ MESSAGE.id == user_id ? "display:none":"" }">
        <input type="range" class="soundbar" input-level="${user_id},${user.userID},microphone" min="0" max="2" value="${localStorage.getItem("#"+user.userID+"#microphone#level") || 1}" step="0.01" />
      </div>
    </div>`
  }).join("")


})

const Absolute = function (any) {
  if (typeof any === "number") {
    return String(Math.abs(any));
  }

  if (typeof any === "bigint") {
    return String(any < 0n ? -any : any);
  }

  return String(any);
};


//@ Ses Değişim Merkezi
documenter.on("input",".soundbar",function(){
//  let session_id = this.getAttribute("session-id")
//  let user_user_id = this.getAttribute("user-id")
//  $Base.set("#"+user_id+"#microphone#level",this.value)
//  localStorage.setItem("#"+user_user_id+"#microphone#level",this.value)
})

documenter.on("input","[input-level]",function(){
  let session_id = this.getAttribute("input-level").split(",")[0]
  let user_id    = this.getAttribute("input-level").split(",")[1]
  let type       = this.getAttribute("input-level").split(",")[2]
  $Base.set("#"+session_id+"#"+type+"#level",this.value)
  localStorage.setItem("#"+user_id+"#"+type+"#level",this.value)
})