let user_nick_name_debounce = documenter.debounce(function(){
  let el = $("label[name='nick'] input[name='nick']")
  let value = el.value;
  console.log(value)
  Route.api({api:"/!api/public/usernickavailable",data:{nick:value}}).then(response=>{
    el.parent.attr("status",response.status)
  })
})