/*
*/
func Insert(query string, args ...interface{}) int {
	res, err := db.Exec(query, args...)
	if err != nil {
		log.Println("Insert error:", err, "Query:", query, "Args:", args)
		return 0
	}

	id, err := res.LastInsertId()
	if err != nil {
		log.Println("LastInsertId error:", err)
		return 0
	}

	return int(id)
}


func Update(query string, args ...interface{}) int {
    res, err := db.Exec(query, args...)
    if err != nil {
        log.Println("Update error:", err, "Query:", query, "Args:", args)
        return 0
    }

    rows, err := res.RowsAffected()
    if err != nil {
        log.Println("RowsAffected error:", err)
        return 0
    }

    return int(rows)
}



func Delete(query string, args ...interface{}) int {
    res, err := db.Exec(query, args...)
    if err != nil {
        log.Println("Delete error:", err, "Query:", query, "Args:", args)
        return 0
    }

    rows, err := res.RowsAffected()
    if err != nil {
        log.Println("RowsAffected error:", err)
        return 0
    }

    return int(rows)
}



func SelectInt(query string, args ...interface{}) int {
    var value int
    err := db.QueryRow(query, args...).Scan(&value)
    if err != nil {
        if err != sql.ErrNoRows {
            log.Println("SelectInt error:", err, "Query:", query, "Args:", args)
        }
        return 0
    }
    return value
}



func SelectFloat(query string, args ...interface{}) float64 {
    var value float64
    err := db.QueryRow(query, args...).Scan(&value)
    if err != nil {
        if err != sql.ErrNoRows {
            log.Println("SelectFloat error:", err, "Query:", query, "Args:", args)
        }
        return 0
    }
    return value
}


func SelectInts(query string, args ...interface{}) []int {
    rows, err := db.Query(query, args...)
    if err != nil {
        log.Println("SelectInts error:", err, "Query:", query, "Args:", args)
        return []int{}
    }
    defer rows.Close()

    var results []int
    for rows.Next() {
        var value int
        if err := rows.Scan(&value); err != nil {
            log.Println("SelectInts scan error:", err)
            continue
        }
        results = append(results, value)
    }

    if err := rows.Err(); err != nil {
        log.Println("SelectInts rows error:", err)
    }

    return results
}


func SelectString(query string, args ...interface{}) string {
    var value string
    err := db.QueryRow(query, args...).Scan(&value)
    if err != nil {
        if err != sql.ErrNoRows {
            log.Println("SelectString error:", err, "Query:", query, "Args:", args)
        }
        return ""
    }
    return value
}

func SelectStrings(query string, args ...interface{}) []string {
    var values []string
    rows, err := db.Query(query, args...)
    if err != nil {
        log.Println("SelectStrings error:", err, "Query:", query, "Args:", args)
        return nil
    }
    defer rows.Close()

    for rows.Next() {
        var value string
        if err := rows.Scan(&value); err != nil {
            log.Println("SelectStrings scan error:", err)
            return nil
        }
        values = append(values, value)
    }

    if err := rows.Err(); err != nil {
        log.Println("SelectStrings rows error:", err)
        return nil
    }

    return values
}











func InsertTX(tx *sql.Tx, query string, args ...interface{}) int {
	res, err := tx.Exec(query, args...)
	if err != nil {
		log.Println("InsertTX error:", err, "Query:", query, "Args:", args)
		return 0
	}

	id, err := res.LastInsertId()
	if err != nil {
		log.Println("LastInsertId error:", err)
		return 0
	}

	return int(id)
}

func UpdateTX(tx *sql.Tx, query string, args ...interface{}) int {
	res, err := tx.Exec(query, args...)
	if err != nil {
		log.Println("UpdateTX error:", err, "Query:", query, "Args:", args)
		return 0
	}

	rows, err := res.RowsAffected()
	if err != nil {
		log.Println("RowsAffected error:", err)
		return 0
	}

	return int(rows)
}

func DeleteTX(tx *sql.Tx, query string, args ...interface{}) int {
	res, err := tx.Exec(query, args...)
	if err != nil {
		log.Println("DeleteTX error:", err, "Query:", query, "Args:", args)
		return 0
	}

	rows, err := res.RowsAffected()
	if err != nil {
		log.Println("RowsAffected error:", err)
		return 0
	}

	return int(rows)
}

func SelectIntTX(tx *sql.Tx, query string, args ...interface{}) int {
	var value int

	err := tx.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectIntTX error:", err, "Query:", query, "Args:", args)
		}
		return 0
	}

	return value
}

func SelectFloatTX(tx *sql.Tx, query string, args ...interface{}) float64 {
	var value float64

	err := tx.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectFloatTX error:", err, "Query:", query, "Args:", args)
		}
		return 0
	}

	return value
}

