//@ Sort Text Channels
Sortable(
  ".left-menu [visible-channel-1]",
  ".left-menu [visible-channel-1] [channel-type='1'],.left-menu [visible-channel-1] [channel-type='0']",
  ".left-menu [visible-channel-1] [channel-type='1'],.left-menu [visible-channel-1] [channel-type='0']",
  //"[visible-channel-1] [channel-type='1'] [channel-sort-icon],[visible-channel-1] [channel-type='0'] [channel-sort-icon]",
function(els){
  let channel_ids = els.map(e=>e.getAttribute("channel-id")).join(",")
  let group_id = $Group.id
  Route.api({"api":"/!api/channel/sort",data:{channel_ids,group_id}})
  els.map((e,i)=>{ e.style.setProperty("--order",i) })
},function(e){
  if(window.innerWidth<480) return false
  if(e.composedPath().some(e=> e instanceof HTMLElement && e.matches("[menu-settings]"))) return false
  return document.body.getAttribute("permission-channel")=="1"
})

//@ Sort App Channels
Sortable(
  ".left-menu [visible-channel-10]",
  ".left-menu [visible-channel-10] [channel-type='10'],.left-menu [visible-channel-10] [channel-type='20'],.left-menu [visible-channel-10] [channel-type='-20']",
  ".left-menu [visible-channel-10] [channel-type='10'],.left-menu [visible-channel-10] [channel-type='20'],.left-menu [visible-channel-10] [channel-type='-20']",
  //"[visible-channel-1] [channel-type='1'] [channel-sort-icon],[visible-channel-1] [channel-type='0'] [channel-sort-icon]",
function(els){
  let channel_ids = els.map(e=>e.getAttribute("channel-id")).join(",")
  let group_id = $Group.id
  Route.api({"api":"/!api/channel/sort",data:{channel_ids,group_id}})
  els.map((e,i)=>{ e.style.setProperty("--order",i) })
},function(e){
  if(window.innerWidth<480) return false
  if(e.composedPath().some(e=> e instanceof HTMLElement && e.matches("[menu-settings]"))) return false
  return document.body.getAttribute("permission-channel")=="1"
})


//@ Sort Voice Channels
Sortable(
  ".left-menu [visible-channel-2]",
  ".left-menu [visible-channel-2] [channel-type='2']",
  ".left-menu [visible-channel-2] [channel-type='2']",
  //"[visible-channel-1] [channel-type='1'] [channel-sort-icon],[visible-channel-1] [channel-type='0'] [channel-sort-icon]",
function(els){
  let channel_ids = els.map(e=>e.getAttribute("channel-id")).join(",")
  let group_id = $Group.id
  Route.api({"api":"/!api/channel/sort",data:{channel_ids,group_id}})
  els.map((e,i)=>{ e.style.setProperty("--order",i) })
},function(e){
  if(window.innerWidth<480) return false
  if(e.composedPath().some(e=> e instanceof HTMLElement && e.matches("[menu-settings]"))) return false
  return document.body.getAttribute("permission-channel")=="1"
})





//@ Sort Groups
Sortable(
  ".group-list",
  ".group-list .group",
  ".group-list .group",
  function (els){
    let group_ids = els.map(e=>e.getAttribute("group-id")).join(",")
    Route.api({"api":"/!api/group/sort",data:{group_ids}})
    els.map((e,i)=>{ e.style.setProperty("--order",i) })
  },function(e){
    if(window.innerWidth<480) return false
  }
)



function order(arr,key="order"){
  return arr.sort((a,b)=>a[key]>b[key]?1:-1)
}