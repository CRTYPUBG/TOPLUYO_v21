function UsersWindow(){
  let _ = "<div flex-y gap>"

  for(let u of MESSAGE.$users){
    _ += `<div session-id="${u.id}" user-id="${u.userID}" flex-x center gap>
      <img src="${u.image}" style="width: 3em;height: 3em;border-radius: 10%;object-fit: cover;">
      <div flex-y style="width:50%">
        <div user-select>${u.name}</div>
        <div user-select muted>@${u.nick} #${u.userID}</div>
      </div>
      <space></space>
      <div flex-x gap muted>
        <div button style="background:red;color:white;${ MESSAGE.user.userID==u.userID ? "display:none":"" }" down kick="${u.userID}">Odadan At</div>
        <!--
          <div button style="background:red;color:white;" down>Engelle</div>
          <div button style="background:red;color:white;" down>Bildir</div>
        -->
      </div>
    </div>`
  }

  _ += "</div>"
  return _
}

documenter.on("click","[kick]",function(){
  let userID = BigInt(this.getAttribute("kick"))
  let sessionIDS = MESSAGE.$users.filter(e=>e.userID==userID)
  sessionIDS.map(e=>{
    MESSAGE.up("<signal/kick", JSON.parse(stringify({source:e.id,data:parseInt(userID)})) )
  })
})