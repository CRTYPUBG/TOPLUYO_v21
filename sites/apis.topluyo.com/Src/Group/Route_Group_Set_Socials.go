/*
Set social accounts group by group_id
{
  "social_instagram" : "nick",
  "social_x" : "nick",
  "social_youtube" : "nick",
  "social_tiktok" : "nick",
  "social_kick" : "nick",
  "social_twitch" : "nick",
  "social_github" : "nick",
  "social_steam" : "url",
  "social_linkedin" : "url",
  "social_website" : "url"
}*/
func Route_Group_Set_Socials(r *TopluyoRequest, param *TopluyoParameters) Response {
  
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
  }

  group_id := r.GroupID()
  if(group_id<1){
    return Error(nil,"group not found")
  }

  power := Func_Permission_Power(group_id,user_id)
  if(power.Group==0){
    return Error(nil,"permission error")
  }
  
  social_instagram := String(param,"social_instagram")
  social_x := String(param,"social_x")
  social_youtube := String(param,"social_youtube")
  social_tiktok := String(param,"social_tiktok")
  social_kick := String(param,"social_kick")
  social_twitch := String(param,"social_twitch")
  social_steam := String(param,"social_steam")
  social_github := String(param,"social_github")
  social_linkedin := String(param,"social_linkedin")
  //social_website := String(param,"social_website")

  response := Update("UPDATE `group` SET `social_instagram`=?,`social_x`=?,`social_youtube`=?,`social_tiktok`=?,`social_kick`=?,`social_twitch`=?,`social_steam`=?,`social_github`=?,`social_linkedin`=? WHERE `id`=?",
    social_instagram, social_x, social_youtube, social_tiktok, social_kick, social_twitch, social_steam, social_github, social_linkedin, group_id)
  
  defer Signal(group_id,0,0,">=groups."+IntegerToString(group_id)+".socials " + ToJson((map[string]interface{}{
    "social_instagram": social_instagram,
    "social_x": social_x,
    "social_youtube": social_youtube,
    "social_tiktok": social_tiktok,
    "social_kick": social_kick,
    "social_twitch": social_twitch,
    "social_steam": social_steam,
    "social_github": social_github,
    "social_linkedin": social_linkedin,
  })))
  return Success( response, "group social accounts updated" )
}