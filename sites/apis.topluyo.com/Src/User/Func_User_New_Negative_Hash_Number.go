/*
It's returning a random negative number for ip address based none registered user id.
*/
func Func_User_New_Negative_Hash_Number(s string) int {
  h := fnv.New32a()
  h.Write([]byte(s))
  return - int(h.Sum32() & 0x7FFFFFFF) 
}
