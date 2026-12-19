/*
Create a new signal for sending realtime*/
func Signal(group_id int, channel_id int, user_id int, message string ) int {
  
  encoded := url.QueryEscape(message)

  url := fmt.Sprintf("http://127.0.0.1:30500/!direct-signal?part=%d,%d,%d&message=%s",
		group_id, channel_id, user_id, encoded)

	resp, err := http.Get(url)
	if err != nil {
		fmt.Println("Error sending signal:", err)
		return 0
	}
	defer resp.Body.Close()
	return 1
}


func Fetch(fetch_url string) string {
	resp, err := http.Get(fetch_url)
	if err != nil {
		fmt.Println("Error sending signal:", err)
		return ""
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		fmt.Println("Error reading response:", err)
		return ""
	}

	return string(body)
}
