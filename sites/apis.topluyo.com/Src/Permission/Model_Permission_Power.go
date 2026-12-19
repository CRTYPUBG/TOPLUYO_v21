/*
SELECT 
  CASE WHEN COUNT(*)>0 THEN 1 ELSE 0 END as 'is_member',
  COALESCE(MAX(`role`.`power_group`),0) as 'group',
  COALESCE(MAX(`role`.`power_role`),0) as 'role',
  COALESCE(MAX(`role`.`power_member`),0) as 'member',
  COALESCE(MAX(`role`.`power_channel`),0) as 'channel',
  COALESCE(MAX(`role`.`power_room`),0) as 'room',
  COALESCE(MAX(`role`.`power_post`),0) as 'post',
  COALESCE(MAX(`role`.`power_team`),0) as 'team',
  COALESCE(MAX(`role`.`power_mention`),0) as 'mention',
  COALESCE(`member`.`block`,0) as 'block'
FROM `member` 
LEFT JOIN `role`
ON FIND_IN_SET(`role`.`id`,`member`.`role_ids`)
WHERE `member`.`group_id`=$group_id(1) AND `member`.`user_id`=$user_id(1) AND `member`.`block`=0*/
type Struct_Model_Permission_Power struct {
  IsMember                  int         `db:"is_member" json:"is_member"`
  Group                     int         `db:"group" json:"group"`
  Role                      int         `db:"role" json:"role"` 
  Member                    int         `db:"member" json:"member"`
  Channel                   int         `db:"channel" json:"channel"`
  Room                      int         `db:"room" json:"room"` 
  Post                      int         `db:"post" json:"post"` 
  Team                      int         `db:"team" json:"team"` 
  Mention                   int         `db:"mention" json:"mention"`
  Block                     int         `db:"block" json:"block"`
}

func Model_Permission_Power(group_id int, user_id int, ) (*Struct_Model_Permission_Power) {
  var s Struct_Model_Permission_Power
  query := "SELECT  "+
"  CASE WHEN COUNT(*)>0 THEN 1 ELSE 0 END as 'is_member', "+
"  COALESCE(MAX(`role`.`power_group`),0) as 'group', "+
"  COALESCE(MAX(`role`.`power_role`),0) as 'role', "+
"  COALESCE(MAX(`role`.`power_member`),0) as 'member', "+
"  COALESCE(MAX(`role`.`power_channel`),0) as 'channel', "+
"  COALESCE(MAX(`role`.`power_room`),0) as 'room', "+
"  COALESCE(MAX(`role`.`power_post`),0) as 'post', "+
"  COALESCE(MAX(`role`.`power_team`),0) as 'team', "+
"  COALESCE(MAX(`role`.`power_mention`),0) as 'mention', "+
"  COALESCE(`member`.`block`,0) as 'block' "+
"FROM `member`  "+
"LEFT JOIN `role` "+
"ON FIND_IN_SET(`role`.`id`,`member`.`role_ids`) "+
"WHERE `member`.`group_id`=? AND `member`.`user_id`=? AND `member`.`block`=0 LIMIT 1"
  err := db.QueryRow(query,group_id, user_id, ).Scan(
    &s.IsMember,
    &s.Group,
    &s.Role,
    &s.Member,
    &s.Channel,
    &s.Room,
    &s.Post,
    &s.Team,
    &s.Mention,
    &s.Block,
  )
  if err != nil {
    if ( err != sql.ErrNoRows ) { log.Println("(Model_Permission_Power) #SQL:  ", err) }
    return nil
  }
  return &s
}
