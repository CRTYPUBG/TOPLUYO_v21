/*
SELECT 
  `user`.`id`,
  `user`.`nick`,
  `user`.`image`,
  `user`.`background`,
  `user`.`name`,
  `user`.`badges`,
  `user`.`about_me`,
  `member`.`role_ids`,
  `member`.`crew_ids`,
  `member`.`block`
FROM `member` 
LEFT JOIN `user` ON `member`.`user_id` = `user`.`id`
WHERE `member`.`group_id`=$group_id(1) AND `member`.`user_id`=$user_id(1) AND `member`.`block`!=2*/
type Struct_Model_Member struct {
  ID                        int         `db:"id" json:"id"`     
  Nick                      string      `db:"nick" json:"nick"` 
  Image                     string      `db:"image" json:"image"`
  Background                string      `db:"background" json:"background"`
  Name                      string      `db:"name" json:"name"` 
  Badges                    string      `db:"badges" json:"badges"`
  AboutMe                   string      `db:"about_me" json:"about_me"`
  RoleIDS                   string      `db:"role_ids" json:"role_ids"`
  CrewIDS                   string      `db:"crew_ids" json:"crew_ids"`
  Block                     int         `db:"block" json:"block"`
}

func Model_Member(group_id int, user_id int, ) (*Struct_Model_Member) {
  var s Struct_Model_Member
  query := "SELECT  "+
"  `user`.`id`, "+
"  `user`.`nick`, "+
"  `user`.`image`, "+
"  `user`.`background`, "+
"  `user`.`name`, "+
"  `user`.`badges`, "+
"  `user`.`about_me`, "+
"  `member`.`role_ids`, "+
"  `member`.`crew_ids`, "+
"  `member`.`block` "+
"FROM `member`  "+
"LEFT JOIN `user` ON `member`.`user_id` = `user`.`id` "+
"WHERE `member`.`group_id`=? AND `member`.`user_id`=? AND `member`.`block`!=2 LIMIT 1"
  err := db.QueryRow(query,group_id, user_id, ).Scan(
    &s.ID,
    &s.Nick,
    &s.Image,
    &s.Background,
    &s.Name,
    &s.Badges,
    &s.AboutMe,
    &s.RoleIDS,
    &s.CrewIDS,
    &s.Block,
  )
  if err != nil {
    if ( err != sql.ErrNoRows ) { log.Println("(Model_Member) #SQL:  ", err) }
    return nil
  }
  return &s
}
