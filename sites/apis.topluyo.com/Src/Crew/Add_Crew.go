/*
SELECT `group_id`, `name`, `color`, `image`,`order` FROM `crew` WHERE 1*/
type Struct_Get_Crew struct {
  ID                        int         `db:"name" json:"id"`   
  GroupID                   int         `db:"group_id" json:"group_id"`
  Name                      string      `db:"name" json:"name"` 
  Color                     string      `db:"color" json:"color"`
  Image                     string      `db:"image" json:"image"`
  Order                     int         `db:"order" json:"order"`
}

func Add_Crew(GroupID int, Name string, Color string, Image string, Order int, ) int {
  res,err := db.Exec("INSERT INTO `crew` (`group_id`,`name`,`color`,`image`,`order`) VALUES (?,?,?,?,?)",
    GroupID, Name, Color, Image, Order)

  if(err!=nil){
    log.Println(err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_Crew(id int,GroupID int, Name string, Color string, Image string, Order int, ) int {
  res,err := db.Exec("UPDATE `crew` SET `group_id` = ?,`name` = ?,`color` = ?,`image` = ?,`order` = ? WHERE `id`=?",
    GroupID, Name, Color, Image, Order,  id)

  if(err!=nil){
    log.Println(err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_Crew(id int) int {
  res,err := db.Exec("DELETE FROM `crew` WHERE `id`=?",id)
  if(err!=nil){
    log.Println(err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_Crew(id int) *Struct_Get_Crew {
  var s Struct_Get_Crew
  query := "SELECT `group_id`, `name`, `color`, `image`,`order` FROM `crew`  WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.GroupID,
    &s.Name,
    &s.Color,
    &s.Image,
    &s.Order,
  )
  if(err!=nil){
    log.Println(err)
    return nil
  }
  s.ID = id
  return &s
}
