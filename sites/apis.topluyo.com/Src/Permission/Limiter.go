/*
*/
func Limiter(namespace string,user_id int,count int,period int) bool {
  var total int = -1
  var query string
  query = "SELECT COUNT(*) as 'total' FROM `limit` WHERE user_id = ? AND namespace = ? AND created_at >= DATE_SUB(NOW(), INTERVAL ? SECOND)"
  db.QueryRow(query, user_id, namespace, period).Scan(&total)
  
  if(total>=count){
    return false
  }
  db.Exec("INSERT INTO `limit` (user_id, namespace) VALUES (?, ?)", user_id, namespace)
  db.Exec("DELETE FROM `limit` WHERE created_at < NOW() - INTERVAL 1 DAY")
  return true
}