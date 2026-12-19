/*
SELECT `name`, `color`, `image`, `group_id`, `power_group`, `power_role`, `power_member`, `power_channel`, `power_post`, `power_room`, `power_team`,`power_mention`,`order` FROM `role` WHERE 1*/
type Struct_Get_Role struct {
  ID                        int         `db:"id" json:"id"`     
  Name                      string      `db:"name" json:"name"` 
  Color                     string      `db:"color" json:"color"`
  Image                     string      `db:"image" json:"image"`
  GroupID                   int         `db:"group_id" json:"group_id"`
  PowerGroup                int         `db:"power_group" json:"power_group"`
  PowerRole                 int         `db:"power_role" json:"power_role"`
  PowerMember               int         `db:"power_member" json:"power_member"`
  PowerChannel              int         `db:"power_channel" json:"power_channel"`
  PowerPost                 int         `db:"power_post" json:"power_post"`
  PowerRoom                 int         `db:"power_room" json:"power_room"`
  PowerTeam                 int         `db:"power_team" json:"power_team"`
  PowerMention              int         `db:"power_mention" json:"power_mention"`
  Order                     int         `db:"order" json:"order"`
}

func Add_Role(Name string, Color string, Image string, GroupID int, PowerGroup int, PowerRole int, PowerMember int, PowerChannel int, PowerPost int, PowerRoom int, PowerTeam int, PowerMention int, Order int, ) int {
  res,err := db.Exec("INSERT INTO `role` (`name`,`color`,`image`,`group_id`,`power_group`,`power_role`,`power_member`,`power_channel`,`power_post`,`power_room`,`power_team`,`power_mention`,`order`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
    Name, Color, Image, GroupID, PowerGroup, PowerRole, PowerMember, PowerChannel, PowerPost, PowerRoom, PowerTeam, PowerMention, Order,)

  if(err!=nil){
    log.Println("(Add_Role) #SQL:  ", err)
    return 0
  }
  _id,err := res.LastInsertId()
  if(err!=nil){ _id=0 }
  return int(_id)
}

func Set_Role(id int,Name string, Color string, Image string, GroupID int, PowerGroup int, PowerRole int, PowerMember int, PowerChannel int, PowerPost int, PowerRoom int, PowerTeam int, PowerMention int, Order int, ) int {
  res,err := db.Exec("UPDATE `role` SET `name` = ?,`color` = ?,`image` = ?,`group_id` = ?,`power_group` = ?,`power_role` = ?,`power_member` = ?,`power_channel` = ?,`power_post` = ?,`power_room` = ?,`power_team` = ?,`power_mention` = ?,`order` = ? WHERE `id`=?",
    Name, Color, Image, GroupID, PowerGroup, PowerRole, PowerMember, PowerChannel, PowerPost, PowerRoom, PowerTeam, PowerMention, Order,  id)

  if(err!=nil){
    log.Println("(Add_Role) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Delete_Role(id int) int {
  res,err := db.Exec("DELETE FROM `role` WHERE `id`=?",id)
  if(err!=nil){
    log.Println("(Add_Role) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}

func Get_Role(id int) *Struct_Get_Role {
  var s Struct_Get_Role
  query := "SELECT `name`, `color`, `image`, `group_id`, `power_group`, `power_role`, `power_member`, `power_channel`, `power_post`, `power_room`, `power_team`,`power_mention`,`order` FROM `role`  WHERE `id`=? LIMIT 1"
  err := db.QueryRow(query, id).Scan(
    &s.Name,
    &s.Color,
    &s.Image,
    &s.GroupID,
    &s.PowerGroup,
    &s.PowerRole,
    &s.PowerMember,
    &s.PowerChannel,
    &s.PowerPost,
    &s.PowerRoom,
    &s.PowerTeam,
    &s.PowerMention,
    &s.Order,
  )
  if(err!=nil){
    log.Println("(Add_Role) #SQL:  ", err)
    return nil
  }
  s.ID = id
  return &s
}
