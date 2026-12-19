/*
*/
func UserID_From_Nick(nick string) int {
  var user_id int
  db.QueryRow("SELECT `id` FROM `user` WHERE `nick`=?",nick).Scan(&user_id)
  return user_id
}