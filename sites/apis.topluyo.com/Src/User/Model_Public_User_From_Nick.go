/*
SELECT user.`id`,`nick`,`name`,`image`,`badges`,`background`,`about_me`,`blocked`,`blocked_reason`,
`social_instagram`,`social_x`,`social_youtube`,`social_tiktok`,`social_kick`,`social_twitch`,`social_steam`,`social_github`,`social_linkedin`,`social_website`
FROM `user` 
WHERE `user`.nick=$user_nick("delibas")*/
type Struct_Model_Public_User_From_Nick struct {
  ID                        int         `db:"id" json:"id"`     
  Nick                      string      `db:"nick" json:"nick"` 
  Name                      string      `db:"name" json:"name"` 
  Image                     string      `db:"image" json:"image"`
  Badges                    string      `db:"badges" json:"badges"`
  Background                string      `db:"background" json:"background"`
  AboutMe                   string      `db:"about_me" json:"about_me"`
  Blocked                   int         `db:"blocked" json:"blocked"`
  BlockedReason             string      `db:"blocked_reason" json:"blocked_reason"`
  SocialInstagram           string      `db:"social_instagram" json:"social_instagram"`
  SocialX                   string      `db:"social_x" json:"social_x"`
  SocialYoutube             string      `db:"social_youtube" json:"social_youtube"`
  SocialTiktok              string      `db:"social_tiktok" json:"social_tiktok"`
  SocialKick                string      `db:"social_kick" json:"social_kick"`
  SocialTwitch              string      `db:"social_twitch" json:"social_twitch"`
  SocialSteam               string      `db:"social_steam" json:"social_steam"`
  SocialGithub              string      `db:"social_github" json:"social_github"`
  SocialLinkedin            string      `db:"social_linkedin" json:"social_linkedin"`
  SocialWebsite             string      `db:"social_website" json:"social_website"`
}

func Model_Public_User_From_Nick(user_nick string, ) (*Struct_Model_Public_User_From_Nick) {
  var s Struct_Model_Public_User_From_Nick
  query := "SELECT user.`id`,`nick`,`name`,`image`,`badges`,`background`,`about_me`,`blocked`,`blocked_reason`, "+
"`social_instagram`,`social_x`,`social_youtube`,`social_tiktok`,`social_kick`,`social_twitch`,`social_steam`,`social_github`,`social_linkedin`,`social_website` "+
"FROM `user`  "+
"WHERE `user`.nick=? LIMIT 1"
  err := db.QueryRow(query,user_nick, ).Scan(
    &s.ID,
    &s.Nick,
    &s.Name,
    &s.Image,
    &s.Badges,
    &s.Background,
    &s.AboutMe,
    &s.Blocked,
    &s.BlockedReason,
    &s.SocialInstagram,
    &s.SocialX,
    &s.SocialYoutube,
    &s.SocialTiktok,
    &s.SocialKick,
    &s.SocialTwitch,
    &s.SocialSteam,
    &s.SocialGithub,
    &s.SocialLinkedin,
    &s.SocialWebsite,
  )
  if err != nil {
    if ( err != sql.ErrNoRows ) { log.Println("(Model_Public_User_From_Nick) #SQL:  ", err) }
    return nil
  }
  return &s
}
