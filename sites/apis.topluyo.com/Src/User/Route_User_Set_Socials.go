/*
Set social account by logined user
{
  "social_instagram" : "nick",
  "social_x" : "nick",
  "social_youtube" : "nick",
  "social_tiktok" : "nick",
  "social_kick" : "nick",
  "social_twitch" : "nick",
  "social_github" : "nick",
  
  "social_steam" : "url",
  "social_linkedin" : "url,
  "social_website" : "url"
}*/
func Route_User_Set_Socials(r *TopluyoRequest, param *TopluyoParameters) Response {
  user_id := r.UserID()
  if(user_id<1){
    return Error(nil, "user not logined")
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
  social_website := String(param,"social_website")

  db.Exec("UPDATE `user` SET `social_instagram`=?,`social_x`=?,`social_youtube`=?,`social_tiktok`=?,`social_kick`=?,`social_twitch`=?,`social_steam`=?,`social_github`=?,`social_linkedin`=?,`social_website`=? WHERE `id`=?",
    social_instagram, social_x, social_youtube, social_tiktok, social_kick, social_twitch, social_steam, social_github, social_linkedin, social_website, user_id)
  
  return Success( 1 , "success" )
}