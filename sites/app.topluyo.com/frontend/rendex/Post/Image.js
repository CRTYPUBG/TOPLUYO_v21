window.addEventListener('message', function(event) {
  if(event.data.action=="<share"){
    $("[send-post-textarea]").value += event.data.data
  }
})