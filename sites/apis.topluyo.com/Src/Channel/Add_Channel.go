/*
SELECT `nick`, `title`, `description`, `color`, `image`, `type`, `group_id`,`data`, `read_role_ids`, `write_role_ids`, `control_role_ids`, `read_plus_user_ids`, `read_minus_user_ids`,
`write_plus_user_ids`, `write_minus_user_ids`,
`control_plus_user_ids`, `control_minus_user_ids`

FROM `channel` WHERE 1*/
type Struct_Get_Channel struct {
  ID                        int         `db:"id" json:"id"`     
  Nick                      string      `db:"nick" json:"nick"` 
  Title                     string      `db:"title" json:"title"`
  Description               string      `db:"description" json:"description"`
  Color                     string      `db:"color" json:"color"`
  Image                     string      `db:"image" json:"image"`
  Type                      int         `db:"type" json:"type"` 
  GroupID                   int         `db:"group_id" json:"group_id"`
  Data                      string      `db:"data" json:"data"` 
  ReadRoleIDS               string      `db:"read_role_ids" json:"read_role_ids"`
  WriteRoleIDS              string      `db:"write_role_ids" json:"write_role_ids"`
  ControlRoleIDS            string      `db:"control_role_ids" json:"control_role_ids"`
  ReadPlusUserIDS           string      `db:"read_plus_user_ids" json:"read_plus_user_ids"`
  ReadMinusUserIDS          string      `db:"read_minus_user_ids" json:"read_minus_user_ids"`
  WritePlusUserIDS          string      `db:"write_plus_user_ids" json:"write_plus_user_ids"`
  WriteMinusUserIDS         string      `db:"write_minus_user_ids" json:"write_minus_user_ids"`
  ControlPlusUserIDS        string      `db:"control_plus_user_ids" json:"control_plus_user_ids"`
  ControlMinusUserIDS       string      `db:"control_minus_user_ids" json:"control_minus_user_ids"`
}

func Add_Channel(Nick string, Title string, Description string, Color string, Image string, Type int, GroupID int, Data string, ReadRoleIDS string, WriteRoleIDS string, ControlRoleIDS string, ReadPlusUserIDS string, ReadMinusUserIDS string, WritePlusUserIDS string, WriteMinusUserIDS string, ControlPlusUserIDS string, ControlMinusUserIDS string, ) int {
  res,err := db.Exec("INSERT INTO `channel` (`nick`,`title`,`description`,`color`,`image`,`type`,`group_id`,`data`,`read_role_ids`,`write_role_ids`,`control_role_ids`,`read_plus_user_ids`,`read_minus_user_ids`,`write_plus_user_ids`,`write_minus_user_ids`,`control_plus_user_ids`,`control_minus_user_ids`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    Nick, Title, Description, Color, Image, Type, GroupID, Data, ReadRoleIDS, WriteRoleIDS, ControlRoleIDS, ReadPlusUserIDS, ReadMinusUserIDS, WritePlusUserIDS, WriteMinusUserIDS, ControlPlusUserIDS, ControlMinusUserIDS,)

  if(err!=nil){
    log.Println("(Add_Channel) #SQL:  ", err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_Channel(id int,Nick string, Title string, Description string, Color string, Image string, Type int, GroupID int, Data string, ReadRoleIDS string, WriteRoleIDS string, ControlRoleIDS string, ReadPlusUserIDS string, ReadMinusUserIDS string, WritePlusUserIDS string, WriteMinusUserIDS string, ControlPlusUserIDS string, ControlMinusUserIDS string, ) int {
  res,err := db.Exec("UPDATE `channel` SET `nick` = ?,`title` = ?,`description` = ?,`color` = ?,`image` = ?,`type` = ?,`group_id` = ?,`data` = ?,`read_role_ids` = ?,`write_role_ids` = ?,`control_role_ids` = ?,`read_plus_user_ids` = ?,`read_minus_user_ids` = ?,`write_plus_user_ids` = ?,`write_minus_user_ids` = ?,`control_plus_user_ids` = ?,`control_minus_user_ids` = ? WHERE `id`=?",
    Nick, Title, Description, Color, Image, Type, GroupID, Data, ReadRoleIDS, WriteRoleIDS, ControlRoleIDS, ReadPlusUserIDS, ReadMinusUserIDS, WritePlusUserIDS, WriteMinusUserIDS, ControlPlusUserIDS, ControlMinusUserIDS,  id)

  if(err!=nil){
    log.Println("(Set_Channel) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_Channel(id int) int {
  res,err := db.Exec("DELETE FROM `channel` WHERE `id`=?",id)
  if(err!=nil){
    log.Println("(Delete_Channel) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_Channel(id int) *Struct_Get_Channel {
  var s Struct_Get_Channel
  query := "SELECT `nick`, `title`, `description`, `color`, `image`, `type`, `group_id`,`data`, `read_role_ids`, `write_role_ids`, `control_role_ids`, `read_plus_user_ids`, `read_minus_user_ids`,"+
"`write_plus_user_ids`, `write_minus_user_ids`,"+
"`control_plus_user_ids`, `control_minus_user_ids`"+
""+
"FROM `channel`  WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.Nick,
    &s.Title,
    &s.Description,
    &s.Color,
    &s.Image,
    &s.Type,
    &s.GroupID,
    &s.Data,
    &s.ReadRoleIDS,
    &s.WriteRoleIDS,
    &s.ControlRoleIDS,
    &s.ReadPlusUserIDS,
    &s.ReadMinusUserIDS,
    &s.WritePlusUserIDS,
    &s.WriteMinusUserIDS,
    &s.ControlPlusUserIDS,
    &s.ControlMinusUserIDS,
  )
  if(err!=nil){
    log.Println("(Get_Channel) #SQL:  ", err)
    return nil
  }
  s.ID = id
  return &s
}
