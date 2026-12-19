/*
SELECT 
  `user`.`id`,
  `user`.`nick`,
  `user`.`image`,
  `user`.`name`,
  `user`.`badges`,
  `user`.`about_me`,
  `user`.`background`,
  `member`.`role_ids`,
  `member`.`crew_ids`,
  `member`.`block`
FROM `member` 
LEFT JOIN `user` ON `member`.`user_id` = `user`.`id`
WHERE `member`.`group_id` = $group_id(1) and `member`.`block`!=2
ORDER BY user.last_seen DESC LIMIT 300*/
type Struct_List_Member struct {
  ID                        int         `db:"id" json:"id"`     
  Nick                      string      `db:"nick" json:"nick"` 
  Image                     string      `db:"image" json:"image"`
  Name                      string      `db:"name" json:"name"` 
  Badges                    string      `db:"badges" json:"badges"`
  AboutMe                   string      `db:"about_me" json:"about_me"`
  Background                string      `db:"background" json:"background"`
  RoleIDS                   string      `db:"role_ids" json:"role_ids"`
  CrewIDS                   string      `db:"crew_ids" json:"crew_ids"`
  Block                     int         `db:"block" json:"block"`
}

func List_Member(group_id int, ) ([]Struct_List_Member) {
  var l []Struct_List_Member
  query := "SELECT  " +
    "  `user`.`id`, " +
    "  `user`.`nick`, " +
    "  `user`.`image`, " +
    "  `user`.`name`, " +
    "  `user`.`badges`, " +
    "  `user`.`about_me`, " +
    "  `user`.`background`, " +
    "  `member`.`role_ids`, " +
    "  `member`.`crew_ids`, " +
    "  `member`.`block` " +
    "FROM `member`  " +
    "LEFT JOIN `user` ON `member`.`user_id` = `user`.`id` " +
    "WHERE `member`.`group_id` = ? and `member`.`block`!=2 " +
    "ORDER BY user.last_seen DESC LIMIT 300"
  rows, err := db.Query(query, group_id, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_Member) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_Member
    err := rows.Scan(
      &s.ID,
      &s.Nick,
      &s.Image,
      &s.Name,
      &s.Badges,
      &s.AboutMe,
      &s.Background,
      &s.RoleIDS,
      &s.CrewIDS,
      &s.Block,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
