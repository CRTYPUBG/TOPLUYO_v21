window.addEventListener('message', function(event) {
  if(!Components.IsTrustedMessage(event)) return
  if(!event.data || event.data.action!="<share") return
  $("[send-post-textarea]").value += event.data.data
})