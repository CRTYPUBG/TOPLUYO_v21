/*
SELECT `name`,`nick`,`image`,`color`,`content`,`group_id`,`owner_id`,`member_ids`,`order` FROM `team` */
type Struct_Get_Team struct {
  ID                        int         `db:"name" json:"id"`   
  Name                      string      `db:"name" json:"name"` 
  Nick                      string      `db:"nick" json:"nick"` 
  Image                     string      `db:"image" json:"image"`
  Color                     string      `db:"color" json:"color"`
  Content                   string      `db:"content" json:"content"`
  GroupID                   int         `db:"group_id" json:"group_id"`
  OwnerID                   int         `db:"owner_id" json:"owner_id"`
  MemberIDS                 string      `db:"member_ids" json:"member_ids"`
  Order                     int         `db:"order" json:"order"`
}

func Add_Team(Name string, Nick string, Image string, Color string, Content string, GroupID int, OwnerID int, MemberIDS string, Order int, ) int {
  res,err := db.Exec("INSERT INTO `team` (`name`,`nick`,`image`,`color`,`content`,`group_id`,`owner_id`,`member_ids`,`order`) VALUES (?,?,?,?,?,?,?,?,?)",
    Name, Nick, Image, Color, Content, GroupID, OwnerID, MemberIDS, Order)

  if(err!=nil){
    log.Println(err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_Team(id int,Name string, Nick string, Image string, Color string, Content string, GroupID int, OwnerID int, MemberIDS string, Order int, ) int {
  res,err := db.Exec("UPDATE `team` SET `name` = ?,`nick` = ?,`image` = ?,`color` = ?,`content` = ?,`group_id` = ?,`owner_id` = ?,`member_ids` = ?,`order` = ? WHERE `id`=?",
    Name, Nick, Image, Color, Content, GroupID, OwnerID, MemberIDS, Order, id)

  if(err!=nil){
    log.Println(err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_Team(id int) int {
  res,err := db.Exec("DELETE FROM `team` WHERE `id`=?",id)
  if(err!=nil){
    log.Println(err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_Team(id int) *Struct_Get_Team {
  var s Struct_Get_Team
  query := "SELECT `id`, `name`,`nick`,`image`,`color`,`content`,`group_id`,`owner_id`,`member_ids`,`order` FROM `team` WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.ID,
    &s.Name,
    &s.Nick,
    &s.Image,
    &s.Color,
    &s.Content,
    &s.GroupID,
    &s.OwnerID,
    &s.MemberIDS,
    &s.Order,
  )
  if(err!=nil){
    log.Println(err)
    return nil
  }
  return &s
}
