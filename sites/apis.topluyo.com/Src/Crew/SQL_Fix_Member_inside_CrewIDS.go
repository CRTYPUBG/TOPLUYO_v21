/*
UPDATE `member` m
JOIN (
    SELECT 
        GROUP_CONCAT(c.id ORDER BY c.id SEPARATOR ",") AS new_crew_ids,
        mem.user_id,
        mem.group_id
    FROM `crew` c
    JOIN `member` mem
      ON FIND_IN_SET(c.id, mem.crew_ids)
    WHERE c.group_id = $group_id(658)
    GROUP BY mem.user_id, mem.group_id
) t 
ON m.user_id = t.user_id AND m.group_id = t.group_id
SET m.crew_ids = t.new_crew_ids*/
func SQL_Fix_Member_inside_CrewIDS(group_id int, ) int {
  query := "UPDATE `member` m " +
    "JOIN ( " +
    "    SELECT  " +
    "        GROUP_CONCAT(c.id ORDER BY c.id SEPARATOR \",\") AS new_crew_ids, " +
    "        mem.user_id, " +
    "        mem.group_id " +
    "    FROM `crew` c " +
    "    JOIN `member` mem " +
    "      ON FIND_IN_SET(c.id, mem.crew_ids) " +
    "    WHERE c.group_id = ? " +
    "    GROUP BY mem.user_id, mem.group_id " +
    ") t  " +
    "ON m.user_id = t.user_id AND m.group_id = t.group_id " +
    "SET m.crew_ids = t.new_crew_ids "
  res,err := db.Exec(query,group_id, )
  if (err != nil) {
    log.Println("(SQL_Fix_Member_inside_CrewIDS) #SQL:  ", err)
    return 0
  }
  _rows,err := res.RowsAffected()
  if(err!=nil){ _rows=0 }
  return int(_rows)
}