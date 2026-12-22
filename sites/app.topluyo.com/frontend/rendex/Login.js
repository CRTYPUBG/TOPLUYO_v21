documenter.on("ready",function(){

  // ref yoksa "null" string'i yazma; varsa yaz, yoksa temizle (number input "null" hatasini onler).
  var ref = (new URLSearchParams(location.search)).get("ref")
  if (ref && ref !== "null") localStorage.setItem("ref", ref)
  else localStorage.removeItem("ref")
  if (localStorage.getItem("ref") === "null") localStorage.removeItem("ref")


  if( (new URLSearchParams(location.search)).get("auth")=="token" ){
    let iframe = documenter.render('<iframe src="https://auth.topluyo.com/token-bridge" style="position:fixed;left:50%;top:50%;width:400px;height:300px;max-width:90%;max-height:90%;transform:translate(-50%,-50%);border-radius:1em;display:none;"></iframe>')
    document.body.append(iframe)
  }

  if( (new URLSearchParams(location.search)).get("action")=="verify-email-code" ){
    let code = (new URLSearchParams(location.search)).get("code")
    Route.api({api:"/!api/user/register/verify",data:{code:code}}).then(e=>{
      if(e.status=="success"){
        //GET TOKEN SAVE
                setTimeout(e=>{
          window.location="/"  
        },1000)
      }else{
        documenter.alert.status(e)
      }
    })
    //window.location="/"
  }

})

window.addEventListener("message", (event) => {
  if (event.origin !== "https://auth.topluyo.com") return;
  if (event.data.type === "AUTH_TOKEN") {
    const token = event.data.token;

    window.location="/"
  }
});