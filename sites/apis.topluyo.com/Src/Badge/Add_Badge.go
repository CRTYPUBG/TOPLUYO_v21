/*
SELECT id,group_id,nick,name,description,image,total,used,user_ids FROM `badge`*/
type Struct_Get_Badge struct {
  ID                        int         `db:"id" json:"id"`     
  GroupID                   int         `db:"group_id" json:"group_id"`
  Nick                      string      `db:"nick" json:"nick"` 
  Name                      string      `db:"name" json:"name"` 
  Description               string      `db:"description" json:"description"`
  Image                     string      `db:"image" json:"image"`
  Total                     int         `db:"total" json:"total"`
  Used                      int         `db:"used" json:"used"` 
  UserIDS                   string      `db:"user_ids" json:"user_ids"`
}

func Add_Badge(GroupID int, Nick string, Name string, Description string, Image string, Total int, Used int, UserIDS string, ) int {
  res,err := db.Exec("INSERT INTO `badge` (`group_id`,`nick`,`name`,`description`,`image`,`total`,`used`,`user_ids`) VALUES (?,?,?,?,?,?,?,?)",
    GroupID, Nick, Name, Description, Image, Total, Used, UserIDS,)

  if(err!=nil){
    log.Println("(Add_Badge) #SQL:  ", err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_Badge(id int,GroupID int, Nick string, Name string, Description string, Image string, Total int, Used int, UserIDS string, ) int {
  res,err := db.Exec("UPDATE `badge` SET `group_id` = ?,`nick` = ?,`name` = ?,`description` = ?,`image` = ?,`total` = ?,`used` = ?,`user_ids` = ? WHERE `id`=?",
    GroupID, Nick, Name, Description, Image, Total, Used, UserIDS,  id)

  if(err!=nil){
    log.Println("(Set_Badge) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_Badge(id int) int {
  res,err := db.Exec("DELETE FROM `badge` WHERE `id`=?",id)
  if(err!=nil){
    log.Println("(Delete_Badge) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_Badge(id int) *Struct_Get_Badge {
  var s Struct_Get_Badge
  query := "SELECT id,group_id,nick,name,description,image,total,used,user_ids FROM `badge` WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.ID,
    &s.GroupID,
    &s.Nick,
    &s.Name,
    &s.Description,
    &s.Image,
    &s.Total,
    &s.Used,
    &s.UserIDS,
  )
  if(err!=nil){
    log.Println("(Get_Badge) #SQL:  ", err)
    return nil
  }
  s.ID = id
  return &s
}
