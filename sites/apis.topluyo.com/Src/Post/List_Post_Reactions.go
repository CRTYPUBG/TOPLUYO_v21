/*
Returns reactions of a post as {"emoji":[user ids]}
*/
func List_Post_Reactions(post_id int) map[string][]int {
  reactions := map[string][]int{}
  rows, err := db.Query("SELECT emoji, user_id FROM post_reaction WHERE post_id=? ORDER BY id", post_id)
  if err != nil {
    log.Println("(List_Post_Reactions) #SQL:  ", err)
    return reactions
  }
  defer rows.Close()
  for rows.Next() {
    var emoji string
    var user_id int
    if err := rows.Scan(&emoji, &user_id); err == nil {
      reactions[emoji] = append(reactions[emoji], user_id)
    }
  }
  return reactions
}

/*
Fills Reactions field of a post list with one query
*/
func Attach_Post_Reactions(l []Struct_List_Post) []Struct_List_Post {
  index := map[int]int{}
  ids := []string{}
  for i, post := range l {
    l[i].Reactions = map[string][]int{}
    index[post.ID] = i
    ids = append(ids, ToString(post.ID))
  }
  if len(ids) == 0 {
    return l
  }
  rows, err := db.Query("SELECT post_id, emoji, user_id FROM post_reaction WHERE post_id IN (" + strings.Join(ids, ",") + ") ORDER BY id")
  if err != nil {
    log.Println("(Attach_Post_Reactions) #SQL:  ", err)
    return l
  }
  defer rows.Close()
  for rows.Next() {
    var post_id, user_id int
    var emoji string
    if err := rows.Scan(&post_id, &emoji, &user_id); err == nil {
      if i, ok := index[post_id]; ok {
        l[i].Reactions[emoji] = append(l[i].Reactions[emoji], user_id)
      }
    }
  }
  return l
}
