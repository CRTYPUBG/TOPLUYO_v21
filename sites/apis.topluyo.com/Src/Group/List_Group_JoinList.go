/*
SELECT `user`.`id`,`user`.`nick`,`user`.`name`,`user`.`image`
FROM `group_joinlist` 
LEFT JOIN `user`
ON `user`.`id` = `group_joinlist`.`user_id`
WHERE group_id=$group_id(3)*/
type Struct_List_Group_JoinList struct {
  ID                        int         `db:"id" json:"id"`     
  Nick                      string      `db:"nick" json:"nick"` 
  Name                      string      `db:"name" json:"name"` 
  Image                     string      `db:"image" json:"image"`
}

func List_Group_JoinList(group_id int, ) ([]Struct_List_Group_JoinList) {
  var l []Struct_List_Group_JoinList
  query := "SELECT `user`.`id`,`user`.`nick`,`user`.`name`,`user`.`image` " +
    "FROM `group_joinlist`  " +
    "LEFT JOIN `user` " +
    "ON `user`.`id` = `group_joinlist`.`user_id` " +
    "WHERE group_id=?"
  rows, err := db.Query(query, group_id, )
  defer rows.Close()
  if err != nil {
    return l
  }
  for rows.Next() {
    var s Struct_List_Group_JoinList
    err := rows.Scan(
      &s.ID,
      &s.Nick,
      &s.Name,
      &s.Image,
    )
    if err == nil { l = append(l, s) }
  }
  return l
}