func SelectIntsTX(tx *sql.Tx, query string, args ...interface{}) []int {
	rows, err := tx.Query(query, args...)
	if err != nil {
		log.Println("SelectIntsTX error:", err, "Query:", query, "Args:", args)
		return []int{}
	}
	defer rows.Close()

	var results []int

	for rows.Next() {
		var value int

		if err := rows.Scan(&value); err != nil {
			log.Println("SelectIntsTX scan error:", err)
			continue
		}

		results = append(results, value)
	}

	if err := rows.Err(); err != nil {
		log.Println("SelectIntsTX rows error:", err)
	}

	return results
}

func SelectStringTX(tx *sql.Tx, query string, args ...interface{}) string {
	var value string

	err := tx.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectStringTX error:", err, "Query:", query, "Args:", args)
		}
		return ""
	}

	return value
}

func SelectStringsTX(tx *sql.Tx, query string, args ...interface{}) []string {
	rows, err := tx.Query(query, args...)
	if err != nil {
		log.Println("SelectStringsTX error:", err, "Query:", query, "Args:", args)
		return nil
	}
	defer rows.Close()

	var values []string

	for rows.Next() {
		var value string

		if err := rows.Scan(&value); err != nil {
			log.Println("SelectStringsTX scan error:", err)
			return nil
		}

		values = append(values, value)
	}

	if err := rows.Err(); err != nil {
		log.Println("SelectStringsTX rows error:", err)
		return nil
	}

	return values
}






func InsertDB(db *sql.DB, query string, args ...interface{}) int {
	res, err := db.Exec(query, args...)
	if err != nil {
		log.Println("Insert error:", err, "Query:", query, "Args:", args)
		return 0
	}

	id, err := res.LastInsertId()
	if err != nil {
		log.Println("LastInsertId error:", err)
		return 0
	}

	return int(id)
}

func UpdateDB(db *sql.DB, query string, args ...interface{}) int {
	res, err := db.Exec(query, args...)
	if err != nil {
		log.Println("Update error:", err, "Query:", query, "Args:", args)
		return 0
	}

	rows, err := res.RowsAffected()
	if err != nil {
		log.Println("RowsAffected error:", err)
		return 0
	}

	return int(rows)
}

func DeleteDB(db *sql.DB, query string, args ...interface{}) int {
	res, err := db.Exec(query, args...)
	if err != nil {
		log.Println("Delete error:", err, "Query:", query, "Args:", args)
		return 0
	}

	rows, err := res.RowsAffected()
	if err != nil {
		log.Println("RowsAffected error:", err)
		return 0
	}

	return int(rows)
}

func SelectIntDB(db *sql.DB, query string, args ...interface{}) int {
	var value int

	err := db.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectInt error:", err, "Query:", query, "Args:", args)
		}
		return 0
	}

	return value
}

func SelectFloatDB(db *sql.DB, query string, args ...interface{}) float64 {
	var value float64

	err := db.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectFloat error:", err, "Query:", query, "Args:", args)
		}
		return 0
	}

	return value
}

func SelectStringDB(db *sql.DB, query string, args ...interface{}) string {
	var value string

	err := db.QueryRow(query, args...).Scan(&value)
	if err != nil {
		if err != sql.ErrNoRows {
			log.Println("SelectString error:", err, "Query:", query, "Args:", args)
		}
		return ""
	}

	return value
}

func SelectIntsDB(db *sql.DB, query string, args ...interface{}) []int {
	rows, err := db.Query(query, args...)
	if err != nil {
		log.Println("SelectInts error:", err, "Query:", query, "Args:", args)
		return []int{}
	}
	defer rows.Close()

	var results []int

	for rows.Next() {
		var value int

		if err := rows.Scan(&value); err != nil {
			log.Println("SelectInts scan error:", err)
			continue
		}

		results = append(results, value)
	}

	if err := rows.Err(); err != nil {
		log.Println("SelectInts rows error:", err)
	}

	return results
}

func SelectStringsDB(db *sql.DB, query string, args ...interface{}) []string {
	rows, err := db.Query(query, args...)
	if err != nil {
		log.Println("SelectStrings error:", err, "Query:", query, "Args:", args)
		return nil
	}
	defer rows.Close()

	var values []string

	for rows.Next() {
		var value string

		if err := rows.Scan(&value); err != nil {
			log.Println("SelectStrings scan error:", err)
			return nil
		}

		values = append(values, value)
	}

	if err := rows.Err(); err != nil {
		log.Println("SelectStrings rows error:", err)
		return nil
	}

	return values
}




