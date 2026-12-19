/*
*/
var svgPolicy *bluemonday.Policy
func Init_Svg_Policy() {
	p := bluemonday.NewPolicy()
	p.AllowElements(
		"svg", "g", "path", "circle", "rect", "ellipse",
		"line", "polyline", "polygon", "text", "tspan", "defs", "clipPath",
	)
	p.AllowAttrs("xmlns", "viewBox", "width", "height").OnElements("svg")
	p.AllowAttrs("x", "y", "rx", "ry", "r", "cx", "cy").OnElements("circle", "rect", "ellipse")
	p.AllowAttrs("x1", "y1", "x2", "y2", "points", "d").OnElements("path", "line", "polyline", "polygon")
	p.AllowAttrs("fill", "stroke", "stroke-width", "transform").OnElements("path", "circle", "rect", "line", "polygon", "polyline", "ellipse", "g", "text")
	p.AllowAttrs("font-size", "font-family", "text-anchor").OnElements("text", "tspan")
	// script, event handler (onload vb.) tamamen yasak
	svgPolicy = p
}

func SanitizeSVG(input string) string { 
  return svgPolicy.Sanitize(input) 
}