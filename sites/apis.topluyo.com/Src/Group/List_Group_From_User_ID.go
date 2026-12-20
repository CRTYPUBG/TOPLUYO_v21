/*
SELECT 
  `group`.`id`, 
  `nick`, `name`, `description`, `color`, `image`, `background`, `home`,
  `group`.`created_at`, `everyone_member`, `owner_id`, `discover_me`, 
  `social_youtube`, `social_instagram`, `social_linkedin`, `social_kick`, `social_tiktok`, `social_github`, `social_twitch`, `social_x`,`social_steam`, `bynogame_link`, 
  `model`, `updated_at`, `show_kick_chat`, `abuse_filter`, `level`, `multiple_team_join`, `everyone_create_team`, `first_sort_teams`, `enable_ads`, `readonly_member_count`, `readonly_joinlist_count`,
  `member`.`order`
FROM `member` 
RIGHT JOIN `group` ON `group`.id = `member`.group_id 
WHERE `member`.`block`!=1 &&  `member`.user_id=$user_id(1) ORDER BY `group`.`owner_id`=`member`.`user_id` DESC, `group`.`id` ASC */
type Struct_List_Group_From_User_ID struct {
  ID                        int         `db:"id" json:"id"`     
  Nick                      string      `db:"nick" json:"nick"` 
  Name                      string      `db:"name" json:"name"` 
  Description               string      `db:"description" json:"description"`
  Color                     string      `db:"color" json:"color"`
  Image                     string      `db:"image" json:"image"`
  Background                string      `db:"background" json:"background"`
  Home                      string      `db:"home" json:"home"` 
  CreatedAt                 string      `db:"created_at" json:"created_at"`
  EveryoneMember            int         `db:"everyone_member" json:"everyone_member"`
  OwnerID                   int         `db:"owner_id" json:"owner_id"`
  DiscoverMe                int         `db:"discover_me" json:"discover_me"`
  SocialYoutube             string      `db:"social_youtube" json:"social_youtube"`
  SocialInstagram           string      `db:"social_instagram" json:"social_instagram"`
  SocialLinkedin            string      `db:"social_linkedin" json:"social_linkedin"`
  SocialKick                string      `db:"social_kick" json:"social_kick"`
  SocialTiktok              string      `db:"social_tiktok" json:"social_tiktok"`
  SocialGithub              string      `db:"social_github" json:"social_github"`
  SocialTwitch              string      `db:"social_twitch" json:"social_twitch"`
  SocialX                   string      `db:"social_x" json:"social_x"`
  SocialSteam               string      `db:"social_steam" json:"social_steam"`
  BynogameLink              string      `db:"bynogame_link" json:"bynogame_link"`
  Model                     int         `db:"model" json:"model"`
  UpdatedAt                 string      `db:"updated_at" json:"updated_at"`
  ShowKickChat              int         `db:"show_kick_chat" json:"show_kick_chat"`
  AbuseFilter               int         `db:"abuse_filter" json:"abuse_filter"`
  Level                     int         `db:"level" json:"level"`
  MultipleTeamJoin          int         `db:"multiple_team_join" json:"multiple_team_join"`
  EveryoneCreateTeam        int         `db:"everyone_create_team" json:"everyone_create_team"`
  FirstSortTeams            int         `db:"first_sort_teams" json:"first_sort_teams"`
  EnableAds                 int         `db:"enable_ads" json:"enable_ads"`
  ReadonlyMemberCount       int         `db:"readonly_member_count" json:"readonly_member_count"`
  ReadonlyJoinlistCount     int         `db:"readonly_joinlist_count" json:"readonly_joinlist_count"`
  Order                     int         `db:"order" json:"order"`
}

func List_Group_From_User_ID(user_id int, ) ([]Struct_List_Group_From_User_ID) {
  var l []Struct_List_Group_From_User_ID
  query := "SELECT  " +
    "  `group`.`id`,  " +
    "  `nick`, `name`, `description`, `color`, `image`, `background`, `home`, " +
    "  `group`.`created_at`, `everyone_member`, `owner_id`, `discover_me`, `partner_status`,  " +
    "  `social_youtube`, `social_instagram`, `social_linkedin`, `social_kick`, `social_tiktok`, `social_github`, `social_twitch`, `social_x`,`social_steam`, `bynogame_link`,  " +
    "  `model`, `updated_at`, `show_kick_chat`, `abuse_filter`, `level`, `multiple_team_join`, `everyone_create_team`, `first_sort_teams`, `enable_ads`, `readonly_member_count`, `readonly_joinlist_count`, " +
    "  `member`.`order` " +
    "FROM `member`  " +
    "RIGHT JOIN `group` ON `group`.id = `member`.group_id  " +
    "WHERE `member`.`block`!=1 &&  `member`.user_id=? ORDER BY `group`.`owner_id`=`member`.`user_id` DESC, `group`.`id` ASC "
  rows, err := db.Query(query, user_id, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Group_From_User_ID) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Group_From_User_ID
    err := rows.Scan(
      &s.ID,
      &s.Nick,
      &s.Name,
      &s.Description,
      &s.Color,
      &s.Image,
      &s.Background,
      &s.Home,
      &s.CreatedAt,
      &s.EveryoneMember,
      &s.OwnerID,
      &s.DiscoverMe,
      &s.SocialYoutube,
      &s.SocialInstagram,
      &s.SocialLinkedin,
      &s.SocialKick,
      &s.SocialTiktok,
      &s.SocialGithub,
      &s.SocialTwitch,
      &s.SocialX,
      &s.SocialSteam,
      &s.BynogameLink,
      &s.Model,
      &s.UpdatedAt,
      &s.ShowKickChat,
      &s.AbuseFilter,
      &s.Level,
      &s.MultipleTeamJoin,
      &s.EveryoneCreateTeam,
      &s.FirstSortTeams,
      &s.EnableAds,
      &s.ReadonlyMemberCount,
      &s.ReadonlyJoinlistCount,
      &s.Order,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
