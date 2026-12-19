/*
SELECT
  `user`.`id`,
  `user`.`image`,
  `user`.`nick`,
  `user`.`name`
FROM `block`
LEFT JOIN `user`
ON `user`.id = `block`.`target_id`
WHERE `block`.`user_id`=$user_id(1)*/
type Struct_List_User_BlockedList struct {
  ID                        int         `db:"id" json:"id"`     
  Image                     string      `db:"image" json:"image"`
  Nick                      string      `db:"nick" json:"nick"` 
  Name                      string      `db:"name" json:"name"` 
}

func List_User_BlockedList(user_id int, ) ([]Struct_List_User_BlockedList) {
  var l []Struct_List_User_BlockedList
  query := "SELECT " +
    "  `user`.`id`, " +
    "  `user`.`image`, " +
    "  `user`.`nick`, " +
    "  `user`.`name` " +
    "FROM `block` " +
    "LEFT JOIN `user` " +
    "ON `user`.id = `block`.`target_id` " +
    "WHERE `block`.`user_id`=?"
  rows, err := db.Query(query, user_id, )
  defer rows.Close()
  if err != nil {
    log.Println("(List_User_BlockedList) #SQL:  ", err)
    return l
  }
  for rows.Next() {
    var s Struct_List_User_BlockedList
    err := rows.Scan(
      &s.ID,
      &s.Image,
      &s.Nick,
      &s.Name,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
