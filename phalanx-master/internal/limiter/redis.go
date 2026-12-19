package limiter

import (
	"bufio"
	"errors"
	"fmt"
	"math"
	"net"
	"strconv"
	"strings"
	"sync"
	"time"
)

// Redis, bagimlilik gerektirmeyen minimal RESP istemcisi ile
// dagitik (fixed window) hiz sinirlama saglar. Redis'e ulasilamazsa
// kullanilabilirlik icin istegi serbest birakir (fail-open).
type Redis struct {
	addr        string
	pool        chan *redisConn
	max         int
	dialTimeout time.Duration
	mu          sync.Mutex
	closed      bool
}

type redisConn struct {
	conn   net.Conn
	reader *bufio.Reader
}

// NewRedis, addr adresine baglanan bir Redis limiter olusturur.
func NewRedis(addr string, max int) *Redis {
	if max < 1 {
		max = 8
	}
	return &Redis{
		addr:        addr,
		pool:        make(chan *redisConn, max),
		max:         max,
		dialTimeout: 2 * time.Second,
	}
}

func (r *Redis) get() (*redisConn, error) {
	r.mu.Lock()
	closed := r.closed
	r.mu.Unlock()
	if closed {
		return nil, errors.New("redis limiter kapali")
	}
	select {
	case c := <-r.pool:
		return c, nil
	default:
	}
	conn, err := net.DialTimeout("tcp", r.addr, r.dialTimeout)
	if err != nil {
		return nil, err
	}
	return &redisConn{conn: conn, reader: bufio.NewReader(conn)}, nil
}

func (r *Redis) put(c *redisConn) {
	if c == nil {
		return
	}
	select {
	case r.pool <- c:
	default:
		_ = c.conn.Close()
	}
}

func (r *Redis) do(args ...string) (any, error) {
	c, err := r.get()
	if err != nil {
		return nil, err
	}
	defer r.put(c)
	_ = c.conn.SetDeadline(time.Now().Add(2 * time.Second))

	var sb strings.Builder
	fmt.Fprintf(&sb, "*%d\r\n", len(args))
	for _, arg := range args {
		fmt.Fprintf(&sb, "$%d\r\n%s\r\n", len(arg), arg)
	}
	if _, err := c.conn.Write([]byte(sb.String())); err != nil {
		_ = c.conn.Close()
		return nil, err
	}
	return readReply(c.reader)
}

func readReply(r *bufio.Reader) (any, error) {
	line, err := r.ReadString('\n')
	if err != nil {
		return nil, err
	}
	line = strings.TrimSuffix(line, "\r\n")
	if line == "" {
		return nil, errors.New("bos RESP yaniti")
	}
	switch line[0] {
	case '+':
		return line[1:], nil
	case '-':
		return nil, errors.New(line[1:])
	case ':':
		return strconv.ParseInt(line[1:], 10, 64)
	case '$':
		n, err := strconv.Atoi(line[1:])
		if err != nil || n < 0 {
			return nil, err
		}
		buf := make([]byte, n+2)
		if _, err := readFull(r, buf); err != nil {
			return nil, err
		}
		return string(buf[:n]), nil
	case '*':
		n, err := strconv.Atoi(line[1:])
		if err != nil || n < 0 {
			return nil, err
		}
		items := make([]any, 0, n)
		for i := 0; i < n; i++ {
			item, err := readReply(r)
			if err != nil {
				return nil, err
			}
			items = append(items, item)
		}
		return items, nil
	}
	return nil, fmt.Errorf("bilinmeyen RESP tipi: %q", line)
}

func readFull(r *bufio.Reader, buf []byte) (int, error) {
	total := 0
	for total < len(buf) {
		n, err := r.Read(buf[total:])
		total += n
		if err != nil {
			return total, err
		}
	}
	return total, nil
}

// Allow implements Limiter using a 1 second fixed window per key.
func (r *Redis) Allow(key string, rate float64, burst int) (bool, int) {
	limit := burst
	if limit < 1 {
		limit = 1
	}
	if rate > float64(limit) {
		limit = int(rate)
	}
	window := time.Now().Unix()
	k := fmt.Sprintf("phalanx:rl:%s:%d", key, window)
	reply, err := r.do("INCR", k)
	if err != nil {
		return true, limit // fail-open
	}
	n, _ := reply.(int64)
	if n == 1 {
		_, _ = r.do("PEXPIRE", k, "2000")
	}
	remaining64 := int64(limit) - n
	if remaining64 < 0 {
		remaining64 = 0
	}
	if remaining64 > math.MaxInt32 {
		remaining64 = math.MaxInt32
	}
	remaining := 0
	if remaining64 > 0 && remaining64 <= math.MaxInt32 {
		remaining = int(remaining64)
	}
	return n <= int64(limit), remaining
}

// Close, havuzdaki baglantilari kapatir.
func (r *Redis) Close() error {
	r.mu.Lock()
	r.closed = true
	r.mu.Unlock()
	for {
		select {
		case c := <-r.pool:
			_ = c.conn.Close()
		default:
			return nil
		}
	}
}
