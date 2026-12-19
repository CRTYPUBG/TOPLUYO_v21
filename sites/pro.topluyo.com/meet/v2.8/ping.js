

function Ping(){
  Object.values(MESSAGE.$$users).map(e=>{
    e.ping_start = performance.now()
    MESSAGE.up("<signal/direct/"+e.hash, {type:"ping"} )
  })
}
MESSAGE.on(">signal/broadcast",function(data){
  if(data.data.type=="ping"){
    MESSAGE.up("<signal/direct/"+data.user.hash, {type:"pong"} )
  }
  if(data.data.type=="pong"){
    MESSAGE.$$users[data.user.hash].ping_time = parseInt(performance.now() - MESSAGE.$$users[data.user.hash].ping_start)
    $Base.set("users",MESSAGE.$$users)
    MESSAGE.log.push({type:"ping_result",data:MESSAGE.$$users[data.user.hash].ping_time +"("+ data.user.name+")" })
  }
})

//Ping();
//setInterval(Ping,5000)