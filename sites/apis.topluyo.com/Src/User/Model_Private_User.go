/*
SELECT * FROM `user` WHERE id=$user_id(1)*/
type Struct_Model_Private_User struct {
  ID                        int         `db:"id" json:"id"`     
  Hash                      string      `db:"hash" json:"hash"` 
  Name                      string      `db:"name" json:"name"` 
  Nick                      string      `db:"nick" json:"nick"` 
  Email                     string      `db:"email" json:"email"`
  Phone                     string      `db:"phone" json:"phone"`
  Lang                      string      `db:"lang" json:"lang"` 
  Image                     string      `db:"image" json:"image"`
  Background                string      `db:"background" json:"background"`
  AboutMe                   string      `db:"about_me" json:"about_me"`
  KickNick                  string      `db:"kick_nick" json:"kick_nick"`
  Ref                       int         `db:"ref" json:"ref"`   
  Pass                      string      `db:"pass" json:"pass"` 
  DATA2fa                   string      `db:"2fa" json:"2fa"`   
  DATA2faVerify             int         `db:"2fa_verify" json:"2fa_verify"`
  EmailVerify               int         `db:"email_verify" json:"email_verify"`
  EmailVerifyCode           string      `db:"email_verify_code" json:"email_verify_code"`
  LastSeen                  int         `db:"last_seen" json:"last_seen"`
  NickNameChangeTime        int         `db:"nick_name_change_time" json:"nick_name_change_time,omitempty"`
  DisableEmailNotification  int         `db:"disable_email_notification" json:"disable_email_notification"`
  DisableBrowserNotification  int         `db:"disable_browser_notification" json:"disable_browser_notification"`
  EnableNotificationMention  int         `db:"enable_notification_mention" json:"enable_notification_mention"`
  EnableNotificationTurbo   int         `db:"enable_notification_turbo" json:"enable_notification_turbo"`
  EnableNotificationMessage  int         `db:"enable_notification_message" json:"enable_notification_message"`
  EnableNotificationFriendship  int         `db:"enable_notification_friendship" json:"enable_notification_friendship"`
  EnableNotificationNews    int         `db:"enable_notification_news" json:"enable_notification_news"`
  Status                    int         `db:"status" json:"status"`
  Badges                    string      `db:"badges" json:"badges"`
  EveryoneCall              int         `db:"everyone_call" json:"everyone_call"`
  EveryoneMessage           int         `db:"everyone_message" json:"everyone_message"`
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
  Turbo                     float64     `db:"turbo" json:"turbo"`
  Hide                      int         `db:"hide" json:"hide"` 
  Closed                    int         `db:"closed" json:"closed"`
  Blocked                   int         `db:"blocked" json:"blocked"`
  BlockedReason             string      `db:"blocked_reason" json:"blocked_reason"`
  CreatedIp                 string      `db:"created_ip" json:"created_ip"`
  CreatedAt                 string      `db:"created_at" json:"created_at"`
}

func Model_Private_User(user_id int, ) (*Struct_Model_Private_User) {
  var s Struct_Model_Private_User
  query := "SELECT * FROM `user` WHERE id=? LIMIT 1"
  err := db.QueryRow(query,user_id, ).Scan(
    &s.ID,
    &s.Hash,
    &s.Name,
    &s.Nick,
    &s.Email,
    &s.Phone,
    &s.Lang,
    &s.Image,
    &s.Background,
    &s.AboutMe,
    &s.KickNick,
    &s.Ref,
    &s.Pass,
    &s.DATA2fa,
    &s.DATA2faVerify,
    &s.EmailVerify,
    &s.EmailVerifyCode,
    &s.LastSeen,
    &s.NickNameChangeTime,
    &s.DisableEmailNotification,
    &s.DisableBrowserNotification,
    &s.EnableNotificationMention,
    &s.EnableNotificationTurbo,
    &s.EnableNotificationMessage,
    &s.EnableNotificationFriendship,
    &s.EnableNotificationNews,
    &s.Status,
    &s.Badges,
    &s.EveryoneCall,
    &s.EveryoneMessage,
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
    &s.Turbo,
    &s.Hide,
    &s.Closed,
    &s.Blocked,
    &s.BlockedReason,
    &s.CreatedIp,
    &s.CreatedAt,
  )
  if err != nil {
    if ( err != sql.ErrNoRows ) { log.Println("(Model_Private_User) #SQL:  ", err) }
    return nil
  }
  return &s
}