func appendCFGEncoded(b *strings.Builder, data []byte) {
	for _, c := range data {
		switch c {
		case ',':
			b.WriteString("&#44;")
		case '=':
			b.WriteString("&#61;")
		case '\n':
			b.WriteString("&#10;")
		default:
			b.WriteByte(c)
		}
	}
}

func SelectCFGDB(db *sql.DB,query string,params ...any,) string {

	rows, err := db.Query(query, params...)
	if err != nil {
		write("ERROR ON",query,params)
		return ""
	}
	defer rows.Close()

	cols, err := rows.Columns()
	if err != nil {
		write("ERROR ON",query,params)
		return ""
	}

	prefixes := make([]string, len(cols))
	for i, col := range cols {
		prefixes[i] = col + "="
	}

	values := make([]sql.RawBytes, len(cols))
	scanArgs := make([]any, len(cols))

	for i := range values {
		scanArgs[i] = &values[i]
	}

	var builder strings.Builder
	builder.Grow(4096)

	firstRow := true

	for rows.Next() {

		if err := rows.Scan(scanArgs...); err != nil {
			return ""
		}

		if !firstRow {
			builder.WriteByte('\n')
		}
		firstRow = false

		for i := range cols {

			if i > 0 {
				builder.WriteByte(',')
			}

			builder.WriteString(prefixes[i])

			if values[i] != nil {
				appendCFGEncoded(&builder, values[i])
			}
		}
	}

	if err := rows.Err(); err != nil {
		return ""
	}

	return builder.String()
}


func appendCSVEncoded(b *strings.Builder, data []byte) {
	for _, c := range data {
		switch c {
		case ',':
			b.WriteString("&#44;")
		case '\n':
			b.WriteString("&#10;")
		default:
			b.WriteByte(c)
		}
	}
}

func SelectCSVDB(db *sql.DB,query string,params ...any,) string {

	rows, err := db.Query(query, params...)
	if err != nil {
		write("ERROR ON",query,params)
		return ""
	}
	defer rows.Close()

	cols, err := rows.Columns()
	if err != nil {
		write("ERROR ON",query,params)
		return ""
	}

	values := make([]sql.RawBytes, len(cols))
	scanArgs := make([]any, len(cols))

	for i := range values {
		scanArgs[i] = &values[i]
	}

	var builder strings.Builder
	builder.Grow(4096)

	for i, col := range cols {
		if i > 0 {
			builder.WriteByte(',')
		}
		builder.WriteString(col)
	}

	for rows.Next() {

		if err := rows.Scan(scanArgs...); err != nil {
			return ""
		}

		builder.WriteByte('\n')

		for i := range cols {

			if i > 0 {
				builder.WriteByte(',')
			}

			if values[i] != nil {
				appendCSVEncoded(&builder, values[i])
			}
		}
	}

	if err := rows.Err(); err != nil {
		return ""
	}

	return builder.String()
}





func DecodeCFGText(text string) string {
	var response string = text
	response = strings.ReplaceAll(response, "&#44;", ",")
	response = strings.ReplaceAll(response, "&#61;", "=")
	response = strings.ReplaceAll(response, "&#10;", "\n")
	return response
}
func DecodeCFG(data string) map[string]string {
	var response map[string]string = make(map[string]string,0)
	line := strings.TrimSpace(data)
	pairs := strings.Split(line, ",")
	for _, pair := range pairs {
		pair = strings.TrimSpace(pair)
		if pair == "" {
			continue
		}
		parts := strings.SplitN(pair, "=", 2)
		key := strings.TrimSpace(parts[0])
		key = DecodeCFGText(key)
		if key == "" {
			continue
		}
		value := ""
		if len(parts) > 1 {
			value = strings.TrimSpace(parts[1])
			value = DecodeCFGText(value)
		}
		response[key] = value
	}
	return response
}

func EncodeCFGText(text string) string {
  var response string = text
  response = strings.ReplaceAll(response,",","&#44;")
  response = strings.ReplaceAll(response,"=","&#61;")
	response = strings.ReplaceAll(response,"\n","&#10;")
  return response
}
func EncodeCFG(cfg map[string]string) string {
	pairs := make([]string, 0, len(cfg))
	for key, _ := range cfg {
		value := cfg[key]
		if value == "" {
			pairs = append(pairs, EncodeCFGText(key))
		} else {
			pairs = append(pairs, EncodeCFGText(key)+"="+EncodeCFGText(value))
		}
	}
	return strings.Join(pairs, ",")
}


func First[T any](list []T) *T {
    if len(list) == 0 {
        return nil
    }
    return &list[0]
}

func Last[T any](list []T) *T {
    if len(list) == 0 {
        return nil
    }
    return &list[len(list)-1]
}


func FirstString(s string, max int) string {
    r := []rune(s)
    if len(r) <= max {
        return s
    }
    return string(r[:max])
}
